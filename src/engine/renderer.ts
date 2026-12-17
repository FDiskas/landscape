import { cameraBasis, projectDirection, type CameraBasis, type CameraState } from "./camera";
import {
  bindTexture,
  createFramebuffer,
  createProgram,
  createTexture2D,
  drawFullscreenTriangle,
  type ShaderProgram,
  type UniformValues,
} from "./gl";
import type { ResolvedScene } from "./settings";
import { BAKE_NOISE_VOLUME, BAKE_PROBE, BAKE_SHADOW, BAKE_SURFACE, BAKE_TERRAIN } from "./shaders/bake";
import { FINISH } from "./shaders/finish";
import { TRACE } from "./shaders/trace";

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
  samples: number;
}

export interface Frame {
  readonly scene: ResolvedScene;
  readonly camera: CameraState;
}

const UNIT = { height: 0, surface: 1, shadow: 2, noise: 3, history: 4, image: 5 } as const;
const TILE_KM = 48;
const HEIGHTMAP_SIZE = 2048;
const PROBE_BLOCK = 4;
const PROBE_SIZE = HEIGHTMAP_SIZE / PROBE_BLOCK;
const NOISE_SIZE = 128;
const BAKE_STRIP_ROWS = 256;
const CLOUD_FLOOR_KM = 1.5;
const CLOUD_THICKNESS_KM = 1.5;
const SHAFT_GAIN = 0.55;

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

interface Programs {
  readonly terrain: ShaderProgram;
  readonly surface: ShaderProgram;
  readonly shadow: ShaderProgram;
  readonly probe: ShaderProgram;
  readonly noise: ShaderProgram;
  readonly trace: ShaderProgram;
  readonly finish: ShaderProgram;
}

function requireExtensions(gl: WebGL2RenderingContext): void {
  for (const name of ["EXT_color_buffer_float", "OES_texture_float_linear"]) {
    if (!gl.getExtension(name)) throw new Error(`This browser lacks ${name}. Use a desktop browser with hardware acceleration.`);
  }
}

/**
 * Owns the WebGL 2 context. Bakes terrain and noise into textures, adds
 * jittered samples to accumulation targets and resolves them through the lens
 * pass. It installs no event listeners and runs no clock.
 */
export class LandscapeRenderer {
  private readonly programs: Programs;
  private readonly terrain: TerrainTextures;
  private readonly noiseVolume: WebGLTexture;
  private readonly heightProbe = new Float32Array(PROBE_SIZE * PROBE_SIZE * 4);
  private terrainKey = "";
  private shadowKey = "";
  private peakHeight = 1;

  private constructor(private readonly gl: WebGL2RenderingContext) {
    requireExtensions(gl);
    gl.disable(gl.DITHER);
    this.programs = {
      terrain: createProgram(gl, BAKE_TERRAIN, "Terrain"),
      surface: createProgram(gl, BAKE_SURFACE, "Surface"),
      shadow: createProgram(gl, BAKE_SHADOW, "Shadow"),
      probe: createProgram(gl, BAKE_PROBE, "Probe"),
      noise: createProgram(gl, BAKE_NOISE_VOLUME, "Noise"),
      trace: createProgram(gl, TRACE, "Trace"),
      finish: createProgram(gl, FINISH, "Finish"),
    };
    this.terrain = this.createTerrainTextures();
    this.noiseVolume = this.bakeNoiseVolume();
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

  get maxImageSize(): number {
    const gl = this.gl;
    return Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE) as number, gl.getParameter(gl.MAX_RENDERBUFFER_SIZE) as number);
  }

  /** Bakes terrain and sun visibility when the scene needs it. Cheap when nothing changed. */
  prepare(scene: ResolvedScene): void {
    if (scene.terrainKey !== this.terrainKey) {
      this.bakeTerrain(scene.terrain);
      this.terrainKey = scene.terrainKey;
      this.shadowKey = "";
    }
    if (scene.shadowKey !== this.shadowKey) {
      this.bakeShadow(scene);
      this.shadowKey = scene.shadowKey;
    }
  }

  /** Highest ground (km) near a point, from block maxima of the baked heightfield. */
  groundHeight(x: number, z: number): number {
    const scale = PROBE_SIZE / TILE_KM;
    const u = x * scale - 0.5;
    const v = z * scale - 0.5;
    const u0 = Math.floor(u);
    const v0 = Math.floor(v);
    const fu = u - u0;
    const fv = v - v0;
    const at = (i: number, j: number) => {
      const wrappedI = ((i % PROBE_SIZE) + PROBE_SIZE) % PROBE_SIZE;
      const wrappedJ = ((j % PROBE_SIZE) + PROBE_SIZE) % PROBE_SIZE;
      return this.heightProbe[(wrappedJ * PROBE_SIZE + wrappedI) * 4] ?? 0;
    };
    const top = at(u0, v0) * (1 - fu) + at(u0 + 1, v0) * fu;
    const bottom = at(u0, v0 + 1) * (1 - fu) + at(u0 + 1, v0 + 1) * fu;
    return top * (1 - fv) + bottom * fv;
  }

  surfaceLevel(scene: ResolvedScene, x: number, z: number): number {
    return Math.max(this.groundHeight(x, z), scene.waterLevel);
  }

  basis(frame: Frame): CameraBasis {
    return cameraBasis(frame.camera, this.surfaceLevel(frame.scene, frame.camera.x, frame.camera.z));
  }

  createTarget(width: number, height: number): AccumulationTarget {
    const gl = this.gl;
    const make = () => createTexture2D(gl, { internalFormat: gl.RGBA16F, width, height, mipmaps: true });
    const textures = [make(), make()] as const;
    return {
      width,
      height,
      textures,
      framebuffers: [createFramebuffer(gl, textures[0]), createFramebuffer(gl, textures[1])],
      samples: 0,
    };
  }

  disposeTarget(target: AccumulationTarget): void {
    for (const texture of target.textures) this.gl.deleteTexture(texture);
    for (const framebuffer of target.framebuffers) this.gl.deleteFramebuffer(framebuffer);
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
    this.programs.trace.use({
      ...frame.scene.shading,
      ...this.cloudLayer(),
      heightTex: UNIT.height,
      surfaceTex: UNIT.surface,
      shadowTex: UNIT.shadow,
      noiseTex: UNIT.noise,
      history: UNIT.history,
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
      resolution: [output.width, output.height],
      sourceHeight: target.height,
    });
    drawFullscreenTriangle(gl);
  }

  /** Resolves into an RGBA8 texture and reads it back top row first. */
  readImage(target: AccumulationTarget, frame: Frame): ImageData {
    const gl = this.gl;
    const { width, height } = target;
    const texture = createTexture2D(gl, { internalFormat: gl.RGBA8, width, height });
    const framebuffer = createFramebuffer(gl, texture);
    this.resolve(target, frame, { framebuffer, width, height });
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
    gl.deleteFramebuffer(framebuffer);
    gl.deleteTexture(texture);
    return new ImageData(pixels, width, height);
  }

  private setScissor(region: Region | undefined): void {
    const gl = this.gl;
    if (!region) return;
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(region.x, region.y, region.width, region.height);
  }

  private cloudLayer(): UniformValues {
    const cloudBase = Math.max(CLOUD_FLOOR_KM, this.peakHeight * 0.72 + 0.45);
    return { cloudBase, cloudTop: cloudBase + CLOUD_THICKNESS_KM };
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
  }

  private createTerrainTextures(): TerrainTextures {
    const gl = this.gl;
    const size = HEIGHTMAP_SIZE;
    const height = createTexture2D(gl, { internalFormat: gl.RG32F, width: size, height: size, repeat: true });
    const surface = createTexture2D(gl, { internalFormat: gl.RGBA16F, width: size, height: size, repeat: true });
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

  private bakeTerrain(terrain: UniformValues): void {
    const gl = this.gl;
    const { framebuffers } = this.terrain;
    const size = HEIGHTMAP_SIZE;
    this.drawInStrips(framebuffers.height, size, () =>
      this.programs.terrain.use({ ...terrain, texSize: [size, size], tileSize: TILE_KM }),
    );
    bindTexture(gl, UNIT.height, gl.TEXTURE_2D, this.terrain.height);
    this.drawInStrips(framebuffers.surface, size, () =>
      this.programs.surface.use({ heightTex: UNIT.height, texelKm: TILE_KM / size }),
    );
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffers.probe);
    gl.viewport(0, 0, PROBE_SIZE, PROBE_SIZE);
    this.programs.probe.use({ heightTex: UNIT.height, blockSize: PROBE_BLOCK });
    drawFullscreenTriangle(gl);
    gl.readPixels(0, 0, PROBE_SIZE, PROBE_SIZE, gl.RGBA, gl.FLOAT, this.heightProbe);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    let peak = 0;
    for (let i = 0; i < this.heightProbe.length; i += 4) peak = Math.max(peak, this.heightProbe[i] ?? 0);
    this.peakHeight = peak;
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
        texSize: [size, size],
      }),
    );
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
