import type { UniformValues } from "./gl";
import { smoothstep } from "./mathUtil";
import type { WaterModel, WaveTrain } from "./waterModel";

/** Waves that make up the swell, the chop and the short sea that the wind raises on both. The shaders loop over as many. */
export const SWELL_WAVES = 12;
export const CHOP_WAVES = 14;
export const WIND_WAVES = 18;

const TAU = 2 * Math.PI;
const GRAVITY = 9.81;
const METRES_PER_KM = 1000;
/** Significant height of a sea over the standard deviation of its surface. */
const HEIGHT_PER_DEVIATION = 4;
/** Longest wind wave as a share of the chop, its upper limit, and the shortest one (m): below that the shading takes over. */
const WIND_WAVE_SHARE = 0.55;
const LONGEST_WIND_WAVE = 38;
const SHORTEST_WIND_WAVE = 1.2;
/** How far (radians) to either side of the wind the short waves run. */
const WIND_WAVE_SPREAD = 1.15;

/** Greatest sum of all slopes (standard deviation) for which crests stay sharp and do not fold over into loops. */
const MOST_PINCHED = 0.27;

/** One sine wave: its wave vector (radians per metre), height (m) over the mean level and phase where and when it starts. */
interface SeaWave {
  readonly kx: number;
  readonly kz: number;
  readonly amplitude: number;
  readonly phase: number;
}

/** The same numbers for every sea, so that a link always shows the same waves. */
function repeatableRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
}

function waveAlong(heading: number, wavelength: number, rest: Pick<SeaWave, "amplitude" | "phase">): SeaWave {
  const k = TAU / wavelength;
  return { kx: k * Math.sin(heading), kz: k * Math.cos(heading), ...rest };
}

/**
 * Splits a train into waves of slightly different length and heading. Their sum runs in groups and never repeats. Long
 * waves keep closer to the heading of the train than short ones.
 */
function trainWaves(train: WaveTrain, count: number, seed: number): SeaWave[] {
  const random = repeatableRandom(seed);
  const octaves = 0.3 + 0.5 * train.group;
  const opening = 0.1 + 1.25 * train.spread;
  const parts = Array.from({ length: count }, (_, index) => {
    const octave = ((index + random()) / count) * 2 - 1;
    const ratio = 2 ** (octave * octaves);
    // The sum of two numbers gathers the headings around the middle.
    const turn = (random() + random() - 1) * opening * Math.sqrt(ratio);
    return { ratio, turn, weight: Math.exp(-1.3 * octave * octave), phase: TAU * random() };
  });
  const power = parts.reduce((sum, { weight }) => sum + weight * weight, 0);
  const amplitude = (train.height / HEIGHT_PER_DEVIATION) * Math.sqrt(2 / power);
  const heading = (train.direction * Math.PI) / 180;
  return parts.map(({ ratio, turn, weight, phase }) =>
    waveAlong(heading + turn, train.wavelength / ratio, { amplitude: amplitude * weight, phase }),
  );
}

/** Short waves of about equal steepness, from half the chop down to a metre. */
function windWaves({ wind, swell, chop }: WaterModel): SeaWave[] {
  const random = repeatableRandom(977);
  const longest = Math.max(SHORTEST_WIND_WAVE * 2, Math.min(LONGEST_WIND_WAVE, chop.wavelength * WIND_WAVE_SHARE));
  const slope = (0.03 + 0.0042 * wind) * smoothstep(0, 3, wind);
  const heading = (swell.direction * Math.PI) / 180;
  return Array.from({ length: WIND_WAVES }, (_, index) => {
    const wavelength = longest * (SHORTEST_WIND_WAVE / longest) ** ((index + random()) / WIND_WAVES);
    const turn = (random() + random() - 1) * WIND_WAVE_SPREAD;
    const amplitude = (slope * Math.sqrt(2 / WIND_WAVES) * wavelength) / TAU;
    return waveAlong(heading + turn, wavelength, { amplitude, phase: TAU * random() });
  });
}

export interface SeaSpectrum {
  /** Swell first, then chop. */
  readonly trains: readonly SeaWave[];
  readonly wind: readonly SeaWave[];
}

export function seaSpectrum(model: WaterModel): SeaSpectrum {
  return {
    trains: [...trainWaves(model.swell, SWELL_WAVES, 311), ...trainWaves(model.chop, CHOP_WAVES, 709)],
    wind: windWaves(model),
  };
}

/** How far water moves back and forth under each train, as a share of its height: more of it draws the crests to a point. */
function crestPinch({ swell, chop }: WaterModel, { trains }: SeaSpectrum): number[] {
  const slope = Math.sqrt(trains.reduce((sum, { kx, kz, amplitude }) => sum + ((kx * kx + kz * kz) * amplitude * amplitude) / 2, 0));
  const most = slope > 0 ? MOST_PINCHED / slope : Infinity;
  return [swell, chop].map(({ steepness }) => Math.min(0.7 + steepness, most));
}

const spectra = new WeakMap<WaterModel, SeaSpectrum>();

function spectrumOf(model: WaterModel): SeaSpectrum {
  const known = spectra.get(model);
  if (known) return known;
  const spectrum = seaSpectrum(model);
  spectra.set(model, spectrum);
  return spectrum;
}

/** Wave vector, height and phase of each wave at this moment. Turned into one turn here, where numbers have the digits for it. */
function packWaves(waves: readonly SeaWave[], offsetKm: readonly [number, number], time: number): number[] {
  return waves.flatMap(({ kx, kz, amplitude, phase }) => {
    const omega = Math.sqrt(GRAVITY * Math.hypot(kx, kz));
    const place = (kx * offsetKm[0] + kz * offsetKm[1]) * METRES_PER_KM;
    return [kx, kz, amplitude, (phase + place - omega * time) % TAU];
  });
}

/** The waves of the sea at a time (s) of the scene. "offsetKm" is where the baked patch lies in the world of the waves. */
export function seaUniforms(model: WaterModel, offsetKm: readonly [number, number], time: number): UniformValues {
  const spectrum = spectrumOf(model);
  return {
    seaWaves: packWaves(spectrum.trains, offsetKm, time),
    windWaves: packWaves(spectrum.wind, offsetKm, time),
    seaPinch: crestPinch(model, spectrum),
  };
}
