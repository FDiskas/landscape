import type { UniformValues } from "../gl";
import type { RegionTextures } from "../regionRelief";
import type { FullscreenPass } from "./fullscreenPass";
import type { GpuDevice } from "./gpuDevice";
import { GpuTexture } from "./gpuTexture";

export interface GpuRegionConfig {
  readonly terrain: FullscreenPass;
  /** Holds the map of the Earth in its first rows and the region's map after them. */
  readonly earthTexture: GpuTexture;
  readonly earthRows: number;
  readonly size: number;
}

/** WebGPU side of the region map. */
export class GpuRegionTextures implements RegionTextures {
  private draft: GpuTexture | null = null;

  constructor(
    private readonly gpu: GpuDevice,
    private readonly config: GpuRegionConfig,
  ) {}

  drawRows(uniforms: UniformValues, rows: { readonly start: number; readonly count: number }): void {
    const { terrain, earthTexture, size } = this.config;
    const draft = (this.draft ??= new GpuTexture(this.gpu, {
      label: "Region relief",
      format: earthTexture.format,
      width: size,
      height: size,
      usage: GPUTextureUsage.COPY_SRC,
    }));
    const region = { x: 0, y: rows.start, width: size, height: rows.count };
    this.gpu.submit((encoder) =>
      terrain.draw(encoder, { uniforms, textures: { earthDemTex: earthTexture } }, { views: [draft.levelView(0)], region }),
    );
  }

  publish(): void {
    const { draft } = this;
    if (!draft) return;
    const { earthTexture, earthRows, size } = this.config;
    this.gpu.submit((encoder) =>
      encoder.copyTextureToTexture({ texture: draft.raw }, { texture: earthTexture.raw, origin: [0, earthRows] }, [size, size]),
    );
    this.cancel();
  }

  cancel(): void {
    this.draft?.destroy();
    this.draft = null;
  }
}
