import { AccumulationTargets, type AccumulationTarget } from "./accumulationTarget";
import { UNIT } from "./bakeLayout";
import { SingleTrace, type CameraTrace } from "./cameraTrace";
import { GpuCapabilityError, isHeadsetBrowser, probeCapabilities, type WebGlCapabilities } from "./capabilities";
import { CloudShadowMap } from "./cloudShadowMap";
import { uploadEarthDemTexture, type EarthDem } from "./earthDem";
import { showsPatch, type Frame } from "./frame";
import {
  cameraUniforms,
  environmentUniforms,
  finishUniforms,
  flipRows,
  imageUniforms,
  sampleSequenceUniforms,
  starUniforms,
  tileFinishUniforms,
} from "./frameUniforms";
import {
  bindTexture,
  createProgram,
  drawFullscreenTriangle,
  GpuContextLostError,
  type ShaderProgram,
  type UniformValues,
} from "./gl";
import { GlStarCubes } from "./glStarCubes";
import { GlTerrainTextures, type TerrainPrograms } from "./glTerrain";
import type { AccumulateOptions, GpuFence, ImageTarget, LandscapeRenderer, PresentMode, TileResolveSpec } from "./landscapeRenderer";
import { NoiseVolumeBaker, uploadBlueNoiseTable } from "./noiseTextures";
import { SceneRenderer } from "./sceneRenderer";
import { needsSplitTrace, SplitTrace } from "./splitTrace";
import type { ResolvedScene } from "./settings";
import { StarMapLoader } from "./starMap";
import {
  BAKE_NOISE_VOLUME,
  BAKE_PROBE,
  BAKE_SHADOW,
  BAKE_SURFACE,
  BAKE_TALUS,
  BAKE_TERRAIN,
  EROSION_FLOW,
  EROSION_RESOLVE,
  EROSION_SEED,
  EROSION_STEP,
} from "./shaders/bake";
import { BAKE_TREE_VOLUME } from "./shaders/bakeTree";
import { FINISH } from "./shaders/finish";
import { BLOCK_SIZE, REFINEMENT, WARMUP_SAMPLES } from "./shaders/refinement";
import { WavePatch } from "./wavePatch";
import { CLOUD_SHADOW_PASS, SHORE_PASS, TREE_GRID_PASS, WAVE_PASS, traceShader } from "./shaders/trace";
import { earthTextureRows, needsRegionMap, regionMapSize, RegionRelief } from "./regionRelief";
import { GlRegionTextures } from "./glRegionTextures";
import { isPlanetView, TraceChoice, type TraceScope } from "./traceChoice";
import type { CrownModel } from "./catalog";
import { TerrainBake } from "./terrainBake";
import { TreeGrid } from "./treeGrid";
import { TreeVolumeBaker } from "./treeTextures";
import { GlTileTracer } from "./vr/glTileTracer";
import { PanoramaRenderer } from "./vr/panoramaRenderer";

/** Ping-pong index: the texture a given sample writes. */
const slot = (sample: number) => (sample % 2) as 0 | 1;
/** Texture units of the environment that the bakes and the camera pass read. */
const ENVIRONMENT_UNITS = {
  heightTex: UNIT.height,
  flowTex: UNIT.flow,
  coastTex: UNIT.coast,
  noiseTex: UNIT.noise,
  earthDemTex: UNIT.earthDem,
} as const;
const DESKTOP_STARTUP_SLICES = 24;
const MOBILE_STARTUP_SLICES = 8;

interface Programs extends TerrainPrograms {
  readonly waves: ShaderProgram;
  readonly shore: ShaderProgram;
  readonly cloudShadow: ShaderProgram;
  readonly refinement: ShaderProgram;
  readonly noise: ShaderProgram;
  readonly tree: ShaderProgram;
  readonly treeGrid: ShaderProgram;
  readonly finish: ShaderProgram;
}

/** Share of each new picture while land changes. The one before stays where it was on the canvas, so a fast view would smear if more of it were kept. */
const FADE_SHARE = 0.3;

/**
 * Owns the WebGL 2 context. Bakes terrain and noise incrementally into textures,
 * adds jittered samples to accumulation targets, and resolves them through the lens
 * pass. Frees every GPU object in `dispose()`.
 */
export class WebGlRenderer extends SceneRenderer<WebGLTexture> implements LandscapeRenderer {
  readonly backend = "webgl2";
  private readonly programs: Programs;
  private readonly trace: TraceChoice<CameraTrace>;
  private planetTrace: CameraTrace | null = null;
  protected readonly terrain: TerrainBake;
  private readonly terrainTextures: GlTerrainTextures;
  private readonly waves: WavePatch;
  private readonly cloudShadow: CloudShadowMap;
  private readonly targets: AccumulationTargets;
  private readonly noiseBaker: NoiseVolumeBaker;
  private readonly treeGrid: TreeGrid;
  private readonly treeBaker: TreeVolumeBaker;
  private readonly blueNoiseTable: WebGLTexture;
  private readonly earthDemTexture: WebGLTexture;
  protected readonly region: RegionRelief;
  protected readonly starMap: StarMapLoader<WebGLTexture>;
  private readonly startupSliceBudget: number;
  onStarMapReady: (() => void) | null = null;
  /** WebGL reports a lost context as a canvas event, so nothing calls this here. */
  onContextLost: (() => void) | null = null;
  private disposed = false;

  readonly streaming = null;
  readonly vr: PanoramaRenderer | null;
  readonly capabilities: WebGlCapabilities;

  private constructor(
    private readonly gl: WebGL2RenderingContext,
    earthDem: EarthDem,
  ) {
    super(earthDem);
    this.capabilities = probeCapabilities(gl);
    gl.disable(gl.DITHER);
    this.startupSliceBudget =
      this.capabilities.deviceClass === "mobile" ? MOBILE_STARTUP_SLICES : DESKTOP_STARTUP_SLICES;
    this.programs = {
      terrain: createProgram(gl, BAKE_TERRAIN, "Terrain"),
      erosionFlow: createProgram(gl, EROSION_FLOW, "Erosion flow"),
      erosionStep: createProgram(gl, EROSION_STEP, "Erosion step"),
      erosionSeed: createProgram(gl, EROSION_SEED, "Erosion seed"),
      erosionResolve: createProgram(gl, EROSION_RESOLVE, "Erosion resolve"),
      talus: createProgram(gl, BAKE_TALUS, "Talus"),
      surface: createProgram(gl, BAKE_SURFACE, "Surface"),
      shadow: createProgram(gl, BAKE_SHADOW, "Shadow"),
      waves: createProgram(gl, WAVE_PASS, "Breaking waves"),
      shore: createProgram(gl, SHORE_PASS, "Shore map"),
      cloudShadow: createProgram(gl, CLOUD_SHADOW_PASS, "Cloud shadow"),
      refinement: createProgram(gl, REFINEMENT, "Preview refinement"),
      probe: createProgram(gl, BAKE_PROBE, "Probe"),
      noise: createProgram(gl, BAKE_NOISE_VOLUME, "Noise"),
      tree: createProgram(gl, BAKE_TREE_VOLUME, "Tree volume"),
      treeGrid: createProgram(gl, TREE_GRID_PASS, "Tree grid"),
      finish: createProgram(gl, FINISH, "Finish"),
    };
    this.trace = new TraceChoice({
      build: (scope, crowns) => this.buildTrace(scope, crowns),
      isReady: (trace) => trace.isReady(),
      compilesAhead: this.compilesAhead,
    });
    if (this.compilesAhead) for (const program of Object.values(this.programs)) program.start();
    const { deviceClass } = this.capabilities;
    this.earthDemTexture = uploadEarthDemTexture(gl, earthDem, earthTextureRows(earthDem.height, deviceClass));
    this.region = new RegionRelief(
      new GlRegionTextures(gl, {
        terrain: this.programs.terrain,
        earthTexture: this.earthDemTexture,
        earthRows: earthDem.height,
        size: regionMapSize(deviceClass),
      }),
      deviceClass,
    );
    this.noiseBaker = new NoiseVolumeBaker(gl, this.programs.noise);
    this.treeBaker = new TreeVolumeBaker(gl, this.programs.tree, this.capabilities.deviceClass);
    this.terrainTextures = new GlTerrainTextures(gl, {
      surfaceFormat: this.capabilities.surfaceFormat,
      deviceClass: this.capabilities.deviceClass,
      programs: this.programs,
      earthDemTexture: this.earthDemTexture,
    });
    this.terrain = new TerrainBake(this.terrainTextures);
    this.treeGrid = new TreeGrid(gl, this.programs.treeGrid);
    this.waves = new WavePatch(gl, this.programs, {
      surfaceFormat: this.capabilities.surfaceFormat,
      deviceClass: this.capabilities.deviceClass,
    });
    this.cloudShadow = new CloudShadowMap(gl, this.programs.cloudShadow, this.capabilities.deviceClass);
    this.targets = new AccumulationTargets(gl, this.capabilities);
    this.blueNoiseTable = uploadBlueNoiseTable(gl);
    this.starMap = new StarMapLoader(new GlStarCubes(gl), {
      deviceClass: this.capabilities.deviceClass,
      maxTextureSize: gl.getParameter(gl.MAX_TEXTURE_SIZE) as number,
      hasRoomForMap: !isHeadsetBrowser(),
      onReady: () => this.onStarMapReady?.(),
    });
    this.vr = this.createVrRendering();
  }

  private buildTrace(scope: TraceScope, crowns: CrownModel): CameraTrace {
    if (scope === "planet") return this.sharedPlanetTrace();
    // The passes of a split trace do not hand over the foliage that a ray gathers in volume crowns.
    if (scope === "everything" && crowns === "solid" && needsSplitTrace(this.capabilities)) {
      return new SplitTrace(this.gl, () => this.sharedPlanetTrace());
    }
    return new SingleTrace(this.gl, createProgram(this.gl, traceShader(crowns, scope), `Trace (${scope})`));
  }

  private sharedPlanetTrace(): CameraTrace {
    return (this.planetTrace ??= new SingleTrace(this.gl, createProgram(this.gl, traceShader("solid", "planet"), "Trace (planet)")));
  }

  /** The camera shaders in full detail; null while one that this view needs compiles. */
  private findTrace(frame: Frame): CameraTrace | null {
    const trace = this.trace.find(frame);
    return trace?.isReadyFor(frame) ? trace : null;
  }

  /** VR averages its samples by blending into half-float cubes, so it needs a GPU that draws into them. */
  private createVrRendering(): PanoramaRenderer | null {
    const drawsHalfFloat = this.capabilities.probes.some(({ format, passed }) => format === "RGBA16F" && passed);
    if (!drawsHalfFloat) return null;
    const tracer = new GlTileTracer(this.gl, {
      isReady: (frame) => this.isReady(frame),
      eye: (frame) => this.basis(frame).eye,
      sceneUniforms: (target, frame, options) => this.sceneUniforms(target, frame, options),
    });
    return new PanoramaRenderer(this.gl, { deviceClass: this.capabilities.deviceClass, tracer, fences: this });
  }

  static create(canvas: HTMLCanvasElement, earthDem: EarthDem): WebGlRenderer {
    if (typeof WebGL2RenderingContext === "undefined") {
      throw new GpuCapabilityError("This browser does not support WebGL 2.");
    }
    const gl = canvas.getContext("webgl2", {
      alpha: false,
      depth: false,
      antialias: false,
      preserveDrawingBuffer: true,
      powerPreference: "high-performance",
    });
    if (!gl) {
      throw new GpuCapabilityError("Landscape Lab needs WebGL 2. Turn on graphics acceleration and reload.");
    }
    if (gl.isContextLost()) {
      throw new GpuContextLostError();
    }
    return new WebGlRenderer(gl, earthDem);
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.terrain.dispose();
    this.treeGrid.dispose();
    this.waves.dispose();
    this.cloudShadow.dispose();
    this.starMap.dispose();
    this.region.dispose();
    this.noiseBaker.dispose();
    this.treeBaker.dispose();
    if (!this.gl.isContextLost()) {
      this.gl.deleteTexture(this.blueNoiseTable);
      this.gl.deleteTexture(this.earthDemTexture);
      for (const program of Object.values(this.programs)) program.dispose();
      for (const trace of this.trace.programs) trace.dispose();
      this.planetTrace?.dispose();
      this.vr?.dispose();
    }
    this.trace.clear();
  }

  protected startUpSteps(frame: Frame): readonly (() => boolean)[] {
    if (this.gl.isContextLost()) throw new GpuContextLostError();
    const { noise, tree, terrain, refinement, finish, ...ground } = this.programs;
    const isReady = (program: ShaderProgram) => () => program.isReady();
    const slices = this.startupSliceBudget;
    const always = [
      isReady(noise),
      () => this.noiseBaker.step(slices),
      isReady(refinement),
      isReady(finish),
    ];
    const canTrace = () => this.findTrace(frame) !== null;
    if (isPlanetView(frame) && !this.compilesAhead) {
      return [...always, ...(needsRegionMap(frame.camera.altitude) ? [isReady(terrain)] : []), canTrace];
    }
    // The largest shader comes last where they compile one by one, so that the land can be made meanwhile.
    const trees = () => this.noiseBaker.isReady && this.treeBaker.step(slices);
    return [...always, isReady(terrain), ...Object.values(ground).map(isReady), isReady(tree), trees, canTrace];
  }

  protected override canDraft(frame: Frame): boolean {
    return this.findTrace(frame) === null && this.trace.findDraft(frame) !== null;
  }

  get canPrepare(): boolean {
    return Object.values(this.programs).every((program) => program.isReady());
  }

  private get accumQuantized(): number {
    return this.capabilities.accumulation === "rgba8" ? 1 : 0;
  }

  get isContextLost(): boolean {
    return this.gl.isContextLost();
  }

  get maxImageSize(): number {
    if (this.gl.isContextLost()) return 0;
    const gl = this.gl;
    return Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE) as number, gl.getParameter(gl.MAX_RENDERBUFFER_SIZE) as number);
  }

  /** Inserts a non-blocking GPU fence to pace tiled work without saturating the command queue. */
  createFence(): GpuFence | null {
    if (this.gl.isContextLost()) return null;
    const fence = this.gl.fenceSync(this.gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (fence) this.gl.flush();
    return fence;
  }

  isFenceDone(fence: GpuFence): boolean {
    if (this.gl.isContextLost()) throw new GpuContextLostError();
    return this.gl.clientWaitSync(fence, 0, 0) !== this.gl.TIMEOUT_EXPIRED;
  }

  deleteFence(fence: GpuFence): void {
    if (!this.gl.isContextLost()) this.gl.deleteSync(fence);
  }

  /** Releases optional heavy per-scene caches (wave patch, tree grid) when switching to orbital or low memory. */
  releaseTransientCaches(): void {
    this.waves.releaseFull();
    this.treeGrid.releaseFull();
    for (const trace of this.trace.programs) trace.releaseTextures();
  }

  /** Bakes terrain and sun visibility when the scene needs it. Cheap when nothing changed. */
  prepare(scene: ResolvedScene, purpose?: "preview"): boolean {
    if (this.gl.isContextLost()) throw new GpuContextLostError();
    bindTexture(this.gl, UNIT.earthDem, this.gl.TEXTURE_2D, this.earthDemTexture);
    if (!this.terrain.prepare(scene, purpose)) return false;
    this.hasBakedTerrain = true;
    return true;
  }

  createTarget(width: number, height: number): AccumulationTarget {
    return this.targets.createPreview(width, height);
  }

  createStillTarget(width: number, height: number): AccumulationTarget {
    return this.targets.createStill(width, height);
  }

  createGuideTarget(width: number, height: number): AccumulationTarget {
    return this.targets.createGuide(width, height);
  }

  createTileStillTarget(tileWidth: number, tileHeight: number, pad: number): AccumulationTarget {
    return this.targets.createTileStill(tileWidth, tileHeight, pad);
  }

  disposeTarget(target: AccumulationTarget): void {
    this.targets.dispose(target);
  }

  private classifyPreview(target: AccumulationTarget): void {
    if (!target.refinement) return;
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.refinement.framebuffer);
    gl.viewport(0, 0, Math.ceil(target.width / BLOCK_SIZE), Math.ceil(target.height / BLOCK_SIZE));
    bindTexture(gl, UNIT.history, gl.TEXTURE_2D, target.textures[slot(target.samples)]);
    bindTexture(gl, UNIT.image, gl.TEXTURE_2D, target.textures[slot(target.samples + 1)]);
    this.programs.refinement.use({ earlier: UNIT.history, latest: UNIT.image });
    drawFullscreenTriangle(gl);
  }

  /** Adds one jittered sample. With regions, call once per region, then `completeSample`. */
  accumulate(target: AccumulationTarget, frame: Frame, options: AccumulateOptions): void {
    const gl = this.gl;
    if (gl.isContextLost()) throw new GpuContextLostError();
    if (showsPatch(frame) && !this.prepare(frame.scene)) {
      throw new Error("Terrain bake is still in progress");
    }
    const write = slot(target.samples);
    const read = slot(target.samples + 1);
    const sample = target.samples;
    const uniforms = this.sceneUniforms(target, frame, options);
    const adaptive = Boolean(options.adaptive && target.refinement && sample >= WARMUP_SAMPLES);
    if (adaptive && sample === WARMUP_SAMPLES) this.classifyPreview(target);
    if (adaptive && target.refinement) bindTexture(gl, UNIT.refinement, gl.TEXTURE_2D, target.refinement.texture);
    bindTexture(gl, UNIT.history, gl.TEXTURE_2D, target.textures[read]);
    const trace = options.draft ? this.trace.findDraft(frame) : this.findTrace(frame);
    if (!trace) throw new Error("The camera shader is still compiling");
    trace.draw({
      framebuffer: target.framebuffers[write],
      width: target.width,
      height: target.height,
      region: options.region,
      frame,
      uniforms: {
        ...uniforms,
        ...sampleSequenceUniforms(sample),
        ...cameraUniforms(this.basis(frame), frame.camera.altitude),
        adaptive: adaptive ? 1 : 0,
        refinementTex: adaptive ? UNIT.refinement : UNIT.blueNoise,
        history: UNIT.history,
        accumQuantized: this.accumQuantized,
        blend: sample / (sample + 1),
      },
    });
    if (!options.region) this.completeSample(target);
  }

  /** Brings the scene's textures up to date, binds them, and returns the inputs that every ray of a frame shares. */
  private sceneUniforms(target: ImageTarget, frame: Frame, options: AccumulateOptions): UniformValues {
    const stars = this.starsFor(target, frame, options);
    const region = options.live ? this.region.advance(frame) : this.region.complete(frame);
    this.bindBakedTextures();
    const environment = { ...environmentUniforms(frame, this.terrain.peakHeight), ...region, ...ENVIRONMENT_UNITS };
    const waterDetail = this.waterDetailFor(options);
    const waves = this.waves.prepare(frame, environment, waterDetail);
    const hasLandAboveWater = this.terrain.peakHeight > frame.scene.waterLevel;
    const trees = this.treeGrid.prepare(frame, environment, hasLandAboveWater);
    this.cloudShadow.prepare(frame, environment);
    return {
      ...environment,
      ...trees,
      ...waves,
      cloudShadowTex: UNIT.cloudShadow,
      surfaceTex: UNIT.surface,
      shadowTex: UNIT.shadow,
      valleyFloorTex: UNIT.valleyFloor,
      treeTex: UNIT.tree,
      treeTileSize: [
        this.treeBaker.dimensions.tileWidth,
        this.treeBaker.dimensions.tileHeight,
        this.treeBaker.dimensions.tileDepth,
      ],
      blueNoiseTex: UNIT.blueNoise,
      starMapTex: UNIT.starMap,
      ...starUniforms(frame, stars),
      ...imageUniforms(target, options),
      waterDetail,
      quality: options.quality,
    };
  }

  completeSample(target: AccumulationTarget): void {
    target.samples += 1;
  }

  /** Generates mipmaps on a finished global bloom/shaft guide target once before resolving tiles. */
  finalizeGuide(guide: AccumulationTarget): void {
    const gl = this.gl;
    if (gl.isContextLost()) throw new GpuContextLostError();
    const latest = guide.textures[slot(guide.samples + 1)];
    bindTexture(gl, UNIT.bloomGuide, gl.TEXTURE_2D, latest);
    gl.generateMipmap(gl.TEXTURE_2D);
  }

  present(target: AccumulationTarget, frame: Frame, mode: PresentMode): void {
    const { gl } = this;
    const { width, height } = gl.canvas;
    if (this.fadeShare(frame, mode) !== null) {
      // The canvas still holds the picture before.
      gl.enable(gl.BLEND);
      gl.blendColor(0, 0, 0, FADE_SHARE);
      gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA);
    }
    this.resolve(target, frame, { framebuffer: null, width, height });
    gl.disable(gl.BLEND);
  }

  /** Runs the lens pass into the canvas (no framebuffer) or into `output`. */
  private resolve(
    target: AccumulationTarget,
    frame: Frame,
    output: { framebuffer: WebGLFramebuffer | null; width: number; height: number },
  ): void {
    const gl = this.gl;
    if (gl.isContextLost()) throw new GpuContextLostError();
    const latest = target.textures[slot(target.samples + 1)];
    gl.bindFramebuffer(gl.FRAMEBUFFER, output.framebuffer);
    gl.viewport(0, 0, output.width, output.height);
    bindTexture(gl, UNIT.image, gl.TEXTURE_2D, latest);
    // History reads only level zero. Build bloom mips once per displayed or saved image.
    gl.generateMipmap(gl.TEXTURE_2D);
    bindTexture(gl, UNIT.blueNoise, gl.TEXTURE_2D, this.blueNoiseTable);
    this.programs.finish.use({
      ...finishUniforms(frame, this.basis(frame), { source: target, width: output.width, height: output.height }),
      image: UNIT.image,
      guideTex: UNIT.image,
      blueNoiseTex: UNIT.blueNoise,
      accumQuantized: this.accumQuantized,
    });
    drawFullscreenTriangle(gl);
  }

  /**
   * Resolves a padded export tile using the global mipmapped guide for bloom and
   * light shafts, then reads back the exact tile RGBA8 pixels top row first.
   */
  async resolveAndReadTile(
    tileTarget: AccumulationTarget,
    guideTarget: AccumulationTarget,
    frame: Frame,
    spec: TileResolveSpec,
  ): Promise<Uint8ClampedArray> {
    const gl = this.gl;
    if (gl.isContextLost()) throw new GpuContextLostError();
    if (!tileTarget.readback) throw new Error("resolveAndReadTile needs a target made by createTileStillTarget.");
    const latestTile = tileTarget.textures[slot(tileTarget.samples + 1)];
    const latestGuide = guideTarget.textures[slot(guideTarget.samples + 1)];
    gl.bindFramebuffer(gl.FRAMEBUFFER, tileTarget.readback.framebuffer);
    gl.viewport(0, 0, spec.tileWidth, spec.tileHeight);
    bindTexture(gl, UNIT.image, gl.TEXTURE_2D, latestTile);
    bindTexture(gl, UNIT.bloomGuide, gl.TEXTURE_2D, latestGuide);
    bindTexture(gl, UNIT.blueNoise, gl.TEXTURE_2D, this.blueNoiseTable);
    this.programs.finish.use({
      ...tileFinishUniforms(frame, this.basis(frame), { spec, guideHeight: guideTarget.height }),
      image: UNIT.image,
      guideTex: UNIT.bloomGuide,
      blueNoiseTex: UNIT.blueNoise,
      accumQuantized: this.accumQuantized,
    });
    drawFullscreenTriangle(gl);

    const raw = new Uint8Array(spec.tileWidth * spec.tileHeight * 4);
    gl.readPixels(0, 0, spec.tileWidth, spec.tileHeight, gl.RGBA, gl.UNSIGNED_BYTE, raw);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (gl.isContextLost()) throw new GpuContextLostError();
    return flipRows(raw, spec.tileWidth, spec.tileHeight);
  }

  /** Resolves into the target's RGBA8 readback (see `createStillTarget`) and reads it back top row first. */
  async readImage(target: AccumulationTarget, frame: Frame): Promise<ImageData> {
    const gl = this.gl;
    if (gl.isContextLost()) throw new GpuContextLostError();
    const { width, height, readback } = target;
    if (!readback) throw new Error("readImage needs a target made by createStillTarget.");
    this.resolve(target, frame, { framebuffer: readback.framebuffer, width, height });
    const pixels = new Uint8ClampedArray(width * height * 4);
    const row = width * 4;
    const chunkRows = Math.max(1, Math.floor((16 * 1024 * 1024) / row));
    for (let y = 0; y < height; y += chunkRows) {
      const rows = Math.min(chunkRows, height - y);
      const chunk = new Uint8Array(rows * row);
      gl.readPixels(0, y, width, rows, gl.RGBA, gl.UNSIGNED_BYTE, chunk);
      for (let r = 0; r < rows; r++) {
        pixels.set(chunk.subarray(r * row, (r + 1) * row), (height - 1 - (y + r)) * row);
      }
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return new ImageData(pixels, width, height);
  }

  /** The picture now on the canvas, top row first. The canvas keeps its pixels (`preserveDrawingBuffer`). */
  readCanvas(): ImageData {
    const gl = this.gl;
    const { width, height } = gl.canvas;
    const pixels = new Uint8Array(width * height * 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    return new ImageData(flipRows(pixels, width, height), width, height);
  }

  private bindBakedTextures(): void {
    const gl = this.gl;
    this.terrainTextures.bindTextures();
    bindTexture(gl, UNIT.noise, gl.TEXTURE_3D, this.noiseBaker.texture);
    bindTexture(gl, UNIT.tree, gl.TEXTURE_3D, this.treeBaker.texture);
    bindTexture(gl, UNIT.blueNoise, gl.TEXTURE_2D, this.blueNoiseTable);
    bindTexture(gl, UNIT.earthDem, gl.TEXTURE_2D, this.earthDemTexture);
    bindTexture(gl, UNIT.starMap, gl.TEXTURE_CUBE_MAP, this.starMap.state.texture);
  }
}
