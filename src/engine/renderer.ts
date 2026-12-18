import { accumulationInternalFormat, probeCapabilities, type GpuCapabilities } from "./capabilities";
import { cameraBasis, projectDirection, type CameraBasis, type CameraState } from "./camera";
import type { CrownModel } from "./catalog";
import {
  bindTexture,
  createFramebuffer,
  createProgram,
  createTexture2D,
  drawFullscreenTriangle,
  GpuAllocationError,
  type ShaderProgram,
  type UniformValues,
} from "./gl";
import type { ErosionParams, ResolvedScene } from "./settings";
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
import { BLUE_NOISE_BASE64, BLUE_NOISE_SIZE } from "./shaders/blueNoiseTable";
import { FINISH } from "./shaders/finish";
import { traceShader } from "./shaders/trace";

export const QUALITY = { motion: 0, preview: 1, final: 2 } as const;
export type Quality = (typeof QUALITY)[keyof typeof QUALITY];

export interface Region {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface AccumulationTarget {
  readonly width: number;
  readonly height: number;
  readonly textures: readonly [WebGLTexture, WebGLTexture];
  readonly framebuffers: readonly [WebGLFramebuffer, WebGLFramebuffer];
  /** Reserved up front by `createStillTarget`, so a long render cannot fail at its last step. */
  readonly readback?: RenderTexture;
  samples: number;
}

export interface Frame {
  readonly scene: ResolvedScene;
  readonly camera: CameraState;
  /** Seconds of animation played: the clouds drift with it. */
  readonly time: number;
}

const UNIT = {
  height: 0, surface: 1, shadow: 2, noise: 3, history: 4, image: 5,
  bakeSource: 6, bakeEroded: 7, bakeOriginal: 8, blueNoise: 9,
} as const;
const TILE_KM = 48;
const HEIGHTMAP_SIZE = 2048;
/** The probe packs 2×2 heightfield texels into one RGBA texel. */
const PROBE_SIZE = HEIGHTMAP_SIZE / 2;
/** Room above the heightfield for outcrops and boulders finer than a texel (km). */
const SUB_TEXEL_RELIEF_KM = 0.002;
const NOISE_SIZE = 128;
const BAKE_STRIP_ROWS = 256;
/** Erosion runs on a coarse grid; its height change is added back to the full heightfield. */
const EROSION_SIZE = 1024;
const EROSION_FACTOR = HEIGHTMAP_SIZE / EROSION_SIZE;
/** Drainage area reaches one cell further upstream per pass. */
const EROSION_PASSES = 300;
const EROSION_FLUSH_INTERVAL = 16;
const CLOUD_FLOOR_KM = 1.5;
/** Cumulus bases stand no lower than this share of the highest peak, so a camera among the peaks stays out of the cloud. */
const CLOUD_PEAK_SHARE = 0.72;
const CLOUD_THICKNESS_KM = 2.6;
/** The cloud base never sinks below this height (km), whatever its lift. */
const CLOUD_LOWEST_KM = 0.3;
/** Cloud drift (km per second of animation): a time-lapse, several times a real breeze. */
const CLOUD_WIND_KM_PER_S: readonly [number, number] = [0.045, 0.02];
/** Cloud shapes change as they drift: how far (km per second of animation) the noise that shapes them slides through its volume. */
const CLOUD_EVOLVE_KM_PER_S = 0.004;
/** Fog breathing (radians per second of animation): one breath in about 45 s. */
const FOG_BREATH_RAD_PER_S = 0.14;
/** Wind sway of the trees (radians per second of animation): one swing in about four seconds. */
const WIND_SWAY_RAD_PER_S = 1.6;
const SHAFT_GAIN = 1.1;

/** Ping-pong index: the texture a given sample writes. */
const slot = (sample: number) => (sample % 2) as 0 | 1;

interface TerrainTextures {
  readonly height: WebGLTexture;
  readonly surface: WebGLTexture;
  readonly shadow: WebGLTexture;
  readonly probe: WebGLTexture;
  readonly framebuffers: {
    readonly height: WebGLFramebuffer;
    readonly surface: WebGLFramebuffer;
    readonly shadow: WebGLFramebuffer;
    readonly probe: WebGLFramebuffer;
  };
}

interface RenderTexture {
  readonly texture: WebGLTexture;
  readonly framebuffer: WebGLFramebuffer;
}

/** Textures that live only during a terrain bake. */
interface BakeScratch {
  /** Full-resolution heights before erosion. */
  readonly source: RenderTexture;
  /** Coarse heights before erosion, to measure what erosion changed. */
  readonly original: RenderTexture;
  /** Coarse ping-pong erosion state: height, drainage area, flow terms. */
  readonly state: readonly [RenderTexture, RenderTexture];
}

interface Programs {
  readonly terrain: ShaderProgram;
  readonly erosionFlow: ShaderProgram;
  readonly erosionStep: ShaderProgram;
  readonly erosionSeed: ShaderProgram;
  readonly erosionResolve: ShaderProgram;
  readonly surface: ShaderProgram;
  readonly shadow: ShaderProgram;
  readonly probe: ShaderProgram;
  readonly noise: ShaderProgram;
  readonly finish: ShaderProgram;
}

/**
 * Owns the WebGL 2 context. Bakes terrain and noise into textures, adds
 * jittered samples to accumulation targets and resolves them through the lens
 * pass. It installs no event listeners and runs no clock.
 */
export class LandscapeRenderer {
  private readonly programs: Programs;
  /** Camera pass per crown model, built the first time a scene asks for it. */
  private readonly tracePrograms = new Map<CrownModel, ShaderProgram>();
  private readonly terrain: TerrainTextures;
  private readonly noiseVolume: WebGLTexture;
  private readonly blueNoiseTable: WebGLTexture;
  private readonly heightProbe = new Float32Array(PROBE_SIZE * PROBE_SIZE * 4);
  private terrainKey = "";
  private shadowKey = "";
  private peakHeight = 1;

  readonly capabilities: GpuCapabilities;

  private constructor(private readonly gl: WebGL2RenderingContext) {
    this.capabilities = probeCapabilities(gl);
    gl.disable(gl.DITHER);
    this.programs = {
      terrain: createProgram(gl, BAKE_TERRAIN, "Terrain"),
      erosionFlow: createProgram(gl, EROSION_FLOW, "Erosion flow"),
      erosionStep: createProgram(gl, EROSION_STEP, "Erosion step"),
      erosionSeed: createProgram(gl, EROSION_SEED, "Erosion seed"),
      erosionResolve: createProgram(gl, EROSION_RESOLVE, "Erosion resolve"),
      surface: createProgram(gl, BAKE_SURFACE, "Surface"),
      shadow: createProgram(gl, BAKE_SHADOW, "Shadow"),
      probe: createProgram(gl, BAKE_PROBE, "Probe"),
      noise: createProgram(gl, BAKE_NOISE_VOLUME, "Noise"),
      finish: createProgram(gl, FINISH, "Finish"),
    };
    this.terrain = this.createTerrainTextures();
    this.noiseVolume = this.bakeNoiseVolume();
    this.blueNoiseTable = this.uploadBlueNoiseTable();
  }

  static create(canvas: HTMLCanvasElement): LandscapeRenderer {
    const gl = canvas.getContext("webgl2", {
      alpha: false,
      depth: false,
      antialias: false,
      preserveDrawingBuffer: true,
      powerPreference: "high-performance",
    });
    if (!gl) throw new Error("Landscape Lab needs WebGL 2. Turn on graphics acceleration and reload.");
    return new LandscapeRenderer(gl);
  }

  /**
   * True once every program the scene needs has linked; draw only then. The
   * first call for a crown model starts building its camera pass. Throws if a
   * program failed to build.
   */
  isReady(scene: ResolvedScene): boolean {
    const programs: ShaderProgram[] = [...Object.values(this.programs), this.trace(scene.crowns)];
    return programs.every((program) => program.isReady());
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

  get maxImageSize(): number {
    const gl = this.gl;
    return Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE) as number, gl.getParameter(gl.MAX_RENDERBUFFER_SIZE) as number);
  }

  /** Bakes terrain and sun visibility when the scene needs it. Cheap when nothing changed. */
  prepare(scene: ResolvedScene): void {
    if (scene.terrainKey !== this.terrainKey) {
      this.bakeTerrain(scene.terrain, scene.erosion);
      this.terrainKey = scene.terrainKey;
      this.shadowKey = "";
    }
    if (scene.shadowKey !== this.shadowKey) {
      this.bakeShadow(scene);
      this.shadowKey = scene.shadowKey;
    }
  }

  /**
   * Ground height (km) near a point, never below the rendered surface: a
   * bilinear blend of each texel's highest neighbour, plus room for relief
   * finer than a texel. Smooth, so a camera riding on it does not jump.
   */
  groundHeight(x: number, z: number): number {
    const scale = HEIGHTMAP_SIZE / TILE_KM;
    const u = x * scale - 0.5;
    const v = z * scale - 0.5;
    const u0 = Math.floor(u);
    const v0 = Math.floor(v);
    const fu = u - u0;
    const fv = v - v0;
    const at = (i: number, j: number) => this.neighbourhoodPeak(i, j);
    const top = at(u0, v0) * (1 - fu) + at(u0 + 1, v0) * fu;
    const bottom = at(u0, v0 + 1) * (1 - fu) + at(u0 + 1, v0 + 1) * fu;
    return top * (1 - fv) + bottom * fv + SUB_TEXEL_RELIEF_KM;
  }

  /** Highest heightfield texel in the 3×3 block around a texel. */
  private neighbourhoodPeak(i: number, j: number): number {
    let peak = -Infinity;
    for (let dj = -1; dj <= 1; dj++) {
      for (let di = -1; di <= 1; di++) peak = Math.max(peak, this.heightTexel(i + di, j + dj));
    }
    return peak;
  }

  private heightTexel(i: number, j: number): number {
    const x = ((i % HEIGHTMAP_SIZE) + HEIGHTMAP_SIZE) % HEIGHTMAP_SIZE;
    const y = ((j % HEIGHTMAP_SIZE) + HEIGHTMAP_SIZE) % HEIGHTMAP_SIZE;
    const packed = ((y >> 1) * PROBE_SIZE + (x >> 1)) * 4;
    return this.heightProbe[packed + (x & 1) + (y & 1) * 2] ?? 0;
  }

  surfaceLevel(scene: ResolvedScene, x: number, z: number): number {
    return Math.max(this.groundHeight(x, z), scene.waterLevel);
  }

  basis(frame: Frame): CameraBasis {
    return cameraBasis(frame.camera, this.surfaceLevel(frame.scene, frame.camera.x, frame.camera.z));
  }

  createTarget(width: number, height: number): AccumulationTarget {
    const gl = this.gl;
    const textures: WebGLTexture[] = [];
    try {
      for (let index = 0; index < 2; index++) {
        textures.push(createTexture2D(gl, { internalFormat: accumulationInternalFormat(gl, this.capabilities.accumulation), width, height, mipmaps: true }));
      }
      const [first, second] = textures as [WebGLTexture, WebGLTexture];
      return {
        width,
        height,
        textures: [first, second],
        framebuffers: [createFramebuffer(gl, first), createFramebuffer(gl, second)],
        samples: 0,
      };
    } catch (problem) {
      for (const texture of textures) gl.deleteTexture(texture);
      throw problem;
    }
  }

  /**
   * A target for a still: the accumulation pair plus the RGBA8 readback, each
   * cleared once so the GPU commits its memory now. Throws `GpuAllocationError`
   * when the device cannot hold them.
   */
  createStillTarget(width: number, height: number): AccumulationTarget {
    const gl = this.gl;
    if (this.capabilities.simulateStillMemoryFailure) throw new GpuAllocationError(0, gl.OUT_OF_MEMORY);
    const target = this.createTarget(width, height);
    let still = target;
    try {
      const texture = createTexture2D(gl, { internalFormat: gl.RGBA8, width, height });
      const readback = { texture, framebuffer: this.framebufferOrDispose(texture) };
      still = { ...target, readback };
      this.commitMemory([...target.framebuffers, readback.framebuffer]);
      return still;
    } catch (problem) {
      this.disposeTarget(still);
      throw problem;
    }
  }

  private framebufferOrDispose(texture: WebGLTexture): WebGLFramebuffer {
    try {
      return createFramebuffer(this.gl, texture);
    } catch (problem) {
      this.gl.deleteTexture(texture);
      throw problem;
    }
  }

  /** Some GPUs reserve texture memory lazily. Drawing to every target makes a shortfall show now. */
  private commitMemory(framebuffers: readonly WebGLFramebuffer[]): void {
    const gl = this.gl;
    for (const framebuffer of framebuffers) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (gl.getError() === gl.OUT_OF_MEMORY) throw new GpuAllocationError(0, gl.OUT_OF_MEMORY);
  }

  disposeTarget(target: AccumulationTarget): void {
    for (const texture of target.textures) this.gl.deleteTexture(texture);
    for (const framebuffer of target.framebuffers) this.gl.deleteFramebuffer(framebuffer);
    if (target.readback) {
      this.gl.deleteTexture(target.readback.texture);
      this.gl.deleteFramebuffer(target.readback.framebuffer);
    }
  }

  /** Adds one jittered sample. With regions, call once per region, then `completeSample`. */
  accumulate(target: AccumulationTarget, frame: Frame, quality: Quality, region?: Region): void {
    const gl = this.gl;
    this.prepare(frame.scene);
    const write = slot(target.samples);
    const read = slot(target.samples + 1);
    const sample = target.samples;
    const basis = this.basis(frame);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffers[write]);
    gl.viewport(0, 0, target.width, target.height);
    this.setScissor(region);
    this.bindBakedTextures();
    bindTexture(gl, UNIT.history, gl.TEXTURE_2D, target.textures[read]);
    this.trace(frame.scene.crowns).use({
      ...frame.scene.shading,
      ...this.cloudLayer(frame),
      heightTex: UNIT.height,
      surfaceTex: UNIT.surface,
      shadowTex: UNIT.shadow,
      noiseTex: UNIT.noise,
      blueNoiseTex: UNIT.blueNoise,
      blueSequence: [(sample * 0.8191725134) % 1, (sample * 0.6710436067) % 1, (sample * 0.5497004779) % 1],
      history: UNIT.history,
      accumQuantized: this.accumQuantized,
      resolution: [target.width, target.height],
      subpixel: [((sample * 0.754877666 + 0.5) % 1) - 0.5, ((sample * 0.56984029 + 0.5) % 1) - 0.5],
      sequence: (sample * 0.61803398875) % 1,
      blend: sample / (sample + 1),
      eye: basis.eye,
      camForward: basis.forward,
      camRight: basis.right,
      camUp: basis.up,
      tanHalfFov: basis.tanHalfFov,
      tileSize: TILE_KM,
      maxHeight: this.peakHeight,
      quality,
    });
    drawFullscreenTriangle(gl);
    gl.disable(gl.SCISSOR_TEST);
    if (!region) this.completeSample(target);
  }

  completeSample(target: AccumulationTarget): void {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    bindTexture(gl, UNIT.image, gl.TEXTURE_2D, target.textures[slot(target.samples)]);
    gl.generateMipmap(gl.TEXTURE_2D);
    target.samples += 1;
  }

  /** Runs the lens pass into the canvas (no framebuffer) or into `output`. */
  resolve(target: AccumulationTarget, frame: Frame, output: { framebuffer: WebGLFramebuffer | null; width: number; height: number }): void {
    const gl = this.gl;
    const latest = target.textures[slot(target.samples + 1)];
    gl.bindFramebuffer(gl.FRAMEBUFFER, output.framebuffer);
    gl.viewport(0, 0, output.width, output.height);
    bindTexture(gl, UNIT.image, gl.TEXTURE_2D, latest);
    this.programs.finish.use({
      ...frame.scene.grade,
      ...this.sunShafts(frame, target.width / target.height),
      image: UNIT.image,
      accumQuantized: this.accumQuantized,
      resolution: [output.width, output.height],
      sourceHeight: target.height,
    });
    drawFullscreenTriangle(gl);
  }

  /** Resolves into the target's RGBA8 readback (see `createStillTarget`) and reads it back top row first. */
  readImage(target: AccumulationTarget, frame: Frame): ImageData {
    const gl = this.gl;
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

  /** Cloud layer height, lifted as the scene asks, and its drift after the frame's time (s). */
  private cloudLayer({ scene, time }: Frame): UniformValues {
    const ceiling = Math.max(CLOUD_FLOOR_KM, this.peakHeight * 0.72 + 0.45);
    const condensation = Math.max(scene.waterLevel + scene.condensationKm, this.peakHeight * CLOUD_PEAK_SHARE);
    const usual = Math.min(ceiling, condensation);
    const cloudBase = Math.max(CLOUD_LOWEST_KM, usual + scene.cloudLift);
    const [shiftX, shiftZ] = scene.cloudShift;
    const [windX, windZ] = CLOUD_WIND_KM_PER_S;
    return { cloudBase, cloudTop: cloudBase + CLOUD_THICKNESS_KM, cloudShift: [shiftX + windX * time, shiftZ + windZ * time], cloudEvolve: CLOUD_EVOLVE_KM_PER_S * time, fogPhase: FOG_BREATH_RAD_PER_S * time, windPhase: WIND_SWAY_RAD_PER_S * time };
  }

  private sunShafts(frame: Frame, aspect: number): UniformValues {
    const { scene } = frame;
    const onScreen = projectDirection(this.basis(frame), scene.sunDir, aspect);
    if (!onScreen) return { emitter: [0.5, 0.5], shaft: [0, 0, 0] };
    const edge = Math.min(onScreen[0], onScreen[1], 1 - onScreen[0], 1 - onScreen[1]);
    const inFrame = Math.min(1, Math.max(0, (edge + 0.03) * 8));
    const energy = inFrame * scene.haze * scene.haloStrength * SHAFT_GAIN;
    return { emitter: onScreen, shaft: scene.sunColor.map((c) => Math.sqrt(c) * energy) };
  }

  private bindBakedTextures(): void {
    const gl = this.gl;
    bindTexture(gl, UNIT.height, gl.TEXTURE_2D, this.terrain.height);
    bindTexture(gl, UNIT.surface, gl.TEXTURE_2D, this.terrain.surface);
    bindTexture(gl, UNIT.shadow, gl.TEXTURE_2D, this.terrain.shadow);
    bindTexture(gl, UNIT.noise, gl.TEXTURE_3D, this.noiseVolume);
    bindTexture(gl, UNIT.blueNoise, gl.TEXTURE_2D, this.blueNoiseTable);
  }

  private createTerrainTextures(): TerrainTextures {
    const gl = this.gl;
    const size = HEIGHTMAP_SIZE;
    const height = createTexture2D(gl, { internalFormat: gl.RG32F, width: size, height: size, repeat: true, mipmaps: true });
    const surface = createTexture2D(gl, { internalFormat: this.capabilities.surfaceFormat, width: size, height: size, repeat: true });
    const shadow = createTexture2D(gl, { internalFormat: gl.R8, width: size, height: size, repeat: true });
    const probe = createTexture2D(gl, { internalFormat: gl.RGBA32F, width: PROBE_SIZE, height: PROBE_SIZE });
    return {
      height,
      surface,
      shadow,
      probe,
      framebuffers: {
        height: createFramebuffer(gl, height),
        surface: createFramebuffer(gl, surface),
        shadow: createFramebuffer(gl, shadow),
        probe: createFramebuffer(gl, probe),
      },
    };
  }

  /** Draws a heavy bake pass in horizontal strips so no single draw stalls the GPU. */
  private drawInStrips(framebuffer: WebGLFramebuffer, size: number, use: () => void): void {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.viewport(0, 0, size, size);
    use();
    gl.enable(gl.SCISSOR_TEST);
    for (let y = 0; y < size; y += BAKE_STRIP_ROWS) {
      gl.scissor(0, y, size, BAKE_STRIP_ROWS);
      drawFullscreenTriangle(gl);
      gl.flush();
    }
    gl.disable(gl.SCISSOR_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  private bakeTerrain(terrain: UniformValues, erosion: ErosionParams): void {
    const gl = this.gl;
    const { framebuffers } = this.terrain;
    const size = HEIGHTMAP_SIZE;
    const scratch = this.createBakeScratch();
    try {
      this.drawInStrips(scratch.source.framebuffer, size, () =>
        this.programs.terrain.use({ ...terrain, texSize: [size, size], tileSize: TILE_KM }),
      );
      this.seedErosion(scratch);
      this.erode(scratch.state, erosion);
      bindTexture(gl, UNIT.bakeSource, gl.TEXTURE_2D, scratch.source.texture);
      bindTexture(gl, UNIT.bakeEroded, gl.TEXTURE_2D, scratch.state[0].texture);
      bindTexture(gl, UNIT.bakeOriginal, gl.TEXTURE_2D, scratch.original.texture);
      this.drawInStrips(framebuffers.height, size, () =>
        this.programs.erosionResolve.use({
          source: UNIT.bakeSource,
          eroded: UNIT.bakeEroded,
          original: UNIT.bakeOriginal,
          areaScale: EROSION_FACTOR * EROSION_FACTOR,
        }),
      );
    } finally {
      this.disposeBakeScratch(scratch);
    }
    bindTexture(gl, UNIT.height, gl.TEXTURE_2D, this.terrain.height);
    // The coarse levels hold the height smoothed over a few texels: rock beds follow that, not the texel-scale ripple.
    gl.generateMipmap(gl.TEXTURE_2D);
    this.drawInStrips(framebuffers.surface, size, () =>
      this.programs.surface.use({ heightTex: UNIT.height, texelKm: TILE_KM / size }),
    );
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffers.probe);
    gl.viewport(0, 0, PROBE_SIZE, PROBE_SIZE);
    this.programs.probe.use({ heightTex: UNIT.height });
    drawFullscreenTriangle(gl);
    gl.readPixels(0, 0, PROBE_SIZE, PROBE_SIZE, gl.RGBA, gl.FLOAT, this.heightProbe);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.peakHeight = this.heightProbe.reduce((peak, height) => Math.max(peak, height), 0);
  }

  private createRenderTexture(internalFormat: number, size: number): RenderTexture {
    const texture = createTexture2D(this.gl, { internalFormat, width: size, height: size, repeat: true });
    return { texture, framebuffer: createFramebuffer(this.gl, texture) };
  }

  private createBakeScratch(): BakeScratch {
    const gl = this.gl;
    const coarse = () => this.createRenderTexture(gl.RGBA32F, EROSION_SIZE);
    return {
      source: this.createRenderTexture(gl.RG32F, HEIGHTMAP_SIZE),
      original: coarse(),
      state: [coarse(), coarse()],
    };
  }

  private disposeBakeScratch(scratch: BakeScratch): void {
    for (const target of [scratch.source, scratch.original, ...scratch.state]) {
      this.gl.deleteTexture(target.texture);
      this.gl.deleteFramebuffer(target.framebuffer);
    }
  }

  /** Down-samples the full heightfield into the coarse grid twice: kept as is, and as the erosion start. */
  private seedErosion(scratch: BakeScratch): void {
    const gl = this.gl;
    bindTexture(gl, UNIT.bakeSource, gl.TEXTURE_2D, scratch.source.texture);
    gl.viewport(0, 0, EROSION_SIZE, EROSION_SIZE);
    for (const target of [scratch.original, scratch.state[0]]) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
      this.programs.erosionSeed.use({ source: UNIT.bakeSource, factor: EROSION_FACTOR });
      drawFullscreenTriangle(gl);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  /** Alternates the flow and step passes on the coarse grid; the result ends in `state[0]`. */
  private erode(state: readonly [RenderTexture, RenderTexture], erosion: ErosionParams): void {
    const gl = this.gl;
    const step = { ...erosion, texelKm: TILE_KM / EROSION_SIZE, state: UNIT.bakeSource };
    gl.viewport(0, 0, EROSION_SIZE, EROSION_SIZE);
    for (let pass = 0; pass < EROSION_PASSES; pass++) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, state[1].framebuffer);
      bindTexture(gl, UNIT.bakeSource, gl.TEXTURE_2D, state[0].texture);
      this.programs.erosionFlow.use({ state: UNIT.bakeSource });
      drawFullscreenTriangle(gl);
      gl.bindFramebuffer(gl.FRAMEBUFFER, state[0].framebuffer);
      bindTexture(gl, UNIT.bakeSource, gl.TEXTURE_2D, state[1].texture);
      this.programs.erosionStep.use(step);
      drawFullscreenTriangle(gl);
      if (pass % EROSION_FLUSH_INTERVAL === EROSION_FLUSH_INTERVAL - 1) gl.flush();
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  private bakeShadow(scene: ResolvedScene): void {
    const gl = this.gl;
    const size = HEIGHTMAP_SIZE;
    bindTexture(gl, UNIT.height, gl.TEXTURE_2D, this.terrain.height);
    this.drawInStrips(this.terrain.framebuffers.shadow, size, () =>
      this.programs.shadow.use({
        heightTex: UNIT.height,
        sunDir: scene.sunDir,
        tileSize: TILE_KM,
        maxHeight: this.peakHeight,
        waterLevel: scene.waterLevel,
        texSize: [size, size],
      }),
    );
  }

  /** The blue-noise sampling table (see `generate-blue-noise.ts`), one byte per texel, read with texelFetch. */
  private uploadBlueNoiseTable(): WebGLTexture {
    const gl = this.gl;
    const thresholds = Uint8Array.from(atob(BLUE_NOISE_BASE64), (character) => character.charCodeAt(0));
    const texture = createTexture2D(gl, { internalFormat: gl.R8, width: BLUE_NOISE_SIZE, height: BLUE_NOISE_SIZE, repeat: true });
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, BLUE_NOISE_SIZE, BLUE_NOISE_SIZE, gl.RED, gl.UNSIGNED_BYTE, thresholds);
    return texture;
  }

  private bakeNoiseVolume(): WebGLTexture {
    const gl = this.gl;
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_3D, texture);
    const levels = 1 + Math.log2(NOISE_SIZE);
    gl.texStorage3D(gl.TEXTURE_3D, levels, gl.RGBA8, NOISE_SIZE, NOISE_SIZE, NOISE_SIZE);
    for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, wrap, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const framebuffer = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.viewport(0, 0, NOISE_SIZE, NOISE_SIZE);
    for (let layer = 0; layer < NOISE_SIZE; layer++) {
      gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, texture, 0, layer);
      this.programs.noise.use({ layer, volumeSize: NOISE_SIZE });
      drawFullscreenTriangle(gl);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(framebuffer);
    gl.bindTexture(gl.TEXTURE_3D, texture);
    gl.generateMipmap(gl.TEXTURE_3D);
    return texture;
  }
}
