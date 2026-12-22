import type { CameraState } from "./camera";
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
}
