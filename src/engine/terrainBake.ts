import { HEIGHTMAP_SIZE, TILE_KM, UNIT } from "./bakeLayout";
import {
  bindTexture,
  createFramebuffer,
  createTexture2D,
  createRenderTexture,
  deleteRenderTexture,
  drawFullscreenTriangle,
  drawInStrips,
  type ShaderProgram,
} from "./gl";
import { HeightfieldBake, type HeightfieldPrograms } from "./heightfieldBake";
import { startWaterBake, type WaterFields } from "./hydrology";
import type { ResolvedScene } from "./settings";
import { VALLEY_FLOOR_SIZE, valleyFloorFromMinima } from "./valleyFloor";

/** The probe packs 2×2 heightfield texels into one RGBA texel. */
const PROBE_SIZE = HEIGHTMAP_SIZE / 2;
/** Room above the heightfield for outcrops and boulders finer than a texel (km). */
const SUB_TEXEL_RELIEF_KM = 0.002;

interface PendingBake {
  key: string;
  cancel: () => void;
  result?: WaterFields;
  error?: Error;
}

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
  private readonly flow: WebGLTexture;
  private readonly coast: WebGLTexture;
  private installed?: WaterFields;
  private preview?: { key: string; fields: WaterFields };
  private reliefKey = "";
  private pending?: PendingBake;
  /** Where cold air pools: R the valley floor, G the floor of the hollow (km); see valleyFloor.ts. */
  readonly valleyFloor: WebGLTexture;
  private readonly framebuffers: Record<"surface" | "shadow" | "probe", WebGLFramebuffer>;
  private readonly heightfield: HeightfieldBake;
  private reading?: { key: string; fence: WebGLSync };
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
    this.flow = createTexture2D(gl, { internalFormat: gl.RGBA16F, width: size/2, height: size/2, repeat: true, mipmaps: true });
    this.coast = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.coast);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.RGBA32F, size/4, size/4, 2);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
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

  matches(scene: ResolvedScene): boolean {
    return scene.terrainKey === this.terrainKey;
  }

  dispose(): void {
    if (this.reading) this.gl.deleteSync(this.reading.fence);
    this.pending?.cancel();
  }

  prepare(scene: ResolvedScene, purpose?: "preview"): boolean {
    if (!this.matches(scene)) {
      // Pickers borrow the textures. Restore the exact bank and flow
      // samples of the visible frame without routing the river again.
      if (this.preview?.key === scene.terrainKey) {
        this.pending?.cancel();
        this.install(this.preview.fields);
      } else {
        if (this.pending?.key !== scene.terrainKey) this.start(scene);
        if (this.pending?.error) throw this.pending.error;
        if (!this.pending?.result) return false;
        this.install(this.pending.result);
      }
      this.pending = undefined;
      this.terrainKey = scene.terrainKey;
      this.shadowKey = "";
    }
    if (purpose === "preview" && this.installed && this.preview?.key !== this.terrainKey) {
      this.preview = { key: this.terrainKey, fields: this.installed };
    }
    if (scene.shadowKey !== this.shadowKey) {
      this.bakeShadow(scene);
      this.shadowKey = scene.shadowKey;
    }
    return true;
  }

  bindTextures(): void {
    const gl = this.gl;
    bindTexture(gl, UNIT.height, gl.TEXTURE_2D, this.height);
    bindTexture(gl, UNIT.flow, gl.TEXTURE_2D, this.flow);
    bindTexture(gl, UNIT.coast, gl.TEXTURE_2D_ARRAY, this.coast);
    bindTexture(gl, UNIT.surface, gl.TEXTURE_2D, this.surface);
    bindTexture(gl, UNIT.shadow, gl.TEXTURE_2D, this.shadow);
    bindTexture(gl, UNIT.valleyFloor, gl.TEXTURE_2D, this.valleyFloor);
  }

  /**
   * Ground height (km) near a point, never below the rendered surface: a
   * bilinear blend of each texel's highest neighbour, plus room for relief
   * finer than a texel. Smooth, so a camera riding on it does not jump.
   */
  groundHeight(x: number, z: number, includeWater = false): number {
    const scale = HEIGHTMAP_SIZE / TILE_KM;
    const u = x * scale - 0.5;
    const v = z * scale - 0.5;
    const u0 = Math.floor(u);
    const v0 = Math.floor(v);
    const fu = u - u0;
    const fv = v - v0;
    const at = (i: number, j: number) => this.neighbourhoodPeak(i, j, includeWater);
    const top = at(u0, v0) * (1 - fu) + at(u0 + 1, v0) * fu;
    const bottom = at(u0, v0 + 1) * (1 - fu) + at(u0 + 1, v0 + 1) * fu;
    return top * (1 - fv) + bottom * fv;
  }

  /** Highest heightfield texel in the 3×3 block around a texel. */
  private neighbourhoodPeak(i: number, j: number, includeWater: boolean): number {
    let peak = -Infinity;
    for (let dj = -1; dj <= 1; dj++) {
      for (let di = -1; di <= 1; di++) peak = Math.max(peak, this.heightTexel(i + di, j + dj, includeWater));
    }
    return peak;
  }

  private heightTexel(i: number, j: number, includeWater: boolean): number {
    const x = ((i % HEIGHTMAP_SIZE) + HEIGHTMAP_SIZE) % HEIGHTMAP_SIZE;
    const y = ((j % HEIGHTMAP_SIZE) + HEIGHTMAP_SIZE) % HEIGHTMAP_SIZE;
    const offset = (y * HEIGHTMAP_SIZE + x) * 2;
    const heights = this.installed?.heights;
    const ground = (heights?.[offset] ?? 0) + SUB_TEXEL_RELIEF_KM;
    return includeWater ? Math.max(ground, heights?.[offset + 1] ?? ground) : ground;
  }

  /** Wait across frames for erosion to complete before reading its compact probe. */
  private readyForRouting(scene: ResolvedScene): boolean {
    const gl = this.gl;
    if (scene.reliefKey === this.reliefKey) return true;
    if (this.reading?.key !== scene.reliefKey) {
      if (this.reading) gl.deleteSync(this.reading.fence);
      const raw = createRenderTexture(gl, gl.RG32F, HEIGHTMAP_SIZE);
      try {
        this.heightfield.bake(scene.terrain, scene.erosion, raw.framebuffer);
        this.packHeightProbe(raw.texture);
        const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (!fence) throw new Error("Cannot read terrain elevations");
        this.reading = { key: scene.reliefKey, fence };
        gl.flush();
      } finally {
        deleteRenderTexture(gl, raw);
      }
      return false;
    }
    const status = gl.clientWaitSync(this.reading.fence, 0, 0);
    if (status === gl.TIMEOUT_EXPIRED) return false;
    gl.deleteSync(this.reading.fence);
    this.reading = undefined;
    if (status === gl.WAIT_FAILED) throw new Error("Terrain readback failed");
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.framebuffers.probe);
    gl.readPixels(0, 0, PROBE_SIZE, PROBE_SIZE, gl.RGBA, gl.FLOAT, this.heightProbe);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.reliefKey = scene.reliefKey;
    return true;
  }

  private start(scene: ResolvedScene): void {
    this.pending?.cancel();
    this.pending = undefined;
    const sameRelief = scene.reliefKey === this.reliefKey;
    if (!this.readyForRouting(scene)) return;
    // Coalesce slider events before cloning the 16 MiB probe into a worker.
    const pending: PendingBake = { key: scene.terrainKey, cancel: () => {} };
    this.pending = pending;
    if (sameRelief) {
      const timer = setTimeout(() => {
        try {
          this.route(scene, pending);
        } catch (problem) {
          pending.error = problem instanceof Error ? problem : new Error(String(problem));
        }
      }, 58);
      pending.cancel = () => clearTimeout(timer);
    } else {
      this.route(scene, pending);
    }
  }

  private route(scene: ResolvedScene, pending: PendingBake): void {
    const job = startWaterBake(this.heightProbe, {
      size: HEIGHTMAP_SIZE, valleySize: VALLEY_FLOOR_SIZE, spanKm: TILE_KM, seed: scene.seed, coastal: !!scene.terrain.isOcean,
      // Approximate tidal mixing from shelf relief where no gauge data exists.
      tidalRange: 2.4 / (1 + 1.8 * scene.earth.localReliefKm),
      datum: scene.erosion.baseLevel, offset: scene.waterLevel - scene.erosion.baseLevel, water: scene.waterModel,
    });
    pending.cancel = job.cancel;
    job.fields.then(result => { pending.result = result; }, error => { pending.error = error; });
  }

  private install(fields: WaterFields): void {
    const gl = this.gl;
    const size = HEIGHTMAP_SIZE;
    this.installed = fields;
    this.peak = fields.peak;
    bindTexture(gl, UNIT.flow, gl.TEXTURE_2D, this.flow);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, size/2, size/2, gl.RGBA, gl.FLOAT, fields.flow);
    gl.generateMipmap(gl.TEXTURE_2D);
    bindTexture(gl, UNIT.coast, gl.TEXTURE_2D_ARRAY, this.coast);
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, 0, size/4, size/4, 2, gl.RGBA, gl.FLOAT, fields.coast);
    bindTexture(gl, UNIT.height, gl.TEXTURE_2D, this.height);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, size, size, gl.RG, gl.FLOAT, fields.heights);
    // The coarse levels hold the height smoothed over a few texels: rock beds follow that, not the texel-scale ripple.
    gl.generateMipmap(gl.TEXTURE_2D);
    this.programs.surface.use({ heightTex: UNIT.height, texelKm: TILE_KM / size });
    drawInStrips(gl, this.framebuffers.surface, size);
    const floorSize = VALLEY_FLOOR_SIZE;
    bindTexture(gl, UNIT.valleyFloor, gl.TEXTURE_2D, this.valleyFloor);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, floorSize, floorSize, gl.RG, gl.FLOAT, valleyFloorFromMinima(fields.minima));
  }

  /** Reads the heightfield back, one texel per 2×2 block, for height questions and the peak. */
  private packHeightProbe(texture: WebGLTexture): void {
    const gl = this.gl;
    bindTexture(gl, UNIT.height, gl.TEXTURE_2D, texture);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.framebuffers.probe);
    gl.viewport(0, 0, PROBE_SIZE, PROBE_SIZE);
    this.programs.probe.use({ heightTex: UNIT.height });
    drawFullscreenTriangle(gl);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  private bakeShadow(scene: ResolvedScene): void {
    const size = HEIGHTMAP_SIZE;
    bindTexture(this.gl, UNIT.height, this.gl.TEXTURE_2D, this.height);
    this.programs.shadow.use({
      heightTex: UNIT.height,
      sunDir: scene.sunDir,
      tileSize: TILE_KM,
      maxHeight: this.peak,
      texSize: [size, size],
    });
    drawInStrips(this.gl, this.framebuffers.shadow, size);
  }
}
