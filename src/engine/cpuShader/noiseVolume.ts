import { TexelLattice, type Texel } from "./texelLattice";

type Place = readonly [number, number, number];

const VOLUME_SIZE = 128;
const BYTE_STEPS = 255;
const UINT_RANGE = 4294967295;
const FEATURE_SALT = 11;
const GRADIENT_SALT = 23;
const PERLIN_OCTAVES = 6;
/** Cells along the volume of the coarsest pattern of either kind; each octave has twice as many. */
const COARSEST_CELLS = 4;
const WORLEY_SCALES = 5;
const WORLEY_SHARES = [0.625, 0.25, 0.125] as const;
/** The own cell first: its point is mostly the nearest, and rules out most of the others. */
const NEIGHBOURS = [0, -1, 1] as const;

const mix = (a: number, b: number, share: number) => a + (b - a) * share;
const ease = (f: number) => f * f * f * (f * (f * 6 - 15) + 10);
/** Square of the least distance along one axis from a place within a cell to the neighbour `step` cells on. */
const leastSquare = (past: number, step: number) => (step === 0 ? 0 : step < 0 ? past * past : (1 - past) * (1 - past));

/** The hash that `hashCell` wrote last. A list for each of some thousand hashes a frame would keep the page busy clearing up. */
const hash = { x: 0, y: 0, z: 0 };

/** `hashCell` of common.ts for a cell of a pattern that repeats after `period` cells, a power of two. Its result is in `hash`. */
function hashCell(cx: number, cy: number, cz: number, pattern: { readonly period: number; readonly salt: number }): void {
  const { period, salt } = pattern;
  const last = period - 1;
  let x = (Math.imul((cx & last) ^ salt, 1664525) + 1013904223) | 0;
  let y = (Math.imul((cy & last) ^ Math.imul(salt, 747796405), 1664525) + 1013904223) | 0;
  let z = (Math.imul((cz & last) ^ Math.imul(salt, 2891336453), 1664525) + 1013904223) | 0;
  x = (x + Math.imul(y, z)) | 0;
  y = (y + Math.imul(z, x)) | 0;
  z = (z + Math.imul(x, y)) | 0;
  x ^= x >>> 16;
  y ^= y >>> 16;
  z ^= z >>> 16;
  x = (x + Math.imul(y, z)) | 0;
  y = (y + Math.imul(z, x)) | 0;
  z = (z + Math.imul(x, y)) | 0;
  hash.x = (x >>> 0) / UINT_RANGE;
  hash.y = (y >>> 0) / UINT_RANGE;
  hash.z = (z >>> 0) / UINT_RANGE;
}

function worley([px, py, pz]: Place, period: number): number {
  const pattern = { period, salt: FEATURE_SALT };
  const x = px * period;
  const y = py * period;
  const z = pz * period;
  const cx = Math.floor(x);
  const cy = Math.floor(y);
  const cz = Math.floor(z);
  const fx = x - cx;
  const fy = y - cy;
  const fz = z - cz;
  let nearest = 1;
  for (let n = 0; n < 3; n++) {
    const k = NEIGHBOURS[n]!;
    const farZ = leastSquare(fz, k);
    if (farZ >= nearest) continue;
    for (let m = 0; m < 3; m++) {
      const j = NEIGHBOURS[m]!;
      const farYz = farZ + leastSquare(fy, j);
      if (farYz >= nearest) continue;
      for (let l = 0; l < 3; l++) {
        const i = NEIGHBOURS[l]!;
        if (farYz + leastSquare(fx, i) >= nearest) continue;
        hashCell(cx + i, cy + j, cz + k, pattern);
        const dx = i + hash.x - fx;
        const dy = j + hash.y - fy;
        const dz = k + hash.z - fz;
        nearest = Math.min(nearest, dx * dx + dy * dy + dz * dz);
      }
    }
  }
  return 1 - Math.sqrt(nearest);
}

function gradientNoise([px, py, pz]: Place, period: number): number {
  const pattern = { period, salt: GRADIENT_SALT };
  const x = px * period;
  const y = py * period;
  const z = pz * period;
  const cx = Math.floor(x);
  const cy = Math.floor(y);
  const cz = Math.floor(z);
  const fx = x - cx;
  const fy = y - cy;
  const fz = z - cz;
  const ux = ease(fx);
  const uy = ease(fy);
  const uz = ease(fz);
  let sum = 0;
  for (let corner = 0; corner < 8; corner++) {
    const i = corner & 1;
    const j = (corner >> 1) & 1;
    const k = corner >> 2;
    hashCell(cx + i, cy + j, cz + k, pattern);
    const gx = hash.x * 2 - 1;
    const gy = hash.y * 2 - 1;
    const gz = hash.z * 2 - 1;
    const slope = (gx * (fx - i) + gy * (fy - j) + gz * (fz - k)) / Math.sqrt(gx * gx + gy * gy + gz * gz);
    sum += slope * (i ? ux : 1 - ux) * (j ? uy : 1 - uy) * (k ? uz : 1 - uz);
  }
  return sum;
}

function perlinFbm(place: Place): number {
  let sum = 0;
  let norm = 0;
  for (let octave = 0; octave < PERLIN_OCTAVES; octave++) {
    const amplitude = 0.5 ** octave;
    sum += gradientNoise(place, COARSEST_CELLS << octave) * amplitude;
    norm += amplitude;
  }
  return (sum / norm) * 0.5 + 0.5;
}

/**
 * One texel of the noise volume before it is rounded to bytes: the same as BAKE_NOISE_VOLUME (bake.ts) computes. Written
 * out here because a coast asks for hundreds of texels at once. A test compares the two.
 */
export function noiseTexel([x = 0, y = 0, z = 0]: readonly number[]): Texel {
  const place: Place = [(x + 0.5) / VOLUME_SIZE, (y + 0.5) / VOLUME_SIZE, (z + 0.5) / VOLUME_SIZE];
  // Each of the three channels sums three scales, and the next channel starts one scale finer.
  const scales = Array.from({ length: WORLEY_SCALES }, (_, octave) => worley(place, COARSEST_CELLS << octave));
  const cellular = (first: number) => WORLEY_SHARES.reduce((sum, share, octave) => sum + share * scales[first + octave]!, 0);
  const billows = mix(1, Math.abs(perlinFbm(place) * 2 - 1), 0.5);
  const coarse = cellular(0);
  return [Math.min(Math.max(mix(coarse, 1, billows), 0), 1), coarse, cellular(1), cellular(2)];
}

/** The noise volume that all shaders share. */
export function createNoiseLattice(): TexelLattice {
  const read = (cell: readonly number[]) => noiseTexel(cell).map((value) => Math.round(value * BYTE_STEPS) / BYTE_STEPS);
  return new TexelLattice({ size: VOLUME_SIZE, dimensions: 3, isCostly: true, read });
}
