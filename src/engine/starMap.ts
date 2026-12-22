import stars8kUrl from "../assets/stars-8k.bin";
import { UNIT } from "./bakeLayout";
import type { DeviceClass } from "./capabilities";
import { bindTexture, createProgram, drawFullscreenTriangle, type ShaderProgram } from "./gl";

/**
 * Progressive loader and GPU cube-map manager for the NASA Deep Star Maps 2020 all-sky texture.
 *
 * - Never fetches on daylight views; loads only when a scene is dark enough to show stars or in orbit.
 * - Starts with a 1x1 placeholder cube texture so the shader falls back cleanly to procedural stars
 *   while loading or if loading fails.
 * - Decodes cube-root perceptual JPEG faces on the GPU into linear `R11F_G11F_B10F` mipmaps (4 bytes/texel)
 *   so stars conserve total flux across every mip level without shimmering or dimming during motion.
 * - Loads optional 16K detail (`6 x 4096^2` faces) only on capable desktop GPUs when high-res export
 *   or telephoto zoom can resolve it, and releases it when no longer needed.
 */

const BUNDLE_MAGIC = "STARMAP1";
const BUNDLE_HEADER_BYTES = 40;
const FACE_NAMES = ["px", "nx", "py", "ny", "pz", "nz"] as const;
const FACE_COUNT = FACE_NAMES.length;
const DETAIL_BASE_URL = "/assets/stars-16k";
const MIN_DETAIL_MAX_TEXTURE_SIZE = 8192;
const DETAIL_FACE_SIZE = 4096;
const PROBE_FACE_SIZE = 4;

const DECODE_STAR_FACE = /* glsl */ `
precision highp float;
uniform sampler2D sourceTex;
uniform float faceSize;
out vec4 frag;
void main(){
  vec3 encoded=textureLod(sourceTex,gl_FragCoord.xy/faceSize,0.).rgb;
  vec3 linearRgb=max(encoded*encoded*encoded-vec3(.00016),vec3(0));
  float luma=dot(linearRgb,vec3(.2126,.7152,.0722));
  float boost=1.+3.2*pow(max(luma-.04,0.),.75);
  frag=vec4(linearRgb*boost,1.);
}
`;

export interface StarBundle {
  readonly faceSize: number;
  readonly faces: readonly Uint8Array[];
}

export interface StarMapState {
  readonly texture: WebGLTexture;
  /** Face width in texels (0 when not loaded, 2048 for 8K runtime, 4096 for 16K detail). */
  readonly faceSize: number;
  /** 1 if the cube texture stores cube-root encoded values (RGBA8 fallback), 0 if linear HDR. */
  readonly encoded: number;
}

export interface StarMapOptions {
  readonly deviceClass: DeviceClass;
  readonly maxTextureSize: number;
  readonly onReady: () => void;
}

/** Parses a `STARMAP1` 6-face bundle into its face size and raw encoded face payloads. */
export function parseStarBundle(bytes: Uint8Array): StarBundle {
  if (bytes.byteLength < BUNDLE_HEADER_BYTES) throw new Error("Star map bundle is truncated.");
  for (let i = 0; i < BUNDLE_MAGIC.length; i++) {
    if (bytes[i] !== BUNDLE_MAGIC.charCodeAt(i)) throw new Error("Invalid star map bundle header.");
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const faceSize = view.getUint32(12, true);
  if (faceSize <= 0 || (faceSize & (faceSize - 1)) !== 0) throw new Error(`Invalid star map face size: ${faceSize}.`);
  const faces: Uint8Array[] = [];
  let offset = BUNDLE_HEADER_BYTES;
  for (let i = 0; i < FACE_COUNT; i++) {
    const length = view.getUint32(16 + i * 4, true);
    if (offset + length > bytes.byteLength) throw new Error(`Star map face ${i} exceeds bundle length.`);
    faces.push(bytes.subarray(offset, offset + length));
    offset += length;
  }
  return { faceSize, faces };
}

function mipLevels(size: number): number {
  return 1 + Math.floor(Math.log2(size));
}

function createPlaceholderCube(gl: WebGL2RenderingContext): WebGLTexture {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_CUBE_MAP, texture);
  const black = new Uint8Array([0, 0, 0, 255]);
  for (let face = 0; face < FACE_COUNT; face++) {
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

async function decodeImageBytes(bytes: Uint8Array): Promise<ImageBitmap> {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy], { type: "image/jpeg" });
  return createImageBitmap(blob, { colorSpaceConversion: "none" });
}

/** Manages lazy 8K runtime loading and optional 16K detail loading for the night-sky star map. */
export class StarMapLoader {
  private readonly placeholder: WebGLTexture;
  private readonly linearFloat: boolean;
  private decodeProgram: ShaderProgram | null = null;
  private runtimeTexture: WebGLTexture | null = null;
  private runtimeFaceSize = 0;
  private runtimeRequest: Promise<void> | null = null;
  private detailTexture: WebGLTexture | null = null;
  private detailFaceSize = 0;
  private detailRequest: Promise<boolean> | null = null;
  private detailUnavailable = false;
  private disposed = false;

  constructor(
    private readonly gl: WebGL2RenderingContext,
    private readonly options: StarMapOptions,
  ) {
    this.placeholder = createPlaceholderCube(gl);
    this.linearFloat = supportsLinearCubeMipmaps(gl);
  }

  get state(): StarMapState {
    if (this.detailTexture) {
      return { texture: this.detailTexture, faceSize: this.detailFaceSize, encoded: this.linearFloat ? 0 : 1 };
    }
    if (this.runtimeTexture) {
      return { texture: this.runtimeTexture, faceSize: this.runtimeFaceSize, encoded: this.linearFloat ? 0 : 1 };
    }
    return { texture: this.placeholder, faceSize: 0, encoded: 0 };
  }

  get canUseDetail(): boolean {
    return (
      !this.detailUnavailable &&
      this.options.deviceClass === "desktop" &&
      this.options.maxTextureSize >= MIN_DETAIL_MAX_TEXTURE_SIZE
    );
  }

  /** Starts loading the 8K runtime bundle once when needed; never throws or blocks rendering. */
  requestRuntime(): void {
    if (this.runtimeRequest || this.disposed) return;
    this.runtimeRequest = this.loadRuntime().catch(() => undefined);
  }

  /** Waits for the 8K runtime map if a dark-sky export is about to render; returns silently on failure. */
  async ensureRuntimeForExport(): Promise<void> {
    this.requestRuntime();
    if (this.runtimeRequest) await this.runtimeRequest;
  }

  /**
   * Loads the optional 16K (`6 x 4096^2`) detail cube map on capable desktop GPUs.
   * Returns true if 16K detail is active, false if unavailable or memory-constrained.
   */
  async ensureDetail(): Promise<boolean> {
    if (this.detailTexture) return true;
    if (!this.canUseDetail || this.disposed) return false;
    if (!this.detailRequest) {
      this.detailRequest = this.loadDetail().finally(() => {
        this.detailRequest = null;
      });
    }
    return this.detailRequest;
  }

  /** Frees the 16K detail cube map when returning to normal-resolution preview to keep VRAM lean. */
  releaseDetail(): void {
    if (!this.detailTexture) return;
    this.gl.deleteTexture(this.detailTexture);
    this.detailTexture = null;
    this.detailFaceSize = 0;
  }

  dispose(): void {
    this.disposed = true;
    this.releaseDetail();
    if (this.runtimeTexture) this.gl.deleteTexture(this.runtimeTexture);
    this.runtimeTexture = null;
    this.gl.deleteTexture(this.placeholder);
    this.decodeProgram?.dispose();
    this.decodeProgram = null;
  }

  private getDecodeProgram(): ShaderProgram {
    if (!this.decodeProgram) {
      this.decodeProgram = createProgram(this.gl, DECODE_STAR_FACE, "Star face decode");
    }
    return this.decodeProgram;
  }

  private async loadRuntime(): Promise<void> {
    const response = await fetch(stars8kUrl);
    if (!response.ok || this.disposed) return;
    const bundle = parseStarBundle(new Uint8Array(await response.arrayBuffer()));
    if (this.disposed || bundle.faceSize > this.options.maxTextureSize) return;
    const cube = await this.uploadCubeFaces(bundle.faceSize, async (faceIndex) => decodeImageBytes(bundle.faces[faceIndex]!));
    if (!cube) return;
    if (this.disposed) {
      this.gl.deleteTexture(cube);
      return;
    }
    this.runtimeTexture = cube;
    this.runtimeFaceSize = bundle.faceSize;
    this.options.onReady();
  }

  private async loadDetail(): Promise<boolean> {
    if (this.disposed || DETAIL_FACE_SIZE > this.options.maxTextureSize) return false;
    const fetchFace = async (faceIndex: number): Promise<ImageBitmap | null> => {
      const response = await fetch(`${DETAIL_BASE_URL}/${FACE_NAMES[faceIndex]}.jpg`);
      if (!response.ok) {
        if (response.status === 404) this.detailUnavailable = true;
        return null;
      }
      const bitmap = await createImageBitmap(await response.blob(), { colorSpaceConversion: "none" });
      if (bitmap.width !== DETAIL_FACE_SIZE || bitmap.height !== DETAIL_FACE_SIZE) {
        bitmap.close();
        return null;
      }
      return bitmap;
    };
    const cube = await this.uploadCubeFaces(DETAIL_FACE_SIZE, fetchFace);
    if (!cube) return false;
    if (this.disposed) {
      this.gl.deleteTexture(cube);
      return false;
    }
    this.detailTexture = cube;
    this.detailFaceSize = DETAIL_FACE_SIZE;
    this.options.onReady();
    return true;
  }

  private async uploadCubeFaces(
    size: number,
    loadFace: (faceIndex: number) => Promise<ImageBitmap | null>,
  ): Promise<WebGLTexture | null> {
    const gl = this.gl;
    const format = this.linearFloat ? gl.R11F_G11F_B10F : gl.RGBA8;
    const cube = allocateCubeTexture(gl, size, format);
    if (!cube) return null;
    const framebuffer = this.linearFloat ? gl.createFramebuffer() : null;
    const program = this.linearFloat ? this.getDecodeProgram() : null;
    try {
      for (let faceIndex = 0; faceIndex < FACE_COUNT; faceIndex++) {
        const bitmap = await loadFace(faceIndex);
        if (!bitmap || this.disposed || gl.isContextLost()) {
          bitmap?.close();
          gl.deleteTexture(cube);
          return null;
        }
        try {
          if (program && framebuffer) {
            decodeFaceIntoLinearCube(gl, program, { cube, framebuffer, faceIndex, size }, bitmap);
          } else {
            uploadEncodedFace(gl, cube, faceIndex, bitmap);
          }
        } finally {
          bitmap.close();
        }
      }
      gl.bindTexture(gl.TEXTURE_CUBE_MAP, cube);
      gl.generateMipmap(gl.TEXTURE_CUBE_MAP);
      return cube;
    } catch {
      gl.deleteTexture(cube);
      return null;
    } finally {
      if (framebuffer) gl.deleteFramebuffer(framebuffer);
    }
  }
}
