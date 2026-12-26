import type { Vec3 } from "../catalog";

/** How a panorama keeps its light. */
export interface LightFormat {
  readonly internalFormat: number;
  /** Noise hides the steps between colours: it is as large as a step of this many bits of red, green and blue. */
  readonly noiseBits: Vec3;
}

/** What R11F_G11F_B10F keeps below the leading bit. */
const SMALL_BITS: Vec3 = [6, 6, 5];
const FULL_FLOAT_BITS: Vec3 = [23, 23, 23];

/** Without alpha and with few bits, for a picture that a headset paints itself; null where it cannot be drawn into. */
export function smallLight(gl: WebGL2RenderingContext): LightFormat | null {
  return gl.getExtension("EXT_color_buffer_float") ? { internalFormat: gl.R11F_G11F_B10F, noiseBits: SMALL_BITS } : null;
}

export const halfFloatLight = (gl: WebGL2RenderingContext): LightFormat => ({ internalFormat: gl.RGBA16F, noiseBits: SMALL_BITS });

/** Null where such light cannot be averaged by blending, or not be smoothed. */
export function fullFloatLight(gl: WebGL2RenderingContext): LightFormat | null {
  const needed = ["EXT_color_buffer_float", "EXT_float_blend", "OES_texture_float_linear"];
  return needed.every((name) => gl.getExtension(name)) ? { internalFormat: gl.RGBA32F, noiseBits: FULL_FLOAT_BITS } : null;
}
