import { terrainHeightmapSize, TILE_KM } from "../bakeLayout";
import type { DeviceClass } from "../capabilities";
import type { WaterFields } from "../hydrology";
import type { ResolvedScene } from "../settings";
import type { TerrainTextures } from "../terrainBake";
import { VALLEY_FLOOR_SIZE, valleyFloorFromMinima } from "../valleyFloor";
import type { BakePasses } from "./bakePasses";
import { horizontalStrips, wholeOf } from "./fullscreenPass";
import type { GpuDevice } from "./gpuDevice";
import { GpuTexture } from "./gpuTexture";
import type { ImageCopier } from "./imageCopier";
import { ReliefBake, type ReliefInputs } from "./reliefBake";

const BAKE_STRIP_ROWS = 256;
const COAST_LAYERS = 2;

export interface GpuTerrainConfig extends ReliefInputs {
  readonly deviceClass: DeviceClass;
  readonly passes: BakePasses;
  readonly copier: ImageCopier;
}

/** WebGPU terrain textures. */
export class GpuTerrainTextures implements TerrainTextures {
  readonly size: number;
  private readonly height: GpuTexture;
  private readonly surface: GpuTexture;
  private readonly shadow: GpuTexture;
  private readonly flow: GpuTexture;
  private readonly coast: GpuTexture;
  private readonly valleyFloor: GpuTexture;
  private readonly relief: ReliefBake;

  constructor(
    private readonly gpu: GpuDevice,
    private readonly config: GpuTerrainConfig,
  ) {
    const size = terrainHeightmapSize(config.deviceClass);
    this.size = size;
    const create = (label: string, format: GPUTextureFormat, edge: number, extra: { mipmaps?: boolean; layers?: number; usage?: number } = {}) =>
      new GpuTexture(gpu, {
        label,
        format,
        width: edge,
        height: edge,
        wrapX: "repeat",
        wrapY: "repeat",
        shape: extra.layers ? "2d-array" : "2d",
        ...extra,
      });
    const upload = GPUTextureUsage.COPY_DST;
    this.height = create("Height", "rg32float", size, { mipmaps: true, usage: upload });
    this.flow = create("Flow", "rgba16float", size / 2, { mipmaps: true });
    this.coast = create("Coast", "rgba32float", size / 4, { layers: COAST_LAYERS, usage: upload });
    this.surface = create("Surface", "rgba16float", size);
    this.shadow = create("Sun shadow", "r8unorm", size);
    this.valleyFloor = create("Valley floor", "rg32float", VALLEY_FLOOR_SIZE, { usage: upload });
    this.relief = new ReliefBake(gpu, { ...config, size });
  }

  /** The baked textures by the names the shaders use. */
  get inputs() {
    return {
      heightTex: this.height,
      surfaceTex: this.surface,
      shadowTex: this.shadow,
      flowTex: this.flow,
      coastTex: this.coast,
      valleyFloorTex: this.valleyFloor,
    };
  }

  stepRelief(scene: ResolvedScene): Float32Array | null {
    return this.relief.step(scene);
  }

  install(fields: WaterFields): void {
    const { gpu, size } = this;
    const { copier, passes } = this.config;
    this.height.write(gpu, fields.heights);
    this.coast.write(gpu, fields.coast, { layers: COAST_LAYERS });
    this.valleyFloor.write(gpu, valleyFloorFromMinima(fields.minima));
    // Uploading needs full floats; the camera pass reads half floats, which filter faster.
    const fullFlow = new GpuTexture(gpu, {
      label: "Flow upload",
      format: "rgba32float",
      width: this.flow.width,
      height: this.flow.height,
      usage: GPUTextureUsage.COPY_DST,
    });
    fullFlow.write(gpu, fields.flow);
    gpu.submit((encoder) => {
      copier.copy(encoder, fullFlow.view, { view: this.flow.levelView(0), format: this.flow.format, width: this.flow.width, height: this.flow.height });
      copier.buildMipmaps(encoder, this.flow);
      // The coarse levels hold the height smoothed over a few texels: rock beds follow that, not the texel-scale ripple.
      copier.buildMipmaps(encoder, this.height);
    });
    fullFlow.destroy();
    const inputs = { uniforms: { texelKm: TILE_KM / size }, textures: { heightTex: this.height } };
    this.drawInStrips(this.surface, (encoder, region, view) => passes.surface.draw(encoder, inputs, { views: [view], region }));
  }

  bakeSunShadow(scene: ResolvedScene, peakKm: number): void {
    const { size } = this;
    const inputs = {
      uniforms: { sunDir: scene.sunDir, tileSize: TILE_KM, maxHeight: peakKm, texSize: [size, size] },
      textures: { heightTex: this.height },
    };
    this.drawInStrips(this.shadow, (encoder, region, view) => this.config.passes.shadow.draw(encoder, inputs, { views: [view], region }));
  }

  cancel(): void {
    this.relief.cancel();
  }

  dispose(): void {
    this.cancel();
    for (const texture of Object.values(this.inputs)) texture.destroy();
  }

  private drawInStrips(
    target: GpuTexture,
    draw: (encoder: GPUCommandEncoder, region: { x: number; y: number; width: number; height: number }, view: GPUTextureView) => void,
  ): void {
    const view = target.levelView(0);
    for (const region of horizontalStrips(wholeOf(this.size), BAKE_STRIP_ROWS)) {
      this.gpu.submit((encoder) => draw(encoder, region, view));
    }
  }
}
