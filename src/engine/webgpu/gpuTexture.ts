import type { GpuDevice } from "./gpuDevice";

export interface GpuTextureOptions {
  readonly label: string;
  readonly format: GPUTextureFormat;
  readonly width: number;
  readonly height: number;
  /** Depth of a volume, or number of array layers or cube faces. */
  readonly layers?: number;
  readonly shape?: "2d" | "2d-array" | "3d" | "cube";
  readonly mipmaps?: boolean;
  readonly wrapX?: GPUAddressMode;
  readonly wrapY?: GPUAddressMode;
  /** Extra usage besides being sampled and drawn into. */
  readonly usage?: GPUTextureUsageFlags;
}

/** A texture with the view and sampler its readers use, like a WebGL texture that carries its own filtering. */
export class GpuTexture {
  readonly format: GPUTextureFormat;
  readonly width: number;
  readonly height: number;
  readonly mipLevelCount: number;
  readonly view: GPUTextureView;
  readonly sampler: GPUSampler;
  private readonly texture: GPUTexture;

  constructor(gpu: GpuDevice, options: GpuTextureOptions) {
    const { width, height, layers = 1, shape = "2d" } = options;
    this.format = options.format;
    this.width = width;
    this.height = height;
    const longestEdge = Math.max(width, height, shape === "3d" ? layers : 1);
    this.mipLevelCount = options.mipmaps ? 1 + Math.floor(Math.log2(longestEdge)) : 1;
    this.texture = gpu.device.createTexture({
      label: options.label,
      format: options.format,
      size: [width, height, layers],
      dimension: shape === "3d" ? "3d" : "2d",
      mipLevelCount: this.mipLevelCount,
      usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.RENDER_ATTACHMENT | (options.usage ?? 0),
    });
    this.view = this.texture.createView({ dimension: shape });
    this.sampler = gpu.sampler({
      magFilter: "linear",
      minFilter: "linear",
      mipmapFilter: options.mipmaps ? "linear" : "nearest",
      addressModeU: options.wrapX ?? "clamp-to-edge",
      addressModeV: options.wrapY ?? "clamp-to-edge",
      addressModeW: options.wrapX ?? "clamp-to-edge",
    });
  }

  get raw(): GPUTexture {
    return this.texture;
  }

  /** One mip level of one layer, to draw into or to read alone. */
  levelView(level: number, layer = 0): GPUTextureView {
    return this.texture.createView({
      dimension: "2d",
      baseMipLevel: level,
      mipLevelCount: 1,
      baseArrayLayer: layer,
      arrayLayerCount: 1,
    });
  }

  /** One mip level of a volume, whole. */
  volumeLevelView(level: number): GPUTextureView {
    return this.texture.createView({ dimension: "3d", baseMipLevel: level, mipLevelCount: 1 });
  }

  /** Uploads whole layers, or only the first rows of them. */
  write(gpu: GpuDevice, data: Float32Array | Uint8Array, { layers = 1, rows = this.height }: { readonly layers?: number; readonly rows?: number } = {}): void {
    const bytesPerRow = data.byteLength / (rows * layers);
    gpu.device.queue.writeTexture(
      { texture: this.texture },
      data as Float32Array<ArrayBuffer>,
      { bytesPerRow, rowsPerImage: rows },
      [this.width, rows, layers],
    );
  }

  destroy(): void {
    this.texture.destroy();
  }
}
