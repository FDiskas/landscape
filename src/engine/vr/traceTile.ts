import { bindTexture, createFramebuffer, createTexture2D, drawFullscreenTriangle, GpuAllocationError, type ShaderProgram, type UniformValues } from "../gl";
import { UNIT } from "../bakeLayout";
import { PANORAMA_TILE } from "./panoramaPlan";

/** Units for the tile's own textures. Each trace binds everything it reads again. */
const COLOR_UNIT = UNIT.image;
const DISTANCE_UNIT = UNIT.history;
const TILE_SIZE = { width: PANORAMA_TILE, height: PANORAMA_TILE };

export interface TileRows {
  readonly from: number;
  readonly count: number;
  readonly width: number;
}

/**
 * The small targets that every ray of the panorama passes through. The trace shader is huge, and drivers build it
 * again for each new kind of target or blending, which can take seconds. Here it only ever meets one. The samples of
 * a tile are averaged in half floats, so the panorama itself can use a format of half the size.
 */
export class TraceTile {
  private readonly color: WebGLTexture;
  private readonly distance: WebGLTexture;
  private readonly average: WebGLTexture;
  private readonly traceTarget: WebGLFramebuffer;
  private readonly averageTarget: WebGLFramebuffer;

  constructor(private readonly gl: WebGL2RenderingContext) {
    gl.activeTexture(gl.TEXTURE0 + COLOR_UNIT);
    this.color = createTexture2D(gl, { ...TILE_SIZE, internalFormat: gl.RGBA16F });
    this.distance = createTexture2D(gl, { ...TILE_SIZE, internalFormat: gl.R16F });
    this.average = createTexture2D(gl, { ...TILE_SIZE, internalFormat: gl.RGBA16F });
    this.traceTarget = this.createTraceTarget();
    this.averageTarget = createFramebuffer(gl, this.average);
  }

  /** Traces some rows of the tile, counted from its lower edge. */
  trace(program: ShaderProgram, uniforms: UniformValues, rows: TileRows): void {
    program.use(uniforms);
    this.drawRows(this.traceTarget, rows);
  }

  /** Adds the traced rows to the average: sample n counts for 1/(n+1) of it. */
  merge(program: ShaderProgram, sample: number, rows: TileRows): void {
    const gl = this.gl;
    bindTexture(gl, COLOR_UNIT, gl.TEXTURE_2D, this.color);
    program.use({ tileColorTex: COLOR_UNIT });
    gl.enable(gl.BLEND);
    gl.blendColor(0, 0, 0, 1 / (sample + 1));
    gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA);
    this.drawRows(this.averageTarget, rows);
    gl.disable(gl.BLEND);
  }

  /** Binds the finished tile and returns the inputs of the program that stores it. */
  bindFinished(): UniformValues {
    bindTexture(this.gl, COLOR_UNIT, this.gl.TEXTURE_2D, this.average);
    bindTexture(this.gl, DISTANCE_UNIT, this.gl.TEXTURE_2D, this.distance);
    return { tileColorTex: COLOR_UNIT, tileDistanceTex: DISTANCE_UNIT };
  }

  dispose(): void {
    this.gl.deleteFramebuffer(this.traceTarget);
    this.gl.deleteFramebuffer(this.averageTarget);
    for (const texture of [this.color, this.distance, this.average]) this.gl.deleteTexture(texture);
  }

  private drawRows(framebuffer: WebGLFramebuffer, { from, count, width }: TileRows): void {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.viewport(0, 0, PANORAMA_TILE, PANORAMA_TILE);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, from, width, count);
    drawFullscreenTriangle(gl);
    gl.disable(gl.SCISSOR_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  private createTraceTarget(): WebGLFramebuffer {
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
