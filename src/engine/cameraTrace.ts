import type { Frame, Region } from "./frame";
import { drawFullscreenTriangle, type ShaderProgram, type UniformValues } from "./gl";

/** Where one sample of a view is drawn, and with which inputs. */
export interface CameraShot {
  readonly framebuffer: WebGLFramebuffer;
  readonly width: number;
  readonly height: number;
  /** The part of the picture to draw; all of it when missing. */
  readonly region?: Region;
  readonly frame: Frame;
  readonly uniforms: UniformValues;
}

/** Draws samples of what the camera sees, with one shader or with several. */
export interface CameraTrace {
  /** Starts to compile what is missing. Never waits for it; throws if a shader failed. */
  isReady(): boolean;
  /** Whether it can draw this view. Some views need more shaders than others. */
  isReadyFor(frame: Frame): boolean;
  draw(shot: CameraShot): void;
  /** Frees the textures that it keeps between samples. */
  releaseTextures(): void;
  dispose(): void;
}

/** Draws one program over the shot's part of a framebuffer. */
export function drawShot(gl: WebGL2RenderingContext, program: ShaderProgram, { framebuffer, width, height, region, uniforms }: CameraShot): void {
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
  gl.viewport(0, 0, width, height);
  if (region) {
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(region.x, region.y, region.width, region.height);
  }
  program.use(uniforms);
  drawFullscreenTriangle(gl);
  gl.disable(gl.SCISSOR_TEST);
}

/** The camera pass as one shader. */
export class SingleTrace implements CameraTrace {
  constructor(
    private readonly gl: WebGL2RenderingContext,
    private readonly program: ShaderProgram,
  ) {
    program.start();
  }

  isReady(): boolean {
    return this.program.isReady();
  }

  isReadyFor(): boolean {
    return this.isReady();
  }

  draw(shot: CameraShot): void {
    drawShot(this.gl, this.program, shot);
  }

  releaseTextures(): void {
    // One shader hands nothing over.
  }

  dispose(): void {
    this.program.dispose();
  }
}
