import { CUBE_FACES, faceDirection } from "./cubeFaces";
import { nearestOf } from "./depthScale";

/** What a picture tells about the place where the person stands. */
export interface Surroundings {
  /** True distance (km) of the nearest ground. */
  readonly nearestKm: number;
  /** How far (km) the water lies below the eye. */
  readonly waterDropKm: number;
  /** How much of the sky straight above the person rain takes, 0 to 1. */
  readonly rainOverhead: number;
}

/** The maps of a picture, face after face and row by row. */
export interface PictureMaps {
  readonly faceSize: number;
  /** In km. */
  readonly distances: ArrayLike<number>;
  /** Four bytes for each distance: shares of water, rain and sunlit drops. Empty when the picture has none. */
  readonly effects: ArrayLike<number>;
}

export const EFFECT_CHANNELS = 4;
const WATER_CHANNEL = 0;
const RAIN_CHANNEL = 1;
const FULL_SHARE = 255;
/** Water behind less haze and rain than this shows its place well. */
const CLEAR_WATER_SHARE = 0.6;
/** Closer to the horizon (as a sine) the round Earth and rough distances would spoil the height. */
const LEAST_DESCENT = 0.03;
/** Steeper than this (as a sine) a direction counts as overhead. */
const OVERHEAD = 0.9;
/** Prime, so that the samples do not fall into columns. */
const SAMPLE_STEP = 7;
/** Without water nothing depends on it, but it must not be 0. */
const NO_WATER_DROP_KM = 0.01;

function middleOf(values: number[]): number | undefined {
  return values.sort((a, b) => a - b)[Math.floor(values.length / 2)];
}

export function surveyPicture({ faceSize, distances, effects }: PictureMaps): Surroundings {
  const drops: number[] = [];
  const rain: number[] = [];
  const middle = (texel: number) => (2 * texel + 1) / faceSize - 1;
  for (let index = 0; index * EFFECT_CHANNELS < effects.length; index += SAMPLE_STEP) {
    const face = CUBE_FACES[Math.floor(index / faceSize ** 2)]!;
    const [, height] = faceDirection(face, middle(index % faceSize), middle(Math.floor(index / faceSize) % faceSize));
    const shareOf = (channel: number) => effects[index * EFFECT_CHANNELS + channel]! / FULL_SHARE;
    if (height > OVERHEAD) rain.push(shareOf(RAIN_CHANNEL));
    if (height < -LEAST_DESCENT && shareOf(WATER_CHANNEL) > CLEAR_WATER_SHARE) drops.push(-height * distances[index]!);
  }
  return {
    nearestKm: nearestOf(distances),
    waterDropKm: middleOf(drops) ?? NO_WATER_DROP_KM,
    rainOverhead: rain.length > 0 ? rain.reduce((sum, share) => sum + share, 0) / rain.length : 0,
  };
}
