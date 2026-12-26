import type { CameraState } from "../camera";
import type { Vec3 } from "../catalog";
import { LightningStorm, type LightningFlash, type LightningView } from "../lightning";
import type { ResolvedScene } from "../settings";

/** The bolt starts this far (km) inside the cloud and ends this far under the ground: the picture hides what is too much. */
const INTO_CLOUD_KM = 1;
const INTO_GROUND_KM = 3;
/** No storm cloud hangs lower than this (km) over the ground, whatever the rough height of the land says. */
const LOWEST_BASE_KM = 1.2;

/**
 * The lightning around one view in VR. It needs no terrain, so a finished picture can have it too: only the picture
 * knows where its hills and clouds are, and it covers the bolt there.
 */
export class ViewStorm {
  private readonly storm: LightningStorm;
  private readonly groundKm: number;
  private readonly eyeKm: number;

  constructor(
    private readonly scene: ResolvedScene,
    { altitude }: Pick<CameraState, "altitude">,
    random?: () => number,
  ) {
    this.storm = new LightningStorm(random);
    this.groundKm = scene.earth.elevationKm;
    this.eyeKm = this.groundKm + altitude;
  }

  /** The strike at this moment (s), in km from the scene's camera; null between two strikes. Most fall where the person looks. */
  flashAt(now: number, gaze: Vec3): LightningFlash | null {
    const view: LightningView = { eye: [0, this.eyeKm, 0], forward: gaze, groundHeight: () => this.groundKm };
    const flash = this.storm.flashAt(now, this.scene, view);
    if (!flash) return null;
    const { top, foot } = flash;
    const topKm = Math.max(top[1], this.groundKm + LOWEST_BASE_KM) + INTO_CLOUD_KM;
    return {
      ...flash,
      top: [top[0], topKm - this.eyeKm, top[2]],
      foot: [foot[0], foot[1] - INTO_GROUND_KM - this.eyeKm, foot[2]],
    };
  }

  /** Whether there will be a strike. Known once `flashAt` was asked. */
  isBrewing(now: number): boolean {
    return this.storm.secondsToNext(now) !== null;
  }
}
