import { AccumulationTargets, type AccumulationTarget } from "./accumulationTarget";
import { NOISE_TILE_KM, ORBITAL_SKIP_BAKE_KM, TILE_KM, UNIT } from "./bakeLayout";
import { cameraBasis, type CameraBasis } from "./camera";
import { GpuCapabilityError, probeCapabilities, type GpuCapabilities } from "./capabilities";
import type { CrownModel } from "./catalog";
import { celestialFrameForSky } from "./celestial";
import { CloudShadowMap } from "./cloudShadowMap";
import { enuFrameAt, sampleEarthDem, uploadEarthDemTexture, worldTileOrigin, type EarthDem } from "./earthDem";
import { QUALITY, type Frame, type Quality, type Region } from "./frame";
import { cloudLayerUniforms, sunShaftUniforms } from "./frameUniforms";
import {
  bindTexture,
  createProgram,
  drawFullscreenTriangle,
  GpuContextLostError,
  type ShaderProgram,
} from "./gl";
import { NoiseVolumeBaker, uploadBlueNoiseTable } from "./noiseTextures";
import type { ResolvedScene } from "./settings";
import { StarMapLoader } from "./starMap";
import {
  BAKE_NOISE_VOLUME,
  BAKE_PROBE,
  BAKE_SHADOW,
  BAKE_SURFACE,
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
import { CLOUD_SHADOW_PASS, TREE_GRID_PASS, WAVE_PASS, traceShader } from "./shaders/trace";
import { TerrainBake, type TerrainPrograms } from "./terrainBake";
import { TreeGrid } from "./treeGrid";
import { TreeVolumeBaker } from "./treeTextures";

/** Ping-pong index: the texture a given sample writes. */
const slot = (sample: number) => (sample % 2) as 0 | 1;
const SURFACE_BLEND_START_KM = 14;
/** Altitude (km) above which the orbital sky begins showing space stars. */
const STAR_MAP_ORBIT_ALTITUDE_KM = 8;
const STAR_MAP_MIN_STRENGTH = 0.001;
/** Pixel angular footprint (rad) below which desktop preview benefits from the 16K detail cube map. */
const PREVIEW_DETAIL_PIXEL_ANGLE_RAD = 0.00065;
/** Long edge (px) at which desktop still exports request the optional 16K star detail cube map. */
const STILL_DETAIL_MIN_EDGE = 3840;
const DESKTOP_STARTUP_SLICES = 24;
const MOBILE_STARTUP_SLICES = 8;

interface Programs extends TerrainPrograms {
  readonly waves: ShaderProgram;
  readonly cloudShadow: ShaderProgram;
  readonly refinement: ShaderProgram;
  readonly noise: ShaderProgram;
  readonly tree: ShaderProgram;
  readonly treeGrid: ShaderProgram;
  readonly finish: ShaderProgram;
}

export interface AccumulateOptions {
  readonly quality: Quality;
  readonly waterDetail?: number;
  readonly region?: Region;
  readonly adaptive?: boolean;
  /** Full logical image dimensions when accumulating into a smaller tile buffer. */
  readonly fullResolution?: readonly [number, number];
  /** Pixel origin of this tile inside `fullResolution` (in GL bottom-left coordinates). */
  readonly tileOrigin?: readonly [number, number];
}

export interface TileResolveSpec {
  readonly fullWidth: number;
  readonly fullHeight: number;
  readonly tileX: number;
  readonly tileY: number;
  readonly tileWidth: number;
  readonly tileHeight: number;
  readonly pad: number;
}

/**
 * Owns the WebGL 2 context. Bakes terrain and noise incrementally into textures,
 * adds jittered samples to accumulation targets, and resolves them through the lens
 * pass. Frees every GPU object in `dispose()`.
 */
export class LandscapeRenderer {
  private readonly programs: Programs;
  /** Camera pass per crown model, built the first time a scene asks for it. */
  private readonly tracePrograms = new Map<CrownModel, ShaderProgram>();
  private readonly terrain: TerrainBake;
  private readonly waves: WavePatch;
  private readonly cloudShadow: CloudShadowMap;
  private readonly targets: AccumulationTargets;
  private readonly noiseBaker: NoiseVolumeBaker;
  private readonly treeGrid: TreeGrid;
  private readonly treeBaker: TreeVolumeBaker;
  private readonly blueNoiseTable: WebGLTexture;
  private readonly earthDemTexture: WebGLTexture;
  private readonly starMap: StarMapLoader;
  private readonly readyCrowns = new Set<CrownModel>();
  private readonly startupSliceBudget: number;
  private hasBakedTerrain = false;
  private previewNeedsDetail = false;
  private disposed = false;

  readonly capabilities: GpuCapabilities;

  private constructor(
    private readonly gl: WebGL2RenderingContext,
    private readonly earthDem: EarthDem,
    onStarMapReady?: () => void,
  ) {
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
      surface: createProgram(gl, BAKE_SURFACE, "Surface"),
      shadow: createProgram(gl, BAKE_SHADOW, "Shadow"),
      waves: createProgram(gl, WAVE_PASS, "Breaking waves"),
      cloudShadow: createProgram(gl, CLOUD_SHADOW_PASS, "Cloud shadow"),
      refinement: createProgram(gl, REFINEMENT, "Preview refinement"),
      probe: createProgram(gl, BAKE_PROBE, "Probe"),
      noise: createProgram(gl, BAKE_NOISE_VOLUME, "Noise"),
      tree: createProgram(gl, BAKE_TREE_VOLUME, "Tree volume"),
      treeGrid: createProgram(gl, TREE_GRID_PASS, "Tree grid"),
      finish: createProgram(gl, FINISH, "Finish"),
    };
    this.earthDemTexture = uploadEarthDemTexture(gl, earthDem);
    this.noiseBaker = new NoiseVolumeBaker(gl, this.programs.noise);
    this.treeBaker = new TreeVolumeBaker(gl, this.programs.tree, this.capabilities.deviceClass);
    this.terrain = new TerrainBake(gl, {
      surfaceFormat: this.capabilities.surfaceFormat,
      deviceClass: this.capabilities.deviceClass,
      programs: this.programs,
      earthDemTexture: this.earthDemTexture,
      noiseVolume: this.noiseBaker.texture,
    });
    this.treeGrid = new TreeGrid(gl, this.programs.treeGrid);
    this.waves = new WavePatch(gl, this.programs.waves, {
      surfaceFormat: this.capabilities.surfaceFormat,
      deviceClass: this.capabilities.deviceClass,
    });
    this.cloudShadow = new CloudShadowMap(gl, this.programs.cloudShadow, this.capabilities.deviceClass);
    this.targets = new AccumulationTargets(gl, this.capabilities);
    this.blueNoiseTable = uploadBlueNoiseTable(gl);
    this.starMap = new StarMapLoader(gl, {
      deviceClass: this.capabilities.deviceClass,
      maxTextureSize: gl.getParameter(gl.MAX_TEXTURE_SIZE) as number,
      onReady: () => onStarMapReady?.(),
    });
  }

  static create(canvas: HTMLCanvasElement, earthDem: EarthDem, onStarMapReady?: () => void): LandscapeRenderer {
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
    return new LandscapeRenderer(gl, earthDem, onStarMapReady);
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.terrain.dispose();
    this.treeGrid.dispose();
    this.waves.dispose();
    this.cloudShadow.dispose();
    this.starMap.dispose();
    this.noiseBaker.dispose();
    this.treeBaker.dispose();
    if (!this.gl.isContextLost()) {
      this.gl.deleteTexture(this.blueNoiseTable);
      this.gl.deleteTexture(this.earthDemTexture);
      for (const program of Object.values(this.programs)) program.dispose();
      for (const program of this.tracePrograms.values()) program.dispose();
    }
    this.tracePrograms.clear();
    this.readyCrowns.clear();
  }

  /**
   * Advances incremental startup volume bakes and checks background program links.
   * Returns true once every shader and startup volume needed by `scene` is ready.
   */
  isReady(scene: ResolvedScene): boolean {
    if (this.gl.isContextLost()) throw new GpuContextLostError();
    // Kick off trace compilation right away so it links in parallel with volume bakes.
    const traceProgram = this.trace(scene.crowns);
    if (!this.noiseBaker.isReady) {
      this.noiseBaker.step(this.startupSliceBudget);
      return false;
    }
    if (!this.treeBaker.isReady) {
      this.treeBaker.step(this.startupSliceBudget);
      return false;
    }
    if (this.readyCrowns.has(scene.crowns)) return true;
    const programs: ShaderProgram[] = [...Object.values(this.programs), traceProgram];
    if (!programs.every((program) => program.isReady())) return false;
    this.readyCrowns.add(scene.crowns);
    return true;
  }

  private trace(crowns: CrownModel): ShaderProgram {
    const built = this.tracePrograms.get(crowns);
    if (built) return built;
    const program = createProgram(this.gl, traceShader(crowns), crowns === "volume" ? "Trace (volume crowns)" : "Trace");
    this.tracePrograms.set(crowns, program);
    return program;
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
  createFence(): WebGLSync | null {
    if (this.gl.isContextLost()) return null;
    const fence = this.gl.fenceSync(this.gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (fence) this.gl.flush();
    return fence;
  }

  isFenceDone(fence: WebGLSync): boolean {
    if (this.gl.isContextLost()) throw new GpuContextLostError();
    return this.gl.clientWaitSync(fence, 0, 0) !== this.gl.TIMEOUT_EXPIRED;
  }

  deleteFence(fence: WebGLSync): void {
    if (!this.gl.isContextLost()) this.gl.deleteSync(fence);
  }

  flush(): void {
    if (!this.gl.isContextLost()) this.gl.flush();
  }

  /** Releases optional heavy per-scene caches (wave patch, tree grid) when switching to orbital or low memory. */
  releaseTransientCaches(): void {
    this.waves.releaseFull();
    this.treeGrid.releaseFull();
  }

  /** Bakes terrain and sun visibility when the scene needs it. Cheap when nothing changed. */
  hasTerrain(scene: ResolvedScene): boolean {
    return this.terrain.matches(scene);
  }

  prepare(scene: ResolvedScene, purpose?: "preview"): boolean {
    bindTexture(this.gl, UNIT.earthDem, this.gl.TEXTURE_2D, this.earthDemTexture);
    if (!this.terrain.prepare(scene, purpose)) return false;
    this.hasBakedTerrain = true;
    return true;
  }

  /** Ground height (km) near a point, never below the rendered surface. */
  groundHeight(x: number, z: number): number {
    return this.terrain.groundHeight(x, z);
  }

  surfaceLevel(scene: ResolvedScene, x: number, z: number): number {
    return Math.max(this.terrain.groundHeight(x, z, true), scene.waterLevel);
  }

  surfaceLevelForFrame(frame: Frame): number {
    const lat = frame.camera.lat ?? frame.scene.earth.latDeg;
    const lon = frame.camera.lon ?? frame.scene.earth.lonDeg;
    const globalSurface = Math.max(sampleEarthDem(this.earthDem, lat, lon).elevationKm, frame.scene.waterLevel);
    if (!this.hasBakedTerrain || frame.camera.altitude >= ORBITAL_SKIP_BAKE_KM) {
      return globalSurface;
    }
    const localSurface = this.surfaceLevel(frame.scene, frame.camera.x, frame.camera.z);
    if (frame.camera.altitude <= SURFACE_BLEND_START_KM) return localSurface;
    const t = (frame.camera.altitude - SURFACE_BLEND_START_KM) / (ORBITAL_SKIP_BAKE_KM - SURFACE_BLEND_START_KM);
    const blend = t * t * (3 - 2 * t);
    return localSurface * (1 - blend) + globalSurface * blend;
  }

  basis(frame: Frame): CameraBasis {
    return cameraBasis(frame.camera, this.surfaceLevelForFrame(frame));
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

  /** Ensures the star map is ready for a dark-sky or orbital still export (plus 16K detail for 4K/5K on desktop). */
  async prepareStillStarMap(scene: ResolvedScene, altitudeKm: number, longEdgePx: number): Promise<void> {
    if (scene.stars <= STAR_MAP_MIN_STRENGTH && altitudeKm < STAR_MAP_ORBIT_ALTITUDE_KM) return;
    await this.starMap.ensureRuntimeForExport();
    if (longEdgePx >= STILL_DETAIL_MIN_EDGE && this.starMap.canUseDetail) {
      await this.starMap.ensureDetail();
    }
  }

  /** Frees optional 16K detail after a still export if the live preview does not resolve it. */
  releaseStillStarMap(): void {
    if (!this.previewNeedsDetail) this.starMap.releaseDetail();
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
    const { quality, region } = options;
    const gl = this.gl;
    if (gl.isContextLost()) throw new GpuContextLostError();
    if (frame.camera.altitude < ORBITAL_SKIP_BAKE_KM && !this.prepare(frame.scene)) {
      throw new Error("Terrain bake is still in progress");
    }
    const write = slot(target.samples);
    const read = slot(target.samples + 1);
    const sample = target.samples;
    const basis = this.basis(frame);
    const viewLat = frame.camera.lat ?? frame.scene.earth.latDeg;
    const viewLon = frame.camera.lon ?? frame.scene.earth.lonDeg;
    const needsStars = frame.scene.stars > STAR_MAP_MIN_STRENGTH || frame.camera.altitude >= STAR_MAP_ORBIT_ALTITUDE_KM;
    const fullRes = options.fullResolution ?? [target.width, target.height];
    const tileOrigin = options.tileOrigin ?? [0, 0];
    if (needsStars) {
      this.starMap.requestRuntime();
      if (quality !== QUALITY.final && !region && !options.fullResolution) {
        const pixelAngle = (2 * basis.tanHalfFov) / Math.max(1, fullRes[1]);
        this.previewNeedsDetail = pixelAngle < PREVIEW_DETAIL_PIXEL_ANGLE_RAD && this.starMap.canUseDetail;
        if (this.previewNeedsDetail) void this.starMap.ensureDetail();
        else this.starMap.releaseDetail();
      }
    }
    const celestial = celestialFrameForSky({
      latDeg: viewLat,
      emitterDir: frame.scene.sunDir,
      isMoonlight: frame.scene.isMoonlight,
    });
    const starState = this.starMap.state;
    this.bindBakedTextures();
    const environment = this.environmentUniforms(frame, viewLat, viewLon);
    const waterDetail =
      options.waterDetail ?? (quality >= QUALITY.high || this.capabilities.deviceClass === "desktop" ? 1 : 0.55);
    const waves = this.waves.prepare(frame, environment, waterDetail);
    const hasLandAboveWater = this.terrain.peakHeight > frame.scene.waterLevel;
    const trees = this.treeGrid.prepare(frame, environment, hasLandAboveWater);
    this.cloudShadow.prepare(frame, environment);
    const adaptive = Boolean(options.adaptive && target.refinement && sample >= WARMUP_SAMPLES);
    if (adaptive && sample === WARMUP_SAMPLES) this.classifyPreview(target);
    if (adaptive && target.refinement) bindTexture(gl, UNIT.refinement, gl.TEXTURE_2D, target.refinement.texture);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffers[write]);
    gl.viewport(0, 0, target.width, target.height);
    this.setScissor(region);
    bindTexture(gl, UNIT.history, gl.TEXTURE_2D, target.textures[read]);
    this.trace(frame.scene.crowns).use({
      ...environment,
      ...trees,
      ...waves,
      adaptive: adaptive ? 1 : 0,
      refinementTex: adaptive ? UNIT.refinement : UNIT.blueNoise,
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
      starMapFaceSize: starState.faceSize,
      starMapEncoded: starState.encoded,
      celestialEast: celestial.east,
      celestialUp: celestial.up,
      celestialNorth: celestial.north,
      cameraAltitudeKm: frame.camera.altitude,
      blueSequence: [(sample * 0.8191725134) % 1, (sample * 0.6710436067) % 1, (sample * 0.5497004779) % 1],
      history: UNIT.history,
      accumQuantized: this.accumQuantized,
      resolution: [target.width, target.height],
      fullResolution: fullRes,
      tileOrigin,
      subpixel: [((sample * 0.754877666 + 0.5) % 1) - 0.5, ((sample * 0.56984029 + 0.5) % 1) - 0.5],
      sequence: (sample * 0.61803398875) % 1,
      blend: sample / (sample + 1),
      eye: basis.eye,
      camForward: basis.forward,
      camRight: basis.right,
      camUp: basis.up,
      tanHalfFov: basis.tanHalfFov,
      waterDetail,
      quality,
    });
    drawFullscreenTriangle(gl);
    gl.disable(gl.SCISSOR_TEST);
    if (!region) this.completeSample(target);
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

  private environmentUniforms(frame: Frame, latitude: number, longitude: number) {
    const enu = enuFrameAt(latitude, longitude);
    return {
      ...frame.scene.shading,
      ...cloudLayerUniforms(frame),
      heightTex: UNIT.height,
      flowTex: UNIT.flow,
      coastTex: UNIT.coast,
      noiseTex: UNIT.noise,
      earthDemTex: UNIT.earthDem,
      earthEast: enu.east,
      earthUp: enu.up,
      earthNorth: enu.north,
      cloudOriginFrac: worldTileOrigin(enu, NOISE_TILE_KM).frac,
      tileSize: TILE_KM,
      maxHeight: this.terrain.peakHeight,
    };
  }

  /** Runs the lens pass into the canvas (no framebuffer) or into `output`. */
  resolve(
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
    const aspect = target.width / target.height;
    const relative = aspect / (frame.viewAspect ?? aspect);
    const cropScale = [Math.min(1, relative), Math.min(1, 1 / relative)] as const;
    this.programs.finish.use({
      cropScale,
      ...frame.scene.grade,
      ...sunShaftUniforms(this.basis(frame), frame.scene, aspect, cropScale),
      image: UNIT.image,
      guideTex: UNIT.image,
      blueNoiseTex: UNIT.blueNoise,
      accumQuantized: this.accumQuantized,
      resolution: [output.width, output.height],
      fullResolution: [output.width, output.height],
      tileOrigin: [0, 0],
      tilePad: 0,
      guideLodShift: 0,
      sourceHeight: target.height / cropScale[1],
    });
    drawFullscreenTriangle(gl);
  }

  /**
   * Resolves a padded export tile using the global mipmapped guide for bloom and
   * light shafts, then reads back the exact tile RGBA8 pixels top row first.
   */
  resolveAndReadTile(
    tileTarget: AccumulationTarget,
    guideTarget: AccumulationTarget,
    frame: Frame,
    spec: TileResolveSpec,
  ): Uint8ClampedArray {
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
    const aspect = spec.fullWidth / spec.fullHeight;
    const relative = aspect / (frame.viewAspect ?? aspect);
    const cropScale = [Math.min(1, relative), Math.min(1, 1 / relative)] as const;
    const guideLodShift = Math.log2(Math.max(1, spec.fullHeight / guideTarget.height));
    this.programs.finish.use({
      cropScale,
      ...frame.scene.grade,
      ...sunShaftUniforms(this.basis(frame), frame.scene, aspect, cropScale),
      image: UNIT.image,
      guideTex: UNIT.bloomGuide,
      blueNoiseTex: UNIT.blueNoise,
      accumQuantized: this.accumQuantized,
      resolution: [spec.tileWidth, spec.tileHeight],
      fullResolution: [spec.fullWidth, spec.fullHeight],
      tileOrigin: [spec.tileX, spec.tileY],
      tilePad: spec.pad,
      guideLodShift,
      sourceHeight: spec.fullHeight / cropScale[1],
    });
    drawFullscreenTriangle(gl);

    const row = spec.tileWidth * 4;
    const raw = new Uint8Array(row * spec.tileHeight);
    gl.readPixels(0, 0, spec.tileWidth, spec.tileHeight, gl.RGBA, gl.UNSIGNED_BYTE, raw);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (gl.isContextLost()) throw new GpuContextLostError();
    const pixels = new Uint8ClampedArray(row * spec.tileHeight);
    for (let r = 0; r < spec.tileHeight; r++) {
      pixels.set(raw.subarray(r * row, (r + 1) * row), (spec.tileHeight - 1 - r) * row);
    }
    return pixels;
  }

  /** Resolves into the target's RGBA8 readback (see `createStillTarget`) and reads it back top row first. */
  readImage(target: AccumulationTarget, frame: Frame): ImageData {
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
    const row = width * 4;
    const flipped = new Uint8Array(row * height);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, flipped);
    const pixels = new Uint8ClampedArray(row * height);
    for (let y = 0; y < height; y++) pixels.set(flipped.subarray(y * row, (y + 1) * row), (height - 1 - y) * row);
    return new ImageData(pixels, width, height);
  }

  private setScissor(region: Region | undefined): void {
    const gl = this.gl;
    if (!region) return;
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(region.x, region.y, region.width, region.height);
  }

  private bindBakedTextures(): void {
    const gl = this.gl;
    this.terrain.bindTextures();
    bindTexture(gl, UNIT.noise, gl.TEXTURE_3D, this.noiseBaker.texture);
    bindTexture(gl, UNIT.tree, gl.TEXTURE_3D, this.treeBaker.texture);
    bindTexture(gl, UNIT.blueNoise, gl.TEXTURE_2D, this.blueNoiseTable);
    bindTexture(gl, UNIT.earthDem, gl.TEXTURE_2D, this.earthDemTexture);
    bindTexture(gl, UNIT.starMap, gl.TEXTURE_CUBE_MAP, this.starMap.state.texture);
  }
}
