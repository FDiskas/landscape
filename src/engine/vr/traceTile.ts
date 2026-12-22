import { UNIT } from "../bakeLayout";
import type { Region } from "../frame";
import { bindTexture, createTexture2D, drawFullscreenTriangle, GpuAllocationError, type ShaderProgram, type UniformValues } from "../gl";
import { LARGEST_TILE } from "./refinement";

/** Units for the tile's own textures. Each trace binds everything it reads again. */
const COLOR_UNIT = UNIT.image;
const DISTANCE_UNIT = UNIT.history;
const TILE_SIZE = { width: LARGEST_TILE, height: LARGEST_TILE };

/**
 * The small target that every ray of the panorama passes through. The trace shader is huge, and drivers build it
 * again for each new kind of target or blending, which can take seconds. Here it only ever meets one.
 */
export class TraceTile {
  private readonly color: WebGLTexture;
  private readonly distance: WebGLTexture;
  private readonly framebuffer: WebGLFramebuffer;

  constructor(private readonly gl: WebGL2RenderingContext) {
    gl.activeTexture(gl.TEXTURE0 + COLOR_UNIT);
    this.color = createTexture2D(gl, { ...TILE_SIZE, internalFormat: gl.RGBA16F });
    this.distance = createTexture2D(gl, { ...TILE_SIZE, internalFormat: gl.R16F });
    this.framebuffer = this.createTarget();
  }

  /** Traces a part of the tile, counted from its lower left corner. */
  trace(program: ShaderProgram, uniforms: UniformValues, { x, y, width, height }: Region): void {
    const gl = this.gl;
    program.use(uniforms);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.framebuffer);
    gl.viewport(0, 0, LARGEST_TILE, LARGEST_TILE);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(x, y, width, height);
    drawFullscreenTriangle(gl);
    gl.disable(gl.SCISSOR_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  /** Binds the finished tile and returns the inputs of the program that stores it. */
  bindFinished(): UniformValues {
    bindTexture(this.gl, COLOR_UNIT, this.gl.TEXTURE_2D, this.color);
    bindTexture(this.gl, DISTANCE_UNIT, this.gl.TEXTURE_2D, this.distance);
    return { tileColorTex: COLOR_UNIT, tileDistanceTex: DISTANCE_UNIT };
  }

  dispose(): void {
    this.gl.deleteFramebuffer(this.framebuffer);
    this.gl.deleteTexture(this.color);
    this.gl.deleteTexture(this.distance);
  }

  private createTarget(): WebGLFramebuffer {
    const gl = this.gl;
    const framebuffer = gl.createFramebuffer();
    if (!framebuffer) throw new GpuAllocationError(0, gl.getError());
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.color, 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, this.distance, 0);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (status !== gl.FRAMEBUFFER_COMPLETE) throw new GpuAllocationError(status, gl.getError());
    return framebuffer;
  }
}
