import { createTexture2D, drawFullscreenTriangle, type ShaderProgram } from "./gl";
import { BLUE_NOISE_BASE64, BLUE_NOISE_SIZE } from "./shaders/blueNoiseTable";

const NOISE_SIZE = 128;

/** The blue-noise sampling table (see `generate-blue-noise.ts`), one byte per texel, read with texelFetch. */
export function uploadBlueNoiseTable(gl: WebGL2RenderingContext): WebGLTexture {
  const thresholds = Uint8Array.from(atob(BLUE_NOISE_BASE64), (character) => character.charCodeAt(0));
  const texture = createTexture2D(gl, { internalFormat: gl.R8, width: BLUE_NOISE_SIZE, height: BLUE_NOISE_SIZE, repeat: true });
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, BLUE_NOISE_SIZE, BLUE_NOISE_SIZE, gl.RED, gl.UNSIGNED_BYTE, thresholds);
  return texture;
}

/** Bakes the tileable 3D noise the clouds and foliage read, one layer per draw. */
export function bakeNoiseVolume(gl: WebGL2RenderingContext, program: ShaderProgram): WebGLTexture {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_3D, texture);
  const levels = 1 + Math.log2(NOISE_SIZE);
  gl.texStorage3D(gl.TEXTURE_3D, levels, gl.RGBA8, NOISE_SIZE, NOISE_SIZE, NOISE_SIZE);
  for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, wrap, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  const framebuffer = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
  gl.viewport(0, 0, NOISE_SIZE, NOISE_SIZE);
  for (let layer = 0; layer < NOISE_SIZE; layer++) {
    gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, texture, 0, layer);
    program.use({ layer, volumeSize: NOISE_SIZE });
    drawFullscreenTriangle(gl);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.deleteFramebuffer(framebuffer);
  gl.bindTexture(gl.TEXTURE_3D, texture);
  gl.generateMipmap(gl.TEXTURE_3D);
  return texture;
}
