import { createTexture2D, drawFullscreenTriangle, GpuAllocationError, GpuContextLostError, type ShaderProgram } from "./gl";
import { BLUE_NOISE_BASE64, BLUE_NOISE_SIZE } from "./shaders/blueNoiseTable";

const NOISE_SIZE = 128;

/** The blue-noise sampling table (see `generate-blue-noise.ts`), one byte per texel, read with texelFetch. */
export function uploadBlueNoiseTable(gl: WebGL2RenderingContext): WebGLTexture {
  const thresholds = Uint8Array.from(atob(BLUE_NOISE_BASE64), (character) => character.charCodeAt(0));
  const texture = createTexture2D(gl, { internalFormat: gl.R8, width: BLUE_NOISE_SIZE, height: BLUE_NOISE_SIZE, repeat: true });
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, BLUE_NOISE_SIZE, BLUE_NOISE_SIZE, gl.RED, gl.UNSIGNED_BYTE, thresholds);
  return texture;
}

/** Incrementally bakes the tileable 3D noise volume across animation frames so startup never stalls the GPU. */
export class NoiseVolumeBaker {
  readonly texture: WebGLTexture;
  private framebuffer: WebGLFramebuffer | null;
  private nextLayer = 0;
  private done = false;

  constructor(
    private readonly gl: WebGL2RenderingContext,
    private readonly program: ShaderProgram,
  ) {
    if (gl.isContextLost()) throw new GpuContextLostError();
    const texture = gl.createTexture();
    const framebuffer = gl.createFramebuffer();
    if (!texture || !framebuffer) {
      if (texture) gl.deleteTexture(texture);
      if (framebuffer) gl.deleteFramebuffer(framebuffer);
      throw gl.isContextLost() ? new GpuContextLostError() : new GpuAllocationError(0, gl.getError());
    }
    this.texture = texture;
    this.framebuffer = framebuffer;
    gl.bindTexture(gl.TEXTURE_3D, texture);
    const levels = 1 + Math.log2(NOISE_SIZE);
    while (gl.getError() !== gl.NO_ERROR);
    gl.texStorage3D(gl.TEXTURE_3D, levels, gl.RGBA8, NOISE_SIZE, NOISE_SIZE, NOISE_SIZE);
    const err = gl.getError();
    if (err !== gl.NO_ERROR) {
      gl.deleteTexture(texture);
      gl.deleteFramebuffer(framebuffer);
      if (gl.isContextLost() || err === gl.CONTEXT_LOST_WEBGL) throw new GpuContextLostError();
      throw new GpuAllocationError(0, err);
    }
    for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) {
      gl.texParameteri(gl.TEXTURE_3D, wrap, gl.REPEAT);
    }
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  }

  get isReady(): boolean {
    return this.done;
  }

  /** Bakes up to `sliceBudget` Z-layers in one turn; returns true once mipmaps are complete. */
  step(sliceBudget: number): boolean {
    if (this.done) return true;
    if (!this.program.isReady()) return false;
    const gl = this.gl;
    if (gl.isContextLost()) throw new GpuContextLostError();
    const end = Math.min(NOISE_SIZE, this.nextLayer + sliceBudget);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.framebuffer);
    gl.viewport(0, 0, NOISE_SIZE, NOISE_SIZE);
    for (let layer = this.nextLayer; layer < end; layer++) {
      gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, this.texture, 0, layer);
      this.program.use({ layer, volumeSize: NOISE_SIZE });
      drawFullscreenTriangle(gl);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.flush();
    this.nextLayer = end;
    if (this.nextLayer >= NOISE_SIZE) {
      if (this.framebuffer) {
        gl.deleteFramebuffer(this.framebuffer);
        this.framebuffer = null;
      }
      gl.bindTexture(gl.TEXTURE_3D, this.texture);
      gl.generateMipmap(gl.TEXTURE_3D);
      gl.flush();
      this.done = true;
    }
    return this.done;
  }

  dispose(): void {
    if (this.framebuffer) {
      this.gl.deleteFramebuffer(this.framebuffer);
      this.framebuffer = null;
    }
    this.gl.deleteTexture(this.texture);
  }
}
