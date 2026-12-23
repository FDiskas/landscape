import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { channelPlane, decodeExr, HALF_TO_FLOAT, type ExrImage } from "./star-map/exr";

/**
 * Converts NASA Deep Star Maps 2020 (16K celestial OpenEXR) into seamless cube-map faces, which are committed:
 * - 8K for the live view: `src/assets/stars-8k/{px,nx,py,ny,pz,nz}.jpg`, 6 x 2048^2.
 * - 16K for large stills: `src/assets/stars-16k/{px,nx,py,ny,pz,nz}.jpg`, 6 x 4096^2.
 *
 * Run with `bun run stars`; it needs `cjpeg` and about 2 GB of memory. The NASA file (423 MB) is downloaded
 * once into `.cache/star-map/`, which git ignores.
 *
 * Each texel stores cube-root perceptual RGB (`pow(linear, 1/3)`), decoded back to linear HDR
 * on the GPU into a mipmapped cube texture.
 */

const NASA_SOURCE_URL =
  "https://assets.science.nasa.gov/content/dam/science/cds/svs/a000000/a004800/a004851/starmap_2020_16k.exr";
const NASA_SOURCE_SHA256 = "19a1351f00c386a6e5eec4d67af96d5fc71edf6a1189941579b9498b52e7589a";

const CACHE_DIR = ".cache/star-map";
const MASTER_PATH = join(CACHE_DIR, "starmap_2020_16k.exr");
const FACE_NAMES = ["px", "nx", "py", "ny", "pz", "nz"] as const;
const JPEG_QUALITY = 86;
const MAX_POLAR_TAPS = 32;
const TAU = Math.PI * 2;

interface StarCube {
  readonly dir: string;
  readonly faceSize: number;
  readonly subSamples: number;
}

const STAR_CUBES: readonly StarCube[] = [
  { dir: "src/assets/stars-8k", faceSize: 2048, subSamples: 2 },
  { dir: "src/assets/stars-16k", faceSize: 4096, subSamples: 1 },
];

interface FaceSpec {
  readonly faceIndex: number;
  readonly size: number;
  readonly subSamples: number;
}

/** OpenGL / WebGL TEXTURE_CUBE_MAP direction for face 0..5 (+X,-X,+Y,-Y,+Z,-Z) and uv in [-1, 1]. */
export function cubeFaceDirection(faceIndex: number, u: number, v: number): readonly [number, number, number] {
  let x = 0;
  let y = 0;
  let z = 0;
  if (faceIndex === 0) {
    x = 1;
    y = -v;
    z = -u;
  } else if (faceIndex === 1) {
    x = -1;
    y = -v;
    z = u;
  } else if (faceIndex === 2) {
    x = u;
    y = 1;
    z = v;
  } else if (faceIndex === 3) {
    x = u;
    y = -1;
    z = -v;
  } else if (faceIndex === 4) {
    x = u;
    y = -v;
    z = 1;
  } else {
    x = -u;
    y = -v;
    z = -1;
  }
  const inv = 1 / Math.hypot(x, y, z);
  return [x * inv, y * inv, z * inv];
}

function sha256File(filePath: string): string {
  const hash = createHash("sha256");
  hash.update(readFileSync(filePath));
  return hash.digest("hex");
}

function findCjpeg(): string {
  for (const candidate of ["cjpeg", "/opt/homebrew/bin/cjpeg", "/usr/local/bin/cjpeg", "/usr/bin/cjpeg"]) {
    try {
      execFileSync(candidate, ["-version"], { stdio: "ignore" });
      return candidate;
    } catch {
      // cjpeg prints version to stderr and exits 0; ignore missing binaries.
    }
  }
  throw new Error("cjpeg not found. Install it, for example with: brew install jpeg-turbo");
}

function encodeFaceImage(rgb: Uint8Array, size: number, cjpeg: string): Uint8Array {
  const tempBase = join(CACHE_DIR, `tmp-${process.pid}-${size}`);
  const ppmPath = `${tempBase}.ppm`;
  const jpgPath = `${tempBase}.jpg`;
  const header = new TextEncoder().encode(`P6\n${size} ${size}\n255\n`);
  const ppm = new Uint8Array(header.length + rgb.length);
  ppm.set(header, 0);
  ppm.set(rgb, header.length);
  writeFileSync(ppmPath, ppm);
  try {
    execFileSync(cjpeg, [
      "-quality",
      String(JPEG_QUALITY),
      "-sample",
      "1x1",
      "-optimize",
      "-progressive",
      "-outfile",
      jpgPath,
      ppmPath,
    ]);
    return new Uint8Array(readFileSync(jpgPath));
  } finally {
    if (existsSync(ppmPath)) unlinkSync(ppmPath);
    if (existsSync(jpgPath)) unlinkSync(jpgPath);
  }
}

async function ensureMasterExr(): Promise<string> {
  mkdirSync(CACHE_DIR, { recursive: true });
  if (existsSync(MASTER_PATH)) {
    const digest = sha256File(MASTER_PATH);
    if (digest === NASA_SOURCE_SHA256) return MASTER_PATH;
    throw new Error(`Cached master EXR checksum mismatch: got ${digest}, expected ${NASA_SOURCE_SHA256}.`);
  }
  console.log(`Downloading NASA Deep Star Maps 2020 16K EXR from ${NASA_SOURCE_URL}...`);
  const response = await fetch(NASA_SOURCE_URL);
  if (!response.ok) throw new Error(`Download failed (${response.status}): ${NASA_SOURCE_URL}`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  const digest = createHash("sha256").update(bytes).digest("hex");
  if (digest !== NASA_SOURCE_SHA256) {
    throw new Error(`Downloaded EXR checksum mismatch: got ${digest}, expected ${NASA_SOURCE_SHA256}.`);
  }
  writeFileSync(MASTER_PATH, bytes);
  return MASTER_PATH;
}

interface LinearRgbPlanes {
  readonly width: number;
  readonly height: number;
  readonly r: Uint16Array;
  readonly g: Uint16Array;
  readonly b: Uint16Array;
}

function sampleEquirectangular(
  planes: LinearRgbPlanes,
  xCoord: number,
  yCoord: number,
): readonly [number, number, number] {
  const { width, height, r, g, b } = planes;
  const x0 = Math.floor(xCoord);
  const y0 = Math.floor(yCoord);
  const tx = xCoord - x0;
  const ty = yCoord - y0;
  const x0w = ((x0 % width) + width) % width;
  const x1w = (x0w + 1) % width;
  const y0c = Math.max(0, Math.min(height - 1, y0));
  const y1c = Math.max(0, Math.min(height - 1, y0 + 1));
  const i00 = y0c * width + x0w;
  const i10 = y0c * width + x1w;
  const i01 = y1c * width + x0w;
  const i11 = y1c * width + x1w;
  const w00 = (1 - tx) * (1 - ty);
  const w10 = tx * (1 - ty);
  const w01 = (1 - tx) * ty;
  const w11 = tx * ty;
  const sampleChannel = (plane: Uint16Array): number => {
    const v00 = HALF_TO_FLOAT[plane[i00]!]!;
    const v10 = HALF_TO_FLOAT[plane[i10]!]!;
    const v01 = HALF_TO_FLOAT[plane[i01]!]!;
    const v11 = HALF_TO_FLOAT[plane[i11]!]!;
    return (
      w00 * (v00 > 0 ? v00 : 0) +
      w10 * (v10 > 0 ? v10 : 0) +
      w01 * (v01 > 0 ? v01 : 0) +
      w11 * (v11 > 0 ? v11 : 0)
    );
  };
  return [sampleChannel(r), sampleChannel(g), sampleChannel(b)];
}

/**
 * Samples the equirectangular EXR along a direction, integrating across the horizontal longitude
 * footprint near the poles so polar stars stay round and flux-conserved without pinch artifacts.
 */
function sampleDirectionFiltered(
  planes: LinearRgbPlanes,
  dir: readonly [number, number, number],
  stepRad: number,
): readonly [number, number, number] {
  const [dx, dy, dz] = dir;
  const dec = Math.asin(Math.max(-1, Math.min(1, dy)));
  const ra = Math.atan2(dz, dx);
  const uEq = (((0.5 - ra / TAU) % 1) + 1) % 1;
  const vEq = 0.5 - dec / Math.PI;
  const fx = uEq * planes.width - 0.5;
  const fy = Math.max(0, Math.min(planes.height - 1, vEq * planes.height - 0.5));
  const cosDec = Math.max(Math.sqrt(Math.max(0, 1 - dy * dy)), 1e-4);
  const spanPx = (stepRad / cosDec) * (planes.width / TAU);
  if (spanPx <= 1.5) return sampleEquirectangular(planes, fx, fy);
  const taps = Math.min(MAX_POLAR_TAPS, Math.ceil(spanPx));
  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  for (let i = 0; i < taps; i++) {
    const offset = ((i + 0.5) / taps - 0.5) * spanPx;
    const [sr, sg, sb] = sampleEquirectangular(planes, fx + offset, fy);
    sumR += sr;
    sumG += sg;
    sumB += sb;
  }
  const inv = 1 / taps;
  return [sumR * inv, sumG * inv, sumB * inv];
}

function encodePerceptualByte(linear: number): number {
  return Math.min(255, Math.round(Math.cbrt(Math.max(0, Math.min(1, linear))) * 255));
}

function projectFace(planes: LinearRgbPlanes, spec: FaceSpec): Uint8Array {
  const { faceIndex, size, subSamples } = spec;
  const rgb = new Uint8Array(size * size * 3);
  const stepRad = Math.PI / 2 / (size * subSamples);
  const invCount = 1 / (subSamples * subSamples);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let sumR = 0;
      let sumG = 0;
      let sumB = 0;
      for (let sy = 0; sy < subSamples; sy++) {
        const v = ((y + (sy + 0.5) / subSamples) / size) * 2 - 1;
        for (let sx = 0; sx < subSamples; sx++) {
          const u = ((x + (sx + 0.5) / subSamples) / size) * 2 - 1;
          const dir = cubeFaceDirection(faceIndex, u, v);
          const [sr, sg, sb] = sampleDirectionFiltered(planes, dir, stepRad);
          sumR += sr;
          sumG += sg;
          sumB += sb;
        }
      }
      const at = (y * size + x) * 3;
      rgb[at] = encodePerceptualByte(sumR * invCount);
      rgb[at + 1] = encodePerceptualByte(sumG * invCount);
      rgb[at + 2] = encodePerceptualByte(sumB * invCount);
    }
  }
  return rgb;
}

function planesFromExr(image: ExrImage): LinearRgbPlanes {
  return {
    width: image.width,
    height: image.height,
    r: channelPlane(image, "R"),
    g: channelPlane(image, "G"),
    b: channelPlane(image, "B"),
  };
}

function buildStarCube(planes: LinearRgbPlanes, cube: StarCube, cjpeg: string): void {
  const { dir, faceSize, subSamples } = cube;
  mkdirSync(dir, { recursive: true });
  for (const [faceIndex, name] of FACE_NAMES.entries()) {
    const pixels = projectFace(planes, { faceIndex, size: faceSize, subSamples });
    const encoded = encodeFaceImage(pixels, faceSize, cjpeg);
    const path = join(dir, `${name}.jpg`);
    writeFileSync(path, encoded);
    console.log(`  ${path}: ${(encoded.length / 1_000_000).toFixed(2)} MB`);
  }
}

async function main(): Promise<void> {
  const cjpeg = findCjpeg();
  const masterPath = await ensureMasterExr();
  console.log(`Decoding ${masterPath}...`);
  const planes = planesFromExr(decodeExr(new Uint8Array(readFileSync(masterPath))));
  for (const cube of STAR_CUBES) buildStarCube(planes, cube, cjpeg);
}

if (import.meta.main) {
  await main();
}
