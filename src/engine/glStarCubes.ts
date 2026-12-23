import { UNIT } from "./bakeLayout";
import { bindTexture, createProgram, drawFullscreenTriangle, GpuContextLostError, type ShaderProgram } from "./gl";
import { DECODE_STAR_FACE, STAR_FACE_COUNT, type StarCubeStore } from "./starMap";

const PROBE_FACE_SIZE = 4;

function mipLevels(size: number): number {
  return 1 + Math.floor(Math.log2(size));
}

function createPlaceholderCube(gl: WebGL2RenderingContext): WebGLTexture {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_CUBE_MAP, texture);
  const black = new Uint8Array([0, 0, 0, 255]);
  for (let face = 0; face < STAR_FACE_COUNT; face++) {
    gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X + face, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, black);
  }
  gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_WRAP_R, gl.CLAMP_TO_EDGE);
  return texture;
}

/** Checks whether the GPU can render into and mipmap an R11F_G11F_B10F cube map. */
function supportsLinearCubeMipmaps(gl: WebGL2RenderingContext): boolean {
  const texture = gl.createTexture();
  const framebuffer = gl.createFramebuffer();
  try {
    while (gl.getError() !== gl.NO_ERROR);
    gl.bindTexture(gl.TEXTURE_CUBE_MAP, texture);
    gl.texStorage2D(gl.TEXTURE_CUBE_MAP, mipLevels(PROBE_FACE_SIZE), gl.R11F_G11F_B10F, PROBE_FACE_SIZE, PROBE_FACE_SIZE);
    if (gl.getError() !== gl.NO_ERROR) return false;
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_CUBE_MAP_POSITIVE_X, texture, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) return false;
    gl.generateMipmap(gl.TEXTURE_CUBE_MAP);
    return gl.getError() === gl.NO_ERROR;
  } finally {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(framebuffer);
    gl.deleteTexture(texture);
  }
}

function allocateCubeTexture(gl: WebGL2RenderingContext, size: number, internalFormat: number): WebGLTexture | null {
  const texture = gl.createTexture();
  while (gl.getError() !== gl.NO_ERROR);
  gl.bindTexture(gl.TEXTURE_CUBE_MAP, texture);
  gl.texStorage2D(gl.TEXTURE_CUBE_MAP, mipLevels(size), internalFormat, size, size);
  if (gl.getError() !== gl.NO_ERROR) {
    gl.deleteTexture(texture);
    return null;
  }
  gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_WRAP_R, gl.CLAMP_TO_EDGE);
  return texture;
}

function uploadEncodedFace(gl: WebGL2RenderingContext, cube: WebGLTexture, faceIndex: number, bitmap: ImageBitmap): void {
  gl.bindTexture(gl.TEXTURE_CUBE_MAP, cube);
  gl.texSubImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X + faceIndex, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
}

function decodeFaceIntoLinearCube(
  gl: WebGL2RenderingContext,
  program: ShaderProgram,
  target: { readonly cube: WebGLTexture; readonly framebuffer: WebGLFramebuffer; readonly faceIndex: number; readonly size: number },
  bitmap: ImageBitmap,
): void {
  const staging = gl.createTexture();
  try {
    bindTexture(gl, UNIT.bakeSource, gl.TEXTURE_2D, staging);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_CUBE_MAP_POSITIVE_X + target.faceIndex,
      target.cube,
      0,
    );
    gl.viewport(0, 0, target.size, target.size);
    gl.disable(gl.SCISSOR_TEST);
    program.use({ sourceTex: UNIT.bakeSource, faceSize: target.size });
    drawFullscreenTriangle(gl);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  } finally {
    gl.deleteTexture(staging);
  }
}

/** WebGL 2 star cubes: linear `R11F_G11F_B10F` where the GPU can draw and mipmap it, else encoded RGBA8. */
export class GlStarCubes implements StarCubeStore<WebGLTexture> {
  readonly placeholder: WebGLTexture;
  private readonly linearFloat: boolean;
  private readonly faceSizes = new WeakMap<WebGLTexture, number>();
  private decodeProgram: ShaderProgram | null = null;

  constructor(private readonly gl: WebGL2RenderingContext) {
    this.placeholder = createPlaceholderCube(gl);
    this.linearFloat = supportsLinearCubeMipmaps(gl);
  }

  get encoded(): number {
    return this.linearFloat ? 0 : 1;
  }

  create(faceSize: number): WebGLTexture | null {
    const cube = allocateCubeTexture(this.gl, faceSize, this.linearFloat ? this.gl.R11F_G11F_B10F : this.gl.RGBA8);
    if (cube) this.faceSizes.set(cube, faceSize);
    return cube;
  }

  uploadFace(cube: WebGLTexture, faceIndex: number, bitmap: ImageBitmap): void {
    const { gl } = this;
    if (gl.isContextLost()) throw new GpuContextLostError();
    if (!this.linearFloat) {
      uploadEncodedFace(gl, cube, faceIndex, bitmap);
      return;
    }
    this.decodeProgram ??= createProgram(gl, DECODE_STAR_FACE, "Star face decode");
    const framebuffer = gl.createFramebuffer();
    try {
      decodeFaceIntoLinearCube(gl, this.decodeProgram, { cube, framebuffer, faceIndex, size: this.faceSizes.get(cube) ?? bitmap.width }, bitmap);
    } finally {
      gl.deleteFramebuffer(framebuffer);
    }
  }

  finish(cube: WebGLTexture): void {
    this.gl.bindTexture(this.gl.TEXTURE_CUBE_MAP, cube);
    this.gl.generateMipmap(this.gl.TEXTURE_CUBE_MAP);
  }

  delete(cube: WebGLTexture): void {
    this.gl.deleteTexture(cube);
  }

  dispose(): void {
    this.delete(this.placeholder);
    this.decodeProgram?.dispose();
    this.decodeProgram = null;
  }
}
