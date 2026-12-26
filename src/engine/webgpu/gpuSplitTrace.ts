import type { Frame, Region } from "../frame";
import type { UniformValues } from "../gl";
import { splitTraceShaderWithStats } from "../shaders/trace";
import { SPLIT_PASSES, type SplitPass } from "../shaders/trace/splitFrame";
import { planetShare } from "../splitTrace";
import { FullscreenPass, horizontalStrips } from "./fullscreenPass";
import type { GpuCameraShot, GpuCameraTrace } from "./gpuCameraTrace";
import type { GpuDevice } from "./gpuDevice";
import { ACCUMULATION_FORMAT, STATS_FORMAT } from "./gpuImageTarget";
import { GpuTexture } from "./gpuTexture";

/** Whole numbers, so that distances keep all their digits. */
const PACKED_FORMAT: GPUTextureFormat = "rgba32uint";
/** What the passes write for the later ones, by the name of the shader's input. */
const LAYER_FORMATS = {
  hitTex: PACKED_FORMAT,
  landTex: PACKED_FORMAT,
  globeTex: PACKED_FORMAT,
  airTex: PACKED_FORMAT,
  mirrorTex: PACKED_FORMAT,
  mirrorAirTex: PACKED_FORMAT,
  viewTex: STATS_FORMAT,
  /** Takes the second output of a pass where nobody reads it. */
  unread: STATS_FORMAT,
  /** Most views never show the planet's own picture, so it takes no memory until one does. */
  planetTex: ACCUMULATION_FORMAT,
} as const satisfies Readonly<Record<string, GPUTextureFormat>>;
type Layer = keyof typeof LAYER_FORMATS;
/** The inputs that every view of the land needs. */
const LAND_LAYERS = ["hitTex", "landTex", "globeTex", "airTex", "mirrorTex", "mirrorAirTex", "viewTex"] as const satisfies readonly Layer[];

const OUTPUT_FORMATS: Readonly<Record<SplitPass, readonly GPUTextureFormat[]>> = {
  hit: [PACKED_FORMAT],
  ground: [PACKED_FORMAT],
  water: [PACKED_FORMAT],
  globe: [PACKED_FORMAT],
  air: [PACKED_FORMAT, STATS_FORMAT],
  mirror: [PACKED_FORMAT],
  picture: [ACCUMULATION_FORMAT, STATS_FORMAT],
};

/**
 * A picture is drawn in bands of at most this height: the layers take over 100 bytes per pixel, but only for one band.
 * A tile of an export fits in one.
 */
const BAND_ROWS = 544;

/** A band of the picture and the textures that hold it. */
interface Band {
  readonly region: Region;
  /** The same band in the layers, which start at its lower left corner. */
  readonly inLayers: Region;
  readonly layers: Layers;
}

/** The layers for bands of one width. */
class Layers {
  private readonly textures = new Map<Layer, GpuTexture>();

  constructor(
    private readonly gpu: GpuDevice,
    readonly width: number,
  ) {}

  get(layer: Layer): GpuTexture {
    const known = this.textures.get(layer);
    if (known) return known;
    const texture = new GpuTexture(this.gpu, { label: `Trace layer ${layer}`, format: LAYER_FORMATS[layer], width: this.width, height: BAND_ROWS });
    this.textures.set(layer, texture);
    return texture;
  }

  view(layer: Layer): GPUTextureView {
    return this.get(layer).levelView(0);
  }

  has(layer: Layer): boolean {
    return this.textures.has(layer);
  }

  destroy(): void {
    for (const texture of this.textures.values()) texture.destroy();
  }
}

/** What differs from the shot's own inputs and outputs in one pass. */
interface PassStep {
  readonly outputs: readonly Layer[];
  readonly uniforms?: UniformValues;
}

/**
 * The camera pass as several small shaders that hand over what they found per pixel. They compile in a fraction of the
 * time of the single one and draw the same picture sooner. `splitTrace.ts` does the same for WebGL.
 */
export class GpuSplitTrace implements GpuCameraTrace {
  private readonly passes: Readonly<Record<SplitPass, FullscreenPass>>;
  private layers: Layers | null = null;

  /** `planet` belongs to the caller: views from space use it as well. */
  constructor(
    private readonly gpu: GpuDevice,
    private readonly planet: () => GpuCameraTrace,
    isSlowToCompile: boolean,
  ) {
    const build = (name: SplitPass) =>
      new FullscreenPass(gpu, { label: `Trace (${name})`, glsl: splitTraceShaderWithStats(name), formats: OUTPUT_FORMATS[name], isSlowToCompile });
    this.passes = Object.fromEntries(SPLIT_PASSES.map((name) => [name, build(name)])) as Record<SplitPass, FullscreenPass>;
  }

  get isReady(): boolean {
    // Every pass is asked, because that starts it.
    return Object.values(this.passes).filter((pass) => !pass.isReady).length === 0;
  }

  isReadyFor(frame: Frame): boolean {
    if (!this.isReady) return false;
    // Asked for in any case: a flight needs it soon, and by now it no longer slows down the other shaders.
    const isPlanetReady = this.planet().isReady;
    return isPlanetReady || planetShare(frame) === 0;
  }

  draw(encoder: GPUCommandEncoder, shot: GpuCameraShot): void {
    const { width, height, region = { x: 0, y: 0, width, height } } = shot;
    const layers = this.layersFor(region.width);
    for (const strip of horizontalStrips(region, BAND_ROWS)) {
      this.drawBand(encoder, shot, { region: strip, inLayers: { ...strip, x: 0, y: 0 }, layers });
    }
  }

  releaseTextures(): void {
    this.layers?.destroy();
    this.layers = null;
  }

  private layersFor(width: number): Layers {
    if (this.layers?.width !== width) {
      this.releaseTextures();
      this.layers = new Layers(this.gpu, width);
    }
    return this.layers!;
  }

  private drawBand(encoder: GPUCommandEncoder, shot: GpuCameraShot, band: Band): void {
    const share = planetShare(shot.frame);
    if (share > 0) this.drawPlanet(encoder, shot, { band, statistics: share < 1 ? "unread" : "viewTex" });
    if (share < 1) this.drawLand(encoder, shot, band);
    const { inputs, views } = shot;
    this.passes.picture.draw(
      encoder,
      {
        uniforms: { ...inputs.uniforms, layerOrigin: [band.region.x, band.region.y] },
        textures: { ...inputs.textures, ...this.layerInputs(shot, band.layers) },
      },
      { views, region: band.region },
    );
  }

  /** The camera's rays first, then those that water and wet rock mirror. */
  private drawLand(encoder: GPUCommandEncoder, shot: GpuCameraShot, band: Band): void {
    const step = (name: SplitPass, pass: PassStep) => this.drawPass(encoder, shot, { ...pass, band, name });
    const drawRays = (airOutputs: readonly Layer[], uniforms: UniformValues) => {
      step("hit", { outputs: ["hitTex"], uniforms });
      step("ground", { outputs: ["landTex"], uniforms });
      step("water", { outputs: ["landTex"], uniforms });
      step("globe", { outputs: ["globeTex"], uniforms });
      step("air", { outputs: airOutputs, uniforms });
    };
    drawRays(["airTex", "viewTex"], { isMirrorPass: 0 });
    step("mirror", { outputs: ["mirrorTex"], uniforms: { isMirrorPass: 0 } });
    drawRays(["mirrorAirTex", "unread"], { isMirrorPass: 1 });
  }

  private drawPass(encoder: GPUCommandEncoder, shot: GpuCameraShot, { name, band, outputs, uniforms }: PassStep & { readonly name: SplitPass; readonly band: Band }): void {
    const { layers, region, inLayers } = band;
    const { inputs } = shot;
    // WebGPU refuses an input that is also the output, even if the shader never reads it.
    const standIns: Readonly<Record<string, GpuTexture>> = name === "mirror" ? { mirrorTex: layers.get("hitTex") } : {};
    this.passes[name].draw(
      encoder,
      {
        uniforms: { ...inputs.uniforms, ...uniforms, tileOrigin: this.originOf(shot, region), layerOrigin: [region.x, region.y] },
        textures: { ...inputs.textures, ...this.layerInputs(shot, layers), ...standIns },
      },
      { views: outputs.map((layer) => layers.view(layer)), region: inLayers, drawsOver: name === "water" },
    );
  }

  private drawPlanet(encoder: GPUCommandEncoder, shot: GpuCameraShot, { band, statistics }: { readonly band: Band; readonly statistics: Layer }): void {
    const { layers, region, inLayers } = band;
    const uniforms = { ...shot.inputs.uniforms, tileOrigin: this.originOf(shot, region), adaptive: 0, blend: 0 };
    this.planet().draw(encoder, {
      ...shot,
      inputs: { ...shot.inputs, uniforms },
      views: [layers.view("planetTex"), layers.view(statistics)],
      region: inLayers,
    });
  }

  /** Where in the whole picture a band starts. */
  private originOf({ inputs }: GpuCameraShot, { x, y }: Region): readonly [number, number] {
    const [tileX, tileY] = inputs.uniforms.tileOrigin as readonly [number, number];
    return [tileX + x, tileY + y];
  }

  private layerInputs({ inputs }: GpuCameraShot, layers: Layers): Readonly<Record<string, GpuTexture>> {
    const land = Object.fromEntries(LAND_LAYERS.map((layer) => [layer, layers.get(layer)]));
    return { ...land, planetTex: layers.has("planetTex") ? layers.get("planetTex") : inputs.textures.blueNoiseTex! };
  }
}
