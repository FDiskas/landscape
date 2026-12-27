import { detectDeviceClass, isHeadsetBrowser, readDebugFlags, type DeviceClass, type GpuCapabilities } from "../capabilities";
import type { CrownModel } from "../catalog";
import type { EarthDem } from "../earthDem";
import { showsPatch, type Frame } from "../frame";
import {
  cameraUniforms,
  environmentUniforms,
  finishUniforms,
  flipRows,
  imageUniforms,
  sampleSequenceUniforms,
  subpixelOffset,
  starUniforms,
  tileFinishUniforms,
} from "../frameUniforms";
import { GpuAllocationError } from "../gl";
import type { AccumulateOptions, GpuFence, ImageTarget, LandscapeRenderer, PresentMode, StreamingSupport, TileResolveSpec } from "../landscapeRenderer";
import { SceneRenderer } from "../sceneRenderer";
import type { ResolvedScene } from "../settings";
import { BLUE_NOISE_BASE64, BLUE_NOISE_SIZE } from "../shaders/blueNoiseTable";
import { FINISH } from "../shaders/finish";
import { traceShaderWithStats } from "../shaders/trace";
import { StarMapLoader } from "../starMap";
import { earthTextureRows, needsRegionMap, regionMapSize, RegionRelief } from "../regionRelief";
import { isPlanetView, TraceChoice, type TraceScope } from "../traceChoice";
import { TerrainBake } from "../terrainBake";
import { TREE_ATLAS_TILES, treeAtlasDimensions, type TreeAtlasDimensions } from "../treeAtlas";
import { createBakePasses, type BakePasses } from "./bakePasses";
import { FullscreenPass, type PassInputs } from "./fullscreenPass";
import { GpuSingleTrace, type GpuCameraTrace } from "./gpuCameraTrace";
import { GpuDevice } from "./gpuDevice";
import { ACCUMULATION_FORMAT, DISPLAY_FORMAT, GLOW_LOD_SHIFT, GpuImageTarget, STATS_FORMAT, type GpuImageTargetOptions } from "./gpuImageTarget";
import { GpuRegionTextures } from "./gpuRegionTextures";
import { GpuSplitTrace } from "./gpuSplitTrace";
import { GpuStarCubes } from "./gpuStarCubes";
import { GpuTerrainTextures } from "./gpuTerrain";
import { GpuTexture } from "./gpuTexture";
import { GpuVrRendering } from "./gpuVrRendering";
import { ImageCopier } from "./imageCopier";
import { planView, type PlanView } from "../planView";
import { LiveView } from "./liveView";
import { readTexture } from "./readback";
import { GpuCloudShadow, GpuTreeGrid, GpuWavePatch } from "./scenePatches";
import { VolumeBake } from "./volumeBake";

const NOISE_SIZE = 128;
const STARTUP_SLICES: Readonly<Record<DeviceClass, number>> = { desktop: 32, mobile: 8 };

interface SceneRequest {
  readonly image: ImageTarget;
  readonly options: AccumulateOptions;
  /** The directions that the rays take, seen from above; null for all of them. */
  readonly view: PlanView | null;
}

/** What the WebGPU engine draws with and into. */
export interface WebGpuSetup {
  readonly canvas: HTMLCanvasElement;
  readonly earthDem: EarthDem;
  /** Draws the camera pass with several small shaders where it can, instead of a single large one. */
  readonly splitsTrace: boolean;
}

/** A fence that flips once the GPU has finished everything submitted before it. */
interface SubmittedWork {
  done: boolean;
}

function uploadBlueNoise(gpu: GpuDevice): GpuTexture {
  const texture = new GpuTexture(gpu, {
    label: "Blue noise",
    format: "r8unorm",
    width: BLUE_NOISE_SIZE,
    height: BLUE_NOISE_SIZE,
    wrapX: "repeat",
    wrapY: "repeat",
    usage: GPUTextureUsage.COPY_DST,
  });
  texture.write(gpu, Uint8Array.from(atob(BLUE_NOISE_BASE64), (character) => character.charCodeAt(0)));
  return texture;
}

function uploadEarthDem(gpu: GpuDevice, dem: EarthDem, rows: number): GpuTexture {
  const texture = new GpuTexture(gpu, {
    label: "Earth elevation",
    format: "rg32float",
    width: dem.width,
    height: rows,
    wrapX: "repeat",
    usage: GPUTextureUsage.COPY_DST,
  });
  texture.write(gpu, dem.gpuData, { rows: dem.height });
  return texture;
}

/**
 * The WebGPU engine. Runs the same shaders as the WebGL 2 one, translated to WGSL, and keeps the
 * running average in full floats.
 */
export class WebGpuRenderer extends SceneRenderer<GpuTexture> implements LandscapeRenderer {
  readonly backend = "webgpu";
  readonly streaming: StreamingSupport = { afterWork: () => this.gpu.device.queue.onSubmittedWorkDone().then(undefined, () => undefined) };
  readonly vr: GpuVrRendering;
  readonly capabilities: GpuCapabilities;
  onStarMapReady: (() => void) | null = null;
  protected readonly terrain: TerrainBake;
  protected readonly starMap: StarMapLoader<GpuTexture>;
  private readonly copier: ImageCopier;
  private readonly passes: BakePasses;
  private readonly finish: FullscreenPass;
  private readonly liveView: LiveView;
  private readonly trace: TraceChoice<GpuCameraTrace>;
  private readonly canvas: HTMLCanvasElement;
  private readonly splitsTrace: boolean;
  private planetTrace: GpuCameraTrace | null = null;
  private readonly terrainTextures: GpuTerrainTextures;
  private readonly noise: GpuTexture;
  private readonly noiseBake: VolumeBake;
  private readonly trees: GpuTexture;
  private readonly treeBake: VolumeBake;
  private readonly treeTiles: TreeAtlasDimensions;
  private readonly blueNoise: GpuTexture;
  private readonly earthDemTexture: GpuTexture;
  protected readonly region: RegionRelief;
  private readonly waves: GpuWavePatch;
  private readonly treeGrid: GpuTreeGrid;
  private readonly cloudShadow: GpuCloudShadow;
  private readonly starCubes: GpuStarCubes;
  private readonly canvasFormat: GPUTextureFormat;
  /** The finished picture: the canvas forgets its own once it has been shown. */
  private display: GpuTexture | null = null;
  private readonly simulateStillMemoryFailure: boolean;
  /** Whether the moving view was last drawn with the simple shader. */
  private showsDraft = false;
  private disposed = false;

  constructor(
    private readonly gpu: GpuDevice,
    { canvas, earthDem, splitsTrace }: WebGpuSetup,
  ) {
    super(earthDem);
    this.canvas = canvas;
    this.splitsTrace = splitsTrace;
    const flags = readDebugFlags();
    const deviceClass = detectDeviceClass();
    this.simulateStillMemoryFailure = flags.simulateStillMemoryFailure;
    this.capabilities = {
      backend: "webgpu",
      accumulation: "rgba32f",
      accumulationForced: false,
      probes: [],
      extensions: Object.fromEntries([...gpu.device.features].map((feature) => [feature, true])),
      gpu: gpu.name,
      deviceClass,
      simulateStillMemoryFailure: flags.simulateStillMemoryFailure,
    };
    this.trace = new TraceChoice({
      build: (scope, crowns) => this.buildTrace(scope, crowns),
      isReady: (trace) => trace.isReady,
      compilesAhead: this.compilesAhead,
    });
    this.copier = new ImageCopier(gpu);
    this.passes = createBakePasses(gpu);
    this.finish = new FullscreenPass(gpu, { label: "Finish", glsl: FINISH, formats: [DISPLAY_FORMAT] });

    this.liveView = new LiveView(gpu);

    this.noise = new GpuTexture(gpu, {
      label: "Noise volume",
      format: "rgba8unorm",
      shape: "3d",
      width: NOISE_SIZE,
      height: NOISE_SIZE,
      layers: NOISE_SIZE,
      mipmaps: true,
      wrapX: "repeat",
      wrapY: "repeat",
      usage: GPUTextureUsage.STORAGE_BINDING,
    });
    this.noiseBake = new VolumeBake(gpu, this.copier, {
      volume: this.noise,
      depth: NOISE_SIZE,
      pass: this.passes.noise,
      uniforms: { volumeSize: NOISE_SIZE },
    });
    this.treeTiles = treeAtlasDimensions(deviceClass);
    const { width, height, depth, tileWidth, tileHeight, tileDepth } = this.treeTiles;
    this.trees = new GpuTexture(gpu, { label: "Tree volume", format: "rgba8unorm", shape: "3d", width, height, layers: depth });
    this.treeBake = new VolumeBake(gpu, this.copier, {
      volume: this.trees,
      depth,
      pass: this.passes.tree,
      uniforms: { tileSize: [tileWidth, tileHeight, tileDepth], tileCount: TREE_ATLAS_TILES },
    });

    this.blueNoise = uploadBlueNoise(gpu);
    this.earthDemTexture = uploadEarthDem(gpu, earthDem, earthTextureRows(earthDem.height, deviceClass));
    this.region = new RegionRelief(
      new GpuRegionTextures(gpu, {
        terrain: this.passes.terrain,
        earthTexture: this.earthDemTexture,
        earthRows: earthDem.height,
        size: regionMapSize(deviceClass),
      }),
      deviceClass,
    );
    this.terrainTextures = new GpuTerrainTextures(gpu, {
      deviceClass,
      passes: this.passes,
      copier: this.copier,
      earthDem: this.earthDemTexture,
    });
    this.terrain = new TerrainBake(this.terrainTextures);
    this.waves = new GpuWavePatch(gpu, this.passes, deviceClass);
    this.treeGrid = new GpuTreeGrid(gpu, this.passes.treeGrid, this.copier);
    this.cloudShadow = new GpuCloudShadow(gpu, this.passes.cloudShadow, deviceClass);
    this.starCubes = new GpuStarCubes(gpu, this.copier);
    this.starMap = new StarMapLoader(this.starCubes, {
      deviceClass,
      maxTextureSize: this.maxImageSize,
      hasRoomForMap: !isHeadsetBrowser(),
      onReady: () => this.onStarMapReady?.(),
    });

    this.vr = new GpuVrRendering({
      gpu,
      deviceClass,
      fences: this,
      scene: {
        isReady: (frame) => this.isReady(frame),
        eye: (frame) => this.basis(frame).eye,
        findTrace: (frame) => this.findTrace(frame),
        inputs: (frame, image, options) => this.sceneInputs(frame, { image, options, view: null }),
      },
    });

    const context = this.canvasContext;
    this.canvasFormat = navigator.gpu.getPreferredCanvasFormat();
    context.configure({ device: gpu.device, format: this.canvasFormat, alphaMode: "opaque" });
  }

  private buildTrace(scope: TraceScope, crowns: CrownModel): GpuCameraTrace {
    if (scope === "planet") return this.sharedPlanetTrace();
    // The passes of a split trace do not hand over the foliage that a ray gathers in volume crowns.
    if (scope === "everything" && crowns === "solid" && this.splitsTrace) {
      return new GpuSplitTrace(this.gpu, () => this.sharedPlanetTrace(), this.compilesAhead);
    }
    return this.buildSingleTrace(scope, crowns);
  }

  private sharedPlanetTrace(): GpuCameraTrace {
    return (this.planetTrace ??= this.buildSingleTrace("planet", "solid"));
  }

  private buildSingleTrace(scope: TraceScope, crowns: CrownModel): GpuCameraTrace {
    return new GpuSingleTrace(
      new FullscreenPass(this.gpu, {
        label: `Trace (${scope})`,
        glsl: traceShaderWithStats(crowns, scope),
        formats: [ACCUMULATION_FORMAT, STATS_FORMAT],
        isSlowToCompile: this.compilesAhead,
      }),
    );
  }

  /** The camera shaders in full detail; null while one that this view needs compiles. */
  private findTrace(frame: Frame): GpuCameraTrace | null {
    const trace = this.trace.find(frame);
    return trace?.isReadyFor(frame) ? trace : null;
  }

  get onContextLost(): (() => void) | null {
    return this.gpu.onLost;
  }

  set onContextLost(listener: (() => void) | null) {
    this.gpu.onLost = listener;
  }

  get isContextLost(): boolean {
    return this.gpu.isLost;
  }

  get maxImageSize(): number {
    return this.gpu.device.limits.maxTextureDimension2D;
  }

  private get canvasContext(): GPUCanvasContext {
    const context = this.canvas.getContext("webgpu") as GPUCanvasContext | null;
    if (!context) throw new Error("This canvas cannot show WebGPU.");
    return context;
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.vr.dispose();
    this.terrain.dispose();
    this.starMap.dispose();
    this.region.dispose();
    this.liveView.release();
    for (const trace of this.trace.programs) trace.releaseTextures();
    this.waves.dispose();
    this.treeGrid.dispose();
    this.cloudShadow.dispose();
    for (const texture of [this.noise, this.trees, this.blueNoise, this.earthDemTexture, this.display]) texture?.destroy();
    this.gpu.dispose();
  }

  protected startUpSteps(frame: Frame): readonly (() => boolean)[] {
    this.gpu.throwIfFailed();
    const { noise, tree, terrain, ...ground } = this.passes;
    const isReady = (pass: { readonly isReady: boolean }) => () => pass.isReady;
    const slices = STARTUP_SLICES[this.capabilities.deviceClass];
    const always = [isReady(noise), () => this.noiseBake.step(slices), isReady(this.finish), isReady(this.starCubes), isReady(this.liveView)];
    const canTrace = () => this.findTrace(frame) !== null;
    if (isPlanetView(frame) && !this.compilesAhead) {
      return [...always, ...(needsRegionMap(frame.camera.altitude) ? [isReady(terrain)] : []), canTrace];
    }
    // The largest shader comes last where they compile one by one, so that the land can be made meanwhile.
    const trees = () => this.noiseBake.isReady && this.treeBake.step(slices);
    return [...always, isReady(terrain), ...Object.values(ground).map(isReady), isReady(tree), trees, canTrace];
  }

  protected override canDraft(frame: Frame): boolean {
    return this.findTrace(frame) === null && this.trace.findDraft(frame) !== null;
  }

  get canPrepare(): boolean {
    return Object.values(this.passes).every((pass) => pass.isReady);
  }

  prepare(scene: ResolvedScene, purpose?: "preview"): boolean {
    this.gpu.throwIfFailed();
    if (!this.terrain.prepare(scene, purpose)) return false;
    this.hasBakedTerrain = true;
    return true;
  }

  createTarget(width: number, height: number): GpuImageTarget {
    return new GpuImageTarget(this.gpu, { width, height, glow: true });
  }

  createStillTarget(width: number, height: number): GpuImageTarget {
    return this.createStill({ width, height, glow: true, readback: { width, height } });
  }

  createGuideTarget(width: number, height: number): GpuImageTarget {
    return new GpuImageTarget(this.gpu, { width, height, glow: true });
  }

  createTileStillTarget(tileWidth: number, tileHeight: number, pad: number): GpuImageTarget {
    return this.createStill({
      width: tileWidth + pad * 2,
      height: tileHeight + pad * 2,
      readback: { width: tileWidth, height: tileHeight },
    });
  }

  private createStill(options: GpuImageTargetOptions): GpuImageTarget {
    if (this.simulateStillMemoryFailure) throw new GpuAllocationError(0, 0, "Simulated: no graphics memory for a still.");
    return new GpuImageTarget(this.gpu, options);
  }

  disposeTarget(target: GpuImageTarget): void {
    target.destroy();
  }

  accumulate(target: GpuImageTarget, frame: Frame, options: AccumulateOptions): void {
    if (showsPatch(frame) && !this.prepare(frame.scene)) {
      throw new Error("Terrain bake is still in progress");
    }
    const { samples } = target;
    const { draft = false } = options;
    const trace = draft ? this.trace.findDraft(frame) : this.findTrace(frame);
    if (!trace) throw new Error("The camera shader is still compiling");
    this.keepDraftsApart(draft);
    const [width, height] = options.fullResolution ?? [target.width, target.height];
    const scene = this.sceneInputs(frame, { image: target, options, view: planView(this.basis(frame), width / height) });
    this.gpu.submit((encoder) => {
      trace.draw(encoder, {
        frame,
        width: target.width,
        height: target.height,
        inputs: {
          uniforms: {
            ...scene.uniforms,
            adaptive: options.adaptive ? 1 : 0,
            accumQuantized: 0,
            blend: samples / (samples + 1),
          },
          textures: { ...scene.textures, history: target.latest.light, statsTex: target.latest.stats },
        },
        views: [target.next.light.levelView(0), target.next.stats.levelView(0)],
        region: options.region,
      });
    });
    if (!options.region) this.completeSample(target);
  }

  /** A picture in full detail must not build on a simple one, nor the other way round. */
  private keepDraftsApart(draft: boolean): void {
    if (draft !== this.showsDraft) this.liveView.release();
    this.showsDraft = draft;
  }

  /** Brings the patches around the camera up to date and gathers everything the camera pass reads. */
  private sceneInputs(frame: Frame, { image, options, view }: SceneRequest): PassInputs {
    const environment: PassInputs = {
      uniforms: {
        ...environmentUniforms(frame, this.terrain.peakHeight),
        ...(options.live ? this.region.advance(frame) : this.region.complete(frame)),
      },
      textures: { ...this.terrainTextures.inputs, noiseTex: this.noise, earthDemTex: this.earthDemTexture },
    };
    const waterDetail = this.waterDetailFor(options);
    const waves = this.waves.prepare(frame, environment, { detail: waterDetail, view });
    const trees = this.treeGrid.prepare(frame, environment, this.terrain.peakHeight > frame.scene.waterLevel);
    const shade = this.cloudShadow.prepare(frame, environment);
    const stars = this.starsFor(image, frame, options);
    const { tileWidth, tileHeight, tileDepth } = this.treeTiles;
    return {
      uniforms: {
        ...environment.uniforms,
        ...waves.uniforms,
        ...trees.uniforms,
        ...starUniforms(frame, stars),
        ...sampleSequenceUniforms(options.live ? this.liveView.frameNumber : image.samples),
        ...cameraUniforms(this.basis(frame), frame.camera.altitude),
        ...imageUniforms(image, options),
        treeTileSize: [tileWidth, tileHeight, tileDepth],
        waterDetail,
        quality: options.quality,
      },
      textures: {
        ...environment.textures,
        ...waves.textures,
        ...trees.textures,
        ...shade.textures,
        treeTex: this.trees,
        blueNoiseTex: this.blueNoise,
        starMapTex: stars.texture,
      },
    };
  }

  completeSample(target: GpuImageTarget): void {
    target.samples += 1;
  }

  finalizeGuide(guide: GpuImageTarget): void {
    this.gpu.submit((encoder) => this.buildGlow(encoder, guide.latest.light, guide));
  }

  private buildGlow(encoder: GPUCommandEncoder, picture: GpuTexture, { glow }: GpuImageTarget): GpuTexture {
    if (!glow) throw new Error("This target has no glow pyramid.");
    this.copier.copy(encoder, picture.view, { view: glow.levelView(0), format: glow.format, width: glow.width, height: glow.height });
    this.copier.buildMipmaps(encoder, glow);
    return glow;
  }

  present(target: GpuImageTarget, frame: Frame, mode: PresentMode): void {
    const { width, height } = this.canvas;
    if (this.display?.width !== width || this.display.height !== height) {
      this.display?.destroy();
      this.display = new GpuTexture(this.gpu, { label: "Display", format: DISPLAY_FORMAT, width, height });
    }
    const { display } = this;
    const fade = this.fadeShare(frame, mode);
    this.gpu.submit((encoder) => {
      const picture = mode === "live" ? this.advanceLiveView(encoder, target, { frame, fade }) : this.stillPicture(encoder, target, frame);
      this.drawFinish(encoder, frame, { picture, target, output: display });
      this.showDisplay(encoder, display);
    });
  }

  private advanceLiveView(encoder: GPUCommandEncoder, target: GpuImageTarget, { frame, fade }: { readonly frame: Frame; readonly fade: number | null }): GpuTexture {
    const subpixel = subpixelOffset(this.liveView.frameNumber);
    return this.liveView.advance(encoder, frame, { traced: target.latest, basis: this.basis(frame), subpixel, canvas: this.canvas, fade });
  }

  /** The average, helped by the moving view that came before it while it has few samples. */
  private stillPicture(encoder: GPUCommandEncoder, target: GpuImageTarget, frame: Frame): GpuTexture {
    return this.liveView.handOver(encoder, target, { frame, basis: this.basis(frame) }) ?? target.latest.light;
  }

  private drawFinish(
    encoder: GPUCommandEncoder,
    frame: Frame,
    { picture, target, output }: { readonly picture: GpuTexture; readonly target: GpuImageTarget; readonly output: GpuTexture },
  ): void {
    const uniforms = finishUniforms(frame, this.basis(frame), { source: target, width: output.width, height: output.height });
    this.finish.draw(
      encoder,
      {
        uniforms: { ...uniforms, guideLodShift: GLOW_LOD_SHIFT, accumQuantized: 0 },
        textures: { image: picture, guideTex: this.buildGlow(encoder, picture, target), blueNoiseTex: this.blueNoise },
      },
      { views: [output.levelView(0)] },
    );
  }

  private showDisplay(encoder: GPUCommandEncoder, display: GpuTexture): void {
    this.copier.copy(encoder, display.view, {
      view: this.canvasContext.getCurrentTexture().createView(),
      format: this.canvasFormat,
      width: display.width,
      height: display.height,
      flipped: true,
    });
  }

  async resolveAndReadTile(
    tile: GpuImageTarget,
    guide: GpuImageTarget,
    frame: Frame,
    spec: TileResolveSpec,
  ): Promise<Uint8ClampedArray> {
    const { readback } = tile;
    if (!readback || !guide.glow) throw new Error("resolveAndReadTile needs a tile target and a finished guide.");
    const { glow } = guide;
    const uniforms = tileFinishUniforms(frame, this.basis(frame), { spec, guideHeight: guide.height });
    this.gpu.submit((encoder) =>
      this.finish.draw(
        encoder,
        {
          uniforms: { ...uniforms, guideLodShift: Number(uniforms.guideLodShift) + GLOW_LOD_SHIFT, accumQuantized: 0 },
          textures: { image: tile.latest.light, guideTex: glow, blueNoiseTex: this.blueNoise },
        },
        { views: [readback.levelView(0)] },
      ),
    );
    const picture = new Uint8Array(await readTexture(this.gpu, readback));
    // Edge tiles fill only the lower-left part of the readback.
    const rowBytes = spec.tileWidth * 4;
    const pixels = new Uint8Array(rowBytes * spec.tileHeight);
    for (let y = 0; y < spec.tileHeight; y++) {
      const start = y * readback.width * 4;
      pixels.set(picture.subarray(start, start + rowBytes), y * rowBytes);
    }
    return flipRows(pixels, spec.tileWidth, spec.tileHeight);
  }

  async readImage(target: GpuImageTarget, frame: Frame): Promise<ImageData> {
    const { readback } = target;
    if (!readback) throw new Error("readImage needs a target made by createStillTarget.");
    this.gpu.submit((encoder) => this.drawFinish(encoder, frame, { picture: target.latest.light, target, output: readback }));
    const pixels = new Uint8Array(await readTexture(this.gpu, readback));
    return new ImageData(flipRows(pixels, target.width, target.height), target.width, target.height);
  }

  readCanvas(): ImageData {
    const { width, height } = this.canvas;
    const picture = new OffscreenCanvas(width, height);
    const context = picture.getContext("2d");
    if (!context) throw new Error("Cannot read the view on screen.");
    const { display } = this;
    if (display?.width === width && display.height === height) {
      this.gpu.submit((encoder) => this.showDisplay(encoder, display));
      context.drawImage(this.canvas, 0, 0);
    }
    return context.getImageData(0, 0, width, height);
  }

  releaseTransientCaches(): void {
    this.liveView.release();
    this.waves.release();
    this.treeGrid.release();
    for (const trace of this.trace.programs) trace.releaseTextures();
  }

  createFence(): GpuFence | null {
    if (this.isContextLost) return null;
    const work: SubmittedWork = { done: false };
    const finish = () => {
      work.done = true;
    };
    void this.streaming.afterWork().then(finish);
    return work;
  }

  isFenceDone(fence: GpuFence): boolean {
    this.gpu.throwIfFailed();
    return (fence as SubmittedWork).done;
  }

  deleteFence(): void {
    // A finished promise needs no cleanup.
  }
}

/** Null when this browser or GPU cannot run the WebGPU engine. */
export async function createWebGpuRenderer(setup: WebGpuSetup): Promise<LandscapeRenderer | null> {
  const gpu = await GpuDevice.request();
  if (!gpu) return null;
  try {
    return new WebGpuRenderer(gpu, setup);
  } catch (problem) {
    gpu.dispose();
    throw problem;
  }
}
