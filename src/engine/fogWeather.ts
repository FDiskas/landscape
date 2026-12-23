import { clamp, smoothstep } from "./mathUtil";

/**
 * The weather that makes and unmakes fog, each 0..1. Fog amount and Fog top stay what the sliders say;
 * this decides where the fog lies and how it looks.
 */
export interface FogWeather {
  /** The sun's heat: it burns fog off from the top and off the warming land first; open water keeps it longest. */
  readonly burn: number;
  /** Wind: it mixes the air, breaks the fog into streaks and pushes it up the windward slopes. */
  readonly wind: number;
  /** Cold air over warmer water: steam wisps rise off the water surface. */
  readonly steam: number;
  /** A calm, clear night: cold air drains off the slopes and pools in every hollow, and the fog closes up. */
  readonly pooling: number;
}

export interface FogWeatherInput {
  /** Height of the sun (degrees); for moonlight the moon's, which warms nothing. */
  readonly sunElevationDeg: number;
  readonly isMoonlight: boolean;
  /** Sky cover of cloud, 0..1: it shields the fog from the sun and keeps the night from cooling. */
  readonly cloudCover: number;
  /** The Ripples setting, which is the wind on the water. */
  readonly ripples: number;
  /** How stormy the preset's weather is, 0..1. */
  readonly storminess: number;
}

/** Sun heights (degrees) between which the sun goes from not warming the fog at all to burning it off. */
const BURN_FROM_DEG = 4, BURN_FULL_DEG = 40;
/** Share of the sun's heat that a full cloud cover takes away. */
const CLOUD_SHIELD = 0.6;
/** Sun heights (degrees) between which the air goes from night-cold to day-warm. */
const COLD_UNTIL_DEG = 0, WARM_FROM_DEG = 15;
/** Ripples below the first value are still air; at the second the wind is fresh. */
const CALM_RIPPLES = 0.15, WINDY_RIPPLES = 0.9;
/** Share of the wind that the Ripples setting alone can make; a storm makes the rest. */
const RIPPLE_WIND_SHARE = 0.8;
/** Share of the steam and of the pooling that cloud and wind take away. */
const STEAM_WIND_LOSS = 0.6, POOLING_CLOUD_LOSS = 0.7;

export function resolveFogWeather(input: FogWeatherInput): FogWeather {
  const { sunElevationDeg, isMoonlight, cloudCover, ripples, storminess } = input;
  const sunHeat = isMoonlight ? 0 : smoothstep(BURN_FROM_DEG, BURN_FULL_DEG, sunElevationDeg);
  const cold = isMoonlight ? 1 : 1 - smoothstep(COLD_UNTIL_DEG, WARM_FROM_DEG, sunElevationDeg);
  const wind = clamp(smoothstep(CALM_RIPPLES, WINDY_RIPPLES, ripples) * RIPPLE_WIND_SHARE + storminess, 0, 1);
  return {
    burn: sunHeat * (1 - CLOUD_SHIELD * cloudCover),
    wind,
    steam: cold * (1 - STEAM_WIND_LOSS * wind),
    pooling: cold * (1 - POOLING_CLOUD_LOSS * cloudCover) * (1 - wind),
  };
}

/** The weather as the shader reads it: x burn, y wind, z steam, w pooling. */
export function fogWeatherUniform(weather: FogWeather): [number, number, number, number] {
  return [weather.burn, weather.wind, weather.steam, weather.pooling];
}
