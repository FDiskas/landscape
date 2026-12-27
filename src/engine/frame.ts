import { ORBITAL_SKIP_BAKE_KM } from "./bakeLayout";
import type { CameraState } from "./camera";
import type { LightningFlash } from "./lightning";
import type { ResolvedScene } from "./settings";

export const QUALITY = { motion: 0, low: 1, medium: 2, high: 3, preview: 3, final: 3 } as const;
export type Quality = (typeof QUALITY)[keyof typeof QUALITY];

export interface Region {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface Frame {
  readonly scene: ResolvedScene;
  readonly camera: CameraState;
  /** Seconds of animation played: the clouds drift with it. */
  readonly time: number;
  readonly viewAspect?: number;
  /** How far (0..1) the baked patch of terrain shows in the place of the map of the region; 1 when left out. */
  readonly patchShare?: number;
  /** Counts the moments at which the whole scene changed at once, so that a moving view fades from one to the other. */
  readonly cut?: number;
  /** Lightning that strikes now; only the lens pass draws it. */
  readonly flash?: LightningFlash;
}

/** Whether a frame shows the baked patch of terrain: not from high up, nor while the view is between two patches. */
export function showsPatch({ camera, patchShare = 1 }: Frame): boolean {
  return camera.altitude < ORBITAL_SKIP_BAKE_KM && patchShare > 0;
}
