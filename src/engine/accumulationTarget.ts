import { accumulationInternalFormat, type GpuCapabilities } from "./capabilities";
import {
  createFramebuffer,
  createTexture2D,
  deleteRenderTexture,
  GpuAllocationError,
  GpuContextLostError,
  type RenderTexture,
} from "./gl";
import { BLOCK_SIZE } from "./shaders/refinement";

export interface AccumulationTarget {
  readonly width: number;
  readonly height: number;
  readonly textures: readonly [WebGLTexture, WebGLTexture];
  readonly framebuffers: readonly [WebGLFramebuffer, WebGLFramebuffer];
  /** Reserved up front by `createStill` / `createTileStill`, so a long render cannot fail at its last step. */
  readonly readback?: RenderTexture;
  readonly refinement?: RenderTexture;
  samples: number;
}

/** Creates and disposes the textures that hold a running image average. */
export class AccumulationTargets {
  constructor(
    private readonly gl: WebGL2RenderingContext,
    private readonly capabilities: GpuCapabilities,
  ) {}

  createPreview(width: number, height: number): AccumulationTarget {
    const target = this.create(width, height, true);
    if (this.capabilities.accumulation === "rgba8") return target;
    try {
      const texture = createTexture2D(this.gl, {
        internalFormat: this.gl.R8,
        width: Math.ceil(width / BLOCK_SIZE),
        height: Math.ceil(height / BLOCK_SIZE),
      });
      return { ...target, refinement: { texture, framebuffer: this.framebufferOrDispose(texture) } };
    } catch (problem) {
      if (problem instanceof GpuAllocationError) return target;
      this.dispose(target);
      throw problem;
    }
  }

  /** Small mipmapped HDR pair used to provide global bloom and light shafts during tiled exports. */
  createGuide(width: number, height: number): AccumulationTarget {
    const target = this.create(width, height, true);
    try {
      this.commitMemory(target.framebuffers);
      return target;
    } catch (problem) {
      this.dispose(target);
      throw problem;
    }
  }

  /**
   * Bounded-memory tile target: non-mipmapped padded accumulation pair plus an
   * exact-size RGBA8 readback target, reused across every tile of an export.
   */
  createTileStill(tileWidth: number, tileHeight: number, pad: number): AccumulationTarget {
    const gl = this.gl;
    if (this.capabilities.simulateStillMemoryFailure) throw new GpuAllocationError(0, gl.OUT_OF_MEMORY);
    const paddedWidth = tileWidth + pad * 2;
    const paddedHeight = tileHeight + pad * 2;
    const target = this.create(paddedWidth, paddedHeight, false);
    let still = target;
    try {
      const texture = createTexture2D(gl, { internalFormat: gl.RGBA8, width: tileWidth, height: tileHeight });
      const readback = { texture, framebuffer: this.framebufferOrDispose(texture) };
      still = { ...target, readback };
      this.commitMemory([...target.framebuffers, readback.framebuffer]);
      return still;
    } catch (problem) {
      this.dispose(still);
      throw problem;
    }
  }

  private create(width: number, height: number, mipmaps: boolean): AccumulationTarget {
    const gl = this.gl;
    const textures: WebGLTexture[] = [];
    const framebuffers: WebGLFramebuffer[] = [];
    try {
      for (let index = 0; index < 2; index++) {
        textures.push(
          createTexture2D(gl, {
            internalFormat: accumulationInternalFormat(gl, this.capabilities.accumulation),
            width,
            height,
            mipmaps,
          }),
        );
      }
      const [first, second] = textures as [WebGLTexture, WebGLTexture];
      framebuffers.push(createFramebuffer(gl, first));
      framebuffers.push(createFramebuffer(gl, second));
      return {
        width,
        height,
        textures: [first, second],
        framebuffers: framebuffers as unknown as [WebGLFramebuffer, WebGLFramebuffer],
        samples: 0,
      };
    } catch (problem) {
      for (const framebuffer of framebuffers) gl.deleteFramebuffer(framebuffer);
      for (const texture of textures) gl.deleteTexture(texture);
      throw problem;
    }
  }

  /**
   * A target for a small full-frame still (e.g. thumbnails): the accumulation pair
   * plus the RGBA8 readback, each cleared once so the GPU commits its memory now.
   */
  createStill(width: number, height: number): AccumulationTarget {
    const gl = this.gl;
    if (this.capabilities.simulateStillMemoryFailure) throw new GpuAllocationError(0, gl.OUT_OF_MEMORY);
    const target = this.create(width, height, true);
    let still = target;
    try {
      const texture = createTexture2D(gl, { internalFormat: gl.RGBA8, width, height });
      const readback = { texture, framebuffer: this.framebufferOrDispose(texture) };
      still = { ...target, readback };
      this.commitMemory([...target.framebuffers, readback.framebuffer]);
      return still;
    } catch (problem) {
      this.dispose(still);
      throw problem;
    }
  }

  dispose(target: AccumulationTarget): void {
    for (const texture of target.textures) this.gl.deleteTexture(texture);
    for (const framebuffer of target.framebuffers) this.gl.deleteFramebuffer(framebuffer);
    if (target.readback) deleteRenderTexture(this.gl, target.readback);
    if (target.refinement) deleteRenderTexture(this.gl, target.refinement);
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
    if (gl.isContextLost()) throw new GpuContextLostError();
    for (const framebuffer of framebuffers) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const err = gl.getError();
    if (gl.isContextLost() || err === gl.CONTEXT_LOST_WEBGL) throw new GpuContextLostError();
    if (err === gl.OUT_OF_MEMORY) throw new GpuAllocationError(0, err);
  }
}
