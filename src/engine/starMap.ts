import stars8kUrl from "../assets/stars-8k.bin";
import type { DeviceClass } from "./capabilities";

/**
 * Progressive loader for the NASA Deep Star Maps 2020 all-sky texture.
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
export const STAR_FACE_COUNT = FACE_NAMES.length;
const DETAIL_BASE_URL = "/assets/stars-16k";
const MIN_DETAIL_MAX_TEXTURE_SIZE = 8192;
const DETAIL_FACE_SIZE = 4096;

/** Turns a cube-root encoded face into linear light, with a lift for bright stars. */
export const DECODE_STAR_FACE = /* glsl */ `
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

/** Cube-map storage of one graphics API. */
export interface StarCubeStore<Cube> {
  /** 1x1 black cube, bound until a map has loaded. */
  readonly placeholder: Cube;
  /** 1 if faces stay cube-root encoded, 0 if they are decoded to linear light. */
  readonly encoded: number;
  /** Null when the GPU has no room for it. */
  create(faceSize: number): Cube | null;
  uploadFace(cube: Cube, faceIndex: number, bitmap: ImageBitmap): void;
  /** Builds the mip chain once every face is in. */
  finish(cube: Cube): void;
  delete(cube: Cube): void;
  dispose(): void;
}

export interface StarMapState<Cube> {
  readonly texture: Cube;
  /** Face width in texels (0 when not loaded, 2048 for 8K runtime, 4096 for 16K detail). */
  readonly faceSize: number;
  /** 1 if the cube texture stores cube-root encoded values (RGBA8 fallback), 0 if linear HDR. */
  readonly encoded: number;
}

export interface StarMapOptions {
  readonly deviceClass: DeviceClass;
  readonly maxTextureSize: number;
  /** The 8K map takes 128 MB. Without it the shader draws its own stars. */
  readonly hasRoomForMap: boolean;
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
  for (let i = 0; i < STAR_FACE_COUNT; i++) {
    const length = view.getUint32(16 + i * 4, true);
    if (offset + length > bytes.byteLength) throw new Error(`Star map face ${i} exceeds bundle length.`);
    faces.push(bytes.subarray(offset, offset + length));
    offset += length;
  }
  return { faceSize, faces };
}

async function decodeImageBytes(bytes: Uint8Array): Promise<ImageBitmap> {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy], { type: "image/jpeg" });
  return createImageBitmap(blob, { colorSpaceConversion: "none" });
}

/** Manages lazy 8K runtime loading and optional 16K detail loading for the night-sky star map. */
export class StarMapLoader<Cube> {
  private runtimeTexture: Cube | null = null;
  private runtimeFaceSize = 0;
  private runtimeRequest: Promise<void> | null = null;
  private detailTexture: Cube | null = null;
  private detailFaceSize = 0;
  private detailRequest: Promise<boolean> | null = null;
  private detailUnavailable = false;
  private disposed = false;

  constructor(
    private readonly cubes: StarCubeStore<Cube>,
    private readonly options: StarMapOptions,
  ) {}

  get state(): StarMapState<Cube> {
    if (this.detailTexture) {
      return { texture: this.detailTexture, faceSize: this.detailFaceSize, encoded: this.cubes.encoded };
    }
    if (this.runtimeTexture) {
      return { texture: this.runtimeTexture, faceSize: this.runtimeFaceSize, encoded: this.cubes.encoded };
    }
    return { texture: this.cubes.placeholder, faceSize: 0, encoded: 0 };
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
    if (this.runtimeRequest || this.disposed || !this.options.hasRoomForMap) return;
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
    this.cubes.delete(this.detailTexture);
    this.detailTexture = null;
    this.detailFaceSize = 0;
  }

  dispose(): void {
    this.disposed = true;
    this.releaseDetail();
    if (this.runtimeTexture) this.cubes.delete(this.runtimeTexture);
    this.runtimeTexture = null;
    this.cubes.dispose();
  }

  private async loadRuntime(): Promise<void> {
    const response = await fetch(stars8kUrl);
    if (!response.ok || this.disposed) return;
    const bundle = parseStarBundle(new Uint8Array(await response.arrayBuffer()));
    if (this.disposed || bundle.faceSize > this.options.maxTextureSize) return;
    const cube = await this.uploadCubeFaces(bundle.faceSize, async (faceIndex) => decodeImageBytes(bundle.faces[faceIndex]!));
    if (!cube) return;
    if (this.disposed) {
      this.cubes.delete(cube);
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
      this.cubes.delete(cube);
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
  ): Promise<Cube | null> {
    const cube = this.cubes.create(size);
    if (!cube) return null;
    try {
      for (let faceIndex = 0; faceIndex < STAR_FACE_COUNT; faceIndex++) {
        const bitmap = await loadFace(faceIndex);
        if (!bitmap || this.disposed) {
          bitmap?.close();
          this.cubes.delete(cube);
          return null;
        }
        try {
          this.cubes.uploadFace(cube, faceIndex, bitmap);
        } finally {
          bitmap.close();
        }
      }
      this.cubes.finish(cube);
      return cube;
    } catch {
      this.cubes.delete(cube);
      return null;
    }
  }
}
