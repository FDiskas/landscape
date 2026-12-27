import type { LightingId, Vec3 } from "./catalog";
import type { EarthBiome } from "./earthBiome";
import type { EarthLocation } from "./earthDem";
import type { UniformValues } from "./gl";
import { clamp, smoothstep } from "./mathUtil";

export const WATER_TYPES = {
  fresh: "Clear fresh", glacial: "Glacial", muddy: "Muddy",
  brackish: "Brackish", ocean: "Ocean", tropical: "Tropical",
};
export type WaterType = keyof typeof WATER_TYPES;
export const SEASONS = { spring: "Spring flood", summer: "Summer low water", autumn: "Autumn", winter: "Frozen banks" };
export type Season = keyof typeof SEASONS;
export const SEA_STATES = {
  glass: "Glassy morning", breeze: "Light breeze", whitecaps: "Whitecaps",
  gale: "Gale", storm: "Storm sea", powerful: "Powerful waves crashing",
};
export type SeaState = keyof typeof SEA_STATES;
export const RIVER_STYLES = { pool: "Slow pools", meander: "Meandering", braided: "Braided", torrent: "Mountain torrent" };
export type RiverStyle = keyof typeof RIVER_STYLES;
export interface WaveTrain {
  direction: number;
  wavelength: number;
  height: number;
  steepness: number;
  spread: number;
  group: number;
}

export interface WaterLayer {
  type: WaterType;
  turbidity: number;
}

export interface WaterModel {
  character: RiverStyle;
  discharge: number;
  gradient: number;
  sediment: number;
  meander: number;
  rapids: number;
  wind: number;
  swell: WaveTrain;
  chop: WaveTrain;
  scope: "scene" | "local";
  inland: WaterLayer;
  marine: WaterLayer;
}

interface Conditions {
  earth: EarthLocation;
  biome: EarthBiome;
  fjord: number;
  season: Season;
  lighting: LightingId;
  storminess: number;
  snow: number;
  seed: number;
}

export const FLOW_PROFILES = {
  pool: { gradient: .22, sediment: .28, meander: .31, rapids: .08 },
  meander: { gradient: .45, sediment: .53, meander: .86, rapids: .16 },
  braided: { gradient: .82, sediment: .91, meander: .52, rapids: .49 },
  torrent: { gradient: 1.36, sediment: .24, meander: .17, rapids: .93 },
};

const WINDS = { glass: 0, breeze: 4, whitecaps: 10, gale: 19, storm: 30, powerful: 42 };

export function waveTrains(wind: number, direction: number) {
  const scale = wind / 42;
  // A gale has had days to build its waves: they grow longer faster than the wind grows stronger.
  const length = 17 + 86 * scale + 72 * scale * scale;
  const height = 0.00735 * wind * wind;
  return {
    wind,
    swell: { direction, wavelength: length, height, steepness: .32 + .65 * scale, spread: .38, group: .76 },
    chop: { direction: (direction + 212) % 360 - 180, wavelength: length * .32, height: height * .31,
      steepness: .4 + .59 * scale, spread: .73, group: .5 },
  };
}

/** Swell (m) that reaches an open coast from storms far away, whatever the wind there, and its length. */
const GROUND_SWELL = { height: .85, wavelength: 64 };

/** The waves of a sea under a local wind, on top of the swell from far away. "exposure" is 0 in sheltered water and 1 on an open coast. */
export function oceanTrains(wind: number, direction: number, exposure: number) {
  const local = waveTrains(wind, direction);
  const far = GROUND_SWELL.height * exposure;
  const height = Math.hypot(local.swell.height, far);
  const farShare = height > 0 ? (far / height) ** 2 : 0;
  const wavelength = local.swell.wavelength + Math.max(0, GROUND_SWELL.wavelength - local.swell.wavelength) * farShare;
  return { ...local, swell: { ...local.swell, height, wavelength } };
}

export function seaPreset(state: SeaState, direction: number) {
  return waveTrains(WINDS[state], direction);
}

export function seasonDeclination(season: Season, latitude: number): number {
  const north = latitude < 0 ? -1 : 1;
  return north * ({ spring: 6, summer: 20, autumn: -6, winter: -20 })[season];
}

export function deriveWater(c: Conditions): WaterModel {
  const { earth, biome, lighting, season } = c;
  const relief = smoothstep(.18, 1.65, earth.localReliefKm);
  const cold = smoothstep(44, 69, Math.abs(earth.latDeg));
  const melt = clamp((relief * .75 + cold * .55 + biome.glacier) * c.snow, 0, 1);
  const runoff = { spring: 1.45 + melt, summer: .71, autumn: 1.24, winter: .46 }[season];
  const discharge = clamp(runoff * (.28 + biome.moisture + (earth.hasRiver ? .85 : 0)) * (1 - .7 * biome.aridity), .04, 4);
  const character = melt > .55 && season === "spring" ? "braided" : relief > .44 ? "torrent"
    : earth.lakeElevationKm !== null ? "pool" : "meander";
  const profile = FLOW_PROFILES[character];
  const inland: WaterType = melt > .42 || relief > .46 ? "glacial" :
    earth.lakeElevationKm !== null || relief > .15 ? "fresh" : "muddy";
  const marine: WaterType = c.fjord > .3 ? "brackish" :
    Math.abs(earth.latDeg) < 27 && earth.elevationKm > -.18 ? "tropical" : "ocean";
  const fetch = earth.isOcean ? 1 : earth.isCoastalOcean ? .76 : .27;
  const weather = lighting === "storm" ? .75 + .25 * c.storminess : c.storminess;
  const wind = lighting === "dawn" && weather < .18 ? 0 :
    clamp((weather ** 2 * 42 + 3.2) * fetch, 0, 42);
  const direction = ((c.seed * 137.5 + 223) % 360) - 180;
  return {
    character, ...profile, discharge,
    sediment: clamp(profile.sediment * (.75 + discharge * .17), 0, 1),
    ...oceanTrains(wind, direction, wind > 0 && (earth.isOcean || earth.isCoastalOcean) ? 1 - c.fjord : 0),
    scope: "local",
    inland: { type: inland, turbidity: clamp(.07 + .09 * discharge + .24 * melt, 0, 1) },
    marine: { type: marine, turbidity: marine === "brackish" ? .45 : earth.isOcean ? .07 : .22 },
  };
}

// Spectral attenuation per metre, clear-water backscatter, suspended solids and bubble albedo.
interface Optics {
  absorption: Vec3;
  scattering: Vec3;
  sediment: Vec3;
  foam: Vec3;
  extinction: number;
}

const OPTICS: Record<WaterType, Optics> = {
  fresh: { absorption: [.34,.095,.075], scattering: [.009,.055,.041], sediment: [.046,.135,.071], foam: [.93,.98,.95], extinction: .85 },
  glacial: { absorption: [.42,.092,.063], scattering: [.011,.032,.048], sediment: [.073,.163,.161], foam: [.88,.98,1], extinction: 1.38 },
  muddy: { absorption: [.32,.44,.77], scattering: [.032,.064,.043], sediment: [.34,.19,.078], foam: [1,.88,.69], extinction: 3.5 },
  brackish: { absorption: [.36,.13,.115], scattering: [.009,.045,.064], sediment: [.052,.132,.11], foam: [.91,.95,.94], extinction: 1.2 },
  ocean: { absorption: [.31,.052,.025], scattering: [.004,.034,.105], sediment: [.024,.135,.105], foam: [.91,.96,1], extinction: .8 },
  tropical: { absorption: [.26,.046,.039], scattering: [.009,.115,.138], sediment: [.09,.35,.27], foam: [.94,1,.97], extinction: .56 },
};

function opticalUniforms(name: string, layer: WaterLayer): UniformValues {
  const m = OPTICS[layer.type];
  return {
    [name + "Absorption"]: [...m.absorption, m.extinction],
    [name + "Scatter"]: [...m.scattering, layer.turbidity],
    [name + "Solids"]: m.sediment,
    [name + "Foam"]: m.foam,
  };
}

function trainUniforms(name: string, train: WaveTrain): UniformValues {
  const angle = train.direction * Math.PI / 180;
  return {
    [name]: [Math.sin(angle), Math.cos(angle), train.wavelength, train.height],
    [name + "Shape"]: [train.steepness, train.spread, train.group],
  };
}

export function waterUniforms(model: WaterModel, season: Season): UniformValues {
  return {
    ...opticalUniforms("inland", model.inland),
    ...opticalUniforms("marine", model.scope === "local" ? model.marine : model.inland),
    ...trainUniforms("swell", model.swell), ...trainUniforms("chop", model.chop),
    dischargeScale: model.discharge, currentRapids: model.rapids, suspendedLoad: model.sediment, windSpeed: model.wind,
    frozenBanks: season === "winter" ? 1 : 0,
  };
}

export const CHANNEL_RANGES = {
  discharge: [0, 5], gradient: [0, 2], meander: [0, 1], sediment: [0, 1], rapids: [0, 1], wind: [0, 45],
} as const;
export const TRAIN_RANGES = {
  direction: [-180, 180], wavelength: [4, 350], height: [0, 32], steepness: [0, 1], spread: [0, 1], group: [0, 1],
} as const;

function boundedFields<K extends string>(source: Record<NoInfer<K>, number>, ranges: Record<K, readonly [number, number]>) {
  const fields = {} as Record<K, number>;
  for (const key of Object.keys(ranges) as K[]) {
    if (!Number.isFinite(source[key])) throw new Error("Missing water parameter");
    const [min, max] = ranges[key];
    fields[key] = clamp(source[key], min, max);
  }
  return fields;
}

function readLayer(layer: WaterLayer): WaterLayer {
  if (!Object.hasOwn(WATER_TYPES, layer.type)) throw new Error("Unknown water type");
  return { type: layer.type, ...boundedFields(layer, { turbidity: [0, 1] }) };
}

export function decodeWater(raw: string | null): WaterModel | null {
  if (!raw) return null;
  try {
    const data: WaterModel = JSON.parse(raw);
    if (!Object.hasOwn(RIVER_STYLES, data.character)) return null;
    return {
      character: data.character, ...boundedFields(data, CHANNEL_RANGES),
      swell: boundedFields(data.swell, TRAIN_RANGES), chop: boundedFields(data.chop, TRAIN_RANGES),
      scope: data.scope === "scene" ? "scene" : "local",
      inland: readLayer(data.inland), marine: readLayer(data.marine),
    };
  } catch {
    return null;
  }
}
