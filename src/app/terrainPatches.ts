import { ORBITAL_SKIP_BAKE_KM } from "../engine/bakeLayout";
import { clampAltitude, type CameraState } from "../engine/camera";
import { LOCAL_RECENTER_RADIUS_KM, ORBITAL_RECENTER_ALTITUDE_KM, recenterCameraOnEarth } from "../engine/cameraFlight";
import type { EarthCoords } from "../engine/earthDem";
import type { LandscapeRenderer } from "../engine/landscapeRenderer";
import { moveToPatch, patchOrigin, placeUnder, travelled } from "../engine/patchFrame";
import type { ResolvedScene } from "../engine/settings";

/** Below this altitude (km) the patch under the view is made, so that it is there before it can be seen. */
const PREPARE_ALTITUDE_KM = 60;
/** A patch in progress further than this (km) from the view is given up for a nearer one. */
const LONGEST_REACH_KM = 24;
/** Past this distance (km) from its centre a patch gives way to the map of the region: its edge would come into view. */
const PATCH_LEAVE_KM = 38;
/** Seconds that a patch takes to make on a common GPU: a moving view gets one that lies this far ahead. */
const LEAD_S = 0.8;
const LONGEST_LEAD_KM = 18;
/** Faster than this (km/s) the view would leave a patch before it is done. */
const TOO_FAST_KM_PER_S = 36;
/** Seconds over which a patch and the map of the region change places. */
const FADE_S = 0.45;
/** Rounds that settle an altitude measured from a ground which itself depends on the altitude. */
const ALTITUDE_ROUNDS = 4;

export interface PatchView {
  readonly scene: ResolvedScene;
  readonly camera: CameraState;
}

export interface PatchHost {
  readonly renderer: Pick<LandscapeRenderer, "hasTerrain" | "prepare" | "surfaceLevelForFrame">;
  /** The scene as it looks around the origin of this camera. */
  resolveScene(camera: CameraState): ResolvedScene;
  /** Whether the GPU can take a piece of a patch now without holding up the view. */
  hasRoom(): boolean;
}

interface Velocity {
  readonly east: number;
  readonly north: number;
}

const STANDING: Velocity = { east: 0, north: 0 };

/**
 * Lets the view fly over the Earth without a stop. The next patch of terrain is made while the view goes on
 * with the last one, or with the coarser map of the region when it has outrun it.
 */
export class TerrainPatches {
  private next: PatchView | null = null;
  private patchShare = 1;
  private velocity = STANDING;

  constructor(private readonly host: PatchHost) {}

  /** How far (0..1) the baked patch shows in the place of the map of the region. */
  get share(): number {
    return this.patchShare;
  }

  /** Whether the land in view is still about to change. */
  isSettling({ camera }: PatchView): boolean {
    return camera.altitude < ORBITAL_SKIP_BAKE_KM && (this.next !== null || this.patchShare < 1);
  }

  /** The view jumped to another place: its patch must be there before anything is drawn. */
  reset(): void {
    this.next = null;
    this.patchShare = 1;
  }

  /** The light or the weather changed. The patch in progress goes on. */
  refresh(): void {
    if (this.next) this.next = this.viewAt(patchOrigin(this.next));
  }

  /** The view after a flight step. `seconds` is 0 when the pace is unknown. */
  move(view: PatchView, camera: CameraState, seconds: number): PatchView {
    this.velocity =
      seconds > 0 ? { east: (camera.x - view.camera.x) / seconds, north: (camera.z - view.camera.z) / seconds } : STANDING;
    const moved = { scene: view.scene, camera };
    if (camera.altitude < ORBITAL_RECENTER_ALTITUDE_KM) {
      if (!this.host.renderer.hasTerrain(view.scene)) this.patchShare = 0;
      if (this.patchShare > 0) return moved;
    }
    const recentred = recenterCameraOnEarth(camera, view.scene.earth);
    if (recentred === camera) return moved;
    return this.transfer(moved, this.viewAt(patchOrigin({ scene: view.scene, camera: recentred })), this.worldAltitude(moved));
  }

  /** Works on the patch that the view will need, and moves the view onto it once it is done. */
  advance(view: PatchView, seconds: number): PatchView {
    this.requestNext(view);
    this.velocity = STANDING;
    const settled = this.adoptNext(view);
    if (settled.camera.altitude >= ORBITAL_SKIP_BAKE_KM) {
      this.patchShare = 1;
      return settled;
    }
    const wantsPatch = travelled(settled) < PATCH_LEAVE_KM && this.host.renderer.hasTerrain(settled.scene);
    if (this.patchShare === Number(wantsPatch)) return settled;
    const worldAltitude = this.worldAltitude(settled);
    const step = seconds / FADE_S;
    this.patchShare = Math.min(1, Math.max(0, this.patchShare + (wantsPatch ? step : -step)));
    return this.atWorldAltitude(settled, worldAltitude);
  }

  private requestNext(view: PatchView): void {
    const { camera, scene } = view;
    const isServed = this.host.renderer.hasTerrain(scene) && travelled(view) < LOCAL_RECENTER_RADIUS_KM;
    if (isServed || camera.altitude >= PREPARE_ALTITUDE_KM) return;
    if (this.next && this.reach(view, this.next) < LONGEST_REACH_KM) return;
    const { east, north } = this.velocity;
    const speed = Math.hypot(east, north);
    if (speed > TOO_FAST_KM_PER_S) return;
    const leadS = Math.min(LEAD_S, LONGEST_LEAD_KM / Math.max(speed, Number.EPSILON));
    const ahead = { ...camera, x: camera.x + east * leadS, z: camera.z + north * leadS };
    this.next = this.viewAt(placeUnder({ scene, camera: ahead }));
  }

  private adoptNext(view: PatchView): PatchView {
    const { next } = this;
    if (!next) return view;
    if (this.reach(view, next) > PATCH_LEAVE_KM) {
      this.next = null;
      return view;
    }
    if (!this.host.hasRoom()) return view;
    // Once the new patch is installed, the ground of the old one is gone.
    const worldAltitude = this.worldAltitude(view);
    const isDone = this.host.renderer.prepare(next.scene, "preview");
    if (!isDone || view.camera.altitude >= ORBITAL_RECENTER_ALTITUDE_KM) return view;
    this.next = null;
    return this.transfer(view, next, worldAltitude);
  }

  /** How far (km) the view is from the centre of a patch. */
  private reach(view: PatchView, patch: PatchView): number {
    return travelled({ scene: patch.scene, camera: moveToPatch(view.camera, { from: patchOrigin(view), to: patchOrigin(patch) }) });
  }

  private viewAt({ latDeg, lonDeg }: EarthCoords): PatchView {
    const camera: CameraState = { x: 0, z: 0, altitude: 0, yaw: 0, pitch: 0, fov: 0, lat: latDeg, lon: lonDeg };
    return { scene: this.host.resolveScene(camera), camera };
  }

  /** The same point in space and the same direction, seen from the axes of another patch. */
  private transfer(view: PatchView, patch: PatchView, worldAltitude: number): PatchView {
    const camera = moveToPatch(view.camera, { from: patchOrigin(view), to: patchOrigin(patch) });
    return this.atWorldAltitude({ scene: patch.scene, camera }, worldAltitude);
  }

  private worldAltitude(view: PatchView): number {
    return this.surfaceLevel(view) + view.camera.altitude;
  }

  private atWorldAltitude({ scene, camera }: PatchView, worldAltitude: number): PatchView {
    let settled = camera;
    for (let round = 0; round < ALTITUDE_ROUNDS; round++) {
      settled = { ...settled, altitude: clampAltitude(worldAltitude - this.surfaceLevel({ scene, camera: settled })) };
    }
    return { scene, camera: settled };
  }

  private surfaceLevel({ scene, camera }: PatchView): number {
    return this.host.renderer.surfaceLevelForFrame({ scene, camera, time: 0, patchShare: this.patchShare });
  }
}
