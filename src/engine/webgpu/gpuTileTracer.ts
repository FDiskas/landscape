import { UNIT } from "../bakeLayout";
import type { Vec3 } from "../catalog";
import type { Frame, Region } from "../frame";
import { bindTexture, createTexture2D, type UniformValues } from "../gl";
import type { AccumulateOptions, ImageTarget } from "../landscapeRenderer";
import { PACK_TILE } from "../shaders/vr";
import { LARGEST_TILE, type RefinementTile } from "../vr/refinement";
import { tileRays, type TileTracer, type TracedView } from "../vr/tileTracer";
import { FullscreenPass, type PassInputs } from "./fullscreenPass";
import type { GpuCameraTrace } from "./gpuCameraTrace";
import type { GpuDevice } from "./gpuDevice";
import { ACCUMULATION_FORMAT, STATS_FORMAT } from "./gpuImageTarget";
import { GpuTexture } from "./gpuTexture";

/** What the tracer needs from the renderer that owns the terrain, the weather and their textures. */
export interface GpuScene {
  isReady(frame: Frame): boolean;
  eye(frame: Frame): Vec3;
  /** The page's own camera shader, so that VR has no large shader to wait for; null while it compiles. */
  findTrace(frame: Frame): GpuCameraTrace | null;
  /** Everything a camera shader reads, for rays in any direction. */
  inputs(frame: Frame, image: ImageTarget, options: AccumulateOptions): PassInputs;
}

const CHANNELS = 4;
const TEXEL_BYTES = CHANNELS * Uint16Array.BYTES_PER_ELEMENT;
const EFFECTS_TEXEL_BYTES = CHANNELS;
const TILE_SIZE = { width: LARGEST_TILE, height: LARGEST_TILE };
const PACKED_FORMAT: GPUTextureFormat = "rgba16float";
const EFFECTS_FORMAT: GPUTextureFormat = "rgba8unorm";

interface TileTextures {
  readonly light: GpuTexture;
  readonly stats: GpuTexture;
  /** Light and distance in one small texture, to be read back. */
  readonly packed: GpuTexture;
  readonly effects: GpuTexture;
  /** The camera shader wants an average to add to. It never reads these, because each tile is a first sample. */
  readonly noLight: GpuTexture;
  readonly noStats: GpuTexture;
}

/** Traces with WebGPU, and carries each finished tile over to the WebGL context that a headset looks at. */
export class GpuTileTracer implements TileTracer {
  private readonly pack: FullscreenPass;
  private textures: TileTextures | null = null;
  /** Buffers that wait for their next tile. */
  private readonly idleBuffers: GPUBuffer[] = [];
  private arrivals: Promise<void> = Promise.resolve();
  private uploaded: { readonly light: WebGLTexture; readonly effects: WebGLTexture } | null = null;
  /** Kept until the next call that may throw: tiles arrive outside of any. */
  private problem: unknown = null;
  private isDisposed = false;

  constructor(
    private readonly gpu: GpuDevice,
    private readonly gl: WebGL2RenderingContext,
    private readonly scene: GpuScene,
  ) {
    this.pack = new FullscreenPass(gpu, { label: "VR tile", glsl: PACK_TILE, formats: [PACKED_FORMAT, EFFECTS_FORMAT] });
  }

  isReady(frame: Frame): boolean {
    return this.scene.isReady(frame) && this.pack.isReady;
  }

  eye(frame: Frame): Vec3 {
    return this.scene.eye(frame);
  }

  trace(view: TracedView, tile: RefinementTile, region: Region): void {
    if (this.problem) throw this.problem;
    const { frame } = view;
    const { image, options, uniforms } = tileRays(view, tile);
    const trace = this.scene.findTrace(frame);
    if (!trace) throw new Error("The camera shader is still compiling");
    const { light, stats, noLight, noStats } = (this.textures ??= this.createTextures());
    const scene = this.scene.inputs(frame, image, options);
    this.gpu.submit((encoder) =>
      trace.draw(encoder, {
        ...TILE_SIZE,
        frame,
        inputs: {
          uniforms: { ...scene.uniforms, ...uniforms, adaptive: 0, accumQuantized: 0, blend: 0 },
          textures: { ...scene.textures, history: noLight, statsTex: noStats },
        },
        views: [light.levelView(0), stats.levelView(0)],
        region,
      }),
    );
  }

  collect({ edge }: RefinementTile, store: (inputs: UniformValues) => void): void {
    if (!this.textures) throw new Error("No tile was traced");
    const { light, stats, packed, effects } = this.textures;
    const buffer = this.idleBuffers.pop() ?? this.createBuffer();
    const lightBytes = edge * edge * TEXEL_BYTES;
    const effectsBytes = edge * edge * EFFECTS_TEXEL_BYTES;
    this.gpu.submit((encoder) => {
      this.pack.draw(
        encoder,
        { uniforms: {}, textures: { lightTex: light, tileStatsTex: stats } },
        { views: [packed.levelView(0), effects.levelView(0)], region: { x: 0, y: 0, width: edge, height: edge } },
      );
      // Tiles are at least 64 px wide, so their rows meet the alignment that WebGPU wants.
      encoder.copyTextureToBuffer({ texture: packed.raw }, { buffer, bytesPerRow: edge * TEXEL_BYTES }, [edge, edge]);
      encoder.copyTextureToBuffer({ texture: effects.raw }, { buffer, offset: lightBytes, bytesPerRow: edge * EFFECTS_TEXEL_BYTES }, [edge, edge]);
    });
    const arrive = () => {
      if (this.isDisposed) return;
      this.upload(edge, {
        light: new Uint16Array(buffer.getMappedRange(0, lightBytes)),
        effects: new Uint8Array(buffer.getMappedRange(lightBytes, effectsBytes)),
      });
      buffer.unmap();
      this.idleBuffers.push(buffer);
      store({ tileTex: UNIT.image, tileEffectsTex: UNIT.refinement });
    };
    const fail = (problem: unknown) => {
      if (!this.isDisposed) this.problem ??= problem;
    };
    this.arrivals = Promise.all([this.arrivals, buffer.mapAsync(GPUMapMode.READ, 0, lightBytes + effectsBytes)]).then(arrive).catch(fail);
  }

  async settle(): Promise<void> {
    await this.arrivals;
    if (this.problem) throw this.problem;
  }

  dispose(): void {
    this.isDisposed = true;
    for (const buffer of this.idleBuffers.splice(0)) buffer.destroy();
    for (const texture of Object.values(this.textures ?? {})) texture.destroy();
    this.textures = null;
    for (const texture of Object.values(this.uploaded ?? {})) this.gl.deleteTexture(texture);
    this.uploaded = null;
  }

  /** Brings a tile into the headset's context and leaves it bound to the units that `collect` names. */
  private upload(edge: number, texels: { readonly light: Uint16Array; readonly effects: Uint8Array }): void {
    const { gl } = this;
    gl.activeTexture(gl.TEXTURE0 + UNIT.image);
    this.uploaded ??= {
      light: createTexture2D(gl, { ...TILE_SIZE, internalFormat: gl.RGBA16F }),
      effects: createTexture2D(gl, { ...TILE_SIZE, internalFormat: gl.RGBA8 }),
    };
    bindTexture(gl, UNIT.image, gl.TEXTURE_2D, this.uploaded.light);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, edge, edge, gl.RGBA, gl.HALF_FLOAT, texels.light);
    bindTexture(gl, UNIT.refinement, gl.TEXTURE_2D, this.uploaded.effects);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, edge, edge, gl.RGBA, gl.UNSIGNED_BYTE, texels.effects);
  }

  private createBuffer(): GPUBuffer {
    return this.gpu.device.createBuffer({
      label: "VR tile",
      size: LARGEST_TILE * LARGEST_TILE * (TEXEL_BYTES + EFFECTS_TEXEL_BYTES),
      usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ,
    });
  }

  private createTextures(): TileTextures {
    const { gpu } = this;
    const nothing = { width: 1, height: 1 };
    return {
      light: new GpuTexture(gpu, { label: "VR tile light", format: ACCUMULATION_FORMAT, ...TILE_SIZE }),
      stats: new GpuTexture(gpu, { label: "VR tile statistics", format: STATS_FORMAT, ...TILE_SIZE }),
      packed: new GpuTexture(gpu, { label: "VR tile to read", format: PACKED_FORMAT, ...TILE_SIZE, usage: GPUTextureUsage.COPY_SRC }),
      effects: new GpuTexture(gpu, { label: "VR tile effects to read", format: EFFECTS_FORMAT, ...TILE_SIZE, usage: GPUTextureUsage.COPY_SRC }),
      noLight: new GpuTexture(gpu, { label: "No light yet", format: ACCUMULATION_FORMAT, ...nothing }),
      noStats: new GpuTexture(gpu, { label: "No statistics yet", format: STATS_FORMAT, ...nothing }),
    };
  }
}
