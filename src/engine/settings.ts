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
import { CUMULONIMBUS_SHELL_KM, resolveCloudSky, resolveManualCloudShell, type CloudTypeSelection } from "./cloudGenera";
import { resolveEarthBiome } from "./earthBiome";
import { fogWeatherUniform, resolveFogWeather } from "./fogWeather";
import { enuFrameAt, worldTileOrigin, type EarthLocation } from "./earthDem";
import type { UniformValues } from "./gl";
import { clamp, mix, smoothstep } from "./mathUtil";

export interface SceneSettings {
  readonly landscape: LandscapeId;
  readonly lighting: LightingId;
  readonly seed: number;
  readonly crowns: CrownModel;
  readonly cloudType: CloudTypeSelection;
  readonly relief: number;
  readonly erosion: number;
  readonly water: number;
  readonly snow: number;
  readonly greenery: number;
  readonly forest: number;
  readonly flowers: number;
  readonly ripples: number;
  readonly clouds: number;
  /** Height (km) of the cloud base above its usual level, which follows the peaks. */
  readonly cloudHeight: number;
  readonly haze: number;
  /**
   * Fog: its density (visibility), and the height (km) of its top above the water, or above the valley floor
   * where no water lies below. The fog's thickness is that top minus the ground under it.
   */
  readonly fog: number;
  readonly fogHeight: number;
  readonly bearing: number;
  readonly elevation: number;
  readonly exposure: number;
  readonly contrast: number;
  readonly saturation: number;
  readonly warmth: number;
  readonly bloom: number;
  readonly grain: number;
  readonly vignette: number;
}

export type AdjustableKey = Exclude<keyof SceneSettings, "landscape" | "lighting" | "seed" | "crowns" | "cloudType">;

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
      { key: "cloudHeight", label: "Cloud height", min: -1, max: 4, step: 0.05, unit: " km" },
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
/**
 * How the light changes as the sun climbs or sinks. The presets stand for moods
 * (pastel dawn, storm); the sun's height decides how red its beam is, how deep the
 * sky, how bright the exposure. Each preset keeps its own character: its colours are
 * scaled by how the clear-sky ramp changes between the preset's sun height and the new one.
 */
type SkyKey = Pick<LightingRig, "zenith" | "horizon" | "below" | "direct" | "sky" | "bounce" | "mist" | "halo" | "cirrus" | "stars" | "exposure">;

const scaled = (v: Vec3, k: number): Vec3 => [v[0] * k, v[1] * k, v[2] * k];

/** Late twilight, with the sun well below the horizon: the beam is gone and the sky nearly dark. */
const TWILIGHT: SkyKey = {
  zenith: scaled(LIGHTING.bluehour.zenith, 0.3), horizon: scaled(LIGHTING.bluehour.horizon, 0.28),
  below: scaled(LIGHTING.bluehour.below, 0.35), direct: scaled(LIGHTING.bluehour.direct, 0.02),
  sky: scaled(LIGHTING.bluehour.sky, 0.3), bounce: scaled(LIGHTING.bluehour.bounce, 0.35),
  mist: 0.8, halo: 0.25, cirrus: 0.3, stars: 0.8, exposure: 1.3,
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
  const first = SUN_RAMP[0]!, last = SUN_RAMP[SUN_RAMP.length - 1]!;
  const e = Math.min(last.elevation, Math.max(first.elevation, elevation));
  let hi = SUN_RAMP.findIndex((step) => step.elevation >= e);
  if (hi <= 0) hi = 1;
  const a = SUN_RAMP[hi - 1]!, b = SUN_RAMP[hi]!;
  const f0 = (e - a.elevation) / (b.elevation - a.elevation);
  const f = f0 * f0 * (3 - 2 * f0);
  const colour = (k: (typeof COLOUR_KEYS)[number]): Vec3 =>
    [0, 1, 2].map((i) => Math.exp(Math.log(Math.max(a.key[k][i]!, MIN_CHANNEL)) * (1 - f) + Math.log(Math.max(b.key[k][i]!, MIN_CHANNEL)) * f)) as unknown as Vec3;
  const lerp = (x: number, y: number) => x + (y - x) * f;
  return {
    zenith: colour("zenith"), horizon: colour("horizon"), below: colour("below"),
    direct: colour("direct"), sky: colour("sky"), bounce: colour("bounce"),
    mist: lerp(a.key.mist, b.key.mist), halo: lerp(a.key.halo, b.key.halo), cirrus: lerp(a.key.cirrus, b.key.cirrus),
    stars: lerp(a.key.stars, b.key.stars), exposure: lerp(a.key.exposure, b.key.exposure),
  };
}

/** The preset's light with the sun at another height. Moonlight stays as it is. */
export function rigAtElevation(rig: LightingRig, elevation: number): LightingRig {
  if (Math.abs(elevation - rig.elevation) < 1e-6 || rig.stars >= 1) return { ...rig, elevation };
  const from = rampAt(rig.elevation), to = rampAt(elevation);
  const colour = (k: (typeof COLOUR_KEYS)[number]): Vec3 =>
    [0, 1, 2].map((i) => rig[k][i]! * (to[k][i]! / Math.max(from[k][i]!, MIN_CHANNEL))) as unknown as Vec3;
  const ratio = (x: number, a: number, b: number) => x * (b / Math.max(a, 1e-3));
  return {
    ...rig,
    elevation,
    zenith: colour("zenith"), horizon: colour("horizon"), below: colour("below"),
    direct: colour("direct"), sky: colour("sky"), bounce: colour("bounce"),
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
  cloudType: "auto" as CloudTypeSelection,
  cloudHeight: 0,
  haze: 1,
  fogHeight: 0.15,
} as const;

const FILM_NEUTRAL_DEFAULTS = {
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
    fog: rig.fog,
    exposure: rig.exposure,
    ...SKY_NEUTRAL_DEFAULTS,
    ...FILM_NEUTRAL_DEFAULTS,
  };
}

export function defaultSettings(landscape: LandscapeId = "alpine", lighting: LightingId = "golden"): SceneSettings {
  return { landscape, seed: DEFAULT_SEED, ...TERRAIN_DEFAULTS, ...NATURE_DEFAULTS, ...lightingDefaults(lighting) };
}

export function withLandscape(settings: SceneSettings, id: LandscapeId): SceneSettings {
  return { ...settings, landscape: id, seed: DEFAULT_SEED, ...TERRAIN_DEFAULTS, ...NATURE_DEFAULTS };
}

export function withLighting(settings: SceneSettings, id: LightingId): SceneSettings {
  return { ...settings, ...lightingDefaults(id) };
}

export function areSettingsEqual(first: SceneSettings, second: SceneSettings): boolean {
  if (first === second) return true;
  for (const key of Object.keys(first) as (keyof SceneSettings)[]) {
    if (first[key] !== second[key]) return false;
  }
  return true;
}

/** True when only Film post-processing fields changed, so accumulated 3D samples stay valid. */
export function isGradeOnlyChange(previous: SceneSettings, next: SceneSettings): boolean {
  if (previous === next) return false;
  let gradeChanged = false;
  for (const key of Object.keys(next) as (keyof SceneSettings)[]) {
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
  /** Lift (km) of the cloud layer above its usual height. */
  readonly cloudLift: number;
  /** Height (km) of the condensation level above the valley floor, from the preset's dew-point spread. */
  readonly condensationKm: number;
  /** Thickness (km) of the layer the clouds grow in: shallow for sheets and fair-weather puffs, deep for towers. */
  readonly cloudThicknessKm: number;
  /** Lowest the cloud base may stand, as a share of the highest peak. */
  readonly cloudPeakShare: number;
  /** Offset (km) of the cloud field: each seed has its own sky. */
  readonly cloudShift: readonly [number, number];
  /** World-fixed ECEF direction of the chosen place anchoring local weather systems. */
  readonly weatherAnchor: Vec3;
  readonly shading: UniformValues;
  readonly grade: UniformValues;
}

const SNOW_LINE_SHIFT = 1.1;
export const SEA_LEVEL_STEP_KM = 0.12;
export const WATER_LEVEL_STEP_METERS = SEA_LEVEL_STEP_KM * 1000;
const CLOUD_DRIFT_KM = 97;
const DEFAULT_EARTH_LOCATION: EarthLocation = {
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
const VALLEY_LAKE_LIFT_KM = 0.02;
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
/** Condensation level: the thermals' air cools about 8 C per km while its dew point falls 1.8 C, so a degree of spread is 125 m. */
const KM_PER_DEW_SPREAD_DEGREE = 0.125;
/** Valley fog and cloud are one weather: from this Fog value the air is damp enough for sheets, at the second it is saturated and nothing but sheet forms. */
const FOG_SHEET_FROM = 0.25;
const FOG_SHEET_FULL = 1.1;
/** Towering of a preset's cloud (cloudType.tower) from which its weather counts as a storm, and where it is one. */
const STORM_TOWER_FROM = 0.5, STORM_TOWER_FULL = 0.9;
/** Dew-point spread of saturated air (degrees C): its cloud base lies just above the fog. */
const SATURATED_DEW_SPREAD = 1.5;
/** Cloud layer depth (km): a sheet, a fair-weather puff field, and the extra depth a full tower needs. */
const SHEET_DEPTH_KM = 0.8, PUFF_DEPTH_KM = 2.0, TOWER_EXTRA_DEPTH_KM = 0.6;
/** Lowest cloud base as a share of the highest peak: cumulus stay above the peaks, a sheet may lie among them. */
const PEAK_SHARE_CUMULUS = 0.72, PEAK_SHARE_SHEET = 0.6;
/** The preset's ice cloud grows with the Clouds slider from this share of itself. */
const ICE_CLOUD_BASE = 0.4;
/** Bases of a saturated sheet are at least this dark and grey. */
const SHEET_DARKNESS = 0.55;

export interface CloudWeather {
  readonly condensationKm: number;
  readonly thicknessKm: number;
  readonly peakShare: number;
  readonly tower: number;
  readonly layer: number;
  readonly dark: number;
}

/**
 * The clouds a preset's weather makes, changed by the Fog setting: fog is air at its dew point, so with fog the
 * clouds above it are stratus or stratocumulus (never cumulus), grey, and their base lies low, near the fog.
 */
export function cloudWeather(type: LightingRig["cloudType"], fog: number): CloudWeather {
  const saturated = smoothstep(FOG_SHEET_FROM, FOG_SHEET_FULL, fog);
  const layer = Math.max(type.layer, saturated);
  const tower = type.tower * (1 - saturated);
  const dewSpread = mix(type.dewSpread, SATURATED_DEW_SPREAD, saturated);
  const puffDepth = PUFF_DEPTH_KM + TOWER_EXTRA_DEPTH_KM * tower;
  return {
    condensationKm: dewSpread * KM_PER_DEW_SPREAD_DEGREE,
    thicknessKm: mix(puffDepth, SHEET_DEPTH_KM, layer),
    peakShare: mix(PEAK_SHARE_CUMULUS, PEAK_SHARE_SHEET, layer),
    tower,
    layer,
    dark: mix(type.dark, Math.max(type.dark, SHEET_DARKNESS), saturated),
  };
}
export function resolveScene(settings: SceneSettings, earth: EarthLocation = DEFAULT_EARTH_LOCATION): ResolvedScene {
  const land = LANDSCAPES[settings.landscape];
  const preset = LIGHTING[settings.lighting];
  const rig = rigAtElevation(preset, settings.elevation);
  const biome = resolveEarthBiome(earth);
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
      : land.shape.basinDepth * smoothstep(0.28, 0.55, earth.localReliefKm)
    : 0;
  const hasValleyLake =
    presetBasinStrength > 0.15 && (settings.landscape === "alpine" || settings.landscape === "highlands");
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
    isArchipelago: isArchipelago ? 1 : 0,
  };
  const erosionStrength = land.fluvial * settings.erosion * (1 - biome.duneStrength * 0.85);
  const erosion = { strength: erosionStrength, baseLevel: baseWaterLevelKm };
  const terrainKey = JSON.stringify({ terrain, erosion, originLat, originLon });
  // Real Earth climate sets the regional baseline; landscape presets shape snow, tree line, and rock character.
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
  // Softly compress upper forest gain so Nature max stays lush without turning hillsides into black blotches.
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
  const fogWeather = resolveFogWeather({
    sunElevationDeg: settings.elevation,
    isMoonlight: preset.stars >= 1,
    cloudCover: settings.clouds,
    ripples: settings.ripples,
    storminess: smoothstep(STORM_TOWER_FROM, STORM_TOWER_FULL, preset.cloudType.tower) * preset.cloudType.dark,
  });
  const haze = settings.haze * rig.mist;
  const weather = cloudWeather(preset.cloudType, settings.fog);
  const sky = resolveCloudSky({
    cover: settings.clouds,
    iceCloud: rig.cirrus * (ICE_CLOUD_BASE + settings.clouds),
    layer: weather.layer,
    tower: weather.tower,
    dark: weather.dark,
    selected: settings.cloudType,
  });
  const manualShell = resolveManualCloudShell(settings.cloudType);
  const cloudManual = settings.cloudType === "auto" ? 0 : 1;
  const cloudStorm =
    settings.cloudType === "auto"
      ? smoothstep(0.55, 0.92, weather.tower) * smoothstep(0.55, 0.95, weather.dark)
      : settings.cloudType === "cumulonimbus"
        ? 1
        : 0;
  const cloudSeed: Vec3 = [
    ((settings.seed * 0.6180339887) % 1 + 1) % 1,
    ((settings.seed * 0.3819660113) % 1 + 1) % 1,
    ((settings.seed * 0.7548776662) % 1 + 1) % 1,
  ];
  return {
    terrainKey,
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
    cloudLift: settings.cloudHeight,
    condensationKm: manualShell ? manualShell.condensationKm : weather.condensationKm,
    cloudThicknessKm: manualShell ? manualShell.thicknessKm : mix(weather.thicknessKm, CUMULONIMBUS_SHELL_KM, sky.low.cumulonimbus),
    cloudPeakShare: manualShell ? manualShell.peakShare : weather.peakShare,
    cloudShift: [(settings.seed * 37.1) % CLOUD_DRIFT_KM, (settings.seed * 11.7) % CLOUD_DRIFT_KM],
    weatherAnchor: enu.up,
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
      flowers: land.flowers * settings.flowers * Math.max(biome.greeneryScale, Math.max(0, settings.flowers - 1) * 0.5),
      ripples: settings.ripples,
      reliefScale: settings.relief,
      haze,
      fog: clamp(settings.fog, FOG_RANGE.min, FOG_RANGE.max),
      fogHeight: clamp(settings.fogHeight, FOG_TOP_RANGE_KM.min, FOG_TOP_RANGE_KM.max),
      fogWeather: fogWeatherUniform(fogWeather),
      rockTint,
      aridity: effectiveAridity,
      duneStrength: biome.duneStrength,
      wetland: biome.wetland,
      glacier: biome.glacier,
      desertSand: biome.desertSand,
      waterAbsorb: land.waterAbsorb,
      waterScatter: land.waterScatter,
      cloudCoverage: sky.low.coverage,
      cloudGlobalCover: settings.clouds,
      cloudStorm,
      cloudManual,
      cloudSeed,
      cloudTower: sky.low.tower,
      cloudTowerShift: sky.low.towerShift,
      cloudLayer: sky.low.layer,
      cloudDark: sky.low.dark,
      cloudSolid: sky.low.solid,
      cloudDensity: sky.low.density,
      cloudAnvil: sky.low.cumulonimbus,
      cloudIce: sky.ice,
      cloudMid: sky.mid,
      cloudSunDiffusion: sky.sunDiffusion,
      cloudAmbientCut: sky.ambientCut,
    },
    grade: {
      // The slider holds the preset's exposure; a sun moved off the preset's height adds its own compensation.
      exposure: settings.exposure + rig.exposure - preset.exposure,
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
