import type { Vec3 } from "../catalog";
import type { Region } from "../frame";
import type { UniformValues } from "../gl";
import type { Matrix4 } from "./roomAnchor";
import type { Surroundings } from "./surroundings";

export interface EyeView {
  readonly framebuffer: WebGLFramebuffer | null;
  readonly viewport: Region;
  readonly clipFromScene: Matrix4;
  /** How far the picture is pulled closer, as in `DepthSettings`. */
  readonly depth: number;
  /** Made by `motionUniforms`. */
  readonly motion: UniformValues;
}

export interface PaintMoment {
  /** The way the person looks, seen from the scene. */
  readonly gaze: Vec3;
  /** Time since the frame before. */
  readonly frameMs: number;
  /** Time that the display gives each frame. */
  readonly displayMs: number;
}

/** Everything around the viewer, as a headset shows it. */
export interface VrPicture {
  /** Steps of sharpness that are finished in every direction. */
  readonly finishedStages: number;
  /** Whether there is a picture in every direction. */
  readonly canBeShown: boolean;
  /** Whether rays for this picture were on the GPU during the last frame. */
  readonly isPainting: boolean;
  /** Ask only when the picture can be shown. */
  readonly surroundings: Surroundings;
  /** How far the sharpness of what is seen has come, 0 to 1; until the first picture, how far that is. */
  progressAt(gaze: Vec3): number;
  drawEye(view: EyeView): void;
  /** Binds how far away everything is (km), and returns the shader inputs that read it. */
  bindDistances(): UniformValues;
  /** Uses what is left of a frame to make the picture sharper. */
  paint(moment: PaintMoment): void;
  dispose(): void;
}
