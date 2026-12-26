import type { Frame, Region } from "../frame";
import type { FullscreenPass, PassInputs } from "./fullscreenPass";

/** Where one sample of a view is drawn, and with which inputs. */
export interface GpuCameraShot {
  readonly frame: Frame;
  readonly inputs: PassInputs;
  /** The average light and the statistics of the samples. */
  readonly views: readonly [GPUTextureView, GPUTextureView];
  readonly width: number;
  readonly height: number;
  /** The part of the picture to draw; all of it when missing. */
  readonly region?: Region;
}

/** Draws samples of what the camera sees, with one shader or with several. */
export interface GpuCameraTrace {
  /** Starts to compile what is missing and never waits for it. */
  readonly isReady: boolean;
  /** Whether it can draw this view. Some views need more shaders than others. */
  isReadyFor(frame: Frame): boolean;
  draw(encoder: GPUCommandEncoder, shot: GpuCameraShot): void;
  /** Frees the textures that it keeps between samples. */
  releaseTextures(): void;
}

/** The camera pass as one shader. */
export class GpuSingleTrace implements GpuCameraTrace {
  constructor(private readonly pass: FullscreenPass) {}

  get isReady(): boolean {
    return this.pass.isReady;
  }

  isReadyFor(): boolean {
    return this.isReady;
  }

  draw(encoder: GPUCommandEncoder, { inputs, views, region }: GpuCameraShot): void {
    this.pass.draw(encoder, inputs, { views, region });
  }

  releaseTextures(): void {
    // One shader hands nothing over.
  }
}
