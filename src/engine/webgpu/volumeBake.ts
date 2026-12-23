import type { UniformValues } from "../gl";
import type { FullscreenPass } from "./fullscreenPass";
import type { GpuDevice } from "./gpuDevice";
import type { GpuTexture } from "./gpuTexture";
import type { ImageCopier } from "./imageCopier";

export interface VolumeBakeJob {
  readonly volume: GpuTexture;
  readonly depth: number;
  readonly pass: FullscreenPass;
  /** Uniforms every slice shares; the slice number is added as `layer`. */
  readonly uniforms: UniformValues;
}

/** Fills a volume a few slices per animation frame, so start-up never stalls the GPU. */
export class VolumeBake {
  private nextSlice = 0;

  constructor(
    private readonly gpu: GpuDevice,
    private readonly copier: ImageCopier,
    private readonly job: VolumeBakeJob,
  ) {}

  get isReady(): boolean {
    return this.nextSlice >= this.job.depth;
  }

  /** True once the whole volume is there. */
  step(sliceBudget: number): boolean {
    const { volume, depth, pass, uniforms } = this.job;
    if (this.isReady) return true;
    if (!pass.isReady) return false;
    const end = Math.min(depth, this.nextSlice + sliceBudget);
    this.gpu.submit((encoder) => {
      const view = volume.volumeLevelView(0);
      for (let layer = this.nextSlice; layer < end; layer++) {
        pass.draw(encoder, { uniforms: { ...uniforms, layer }, textures: {} }, { views: [view], depthSlice: layer });
      }
      if (end >= depth && volume.mipLevelCount > 1) this.copier.buildVolumeMipmaps(encoder, volume);
    });
    this.nextSlice = end;
    return this.isReady;
  }
}
