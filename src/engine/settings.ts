import { deriveWater, seasonDeclination, waterUniforms, type Season, type WaterModel } from "./waterModel";
import { NOISE_TILE_KM } from "./bakeLayout";
import {
  LANDSCAPES,
  LIGHTING,
  type CrownModel,
  type LandscapeId,
  type LightingId,
  type LightingRig,
  type Vec3,
} from "./catalog";
import {
  areCloudLayersEqual,
  CLOUD_HEIGHT_RANGE_M,
  cloudSystemUniforms,
  DEFAULT_CLOUD_HEIGHT_M,
  defaultCloudLayers,
  deriveAutoCloudLayers,
  normalizeCloudHeightMeters,
  resolveCloudSystem,
  type CloudLayersState,
  type CloudMode,
  type ResolvedCloudSystem,
} from "./cloudLayers";
import { cloudStackUniforms } from "./cloudStack";
import type { CloudWeather, WeatherPlace } from "./weatherPlaces";
import { MOST_WEATHER_PLACES, placeShares } from "./weatherRegion";
import { resolveEarthBiome } from "./earthBiome";
import { enuFrameAt, worldTileOrigin, type EarthLocation } from "./earthDem";
import { fogWeatherUniform, resolveFogWeather } from "./fogWeather";
import type { UniformValues } from "./gl";
import { clamp, mix, smoothstep } from "./mathUtil";

export interface SceneSettings {
  readonly landscape: LandscapeId;
  readonly lighting: LightingId;
  readonly seed: number;
  readonly crowns: CrownModel;
  /** Cloud control mode: Auto derives every layer from nature's rules; Manual lets each layer be hand-edited. */
  readonly cloudMode: CloudMode;
  /** 0..1 weather storminess in Auto mode (fair cumulus/cirrus -> nimbostratus/cumulonimbus/anvil). */
  readonly cloudStorminess: number;
  /** Editable 10-layer cloud model used in Manual mode (copied from Auto on mode switch so the sky never jumps). */
  readonly cloudLayers: CloudLayersState;
  readonly relief: number;
  readonly erosion: number;
  readonly water: number;
  readonly waterModel: WaterModel | null;
  readonly season: Season;
  readonly time: number;
  readonly snow: number;
  readonly greenery: number;
  readonly forest: number;
  readonly flowers: number;
  readonly ripples: number;
  readonly clouds: number;
  /** Cloud height control in metres above sea level (never negative); shifts altitude bands while keeping separation. */
  readonly cloudHeight: number;
  readonly haze: number;
  /**
   * Fog: its density (visibility), and the height (km) of its top above the water, or above the valley floor
   * where no water lies below. The fog's thickness is that top minus the ground under it.
   */
  readonly fog: number;
  readonly fogHeight: number;
  /** Clouds that the user set at other places than the one that the cloud settings above are for, latest first. */
  readonly weatherPlaces: readonly WeatherPlace[];
  readonly bearing: number;
  readonly elevation: number;
  /** User exposure trim in EV (0 = neutral preset auto-exposure). */
  readonly exposure: number;
  readonly contrast: number;
  readonly saturation: number;
  readonly warmth: number;
  readonly bloom: number;
  readonly grain: number;
  readonly vignette: number;
}

export type AdjustableKey = Exclude<
  keyof SceneSettings,
  "landscape" | "lighting" | "seed" | "crowns" | "cloudMode" | "cloudLayers" | "weatherPlaces" | "waterModel" | "season"
>;

export interface SliderSpec {
  readonly key: AdjustableKey;
  readonly label: string;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly unit?: string;
}

export interface SliderGroup {
  readonly title: string;
  readonly sliders: readonly SliderSpec[];
}

/** Range of the Fog setting, and of the Fog top (km); a shared link with a value outside them is held inside. */
const FOG_RANGE = { min: 0, max: 3 } as const;
const FOG_TOP_RANGE_KM = { min: 0.03, max: 0.5 } as const;

export const SLIDER_GROUPS: readonly SliderGroup[] = [
  {
    title: "Terrain",
    sliders: [
      { key: "relief", label: "Relief", min: 0.4, max: 1.8, step: 0.01 },
      { key: "erosion", label: "Erosion", min: 0, max: 2.5, step: 0.01 },
    ],
  },
  {
    title: "Water",
    sliders: [
      { key: "water", label: "Water level", min: -1, max: 1.5, step: 0.01 },
      { key: "ripples", label: "Ripples", min: 0, max: 1, step: 0.01 },
    ],
  },
  {
    title: "Nature",
    sliders: [
      { key: "greenery", label: "Greenery", min: 0, max: 2, step: 0.01 },
      { key: "forest", label: "Forest", min: 0, max: 2, step: 0.01 },
      { key: "flowers", label: "Flowers", min: 0, max: 2, step: 0.01 },
      { key: "snow", label: "Snow", min: 0, max: 2, step: 0.01 },
    ],
  },
  {
    title: "Sky",
    sliders: [
      { key: "bearing", label: "Sun bearing", min: -180, max: 180, step: 1, unit: "°" },
      { key: "elevation", label: "Sun height", min: -8, max: 75, step: 0.5, unit: "°" },
      { key: "clouds", label: "Clouds", min: 0, max: 1, step: 0.01 },
      { key: "cloudStorminess", label: "Storminess", min: 0, max: 1, step: 0.01 },
      { key: "cloudHeight", label: "Cloud height", ...CLOUD_HEIGHT_RANGE_M, unit: " m" },
      { key: "haze", label: "Haze", min: 0, max: 8, step: 0.01 },
      { key: "fog", label: "Fog", ...FOG_RANGE, step: 0.01 },
      { key: "fogHeight", label: "Fog top", ...FOG_TOP_RANGE_KM, step: 0.01, unit: " km" },
    ],
  },
  {
    title: "Film",
    sliders: [
      { key: "exposure", label: "Exposure", min: -2.5, max: 2.5, step: 0.05, unit: " EV" },
      { key: "contrast", label: "Contrast", min: -0.5, max: 1, step: 0.01 },
      { key: "saturation", label: "Saturation", min: 0, max: 1.8, step: 0.01 },
      { key: "warmth", label: "Warmth", min: -1.5, max: 1.5, step: 0.01 },
      { key: "bloom", label: "Bloom", min: 0, max: 3, step: 0.01 },
      { key: "grain", label: "Grain", min: 0, max: 1.5, step: 0.01 },
      { key: "vignette", label: "Vignette", min: 0, max: 1.2, step: 0.01 },
    ],
  },
];

// ---------------------------------------------------------------- the sun's path
type SkyKey = Pick<
  LightingRig,
  "zenith" | "horizon" | "below" | "direct" | "sky" | "bounce" | "mist" | "halo" | "cirrus" | "stars" | "exposure"
>;

const scaled = (v: Vec3, k: number): Vec3 => [v[0] * k, v[1] * k, v[2] * k];

const TWILIGHT: SkyKey = {
  zenith: scaled(LIGHTING.bluehour.zenith, 0.3),
  horizon: scaled(LIGHTING.bluehour.horizon, 0.28),
  below: scaled(LIGHTING.bluehour.below, 0.35),
  direct: scaled(LIGHTING.bluehour.direct, 0.02),
  sky: scaled(LIGHTING.bluehour.sky, 0.3),
  bounce: scaled(LIGHTING.bluehour.bounce, 0.35),
  mist: 0.8,
  halo: 0.25,
  cirrus: 0.3,
  stars: 0.8,
  exposure: 1.3,
};

const SUN_RAMP: readonly { readonly elevation: number; readonly key: SkyKey }[] = [
  { elevation: -10, key: TWILIGHT },
  { elevation: -4, key: LIGHTING.bluehour },
  { elevation: 2, key: LIGHTING.sunset },
  { elevation: 7, key: LIGHTING.golden },
  { elevation: 24, key: LIGHTING.morning },
  { elevation: 55, key: LIGHTING.noon },
];

const COLOUR_KEYS = ["zenith", "horizon", "below", "direct", "sky", "bounce"] as const;
const MIN_CHANNEL = 1e-4;

function rampAt(elevation: number) {
  const first = SUN_RAMP[0]!;
  const last = SUN_RAMP[SUN_RAMP.length - 1]!;
  const e = Math.min(last.elevation, Math.max(first.elevation, elevation));
  let hi = SUN_RAMP.findIndex((step) => step.elevation >= e);
  if (hi <= 0) hi = 1;
  const a = SUN_RAMP[hi - 1]!;
  const b = SUN_RAMP[hi]!;
  const f0 = (e - a.elevation) / (b.elevation - a.elevation);
  const f = f0 * f0 * (3 - 2 * f0);
  const colour = (k: (typeof COLOUR_KEYS)[number]): Vec3 =>
    [0, 1, 2].map((i) =>
      Math.exp(Math.log(Math.max(a.key[k][i]!, MIN_CHANNEL)) * (1 - f) + Math.log(Math.max(b.key[k][i]!, MIN_CHANNEL)) * f),
    ) as unknown as Vec3;
  const lerp = (x: number, y: number) => x + (y - x) * f;
  return {
    zenith: colour("zenith"),
    horizon: colour("horizon"),
    below: colour("below"),
    direct: colour("direct"),
    sky: colour("sky"),
    bounce: colour("bounce"),
    mist: lerp(a.key.mist, b.key.mist),
    halo: lerp(a.key.halo, b.key.halo),
    cirrus: lerp(a.key.cirrus, b.key.cirrus),
    stars: lerp(a.key.stars, b.key.stars),
    exposure: lerp(a.key.exposure, b.key.exposure),
  };
}

/** The preset's light with the sun at another height. Moonlight stays as it is. */
export function rigAtElevation(rig: LightingRig, elevation: number): LightingRig {
  if (Math.abs(elevation - rig.elevation) < 1e-6 || rig.stars >= 1) return { ...rig, elevation };
  const from = rampAt(rig.elevation);
  const to = rampAt(elevation);
  const colour = (k: (typeof COLOUR_KEYS)[number]): Vec3 =>
    [0, 1, 2].map((i) => rig[k][i]! * (to[k][i]! / Math.max(from[k][i]!, MIN_CHANNEL))) as unknown as Vec3;
  const ratio = (x: number, a: number, b: number) => x * (b / Math.max(a, 1e-3));
  return {
    ...rig,
    elevation,
    zenith: colour("zenith"),
    horizon: colour("horizon"),
    below: colour("below"),
    direct: colour("direct"),
    sky: colour("sky"),
    bounce: colour("bounce"),
    mist: ratio(rig.mist, from.mist, to.mist),
    halo: ratio(rig.halo, from.halo, to.halo),
    cirrus: ratio(rig.cirrus, from.cirrus, to.cirrus),
    stars: Math.max(rig.stars, to.stars - from.stars),
    exposure: rig.exposure + to.exposure - from.exposure,
  };
}

const TERRAIN_DEFAULTS = {
  relief: 1,
  erosion: 1,
  water: 0,
  ripples: 0.3,
} as const;

const NATURE_DEFAULTS = {
  greenery: 1,
  forest: 1,
  flowers: 1,
  snow: 1,
  crowns: "solid" as CrownModel,
} as const;

const SKY_NEUTRAL_DEFAULTS = {
  cloudMode: "auto" as CloudMode,
  cloudHeight: DEFAULT_CLOUD_HEIGHT_M,
  haze: 1,
  fogHeight: 0.15,
} as const;

const FILM_NEUTRAL_DEFAULTS = {
  exposure: 0,
  contrast: 0.12,
  saturation: 1.05,
  warmth: 0,
  bloom: 1,
  grain: 0.3,
  vignette: 0.35,
} as const;

const GRADE_ONLY_KEYS: ReadonlySet<keyof SceneSettings> = new Set([
  "exposure",
  "contrast",
  "saturation",
  "warmth",
  "bloom",
  "grain",
  "vignette",
]);

export const DEFAULT_SEED = 7;
const MAX_SEED = 99999;

export function lightingDefaults(id: LightingId) {
  const rig = LIGHTING[id];
  return {
    lighting: id,
    bearing: rig.bearing,
    elevation: rig.elevation,
    clouds: rig.clouds,
    cloudStorminess: id === "storm" ? 0.85 : 0.12,
    cloudLayers: defaultCloudLayers(),
    fog: rig.fog,
    ...SKY_NEUTRAL_DEFAULTS,
    ...FILM_NEUTRAL_DEFAULTS,
  };
}

export function defaultSettings(landscape: LandscapeId = "alpine", lighting: LightingId = "golden"): SceneSettings {
  return { landscape, seed: DEFAULT_SEED, time: 0, season: "summer", waterModel: null, weatherPlaces: [], ...TERRAIN_DEFAULTS, ...NATURE_DEFAULTS, ...lightingDefaults(lighting) };
}

export function withLandscape(settings: SceneSettings, id: LandscapeId): SceneSettings {
  return { ...settings, landscape: id, seed: DEFAULT_SEED, weatherPlaces: [], ...TERRAIN_DEFAULTS, ripples: settings.ripples, ...NATURE_DEFAULTS };
}

/**
 * Lighting presets change light only (lighting rig palette, sun bearing and sun height).
 * Nothing the user set for clouds, fog, cloud height, haze, or film exposure/grade is overwritten.
 */
export function withLighting(settings: SceneSettings, id: LightingId): SceneSettings {
  const rig = LIGHTING[id];
  return {
    ...settings,
    lighting: id,
    bearing: rig.bearing,
    elevation: rig.elevation,
  };
}

export function areSettingsEqual(first: SceneSettings, second: SceneSettings): boolean {
  if (first === second) return true;
  for (const key of Object.keys(first) as (keyof SceneSettings)[]) {
    if (key === "cloudLayers") {
      if (!areCloudLayersEqual(first.cloudLayers, second.cloudLayers)) return false;
      continue;
    }
    if (first[key] !== second[key]) return false;
  }
  return true;
}

/** True when only Film post-processing fields changed, so accumulated 3D samples stay valid. */
/** Whether the user has set other clouds. They then belong to the place in view. */
export function isWeatherChange(previous: SceneSettings, next: SceneSettings): boolean {
  return (
    previous.clouds !== next.clouds ||
    previous.cloudStorminess !== next.cloudStorminess ||
    previous.cloudMode !== next.cloudMode ||
    previous.cloudHeight !== next.cloudHeight ||
    !areCloudLayersEqual(previous.cloudLayers, next.cloudLayers)
  );
}

export function isGradeOnlyChange(previous: SceneSettings, next: SceneSettings): boolean {
  if (previous === next) return false;
  let gradeChanged = false;
  for (const key of Object.keys(next) as (keyof SceneSettings)[]) {
    if (key === "cloudLayers") {
      if (!areCloudLayersEqual(previous.cloudLayers, next.cloudLayers)) return false;
      continue;
    }
    if (previous[key] === next[key]) continue;
    if (!GRADE_ONLY_KEYS.has(key)) return false;
    gradeChanged = true;
  }
  return gradeChanged;
}

export function randomSeed(): number {
  return 1 + Math.floor(Math.random() * MAX_SEED);
}

export function clampSeed(value: number): number {
  return Math.min(MAX_SEED, Math.max(0, Math.round(value)));
}

export function sunDirection(bearingDeg: number, elevationDeg: number): Vec3 {
  const bearing = (bearingDeg * Math.PI) / 180;
  const elevation = (elevationDeg * Math.PI) / 180;
  return [Math.sin(bearing) * Math.cos(elevation), Math.sin(elevation), Math.cos(bearing) * Math.cos(elevation)];
}

/** Stream-power erosion run over the baked heightfield. */
export interface ErosionParams {
  /** Incision rate per pass, scaled by the square root of drainage area. */
  readonly strength: number;
  /** Lake or sea level (km); terrain at or below it does not erode. */
  readonly baseLevel: number;
}

/** Everything the GPU needs for one scene, minus the camera and the probed terrain height. */
export interface ResolvedScene {
  readonly terrainKey: string;
  readonly reliefKey: string;
  /** The settings that shape the land everywhere on Earth: with the same key, two places belong to the same planet. */
  readonly shapeKey: string;
  /** How much (0..1) of the clouds that the user set reaches this place. */
  readonly weatherShare: number;
  readonly waterModel: WaterModel;
  readonly seed: number;
  readonly shadowKey: string;
  readonly crowns: CrownModel;
  readonly earth: EarthLocation;
  readonly terrain: UniformValues;
  readonly erosion: ErosionParams;
  readonly sunDir: Vec3;
  readonly sunColor: Vec3;
  readonly waterLevel: number;
  readonly haloStrength: number;
  readonly stars: number;
  readonly isMoonlight: boolean;
  readonly haze: number;
  /** Resolved 10-layer cloud system (single source of truth for renderer and UI). */
  readonly cloudSystem: ResolvedCloudSystem;
  /** Auto-derived layers for the current place/weather, used when inspecting Auto or switching Auto -> Manual. */
  readonly derivedCloudLayers: CloudLayersState;
  /** Offset (km) of the cloud field: each seed has its own sky. */
  readonly cloudShift: readonly [number, number];
  readonly shading: UniformValues;
  readonly grade: UniformValues;
}

const SNOW_LINE_SHIFT = 1.1;
export const SEA_LEVEL_STEP_KM = 0.12;
export const WATER_LEVEL_STEP_METERS = SEA_LEVEL_STEP_KM * 1000;
const CLOUD_DRIFT_KM = 97;
export const DEFAULT_EARTH_LOCATION: EarthLocation = {
  latDeg: 46.55,
  lonDeg: 7.98,
  elevationKm: 1.6,
  waterMask: 0,
  isOcean: false,
  localReliefKm: 1.4,
  minNearbyElevationKm: 0.6,
  patchMinElevationKm: 0.9,
  isCoastalOcean: false,
  oceanProximity: 0.2,
  lakeElevationKm: null,
  hasRiver: false,
};
const DRY_VALLEY_WATER_DROP_KM = 0.08;
const ARID_WATER_DROP_KM = 0.25;
const CANYON_WATER_DROP_KM = 1.4;
const ARCHIPELAGO_WATER_LIFT_KM = 0.08;
const VALLEY_LAKE_LIFT_KM = 0.18;
const VALLEY_LAKE_LANDSCAPES: ReadonlySet<LandscapeId> = new Set(["alpine", "highlands", "dolomites"]);
const NO_SNOW_THRESHOLD = 1.5;
const NO_SNOW_LIFT_KM = 2.4;

interface WaterContext {
  readonly earth: EarthLocation;
  readonly aridity: number;
  readonly effectiveFjord: number;
  readonly effectiveCanyon: number;
  readonly isArchipelago: boolean;
  readonly hasPresetBasin: boolean;
  readonly valleyLakeFloorKm: number;
}

/** Natural water surface (km ASL) for the local 48 km patch: sea level on coasts/fjords, real elevation on lakes, dry below deserts/canyons. */
function localBaseWaterLevelKm(context: WaterContext): number {
  const { earth, aridity, effectiveFjord, effectiveCanyon, isArchipelago, hasPresetBasin, valleyLakeFloorKm } = context;
  if (earth.isCoastalOcean || effectiveFjord >= 0.35) return 0;
  if (earth.lakeElevationKm !== null) return earth.lakeElevationKm;
  if (aridity >= 0.45 || effectiveCanyon >= 0.25) {
    return earth.patchMinElevationKm - ARID_WATER_DROP_KM - effectiveCanyon * CANYON_WATER_DROP_KM;
  }
  if (isArchipelago) return earth.patchMinElevationKm + ARCHIPELAGO_WATER_LIFT_KM;
  if (hasPresetBasin) return valleyLakeFloorKm;
  return earth.patchMinElevationKm - DRY_VALLEY_WATER_DROP_KM;
}

/** Cloud cover and diffusion of the sun over a region that has weather of its own. */
const COVER_ELSEWHERE = 0.35;
const DIFFUSION_ELSEWHERE = 0.12;

interface WeatherAt {
  readonly place: EarthLocation;
  readonly weather: CloudWeather;
}

/** Where the clouds are: `active` is the place that the cloud settings are for, `left` are the places set before. */
export interface WeatherSites {
  readonly active: EarthLocation;
  readonly left: readonly EarthLocation[];
}

/** The clouds of one place, by its land, its season and the light. */
function resolvePlaceWeather(settings: SceneSettings, { place, weather }: WeatherAt) {
  const declinationDeg = seasonDeclination(settings.season, place.latDeg);
  const biome = resolveEarthBiome({ ...place, declinationDeg });
  const derivedLayers = deriveAutoCloudLayers({
    earth: place,
    declinationDeg,
    biome,
    lighting: settings.lighting,
    sunElevationDeg: settings.elevation,
    storminess: weather.cloudStorminess,
    fog: settings.fog,
  });
  const system = resolveCloudSystem({
    layers: weather.cloudMode === "auto" ? derivedLayers : weather.cloudLayers,
    globalClouds: weather.clouds,
    cloudHeightMeters: normalizeCloudHeightMeters(weather.cloudHeight),
  });
  return { biome, derivedLayers, system, up: enuFrameAt(place.latDeg, place.lonDeg).up };
}

type CloudUniforms = Record<string, number | readonly number[]>;

const THIN_LAYERS = ["cloudCi", "cloudCc", "cloudCs", "cloudAc", "cloudAs"] as const;

/**
 * Wind and size of the thin layers' pattern, which come from one place alone. Blended on the way from one place to
 * another, they would turn and stretch the whole sky around that place.
 */
function thinLayerPatterns(place: CloudUniforms, blended: CloudUniforms): CloudUniforms {
  return Object.fromEntries(
    THIN_LAYERS.flatMap((key) => [
      [`${key}Wind`, place[`${key}Wind`]!],
      [key, [...(blended[key] as readonly number[]).slice(0, 3), (place[key] as readonly number[])[3]!]],
    ]),
  );
}

/** The uniforms of the clouds that several places have, by how much each counts. */
function blendCloudUniforms(places: readonly CloudUniforms[], shares: readonly number[]): CloudUniforms {
  const total = shares.reduce((sum, share) => sum + share, 0);
  const [first] = places;
  if (!first || places.length === 1 || total <= 0) return first ?? {};
  const average = (read: (place: CloudUniforms) => number) =>
    places.reduce((sum, place, index) => sum + (read(place) * shares[index]!) / total, 0);
  return Object.fromEntries(
    Object.entries(first).map(([key, value]) => [
      key,
      typeof value === "number"
        ? average((place) => place[key] as number)
        : value.map((_, component) => average((place) => (place[key] as readonly number[])[component]!)),
    ]),
  );
}

export function resolveScene(
  settings: SceneSettings,
  earth: EarthLocation = DEFAULT_EARTH_LOCATION,
  { active, left }: WeatherSites = { active: earth, left: [] },
): ResolvedScene {
  const land = LANDSCAPES[settings.landscape];
  const preset = LIGHTING[settings.lighting];
  const rig = rigAtElevation(preset, settings.elevation);
  const declinationDeg = seasonDeclination(settings.season, earth.latDeg);
  const biome = resolveEarthBiome({ ...earth, declinationDeg });
  const reliefKm = land.shape.reliefKm;
  const effectiveFjord = Math.max(biome.fjordPotential, settings.landscape === "fjord" ? 1 - biome.aridity : 0);
  const effectiveCanyon = biome.canyonPotential;
  const isArchipelago = settings.landscape === "archipelago" && biome.aridity < 0.45 && earth.lakeElevationKm === null;
  const isCoastalWater = earth.isCoastalOcean || effectiveFjord >= 0.35;
  const presetBasinEligible =
    earth.lakeElevationKm === null &&
    effectiveFjord < 0.35 &&
    biome.aridity < 0.45 &&
    effectiveCanyon < 0.25 &&
    biome.duneStrength < 0.2;
  const presetBasinStrength = presetBasinEligible
    ? isArchipelago
      ? 1
      : land.shape.basinDepth * smoothstep(0.22, 0.52, earth.localReliefKm)
    : 0;
  const hasValleyLake =
    presetBasinStrength > 0.15 && VALLEY_LAKE_LANDSCAPES.has(settings.landscape);
  const valleyLakeFloorKm = earth.patchMinElevationKm + VALLEY_LAKE_LIFT_KM;
  const baseWaterLevelKm = localBaseWaterLevelKm({
    earth,
    aridity: biome.aridity,
    effectiveFjord,
    effectiveCanyon,
    isArchipelago,
    hasPresetBasin: hasValleyLake,
    valleyLakeFloorKm,
  });
  const waterOffsetKm = settings.water * SEA_LEVEL_STEP_KM;
  const waterLevel = baseWaterLevelKm + waterOffsetKm;
  const seaLevel = waterOffsetKm;
  const sunDir = sunDirection(settings.bearing, settings.elevation);
  const enu = enuFrameAt(earth.latDeg, earth.lonDeg);
  const tileOrigin = worldTileOrigin(enu, NOISE_TILE_KM);
  const originLat = Number(earth.latDeg.toFixed(6));
  const originLon = Number(earth.lonDeg.toFixed(6));
  const effectiveTerrace = Math.max(land.shape.terrace, biome.strataStrength * 0.72);
  const terrain: UniformValues = {
    baseCells: land.shape.baseCells,
    octaves: land.shape.octaves,
    ridge: land.shape.ridge,
    warp: land.shape.warp,
    sharpness: land.shape.sharpness,
    terrace: effectiveTerrace,
    basinDepth: land.shape.basinDepth,
    basinFloor: land.shape.basinFloor,
    basinRadius: land.shape.basinRadius,
    ringHeight: land.shape.ringHeight,
    ringRadius: land.shape.ringRadius,
    reliefScale: settings.relief,
    reliefKm,
    massifs: land.shape.massifs,
    cliffs: land.shape.cliffs,
    localReliefKm: earth.localReliefKm,
    erosion: land.shape.erosion * settings.erosion,
    seed: settings.seed,
    earthEast: enu.east,
    earthUp: enu.up,
    earthNorth: enu.north,
    worldTileCell: tileOrigin.cell,
    worldTileFrac: tileOrigin.frac,
    baseWaterLevelKm,
    isOcean: isCoastalWater ? 1 : 0,
    hasLake: earth.lakeElevationKm !== null ? 1 : 0,
    aridity: biome.aridity,
    duneStrength: biome.duneStrength,
    strataStrength: biome.strataStrength,
    fjordStrength: effectiveFjord,
    fjordPreset: settings.landscape === "fjord" ? 1 : 0,
    canyonStrength: effectiveCanyon,
    presetBasinStrength,
    hasValleyLake: hasValleyLake ? 1 : 0,
    valleyLakePreset: VALLEY_LAKE_LANDSCAPES.has(settings.landscape) ? 1 : 0,
    isArchipelago: isArchipelago ? 1 : 0,
  };
  const erosionStrength = land.fluvial * settings.erosion * (1 - biome.duneStrength * 0.85);
  const erosion = { strength: erosionStrength, baseLevel: baseWaterLevelKm };
  const reliefKey = JSON.stringify({ terrain, erosion, originLat, originLon });
  const shapeKey = JSON.stringify([settings.landscape, settings.seed, settings.relief, settings.erosion]);
  const waterModel = settings.waterModel ?? deriveWater({
    earth, biome, fjord: effectiveFjord, season: settings.season, lighting: settings.lighting,
    storminess: settings.cloudStorminess, snow: settings.snow, seed: settings.seed,
  });
  const { discharge, gradient, meander, sediment, swell, chop } = waterModel;
  const terrainKey = JSON.stringify([
    reliefKey, discharge, gradient, meander, sediment, waterLevel,
    swell.direction, swell.wavelength, chop.direction, chop.wavelength,
  ]);
  const presetSnowShiftKm = land.snowFraction >= NO_SNOW_THRESHOLD ? NO_SNOW_LIFT_KM : (land.snowFraction - 0.5) * 1.15;
  const extraSnow = Math.max(0, settings.snow - 1);
  const snowLine = Math.max(
    -0.5,
    biome.snowLineKm + presetSnowShiftKm - (settings.snow - 1) * SNOW_LINE_SHIFT - extraSnow * biome.aridity * 2.5,
  );
  const treeLine = Math.max(
    0.02,
    biome.treeLineKm * (0.78 + land.treeFraction * 0.55) + Math.max(0, settings.forest - 1) * 0.55,
  );
  const effectiveAridity = biome.aridity * (1 - Math.max(0, settings.greenery - 1) * 0.65);
  const naturalSnowGate = 1 - smoothstep(0.7, 0.96, biome.aridity) * (1 - extraSnow);
  const snowAmount = Math.min(settings.snow, 1) * naturalSnowGate;
  const extraForest = Math.max(0, settings.forest - 1);
  const compressedExtraForest = extraForest / (1 + extraForest * 0.85);
  const effectiveForest =
    settings.forest <= 1
      ? land.forest * settings.forest * biome.forestScale
      : Math.min(1.45, land.forest * (biome.forestScale + compressedExtraForest * Math.max(0.45, biome.forestScale * 0.65)));
  const extraGreenery = Math.max(0, settings.greenery - 1);
  const effectiveGreenery =
    settings.greenery <= 1
      ? settings.greenery * land.lushness * biome.greeneryScale
      : land.lushness * (biome.greeneryScale + (extraGreenery / (1 + extraGreenery * 0.4)) * Math.max(0.62, biome.greeneryScale));
  const rockBiomeWeight = 0.18 + biome.aridity * 0.82;
  const rockTint: Vec3 = [
    mix(land.rock[0], biome.rockTint[0], rockBiomeWeight),
    mix(land.rock[1], biome.rockTint[1], rockBiomeWeight),
    mix(land.rock[2], biome.rockTint[2], rockBiomeWeight),
  ];

  const weathers = [
    resolvePlaceWeather(settings, { place: active, weather: settings }),
    ...left.slice(0, MOST_WEATHER_PLACES - 1).map((place, index) => resolvePlaceWeather(settings, { place, weather: settings.weatherPlaces[index]!.weather })),
  ];
  const { derivedLayers: derivedCloudLayers, biome: weatherBiome } = weathers[0]!;
  const shares = placeShares(weathers.map(({ up }) => up), enu.up);
  const weatherShare = Math.max(...shares);
  const cloudSystem = weathers[weatherShare > 0 ? shares.indexOf(weatherShare) : 0]!.system;
  const cloudsElsewhere = resolveCloudSystem({ layers: derivedCloudLayers, globalClouds: 1, cloudHeightMeters: DEFAULT_CLOUD_HEIGHT_M });
  // Where no place reaches, the one that the settings show counts, and it takes over gradually.
  const blendShares = shares.map((share, index) => (index === 0 ? share + 1 - weatherShare : share));
  const placeUniforms = weathers.map(({ system }) => cloudSystemUniforms(system));
  const blendedUniforms = blendCloudUniforms(placeUniforms, blendShares);
  const cloudUniforms = { ...blendedUniforms, ...thinLayerPatterns(placeUniforms[0]!, blendedUniforms) };

  const fogWeather = resolveFogWeather({
    sunElevationDeg: settings.elevation,
    isMoonlight: preset.stars >= 1,
    cloudCover: cloudSystem.overallCover,
    ripples: waterModel.wind / 15,
    storminess: clamp(settings.cloudStorminess + (settings.lighting === "storm" ? 0.45 : 0), 0, 1),
  });
  const haze = settings.haze * rig.mist;
  // Not the axes of the view: those move along with a flight, and would take the thin layers with them.
  const weatherAxes = enuFrameAt(active.latDeg, active.lonDeg);
  const cloudSeed: Vec3 = [
    ((settings.seed * 0.6180339887) % 1 + 1) % 1,
    ((settings.seed * 0.3819660113) % 1 + 1) % 1,
    ((settings.seed * 0.7548776662) % 1 + 1) % 1,
  ];

  return {
    terrainKey, reliefKey, shapeKey, waterModel, seed: settings.seed, weatherShare,
    crowns: settings.crowns,
    earth,
    shadowKey: `${terrainKey}|${sunDir.join()}|${waterLevel.toFixed(4)}`,
    terrain,
    erosion,
    sunDir,
    sunColor: rig.direct,
    waterLevel,
    haloStrength: rig.halo,
    stars: rig.stars,
    isMoonlight: preset.stars >= 1,
    haze,
    cloudSystem,
    derivedCloudLayers,
    cloudShift: [(settings.seed * 37.1) % CLOUD_DRIFT_KM, (settings.seed * 11.7) % CLOUD_DRIFT_KM],
    shading: {
      sunDir,
      sunColor: rig.direct,
      zenith: rig.zenith,
      horizon: rig.horizon,
      below: rig.below,
      skyLight: rig.sky,
      bounce: rig.bounce,
      halo: rig.halo,
      stars: rig.stars,
      waterLevel,
      seaLevel,
      isOcean: isCoastalWater ? 1 : 0,
      snowLine,
      treeLine,
      snow: snowAmount,
      snowSetting: settings.snow,
      greenery: effectiveGreenery,
      greenerySetting: settings.greenery,
      forest: effectiveForest,
      valleyForest: hasValleyLake ? smoothstep(0.75, 1.65, reliefKm) : 0,
      flowers: land.flowers * settings.flowers * Math.max(biome.greeneryScale, Math.max(0, settings.flowers - 1) * 0.5),
      ripples: settings.ripples,
      reliefScale: settings.relief,
      haze,
      fog: clamp(settings.fog, FOG_RANGE.min, FOG_RANGE.max),
      fogHeight: clamp(settings.fogHeight, FOG_TOP_RANGE_KM.min, FOG_TOP_RANGE_KM.max),
      fogWeather: fogWeatherUniform(fogWeather),
      rockTint,
      bedding: effectiveTerrace,
      aridity: effectiveAridity,
      duneStrength: biome.duneStrength,
      wetland: biome.wetland,
      glacier: biome.glacier,
      desertSand: biome.desertSand,
      declinationDeg,
      ...waterUniforms(waterModel, settings.season),
      cloudSeed,
      cloudEast: weatherAxes.east,
      cloudUp: weatherAxes.up,
      cloudNorth: weatherAxes.north,
      ...cloudUniforms,
      cloudGlobalCover: mix(COVER_ELSEWHERE, cloudUniforms.cloudGlobalCover as number, weatherShare),
      cloudSunDiffusion: mix(DIFFUSION_ELSEWHERE, cloudUniforms.cloudSunDiffusion as number, weatherShare),
      cloudAmbientCut: (cloudUniforms.cloudAmbientCut as number) * weatherShare,
      ...cloudStackUniforms(weathers.map(({ system }) => system), cloudsElsewhere),
      weatherPlaces: Array.from({ length: MOST_WEATHER_PLACES }, (_, index) => [...(weathers[index]?.up ?? [0, 0, 0]), 0]).flat(),
      weatherPlaceCount: weathers.length,
      weatherDryness: weatherBiome.aridity,
    },
    grade: {
      // Preset's natural exposure + elevation ramp compensation + user's exposure trim (never overwritten by Lighting presets).
      exposure: rig.exposure + settings.exposure,
      contrast: settings.contrast + preset.grade.punch,
      shadowTint: preset.grade.shadows,
      highlightTint: preset.grade.highlights,
      saturation: settings.saturation,
      warmth: settings.warmth,
      bloom: settings.bloom,
      grain: settings.grain,
      vignette: settings.vignette,
    },
  };
}
