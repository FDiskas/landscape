import type { ImageTarget } from "../landscapeRenderer";
import type { GpuDevice } from "./gpuDevice";
import { GpuTexture } from "./gpuTexture";

/** Full floats: a half-float mean drifts darker over many samples because it always rounds one way. */
export const ACCUMULATION_FORMAT: GPUTextureFormat = "rgba32float";
/** Clear distance, spread and number of the samples in a pixel. */
export const STATS_FORMAT: GPUTextureFormat = "rgba16float";
const GLOW_FORMAT: GPUTextureFormat = "rgba16float";
export const DISPLAY_FORMAT: GPUTextureFormat = "rgba8unorm";
/** The glow pyramid starts at half the picture's size, one mip level down. */
export const GLOW_LOD_SHIFT = 1;

export interface GpuImageTargetOptions {
  readonly width: number;
  readonly height: number;
  /** Mip pyramid for bloom and light shafts. */
  readonly glow?: boolean;
  /** Display-ready copy to read back, at this size. */
  readonly readback?: { readonly width: number; readonly height: number };
}

export interface SampleAverage {
  readonly light: GpuTexture;
  readonly stats: GpuTexture;
}

/** A running image average in full floats, with the helper textures its use needs. */
export class GpuImageTarget implements ImageTarget {
  readonly width: number;
  readonly height: number;
  samples = 0;
  readonly glow: GpuTexture | null;
  readonly readback: GpuTexture | null;
  private readonly averages: readonly [SampleAverage, SampleAverage];

  constructor(gpu: GpuDevice, { width, height, glow, readback }: GpuImageTargetOptions) {
    this.width = width;
    this.height = height;
    const average = (): SampleAverage => ({
      light: new GpuTexture(gpu, { label: "Average light", format: ACCUMULATION_FORMAT, width, height }),
      stats: new GpuTexture(gpu, { label: "Sample statistics", format: STATS_FORMAT, width, height }),
    });
    this.averages = [average(), average()];
    const half = (edge: number) => Math.max(1, Math.ceil(edge / 2));
    this.glow = glow
      ? new GpuTexture(gpu, { label: "Glow pyramid", format: GLOW_FORMAT, width: half(width), height: half(height), mipmaps: true })
      : null;
    this.readback = readback
      ? new GpuTexture(gpu, { label: "Picture", format: DISPLAY_FORMAT, ...readback, usage: GPUTextureUsage.COPY_SRC })
      : null;
  }

  /** The average the next sample writes. */
  get next(): SampleAverage {
    return this.averages[(this.samples % 2) as 0 | 1];
  }

  /** The average of every finished sample. */
  get latest(): SampleAverage {
    return this.averages[((this.samples + 1) % 2) as 0 | 1];
  }

  destroy(): void {
    for (const texture of [...this.averages.flatMap(({ light, stats }) => [light, stats]), this.glow, this.readback]) {
      texture?.destroy();
    }
  }
}
