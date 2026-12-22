import { terrainHeightmapSize, TILE_KM, UNIT } from "./bakeLayout";
import type { DeviceClass } from "./capabilities";
import {
  bindTexture,
  createFramebuffer,
  createRenderTexture,
  createTexture2D,
  deleteRenderTexture,
  drawFullscreenTriangle,
  drawInStrips,
  GpuAllocationError,
  GpuContextLostError,
  type RenderTexture,
  type ShaderProgram,
} from "./gl";
import { HeightfieldBake, type HeightfieldPrograms } from "./heightfieldBake";
import { startWaterBake, type WaterFields } from "./hydrology";
import type { ResolvedScene } from "./settings";
import { VALLEY_FLOOR_SIZE, valleyFloorFromMinima } from "./valleyFloor";

/** Room above the heightfield for outcrops and boulders finer than a texel (km). */
const SUB_TEXEL_RELIEF_KM = 0.002;
const SHADOW_STRIP_ROWS_MOBILE = 128;
const SHADOW_STRIP_ROWS_DESKTOP = 256;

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
  readonly deviceClass: DeviceClass;
  readonly programs: TerrainPrograms;
  readonly earthDemTexture: WebGLTexture;
  readonly noiseVolume: WebGLTexture;
}

/**
 * The baked terrain: the heightfield, the surface layers and the sun's
 * visibility, rebuilt incrementally only when the scene's terrain or sun changes.
 * Also answers height questions from a CPU copy of the heightfield and frees all
 * transient and persistent GPU resources on disposal.
 */
export class TerrainBake {
  readonly height: WebGLTexture;
  readonly surface: WebGLTexture;
  readonly shadow: WebGLTexture;
  private readonly flow: WebGLTexture;
  private readonly coast: WebGLTexture;
  private readonly size: number;
  private readonly probeSize: number;
  private readonly stripRows: number;
  private installed?: WaterFields;
  private preview?: { key: string; fields: WaterFields };
  private reliefKey = "";
  private pending?: PendingBake;
  /** Where cold air pools: R the valley floor, G the floor of the hollow (km); see valleyFloor.ts. */
  readonly valleyFloor: WebGLTexture;
  private readonly framebuffers: Record<"surface" | "shadow", WebGLFramebuffer>;
  private readonly heightfield: HeightfieldBake;
  private rawHeightTarget: { readonly key: string; readonly target: RenderTexture } | null = null;
  private reading?: { readonly key: string; readonly fence: WebGLSync; readonly probe: RenderTexture };
  private readonly heightProbe: Float32Array;
  private readonly programs: TerrainPrograms;
  private terrainKey = "";
  private shadowKey = "";
  private peak = 1;

  constructor(
    private readonly gl: WebGL2RenderingContext,
    config: TerrainBakeConfig,
  ) {
    this.programs = config.programs;
    const size = terrainHeightmapSize(config.deviceClass);
    this.size = size;
    this.probeSize = size / 2;
    this.stripRows = config.deviceClass === "mobile" ? SHADOW_STRIP_ROWS_MOBILE : SHADOW_STRIP_ROWS_DESKTOP;
    this.heightProbe = new Float32Array(this.probeSize * this.probeSize * 4);
    this.height = createTexture2D(gl, { internalFormat: gl.RG32F, width: size, height: size, repeat: true, mipmaps: true });
    this.flow = createTexture2D(gl, { internalFormat: gl.RGBA16F, width: size / 2, height: size / 2, repeat: true, mipmaps: true });
    const coast = gl.createTexture();
    if (!coast) throw gl.isContextLost() ? new GpuContextLostError() : new GpuAllocationError(0, gl.getError());
    this.coast = coast;
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.coast);
    while (gl.getError() !== gl.NO_ERROR);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.RGBA32F, size / 4, size / 4, 2);
    const coastErr = gl.getError();
    if (coastErr !== gl.NO_ERROR) {
      gl.deleteTexture(this.coast);
      throw gl.isContextLost() || coastErr === gl.CONTEXT_LOST_WEBGL
        ? new GpuContextLostError()
        : new GpuAllocationError(0, coastErr);
    }
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    this.surface = createTexture2D(gl, { internalFormat: config.surfaceFormat, width: size, height: size, repeat: true });
    this.shadow = createTexture2D(gl, { internalFormat: gl.R8, width: size, height: size, repeat: true });
    this.valleyFloor = createTexture2D(gl, {
      internalFormat: gl.RG32F,
      width: VALLEY_FLOOR_SIZE,
      height: VALLEY_FLOOR_SIZE,
      repeat: true,
    });
    this.framebuffers = {
      surface: createFramebuffer(gl, this.surface),
      shadow: createFramebuffer(gl, this.shadow),
    };
    this.heightfield = new HeightfieldBake(gl, {
      programs: config.programs,
      earthDemTexture: config.earthDemTexture,
      noiseVolume: config.noiseVolume,
      heightmapSize: size,
      deviceClass: config.deviceClass,
    });
  }

  /** Height (km) of the highest peak. */
  get peakHeight(): number {
    return this.peak;
  }

  matches(scene: ResolvedScene): boolean {
    return scene.terrainKey === this.terrainKey;
  }

  dispose(): void {
    this.cancelInFlight();
    this.heightfield.dispose();
    const gl = this.gl;
    gl.deleteFramebuffer(this.framebuffers.surface);
    gl.deleteFramebuffer(this.framebuffers.shadow);
    gl.deleteTexture(this.height);
    gl.deleteTexture(this.flow);
    gl.deleteTexture(this.coast);
    gl.deleteTexture(this.surface);
    gl.deleteTexture(this.shadow);
    gl.deleteTexture(this.valleyFloor);
    this.installed = undefined;
    this.preview = undefined;
  }

  private cancelInFlight(): void {
    if (this.reading) {
      this.gl.deleteSync(this.reading.fence);
      deleteRenderTexture(this.gl, this.reading.probe);
      this.reading = undefined;
    }
    if (this.rawHeightTarget) {
      deleteRenderTexture(this.gl, this.rawHeightTarget.target);
      this.rawHeightTarget = null;
    }
    this.heightfield.cancel();
    this.pending?.cancel();
    this.pending = undefined;
  }

  prepare(scene: ResolvedScene, purpose?: "preview"): boolean {
    if (this.gl.isContextLost()) throw new GpuContextLostError();
    if (!this.matches(scene)) {
      // Pickers borrow the textures. Restore the exact bank and flow
      // samples of the visible frame without routing the river again.
      if (this.preview?.key === scene.terrainKey) {
        this.cancelInFlight();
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
    const scale = this.size / TILE_KM;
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
    const x = ((i % this.size) + this.size) % this.size;
    const y = ((j % this.size) + this.size) % this.size;
    const offset = (y * this.size + x) * 2;
    const heights = this.installed?.heights;
    const ground = (heights?.[offset] ?? 0) + SUB_TEXEL_RELIEF_KM;
    return includeWater ? Math.max(ground, heights?.[offset + 1] ?? ground) : ground;
  }

  /** Steps incremental erosion across frames, then packs and reads the transient probe before freeing it. */
  private readyForRouting(scene: ResolvedScene): boolean {
    const gl = this.gl;
    if (scene.reliefKey === this.reliefKey) return true;
    if (this.reading && this.reading.key !== scene.reliefKey) {
      gl.deleteSync(this.reading.fence);
      deleteRenderTexture(gl, this.reading.probe);
      this.reading = undefined;
    }
    if (!this.reading) {
      if (this.rawHeightTarget && this.rawHeightTarget.key !== scene.reliefKey) {
        deleteRenderTexture(gl, this.rawHeightTarget.target);
        this.rawHeightTarget = null;
        this.heightfield.cancel();
      }
      if (!this.rawHeightTarget) {
        this.rawHeightTarget = {
          key: scene.reliefKey,
          target: createRenderTexture(gl, gl.RG32F, this.size),
        };
      }
      const done = this.heightfield.step({
        key: scene.reliefKey,
        terrain: scene.terrain,
        erosion: scene.erosion,
        target: this.rawHeightTarget.target.framebuffer,
      });
      if (!done) return false;
      const probeTexture = createTexture2D(gl, { internalFormat: gl.RGBA32F, width: this.probeSize, height: this.probeSize });
      const probe: RenderTexture = { texture: probeTexture, framebuffer: createFramebuffer(gl, probeTexture) };
      try {
        this.packHeightProbe(this.rawHeightTarget.target.texture, probe.framebuffer);
        const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (!fence) throw gl.isContextLost() ? new GpuContextLostError() : new Error("Cannot read terrain elevations");
        this.reading = { key: scene.reliefKey, fence, probe };
        gl.flush();
      } catch (problem) {
        deleteRenderTexture(gl, probe);
        throw problem;
      } finally {
        deleteRenderTexture(gl, this.rawHeightTarget.target);
        this.rawHeightTarget = null;
      }
      return false;
    }
    const status = gl.clientWaitSync(this.reading.fence, 0, 0);
    if (status === gl.TIMEOUT_EXPIRED) return false;
    const { fence, probe } = this.reading;
    this.reading = undefined;
    gl.deleteSync(fence);
    try {
      if (status === gl.WAIT_FAILED) {
        throw gl.isContextLost() ? new GpuContextLostError() : new Error("Terrain readback failed");
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, probe.framebuffer);
      gl.readPixels(0, 0, this.probeSize, this.probeSize, gl.RGBA, gl.FLOAT, this.heightProbe);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    } finally {
      deleteRenderTexture(gl, probe);
    }
    this.reliefKey = scene.reliefKey;
    return true;
  }

  private start(scene: ResolvedScene): void {
    this.pending?.cancel();
    this.pending = undefined;
    const sameRelief = scene.reliefKey === this.reliefKey;
    if (!this.readyForRouting(scene)) return;
    // Coalesce slider events before cloning the probe into a worker.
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
      size: this.size,
      valleySize: VALLEY_FLOOR_SIZE,
      spanKm: TILE_KM,
      seed: scene.seed,
      coastal: !!scene.terrain.isOcean,
      // Approximate tidal mixing from shelf relief where no gauge data exists.
      tidalRange: 2.4 / (1 + 1.8 * scene.earth.localReliefKm),
      datum: scene.erosion.baseLevel,
      offset: scene.waterLevel - scene.erosion.baseLevel,
      water: scene.waterModel,
    });
    pending.cancel = job.cancel;
    job.fields.then(
      (result) => {
        pending.result = result;
      },
      (error) => {
        pending.error = error;
      },
    );
  }

  private install(fields: WaterFields): void {
    const gl = this.gl;
    const size = this.size;
    this.installed = fields;
    this.peak = fields.peak;
    bindTexture(gl, UNIT.flow, gl.TEXTURE_2D, this.flow);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, size / 2, size / 2, gl.RGBA, gl.FLOAT, fields.flow);
    gl.generateMipmap(gl.TEXTURE_2D);
    bindTexture(gl, UNIT.coast, gl.TEXTURE_2D_ARRAY, this.coast);
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, 0, size / 4, size / 4, 2, gl.RGBA, gl.FLOAT, fields.coast);
    bindTexture(gl, UNIT.height, gl.TEXTURE_2D, this.height);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, size, size, gl.RG, gl.FLOAT, fields.heights);
    // The coarse levels hold the height smoothed over a few texels: rock beds follow that, not the texel-scale ripple.
    gl.generateMipmap(gl.TEXTURE_2D);
    this.programs.surface.use({ heightTex: UNIT.height, texelKm: TILE_KM / size });
    drawInStrips(gl, this.framebuffers.surface, size, this.stripRows);
    const floorSize = VALLEY_FLOOR_SIZE;
    bindTexture(gl, UNIT.valleyFloor, gl.TEXTURE_2D, this.valleyFloor);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, floorSize, floorSize, gl.RG, gl.FLOAT, valleyFloorFromMinima(fields.minima));
  }

  /** Reads the heightfield back, one texel per 2×2 block, for height questions and the peak. */
  private packHeightProbe(texture: WebGLTexture, framebuffer: WebGLFramebuffer): void {
    const gl = this.gl;
    bindTexture(gl, UNIT.height, gl.TEXTURE_2D, texture);
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.viewport(0, 0, this.probeSize, this.probeSize);
    this.programs.probe.use({ heightTex: UNIT.height });
    drawFullscreenTriangle(gl);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  private bakeShadow(scene: ResolvedScene): void {
    const size = this.size;
    bindTexture(this.gl, UNIT.height, this.gl.TEXTURE_2D, this.height);
    this.programs.shadow.use({
      heightTex: UNIT.height,
      sunDir: scene.sunDir,
      tileSize: TILE_KM,
      maxHeight: this.peak,
      texSize: [size, size],
    });
    drawInStrips(this.gl, this.framebuffers.shadow, size, this.stripRows);
  }
}
