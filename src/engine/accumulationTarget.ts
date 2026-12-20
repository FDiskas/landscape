import { accumulationInternalFormat, type GpuCapabilities } from "./capabilities";
import {
  createFramebuffer,
  createTexture2D,
  deleteRenderTexture,
  GpuAllocationError,
  type RenderTexture,
} from "./gl";
import { BLOCK_SIZE } from "./shaders/refinement";

export interface AccumulationTarget {
  readonly width: number;
  readonly height: number;
  readonly textures: readonly [WebGLTexture, WebGLTexture];
  readonly framebuffers: readonly [WebGLFramebuffer, WebGLFramebuffer];
  /** Reserved up front by `createStill`, so a long render cannot fail at its last step. */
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
    const target = this.create(width, height);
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

  private create(width: number, height: number): AccumulationTarget {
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
  createStill(width: number, height: number): AccumulationTarget {
    const gl = this.gl;
    if (this.capabilities.simulateStillMemoryFailure) throw new GpuAllocationError(0, gl.OUT_OF_MEMORY);
    const target = this.create(width, height);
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
    for (const framebuffer of framebuffers) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (gl.getError() === gl.OUT_OF_MEMORY) throw new GpuAllocationError(0, gl.OUT_OF_MEMORY);
  }
}
