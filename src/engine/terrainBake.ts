import { HEIGHTMAP_SIZE, TILE_KM, UNIT } from "./bakeLayout";
import {
  bindTexture,
  createFramebuffer,
  createTexture2D,
  drawFullscreenTriangle,
  drawInStrips,
  type ShaderProgram,
} from "./gl";
import { HeightfieldBake, type HeightfieldPrograms } from "./heightfieldBake";
import type { ResolvedScene } from "./settings";
import { VALLEY_FLOOR_SIZE, valleyFloorGrid } from "./valleyFloor";

/** The probe packs 2×2 heightfield texels into one RGBA texel. */
const PROBE_SIZE = HEIGHTMAP_SIZE / 2;
/** Room above the heightfield for outcrops and boulders finer than a texel (km). */
const SUB_TEXEL_RELIEF_KM = 0.002;

export interface TerrainPrograms extends HeightfieldPrograms {
  readonly surface: ShaderProgram;
  readonly shadow: ShaderProgram;
  readonly probe: ShaderProgram;
}

export interface TerrainBakeConfig {
  readonly surfaceFormat: number;
  readonly programs: TerrainPrograms;
  readonly earthDemTexture: WebGLTexture;
  readonly noiseVolume: WebGLTexture;
}

/**
 * The baked terrain: the heightfield, the surface layers and the sun's
 * visibility, rebuilt only when the scene's terrain or sun changes. It also
 * answers height questions from a CPU copy of the heightfield.
 */
export class TerrainBake {
  readonly height: WebGLTexture;
  readonly surface: WebGLTexture;
  readonly shadow: WebGLTexture;
  /** Where cold air pools: R the valley floor, G the floor of the hollow (km); see valleyFloor.ts. */
  readonly valleyFloor: WebGLTexture;
  private readonly framebuffers: Record<"height" | "surface" | "shadow" | "probe", WebGLFramebuffer>;
  private readonly heightfield: HeightfieldBake;
  private readonly heightProbe = new Float32Array(PROBE_SIZE * PROBE_SIZE * 4);
  private readonly programs: TerrainPrograms;
  private terrainKey = "";
  private shadowKey = "";
  private peak = 1;

  constructor(
    private readonly gl: WebGL2RenderingContext,
    config: TerrainBakeConfig,
  ) {
    this.programs = config.programs;
    const size = HEIGHTMAP_SIZE;
    this.height = createTexture2D(gl, { internalFormat: gl.RG32F, width: size, height: size, repeat: true, mipmaps: true });
    this.surface = createTexture2D(gl, { internalFormat: config.surfaceFormat, width: size, height: size, repeat: true });
    this.shadow = createTexture2D(gl, { internalFormat: gl.R8, width: size, height: size, repeat: true });
    this.valleyFloor = createTexture2D(gl, {
      internalFormat: gl.RG32F,
      width: VALLEY_FLOOR_SIZE,
      height: VALLEY_FLOOR_SIZE,
      repeat: true,
    });
    const probe = createTexture2D(gl, { internalFormat: gl.RGBA32F, width: PROBE_SIZE, height: PROBE_SIZE });
    this.framebuffers = {
      height: createFramebuffer(gl, this.height),
      surface: createFramebuffer(gl, this.surface),
      shadow: createFramebuffer(gl, this.shadow),
      probe: createFramebuffer(gl, probe),
    };
    this.heightfield = new HeightfieldBake(gl, config.programs, config.earthDemTexture, config.noiseVolume);
  }

  /** Height (km) of the highest peak. */
  get peakHeight(): number {
    return this.peak;
  }

  /** Bakes terrain and sun visibility when the scene needs it. Cheap when nothing changed. */
  prepare(scene: ResolvedScene): void {
    if (scene.terrainKey !== this.terrainKey) {
      this.bakeTerrain(scene);
      this.terrainKey = scene.terrainKey;
      this.shadowKey = "";
    }
    if (scene.shadowKey !== this.shadowKey) {
      this.bakeShadow(scene);
      this.shadowKey = scene.shadowKey;
    }
  }

  bindTextures(): void {
    const gl = this.gl;
    bindTexture(gl, UNIT.height, gl.TEXTURE_2D, this.height);
    bindTexture(gl, UNIT.surface, gl.TEXTURE_2D, this.surface);
    bindTexture(gl, UNIT.shadow, gl.TEXTURE_2D, this.shadow);
    bindTexture(gl, UNIT.valleyFloor, gl.TEXTURE_2D, this.valleyFloor);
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

  private bakeTerrain(scene: ResolvedScene): void {
    const gl = this.gl;
    const size = HEIGHTMAP_SIZE;
    this.heightfield.bake(scene.terrain, scene.erosion, this.framebuffers.height);
    bindTexture(gl, UNIT.height, gl.TEXTURE_2D, this.height);
    // The coarse levels hold the height smoothed over a few texels: rock beds follow that, not the texel-scale ripple.
    gl.generateMipmap(gl.TEXTURE_2D);
    this.programs.surface.use({ heightTex: UNIT.height, texelKm: TILE_KM / size });
    drawInStrips(gl, this.framebuffers.surface, size);
    this.readHeightProbe();
    this.uploadValleyFloor();
  }

  private uploadValleyFloor(): void {
    const gl = this.gl;
    const size = VALLEY_FLOOR_SIZE;
    bindTexture(gl, UNIT.valleyFloor, gl.TEXTURE_2D, this.valleyFloor);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, size, size, gl.RG, gl.FLOAT, valleyFloorGrid(this.heightProbe, PROBE_SIZE));
  }

  /** Reads the heightfield back, one texel per 2×2 block, for height questions and the peak. */
  private readHeightProbe(): void {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.framebuffers.probe);
    gl.viewport(0, 0, PROBE_SIZE, PROBE_SIZE);
    this.programs.probe.use({ heightTex: UNIT.height });
    drawFullscreenTriangle(gl);
    gl.readPixels(0, 0, PROBE_SIZE, PROBE_SIZE, gl.RGBA, gl.FLOAT, this.heightProbe);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    let highest = -Infinity;
    for (let i = 0; i < this.heightProbe.length; i++) {
      const value = this.heightProbe[i] ?? 0;
      if (value > highest) highest = value;
    }
    this.peak = highest === -Infinity ? 0 : highest;
  }

  private bakeShadow(scene: ResolvedScene): void {
    const size = HEIGHTMAP_SIZE;
    bindTexture(this.gl, UNIT.height, this.gl.TEXTURE_2D, this.height);
    this.programs.shadow.use({
      heightTex: UNIT.height,
      sunDir: scene.sunDir,
      tileSize: TILE_KM,
      maxHeight: this.peak,
      waterLevel: scene.waterLevel,
      texSize: [size, size],
    });
    drawInStrips(this.gl, this.framebuffers.shadow, size);
  }
}
