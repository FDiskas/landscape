/** How a person sees depth in VR. Neither value needs new rays: they only move the finished picture or the eyes. */
export interface DepthSettings {
  /** 0 keeps the true scale; 1 pulls far things so close that hills and mountains stand clearly behind one another. */
  readonly depth: number;
  /** How many times wider apart than in real life the eyes are. */
  readonly eyeDistance: number;
}

export const DEFAULT_DEPTH_SETTINGS: DepthSettings = { depth: 0.7, eyeDistance: 1 };
export const MOST_EYE_DISTANCE = 20;

/** Up to here (m) everything keeps its true distance, because real eyes see depth well there. */
export const TRUE_SCALE_M = 1;
/** Keeps the formula away from its limit at 0, where it would divide by nothing. */
export const LEAST_POWER = 0.01;

const METRES_PER_KM = 1000;
/** Between the eyes of an average person. */
const EYE_GAP_M = 0.063;
/** The most (radians) that the directions of both eyes to the nearest ground may differ before looking at it strains. */
const MOST_EYE_ANGLE = 0.1;
/** A few blades of grass right at the camera must not hold the eyes together. */
const IGNORED_SHARE = 0.01;
const MOST_SAMPLES = 25_000;

/**
 * Where something at a true distance is drawn (m). Its direction and what it covers stay as they are. The mesh
 * shader has the same formula (`DRAWN_DISTANCE` in `shaders/vr.ts`).
 */
export function drawnMetres(trueMetres: number, depth: number): number {
  if (depth <= 0 || trueMetres <= TRUE_SCALE_M) return trueMetres;
  const power = Math.max(1 - depth, LEAST_POWER);
  return TRUE_SCALE_M * (1 + ((trueMetres / TRUE_SCALE_M) ** power - 1) / power);
}

/** The widest eyes that can still look at the nearest ground with ease. */
export function mostEyeDistance(nearestKm: number, depth: number): number {
  const nearestDrawn = drawnMetres(nearestKm * METRES_PER_KM, depth);
  return Math.min(MOST_EYE_DISTANCE, Math.max(1, (nearestDrawn * MOST_EYE_ANGLE) / EYE_GAP_M));
}

/** The settings as far as the scene allows them. */
export function comfortable(settings: DepthSettings, nearestKm: number): DepthSettings {
  return { ...settings, eyeDistance: Math.min(settings.eyeDistance, mostEyeDistance(nearestKm, settings.depth)) };
}

/** The nearest of many distances, apart from a few outliers; without any distances everything is far away. */
export function nearestOf(distances: ArrayLike<number>): number {
  const step = Math.max(1, Math.ceil(distances.length / MOST_SAMPLES));
  const samples = Float32Array.from({ length: Math.floor(distances.length / step) }, (_, index) => distances[index * step]!).sort();
  return samples[Math.floor(samples.length * IGNORED_SHARE)] ?? Number.POSITIVE_INFINITY;
}

const HALF_FRACTION_BITS = 10;
const HALF_EXPONENT_BIAS = 15;

/** The number that the 16 bits of a half float stand for; distances are never negative. */
export function fromHalfFloat(bits: number): number {
  const fraction = (bits & (2 ** HALF_FRACTION_BITS - 1)) / 2 ** HALF_FRACTION_BITS;
  const exponent = bits >> HALF_FRACTION_BITS;
  if (exponent === 0) return fraction * 2 ** (1 - HALF_EXPONENT_BIAS);
  return (1 + fraction) * 2 ** (exponent - HALF_EXPONENT_BIAS);
}
