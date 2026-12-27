import { ORBITAL_SKIP_BAKE_KM } from "../engine/bakeLayout";
import { clampAltitude, clampPitch, DEG, type CameraState } from "../engine/camera";
import { EARTH_RADIUS_KM, type EarthCoords } from "../engine/earthDem";
import { FlightPath, flightDistanceKm, type FlightPoint, type FlightSpan, type Waypoint } from "../engine/flightPath";
import type { LandscapeRenderer } from "../engine/landscapeRenderer";
import { clamp, mix, smoothstep } from "../engine/mathUtil";
import { moveToPatch, patchOrigin, placeUnder, travelled } from "../engine/patchFrame";
import type { ResolvedScene } from "../engine/settings";
import { blendLight, blendSettings } from "../engine/viewBlend";
import type { ViewState } from "./urlState";

/** Nearer views (km) than this have no way between them to fly. */
const SHORTEST_FLIGHT_KM = 0.5;
/** Seconds of a flight: a fixed part, and some for each unit of the path's length. */
const FIXED_S = 4;
const SECONDS_PER_LENGTH = 0.9;
const LONGEST_FLIGHT_S = 45;
/** A flight that had to wait for its land is cut short after this time (s), to stay within a minute. */
const PATIENCE_S = 55;
/** Shares of the flight's time in which it picks up speed and slows down. */
const SPEED_UP_SHARE = 0.2;
const SLOW_DOWN_SHARE = 0.28;
/** Height (km) over the line between both ends from which no baked land shows, even above the highest mountains. */
const SPACE_KM = 38;
/** Down to this height (km) the light changes. The land below is baked with the light of the last view. */
const LIGHT_KM = 60;
/** Share of the flight over which it slows down when the land ahead is not there yet. */
const WAITING_SHARE = 0.06;
/** Past this distance (km) from its centre the edge of a patch would come into view. */
const PATCH_LEAVE_KM = 38;
const PATCH_FADE_S = 0.45;
/** Length of the path, in units of the flight's height, on which the look leaves one view and settles in the other. */
const SETTLE_LENGTH = 5;
/** How far (radians) below the horizon the flight looks from high up. */
const BELOW_HORIZON = 9 * DEG;
const LEVEL_BELOW_KM = 2;
/** How far the look follows the way down. All of it would show nothing but the ground. */
const DIVE_SHARE = 0.55;
/** Least height (km) over the land on the way, reached at this distance (km) from an end. */
const CLEARANCE_KM = 0.12;
const CLEARANCE_AT_KM = 1.5;
/** Moments (s) ahead at which the flight looks for land in its way. */
const LOOKOUT_S = [0, 0.5, 1, 1.6] as const;
const LIFT_SETTLE_S = 0.35;
const HEIGHT_SETTLE_S = 0.6;
/** Rounds that settle an altitude measured from a ground which itself depends on the altitude. */
const ALTITUDE_ROUNDS = 4;

/** A view as it is drawn at one moment. */
export interface FlightStart extends ViewState {
  readonly scene: ResolvedScene;
  readonly time: number;
}

export interface FlightMoment {
  readonly scene: ResolvedScene;
  readonly camera: CameraState;
  readonly time: number;
  readonly patchShare: number;
  /** Goes up by one when the land and the clouds of the last view replace those of the first. */
  readonly cut: number;
  readonly isOver: boolean;
}

export interface FlightHost {
  readonly renderer: Pick<LandscapeRenderer, "hasTerrain" | "prepare" | "surfaceLevelForFrame">;
  resolveScene(view: ViewState): ResolvedScene;
  /** Whether the GPU can take a piece of the land ahead now without holding up the view. */
  hasRoom(): boolean;
}

/** One end of the flight: its view with the place on Earth that its clouds are for. */
interface FlightEnd extends ViewState {
  readonly origin: EarthCoords;
  readonly scene: ResolvedScene;
}

/** Share (0..1) of the way after a share of the time: gently off, steady, and gently to a stop. */
function eased(time: number): number {
  const ramp = (x: number) => x * x * x - (x * x * x * x) / 2;
  const t = clamp(time, 0, 1);
  const speedUp = SPEED_UP_SHARE * ramp(Math.min(1, t / SPEED_UP_SHARE));
  const steady = clamp(t - SPEED_UP_SHARE, 0, 1 - SPEED_UP_SHARE - SLOW_DOWN_SHARE);
  const slowDown = SLOW_DOWN_SHARE * (ramp(1) - ramp(Math.min(1, (1 - t) / SLOW_DOWN_SHARE)));
  return (speedUp + steady + slowDown) / (1 - (SPEED_UP_SHARE + SLOW_DOWN_SHARE) / 2);
}

const approach = (value: number, target: number, { seconds, settleS }: { readonly seconds: number; readonly settleS: number }) =>
  value + (target - value) * (1 - Math.exp(-seconds / settleS));

/** Where a view stands on Earth and in which direction it looks there. Heights in a flight are counted from its ends, so an end has none. */
function waypointOf({ scene, origin, ...end }: FlightEnd): Waypoint & { readonly pitch: number } {
  const camera = { ...end.camera, altitude: 0 };
  const place = placeUnder({ scene, camera });
  const { yaw, pitch } = moveToPatch(camera, { from: origin, to: place });
  return { ...place, yaw, pitch };
}

/** Both ends lie far enough apart for a flight. */
export function isWorthFlying(from: EarthCoords, to: EarthCoords): boolean {
  return flightDistanceKm(from, to) >= SHORTEST_FLIGHT_KM;
}

/**
 * Carries the view to another one. The camera looks where it flies, the light changes on the way, and the land and the
 * clouds change at the highest point, where the picture fades over. The land ahead is baked meanwhile.
 */
export class ViewFlight {
  private readonly path: FlightPath;
  private readonly seconds: number;
  private readonly from: FlightEnd;
  private readonly startTime: number;
  private readonly startPitch: number;
  private readonly startEyeKm: number;
  /** The part of the way that is so high that no baked land shows; null for a flight that stays low. */
  private readonly space: FlightSpan | null;
  private readonly light: FlightSpan;
  private to: FlightEnd;
  private endPitch: number;
  private endEyeKm: number;
  /** Seconds flown, without those spent waiting. */
  private flown = 0;
  private elapsed = 0;
  private hasSwitched = false;
  private patchShare = 1;
  private liftKm = 0;
  private known: { readonly key: string; readonly scene: ResolvedScene } | null = null;

  constructor(
    private readonly host: FlightHost,
    start: FlightStart,
    destination: ViewState,
  ) {
    this.from = { ...start, camera: withWeatherPlace(start.camera, patchOrigin(start)), origin: patchOrigin(start) };
    this.startTime = start.time;
    this.to = this.endAt(destination);
    this.startEyeKm = this.eyeLevel(this.from);
    this.endEyeKm = this.eyeLevel(this.to);
    const [first, last] = [waypointOf(this.from), waypointOf(this.to)];
    this.startPitch = first.pitch;
    this.endPitch = last.pitch;
    this.path = new FlightPath(first, last);
    this.seconds = Math.min(LONGEST_FLIGHT_S, FIXED_S + this.path.length * SECONDS_PER_LENGTH);
    this.space = this.path.above(SPACE_KM);
    this.light = (this.space && this.path.above(LIGHT_KM)) ?? { from: 0.5, to: 0.5 };
  }

  /** The view that the flight leads to. */
  get destination(): ViewState {
    return this.to;
  }

  /** The settings of the last view were changed on the way. */
  changeSettings(settings: ViewState["settings"]): void {
    this.to = this.endAt({ settings, camera: this.to.camera });
    this.known = null;
  }

  advance(seconds: number): FlightMoment {
    this.elapsed += seconds;
    this.flown = Math.min(this.seconds, this.flown + seconds * this.pace);
    const share = eased(this.flown / this.seconds);
    this.prepareLanding(share);
    const point = this.path.at(share);
    const camera = this.cameraAt(point, share);
    const scene = this.sceneAt(camera, share);
    this.fadePatch({ scene, camera, isInSpace: this.isInSpace(share) }, seconds);
    this.endEyeKm = approach(this.endEyeKm, this.eyeLevel(this.to), { seconds, settleS: HEIGHT_SETTLE_S });
    this.liftKm = approach(this.liftKm, this.missingClearance({ scene, camera }), { seconds, settleS: LIFT_SETTLE_S });
    return {
      scene,
      camera: this.atEyeLevel({ scene, camera }, this.eyeKmAt(point, share) + this.liftKm * this.liftShare),
      time: this.hasSwitched ? this.to.settings.time - (this.seconds - this.flown) : this.startTime + this.flown,
      patchShare: this.patchShare,
      cut: Number(this.hasSwitched),
      isOver: this.flown >= this.seconds || this.elapsed >= PATIENCE_S,
    };
  }

  private endAt({ settings, camera }: ViewState): FlightEnd {
    const view = { settings, camera };
    const scene = this.host.resolveScene(view);
    const origin = patchOrigin({ scene, camera });
    return { settings, camera: withWeatherPlace(camera, origin), origin, scene };
  }

  /** Level (km above the sea) of the eye at one end. Until its patch is baked, the map of the Earth has to do. */
  private eyeLevel({ scene, camera }: Pick<FlightEnd, "scene" | "camera">): number {
    const patchShare = this.host.renderer.hasTerrain(scene) ? 1 : 0;
    return this.host.renderer.surfaceLevelForFrame({ scene, camera, time: 0, patchShare }) + camera.altitude;
  }

  /** Speed (0..1). The flight waits in front of land that is not there yet. */
  private get pace(): number {
    if (this.host.renderer.hasTerrain(this.to.scene)) return 1;
    const limit = this.space?.to ?? 1 - WAITING_SHARE;
    return clamp((limit - eased(this.flown / this.seconds)) / WAITING_SHARE, 0, 1);
  }

  private isInSpace(share: number): boolean {
    return this.space !== null && share > this.space.from && share < this.space.to;
  }

  /** From the middle on: bakes the last view's land, and changes to it as soon as nothing of the old one is needed. */
  private prepareLanding(share: number): void {
    if (share < 0.5) return;
    if (this.space) this.hasSwitched = true;
    const { renderer } = this.host;
    const isBaked = renderer.hasTerrain(this.to.scene) || (this.host.hasRoom() && renderer.prepare(this.to.scene, "preview"));
    if (isBaked) this.hasSwitched = true;
  }

  private get side(): FlightEnd {
    return this.hasSwitched ? this.to : this.from;
  }

  /** Where the eye would be without any land in its way. */
  private eyeKmAt({ climbKm }: FlightPoint, share: number): number {
    return mix(this.startEyeKm, this.endEyeKm, smoothstep(0, 1, share)) + climbKm;
  }

  /** The camera over a point of the way, in the patch that is used there. Its altitude is the one above the sea. */
  private cameraAt(point: FlightPoint, share: number): CameraState {
    const { latDeg, lonDeg, yaw } = point;
    const { side } = this;
    const { weatherLat, weatherLon, offsetX, offsetZ } = side.camera;
    const camera: CameraState = {
      x: 0,
      z: 0,
      altitude: this.eyeKmAt(point, share),
      yaw,
      pitch: this.pitchAt(point, share),
      fov: mix(this.from.camera.fov, this.to.camera.fov, smoothstep(0, 1, share)),
      lat: latDeg,
      lon: lonDeg,
      weatherLat,
      weatherLon,
    };
    if (this.isInSpace(share)) return camera;
    const inPatch = moveToPatch({ ...camera, altitude: point.climbKm }, { from: { latDeg, lonDeg }, to: side.origin });
    return { ...inPatch, altitude: camera.altitude, offsetX, offsetZ };
  }

  private pitchAt(point: FlightPoint, share: number): number {
    const { climbKm, slope } = point;
    const horizon = -Math.acos(EARTH_RADIUS_KM / (EARTH_RADIUS_KM + Math.max(0, this.eyeKmAt(point, share))));
    const ahead = horizon - BELOW_HORIZON * smoothstep(0, LEVEL_BELOW_KM, climbKm);
    const dive = Math.atan(Math.min(0, slope));
    const flying = ahead + Math.min(0, dive - ahead) * DIVE_SHARE;
    const settle = Math.min(0.5, SETTLE_LENGTH / this.path.length);
    const leaving = mix(this.startPitch, flying, smoothstep(0, settle, share));
    return clampPitch(mix(leaving, this.endPitch, smoothstep(1 - settle, 1, share)));
  }

  private sceneAt(camera: CameraState, share: number): ResolvedScene {
    const { from, to, side } = this;
    const lightShare = this.light.to > this.light.from ? smoothstep(this.light.from, this.light.to, share) : Number(this.hasSwitched);
    const key = [this.hasSwitched, lightShare, camera.lat, camera.lon].join();
    if (this.known?.key !== key) this.known = { key, scene: this.resolveScene({ from, to, side }, camera, lightShare) };
    return this.known.scene;
  }

  private resolveScene({ from, to, side }: { readonly from: FlightEnd; readonly to: FlightEnd; readonly side: FlightEnd }, camera: CameraState, lightShare: number): ResolvedScene {
    const settings = blendSettings({ from: from.settings, to: to.settings }, lightShare, side.settings);
    const isAtEnd = settings === side.settings && camera.lat === side.origin.latDeg && camera.lon === side.origin.lonDeg;
    if (isAtEnd) return side.scene;
    const scene = this.host.resolveScene({ settings, camera });
    const other = this.hasSwitched ? from.settings : to.settings;
    if (other.lighting === settings.lighting) return scene;
    const lit = this.host.resolveScene({ settings: { ...settings, lighting: other.lighting }, camera });
    return blendLight(scene, lit, this.hasSwitched ? 1 - lightShare : lightShare);
  }

  /** Shows the map of the region where the view has left its patch. */
  private fadePatch({ isInSpace, ...view }: Pick<FlightEnd, "scene" | "camera"> & { readonly isInSpace: boolean }, seconds: number): void {
    const wanted = isInSpace || travelled(view) < PATCH_LEAVE_KM ? 1 : 0;
    if (isInSpace) this.patchShare = wanted;
    else this.patchShare += clamp(wanted - this.patchShare, -seconds / PATCH_FADE_S, seconds / PATCH_FADE_S);
  }

  /** How far (km) the way now and in the next moments runs too low over the land. */
  private missingClearance({ scene, camera }: Pick<FlightEnd, "scene" | "camera">): number {
    if (camera.altitude > ORBITAL_SKIP_BAKE_KM) return 0;
    const missing = LOOKOUT_S.map((ahead) => {
      const share = eased((this.flown + ahead) / this.seconds);
      if (this.isInSpace(share)) return 0;
      const point = this.path.at(share);
      const there = this.cameraAt(point, share);
      const ground = this.surfaceLevel({ scene, camera: there });
      return ground + CLEARANCE_KM * smoothstep(0, CLEARANCE_AT_KM, point.endDistanceKm) - there.altitude;
    });
    return Math.max(0, ...missing);
  }

  /** In its last second the flight comes down to the exact height of the last view. */
  private get liftShare(): number {
    return smoothstep(0, 1, this.seconds - this.flown);
  }

  private atEyeLevel({ scene, camera }: Pick<FlightEnd, "scene" | "camera">, eyeKm: number): CameraState {
    let settled = camera;
    for (let round = 0; round < ALTITUDE_ROUNDS; round++) {
      settled = { ...settled, altitude: clampAltitude(eyeKm - this.surfaceLevel({ scene, camera: settled })) };
    }
    return settled;
  }

  private surfaceLevel({ scene, camera }: Pick<FlightEnd, "scene" | "camera">): number {
    return this.host.renderer.surfaceLevelForFrame({ scene, camera, time: 0, patchShare: this.patchShare });
  }
}

/** The camera with the place that the clouds of its settings are for, which must stay when the patch moves on. */
function withWeatherPlace(camera: CameraState, origin: EarthCoords): CameraState {
  return { ...camera, weatherLat: camera.weatherLat ?? origin.latDeg, weatherLon: camera.weatherLon ?? origin.lonDeg };
}
