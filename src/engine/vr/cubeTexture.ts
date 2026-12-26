import { UNIT } from "../bakeLayout";
import { bindTexture, GpuAllocationError, GpuContextLostError } from "../gl";

/** Distances need no more pixels than the mesh has corners. The soft map of water, rain and bow has the same size. */
export const DISTANCE_FACE_SIZE = 256;

export interface CubeOptions {
  readonly internalFormat: number;
  readonly faceSize: number;
  readonly levels: number;
  readonly filters: { readonly min: number; readonly mag: number };
}

/** Reserves a cube map and leaves it bound to the image unit. */
export function createCube(gl: WebGL2RenderingContext, { internalFormat, faceSize, levels, filters }: CubeOptions): WebGLTexture {
  const texture = gl.createTexture();
  if (!texture) throw gl.isContextLost() ? new GpuContextLostError() : new GpuAllocationError(0, gl.getError());
  bindTexture(gl, UNIT.image, gl.TEXTURE_CUBE_MAP, texture);
  while (!gl.isContextLost() && gl.getError() !== gl.NO_ERROR);
  gl.texStorage2D(gl.TEXTURE_CUBE_MAP, levels, internalFormat, faceSize, faceSize);
  const error = gl.getError();
  if (error !== gl.NO_ERROR) {
    gl.deleteTexture(texture);
    throw gl.isContextLost() ? new GpuContextLostError() : new GpuAllocationError(0, error);
  }
  gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, filters.min);
  gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MAG_FILTER, filters.mag);
  return texture;
}
