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
import type { WaterFields } from "./hydrology";
import type { ResolvedScene } from "./settings";
import type { TerrainTextures } from "./terrainBake";
import { VALLEY_FLOOR_SIZE, valleyFloorFromMinima } from "./valleyFloor";

const SHADOW_STRIP_ROWS_MOBILE = 128;
const SHADOW_STRIP_ROWS_DESKTOP = 256;

export interface TerrainPrograms extends HeightfieldPrograms {
  readonly surface: ShaderProgram;
  readonly shadow: ShaderProgram;
  readonly probe: ShaderProgram;
}

export interface GlTerrainConfig {
  readonly surfaceFormat: number;
  readonly deviceClass: DeviceClass;
  readonly programs: TerrainPrograms;
  readonly earthDemTexture: WebGLTexture;
  readonly noiseVolume: WebGLTexture;
}

/** WebGL 2 terrain textures; frees all transient and persistent GPU resources on disposal. */
export class GlTerrainTextures implements TerrainTextures {
  readonly size: number;
  readonly height: WebGLTexture;
  readonly surface: WebGLTexture;
  readonly shadow: WebGLTexture;
  private readonly flow: WebGLTexture;
  private readonly coast: WebGLTexture;
  private readonly probeSize: number;
  private readonly stripRows: number;
  /** Where cold air pools: R the valley floor, G the floor of the hollow (km); see valleyFloor.ts. */
  readonly valleyFloor: WebGLTexture;
  private readonly framebuffers: Record<"surface" | "shadow", WebGLFramebuffer>;
  private readonly heightfield: HeightfieldBake;
  private rawHeightTarget: { readonly key: string; readonly target: RenderTexture } | null = null;
  private reading?: { readonly key: string; readonly fence: WebGLSync; readonly probe: RenderTexture };
  private readonly heightProbe: Float32Array;
  private readonly programs: TerrainPrograms;

  constructor(
    private readonly gl: WebGL2RenderingContext,
    config: GlTerrainConfig,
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

  dispose(): void {
    this.cancel();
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
  }

  cancel(): void {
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

  /** Steps incremental erosion across frames, then packs and reads the transient probe before freeing it. */
  stepRelief(scene: ResolvedScene): Float32Array | null {
    const gl = this.gl;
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
      if (!done) return null;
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
      return null;
    }
    const status = gl.clientWaitSync(this.reading.fence, 0, 0);
    if (status === gl.TIMEOUT_EXPIRED) return null;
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
    return this.heightProbe;
  }

  install(fields: WaterFields): void {
    const gl = this.gl;
    const size = this.size;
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

  bakeSunShadow(scene: ResolvedScene, peakKm: number): void {
    const size = this.size;
    bindTexture(this.gl, UNIT.height, this.gl.TEXTURE_2D, this.height);
    this.programs.shadow.use({
      heightTex: UNIT.height,
      sunDir: scene.sunDir,
      tileSize: TILE_KM,
      maxHeight: peakKm,
      texSize: [size, size],
    });
    drawInStrips(this.gl, this.framebuffers.shadow, size, this.stripRows);
  }
}
