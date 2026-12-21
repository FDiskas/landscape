import type { LightingId, Vec2, Vec3 } from "./catalog";
import type { EarthBiome } from "./earthBiome";
import type { EarthLocation } from "./earthDem";
import { clamp, mix, smoothstep } from "./mathUtil";

export type CloudGenusId =
  | "cirrus"
  | "cirrocumulus"
  | "cirrostratus"
  | "altocumulus"
  | "altostratus"
  | "cumulus"
  | "stratocumulus"
  | "stratus"
  | "nimbostratus"
  | "cumulonimbus";

export type CloudBand = "high" | "mid" | "low";
export type CloudMode = "auto" | "manual";

/** Editable parameters for one WMO cloud genus layer. */
export interface CloudLayerState {
  readonly enabled: boolean;
  /** Coverage share (0..1), scaled proportionally by the global Clouds amount. */
  readonly coverage: number;
  /** Base altitude in metres above sea level (always >= 0, within the genus's physical band). */
  readonly baseMeters: number;
  /** Vertical thickness of this cloud layer in metres. */
  readonly thicknessMeters: number;
  /** Optical density multiplier (0.2..2.0). */
  readonly density: number;
  /** Horizontal feature scale multiplier (0.4..2.4). */
  readonly scale: number;
  /** Compass direction the wind blows toward (0..360 degrees). */
  readonly windDirectionDeg: number;
}

export type CloudLayersState = Readonly<Record<CloudGenusId, CloudLayerState>>;

export interface CloudGenusDefinition {
  readonly id: CloudGenusId;
  readonly code: string;
  readonly name: string;
  readonly band: CloudBand;
  readonly shortInfo: string;
  readonly renderPath: "high" | "mid" | "low";
  readonly baseRangeMeters: readonly [number, number];
  readonly thicknessRangeMeters: readonly [number, number];
  readonly defaultBaseMeters: number;
  readonly defaultThicknessMeters: number;
  readonly defaultDensity: number;
  readonly defaultScale: number;
  readonly defaultWindDeg: number;
  /** Zenith optical depth at density 1.0 (for high/mid veils) or extinction multiplier (for low volume). */
  readonly baseOpticalDepth: number;
  readonly castsShadow: boolean;
  readonly diffusesSun: number;
  readonly ambientCutMax: number;
}

export const CLOUD_BAND_INFO: Readonly<Record<CloudBand, { readonly label: string; readonly rangeLabel: string }>> = {
  high: { label: "High", rangeLabel: "6–13 km" },
  mid: { label: "Mid", rangeLabel: "2–6.5 km" },
  low: { label: "Low", rangeLabel: "0.5–4.5 km" },
};

export const CLOUD_GENERA: Readonly<Record<CloudGenusId, CloudGenusDefinition>> = {
  cirrus: {
    id: "cirrus",
    code: "Ci",
    name: "Cirrus",
    band: "high",
    shortInfo: "6–13 km ASL · Thin, feathery ice wisps blown by upper winds. Lets direct sunlight through.",
    renderPath: "high",
    baseRangeMeters: [6000, 13000],
    thicknessRangeMeters: [400, 2200],
    defaultBaseMeters: 9600,
    defaultThicknessMeters: 1100,
    defaultDensity: 1,
    defaultScale: 1,
    defaultWindDeg: 265,
    baseOpticalDepth: 0.14,
    castsShadow: true,
    diffusesSun: 0.04,
    ambientCutMax: 0.02,
  },
  cirrocumulus: {
    id: "cirrocumulus",
    code: "Cc",
    name: "Cirrocumulus",
    band: "high",
    shortInfo: "6–12.5 km ASL · Fine rippled ice wavelets in high mottled patches.",
    renderPath: "high",
    baseRangeMeters: [6000, 12500],
    thicknessRangeMeters: [300, 1400],
    defaultBaseMeters: 8400,
    defaultThicknessMeters: 650,
    defaultDensity: 1,
    defaultScale: 1,
    defaultWindDeg: 255,
    baseOpticalDepth: 0.18,
    castsShadow: true,
    diffusesSun: 0.06,
    ambientCutMax: 0.03,
  },
  cirrostratus: {
    id: "cirrostratus",
    code: "Cs",
    name: "Cirrostratus",
    band: "high",
    shortInfo: "6–12.5 km ASL · Smooth translucent high ice veil that can produce a 22° solar halo.",
    renderPath: "high",
    baseRangeMeters: [6000, 12500],
    thicknessRangeMeters: [400, 1800],
    defaultBaseMeters: 9000,
    defaultThicknessMeters: 1000,
    defaultDensity: 1,
    defaultScale: 1,
    defaultWindDeg: 260,
    baseOpticalDepth: 0.16,
    castsShadow: true,
    diffusesSun: 0.14,
    ambientCutMax: 0.08,
  },
  altocumulus: {
    id: "altocumulus",
    code: "Ac",
    name: "Altocumulus",
    band: "mid",
    shortInfo: "2–6.5 km ASL · Shaded mid-altitude cellular rolls and puffs with open sky lanes.",
    renderPath: "mid",
    baseRangeMeters: [2000, 8500],
    thicknessRangeMeters: [400, 1600],
    defaultBaseMeters: 4200,
    defaultThicknessMeters: 800,
    defaultDensity: 1,
    defaultScale: 1,
    defaultWindDeg: 235,
    baseOpticalDepth: 1.5,
    castsShadow: true,
    diffusesSun: 0.25,
    ambientCutMax: 0.14,
  },
  altostratus: {
    id: "altostratus",
    code: "As",
    name: "Altostratus",
    band: "mid",
    shortInfo: "2–6.2 km ASL · Smooth grey-silver mid-level sheet that softly diffuses sunlight.",
    renderPath: "mid",
    baseRangeMeters: [2000, 8200],
    thicknessRangeMeters: [500, 2200],
    defaultBaseMeters: 3700,
    defaultThicknessMeters: 1100,
    defaultDensity: 1,
    defaultScale: 1,
    defaultWindDeg: 230,
    baseOpticalDepth: 1.85,
    castsShadow: true,
    diffusesSun: 0.72,
    ambientCutMax: 0.26,
  },
  cumulus: {
    id: "cumulus",
    code: "Cu",
    name: "Cumulus",
    band: "low",
    shortInfo: "0.6–4.5 km ASL base · Sunlit puffy domes with flat bases and crisp sky gaps.",
    renderPath: "low",
    baseRangeMeters: [600, 6200],
    thicknessRangeMeters: [800, 4200],
    defaultBaseMeters: 1900,
    defaultThicknessMeters: 2100,
    defaultDensity: 1,
    defaultScale: 1,
    defaultWindDeg: 210,
    baseOpticalDepth: 1.0,
    castsShadow: true,
    diffusesSun: 0.12,
    ambientCutMax: 0.14,
  },
  stratocumulus: {
    id: "stratocumulus",
    code: "Sc",
    name: "Stratocumulus",
    band: "low",
    shortInfo: "0.6–3.8 km ASL base · Lumpy low rolls and broad banks with narrow sky breaks.",
    renderPath: "low",
    baseRangeMeters: [600, 5800],
    thicknessRangeMeters: [500, 2000],
    defaultBaseMeters: 1650,
    defaultThicknessMeters: 1050,
    defaultDensity: 1,
    defaultScale: 1,
    defaultWindDeg: 215,
    baseOpticalDepth: 0.95,
    castsShadow: true,
    diffusesSun: 0.35,
    ambientCutMax: 0.22,
  },
  stratus: {
    id: "stratus",
    code: "St",
    name: "Stratus",
    band: "low",
    shortInfo: "0.5–3.0 km ASL base · Soft, flat grey low deck that dims direct sunlight.",
    renderPath: "low",
    baseRangeMeters: [500, 5500],
    thicknessRangeMeters: [300, 1300],
    defaultBaseMeters: 1300,
    defaultThicknessMeters: 650,
    defaultDensity: 1,
    defaultScale: 1,
    defaultWindDeg: 205,
    baseOpticalDepth: 0.8,
    castsShadow: true,
    diffusesSun: 0.78,
    ambientCutMax: 0.34,
  },
  nimbostratus: {
    id: "nimbostratus",
    code: "Ns",
    name: "Nimbostratus",
    band: "low",
    shortInfo: "0.6–3.2 km ASL base · Thick, dark rain-bearing deck with sagging virga and heavy shade.",
    renderPath: "low",
    baseRangeMeters: [600, 5500],
    thicknessRangeMeters: [1200, 4200],
    defaultBaseMeters: 1400,
    defaultThicknessMeters: 2500,
    defaultDensity: 1,
    defaultScale: 1,
    defaultWindDeg: 200,
    baseOpticalDepth: 1.4,
    castsShadow: true,
    diffusesSun: 0.92,
    ambientCutMax: 0.48,
  },
  cumulonimbus: {
    id: "cumulonimbus",
    code: "Cb",
    name: "Cumulonimbus",
    band: "low",
    shortInfo: "0.6–3.2 km ASL base, tops to 14 km · Towering storm cores with a wide downwind ice anvil.",
    renderPath: "low",
    baseRangeMeters: [600, 5500],
    thicknessRangeMeters: [5500, 12000],
    defaultBaseMeters: 1500,
    defaultThicknessMeters: 9000,
    defaultDensity: 1,
    defaultScale: 1,
    defaultWindDeg: 210,
    baseOpticalDepth: 1.35,
    castsShadow: true,
    diffusesSun: 0.65,
    ambientCutMax: 0.44,
  },
};

export const CLOUD_GENUS_IDS = Object.keys(CLOUD_GENERA) as CloudGenusId[];
export const CLOUD_BANDS: readonly CloudBand[] = ["high", "mid", "low"];
export const GENERA_BY_BAND: Readonly<Record<CloudBand, readonly CloudGenusId[]>> = {
  high: CLOUD_GENUS_IDS.filter((id) => CLOUD_GENERA[id].band === "high"),
  mid: CLOUD_GENUS_IDS.filter((id) => CLOUD_GENERA[id].band === "mid"),
  low: CLOUD_GENUS_IDS.filter((id) => CLOUD_GENERA[id].band === "low"),
};

/** Global Cloud height control range (metres ASL, never negative) and neutral reference. */
export const CLOUD_HEIGHT_RANGE_M = { min: 600, max: 6000, step: 50 } as const;
export const DEFAULT_CLOUD_HEIGHT_M = 2000;
export const LAYER_DENSITY_RANGE = { min: 0.2, max: 2, step: 0.05 } as const;
export const LAYER_SCALE_RANGE = { min: 0.4, max: 2.4, step: 0.05 } as const;

const MIN_MID_GAP_M = 1600;
const MIN_HIGH_GAP_M = 2400;
const MAX_CLOUD_TOP_M = 14_200;
const MAX_AMBIENT_CUT = 0.52;
const METERS_PER_KM = 1000;
const DEG_TO_RAD = Math.PI / 180;
const PRESENCE_EPS = 0.004;

export function isCloudGenusId(value: string | null): value is CloudGenusId {
  return value !== null && Object.hasOwn(CLOUD_GENERA, value);
}

export function isCloudMode(value: string | null): value is CloudMode {
  return value === "auto" || value === "manual";
}

function wrapDegrees(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

function roundStep(value: number, step: number): number {
  return Math.round(value / step) * step;
}

/** Clamps a single cloud layer into safe, non-negative physical limits for its genus. */
export function clampCloudLayer(id: CloudGenusId, layer: CloudLayerState): CloudLayerState {
  const def = CLOUD_GENERA[id];
  const baseMeters = clamp(Math.round(layer.baseMeters), def.baseRangeMeters[0], def.baseRangeMeters[1]);
  const maxThick = Math.min(def.thicknessRangeMeters[1], Math.max(def.thicknessRangeMeters[0], MAX_CLOUD_TOP_M - baseMeters));
  const thicknessMeters = clamp(Math.round(layer.thicknessMeters), def.thicknessRangeMeters[0], maxThick);
  return {
    enabled: Boolean(layer.enabled),
    coverage: clamp(layer.coverage, 0, 1),
    baseMeters,
    thicknessMeters,
    density: clamp(layer.density, LAYER_DENSITY_RANGE.min, LAYER_DENSITY_RANGE.max),
    scale: clamp(layer.scale, LAYER_SCALE_RANGE.min, LAYER_SCALE_RANGE.max),
    windDirectionDeg: Math.round(wrapDegrees(layer.windDirectionDeg)),
  };
}

/** Creates a neutral disabled layer for a genus using its physical defaults. */
export function defaultLayerForGenus(id: CloudGenusId, overrides?: Partial<CloudLayerState>): CloudLayerState {
  const def = CLOUD_GENERA[id];
  return clampCloudLayer(id, {
    enabled: false,
    coverage: 0,
    baseMeters: def.defaultBaseMeters,
    thicknessMeters: def.defaultThicknessMeters,
    density: def.defaultDensity,
    scale: def.defaultScale,
    windDirectionDeg: def.defaultWindDeg,
    ...overrides,
  });
}

/** Builds a clean manual layer table with a single WMO genus enabled at full share (used for presets/legacy URLs). */
export function singleGenusLayers(selected: CloudGenusId, baseMetersOverride?: number): CloudLayersState {
  const entries = CLOUD_GENUS_IDS.map((id) => {
    if (id !== selected) return [id, defaultLayerForGenus(id)] as const;
    return [
      id,
      defaultLayerForGenus(id, {
        enabled: true,
        coverage: 1,
        ...(baseMetersOverride !== undefined ? { baseMeters: baseMetersOverride } : {}),
      }),
    ] as const;
  });
  return Object.fromEntries(entries) as CloudLayersState;
}

export function defaultCloudLayers(): CloudLayersState {
  const entries = CLOUD_GENUS_IDS.map((id) => [id, defaultLayerForGenus(id)] as const);
  return Object.fromEntries(entries) as CloudLayersState;
}

export interface AutoWeatherInput {
  readonly earth: EarthLocation;
  readonly biome: EarthBiome;
  readonly lighting: LightingId;
  readonly sunElevationDeg: number;
  readonly storminess: number;
  readonly fog: number;
  /** Solar declination in degrees (season: +20° NH summer, -20° SH summer). */
  readonly declinationDeg?: number;
}

/**
 * Nature-driven weather generator for Auto mode: derives all 10 editable cloud layers from place,
 * latitude, season, time of day, lighting mood, storminess, and valley moisture.
 */
export function deriveAutoCloudLayers(input: AutoWeatherInput): CloudLayersState {
  const { earth, biome, lighting, sunElevationDeg, fog } = input;
  const absLat = Math.abs(earth.latDeg);
  const declination = input.declinationDeg ?? 20;
  const localSummer = Math.tanh(earth.latDeg / 22) * (declination / 23.44);
  const hemisphereSign = earth.latDeg >= 0 ? 1 : -1;

  // Prevailing surface wind: westward trade winds in tropics, eastward westerlies in mid-latitudes; veers with altitude.
  const tradeWeight = 1 - smoothstep(18, 36, absLat);
  const baseWindDeg = wrapDegrees(mix(72, 260, tradeWeight) + (earth.lonDeg * 0.35) % 40);
  const midWindDeg = wrapDegrees(baseWindDeg + 25 * hemisphereSign);
  const highWindDeg = wrapDegrees(baseWindDeg + 50 * hemisphereSign);

  // Place-safe altitude bands (m ASL), keeping Low cleanly above local mountain peaks/plateaus and Mid/High separated.
  const localPeakEstimateM = Math.max(0, (earth.elevationKm + Math.max(0.6, earth.localReliefKm * 1.15)) * METERS_PER_KM);
  const lakeClearanceM = earth.lakeElevationKm !== null ? (earth.lakeElevationKm + 0.85) * METERS_PER_KM : 0;
  const aridLiftM = biome.aridity * 450;
  const seasonLiftM = localSummer * 180;
  const lowBaseM = clamp(roundStep(Math.max(1650, localPeakEstimateM + 550, lakeClearanceM) + aridLiftM + seasonLiftM, 50), 1000, 5600);
  const midBaseM = clamp(roundStep(Math.max(4200, lowBaseM + 2000), 50), 3400, 8200);
  const highBaseM = clamp(roundStep(Math.max(9400, midBaseM + 3200), 50), 8200, 12600);

  // Effective storminess combines the user's Storminess control with Storm lighting mood.
  const presetStormBias = lighting === "storm" ? 0.55 : lighting === "dawn" ? 0.08 : 0;
  const storm = clamp(input.storminess + presetStormBias * (1 - input.storminess * 0.55), 0, 1);
  const fair = 1 - smoothstep(0.28, 0.72, storm);
  const stormy = smoothstep(0.3, 0.78, storm);

  // Time-of-day and moisture signals.
  const lowSun = 1 - smoothstep(2, 18, sunElevationDeg);
  const middayConvection = smoothstep(18, 52, sunElevationDeg);
  const damp = clamp(smoothstep(0.35, 1.4, fog) * 0.5 + earth.oceanProximity * 0.25 + biome.moisture * 0.25 - biome.aridity * 0.55, 0, 1);
  const isDawn = lighting === "dawn";
  const isMorningOrNoon = lighting === "morning" || lighting === "noon";
  const isGoldenOrSunset = lighting === "golden" || lighting === "sunset" || lighting === "bluehour";
  const isNight = lighting === "night";

  // Low/vertical coverage shares (before global Clouds multiplier).
  const cuShare = fair * (isMorningOrNoon ? 0.94 : isGoldenOrSunset ? 0.88 : isDawn ? 0.45 : isNight ? 0.6 : 0.82) * (1 - 0.35 * biome.aridity);
  const scShare =
    fair *
      (isDawn ? 0.62 : isGoldenOrSunset ? 0.24 : isMorningOrNoon ? 0.16 : 0.35) *
      (0.7 + 0.45 * damp) +
    stormy * 0.2 * (1 - stormy);
  const stShare = clamp(smoothstep(0.65, 1.8, fog) * 0.68 * fair + (isDawn ? 0.18 * damp : 0), 0, 0.85);
  const nsShare = stormy * 0.66 * (1 - 0.45 * biome.aridity);
  const cbShare = stormy * (0.72 + 0.18 * middayConvection) * (1 - 0.4 * biome.aridity);

  // Mid coverage shares.
  const acShare =
    fair * (isGoldenOrSunset ? 0.28 : isDawn ? 0.38 : isMorningOrNoon ? 0.22 : 0.26) +
    stormy * 0.22 * (1 - stormy * 0.5);
  const asShare = clamp(stormy * 0.44 + smoothstep(0.85, 2.0, fog) * 0.32, 0, 0.82);

  // High ice coverage shares (delicate wisps in fair weather, anvil cirrus outflow in storms).
  const ciShare = clamp(
    fair * (isGoldenOrSunset ? 0.44 : isDawn ? 0.46 : isMorningOrNoon ? 0.36 : isNight ? 0.26 : 0.4) + stormy * 0.56,
    0,
    0.8,
  );
  const ccShare = fair * (isDawn ? 0.18 : 0.06) * (1 - 0.5 * biome.aridity);
  const csShare = clamp(stormy * 0.26 + (lowSun * 0.12 * fair * damp), 0, 0.55);

  const make = (
    id: CloudGenusId,
    coverage: number,
    baseMeters: number,
    thicknessMeters: number,
    density: number,
    scale: number,
    windDirectionDeg: number,
  ): CloudLayerState =>
    clampCloudLayer(id, {
      enabled: coverage >= 0.08,
      coverage: coverage >= 0.08 ? Number(clamp(coverage, 0, 1).toFixed(2)) : 0,
      baseMeters: roundStep(baseMeters, 50),
      thicknessMeters: roundStep(thicknessMeters, 50),
      density: Number(density.toFixed(2)),
      scale: Number(scale.toFixed(2)),
      windDirectionDeg,
    });

  return {
    cirrus: make("cirrus", ciShare, highBaseM + 300, 1100, 0.95 + 0.2 * stormy, 1.0, highWindDeg),
    cirrocumulus: make("cirrocumulus", ccShare, highBaseM - 700, 600, 0.95, 1.0, wrapDegrees(highWindDeg - 8 * hemisphereSign)),
    cirrostratus: make("cirrostratus", csShare, highBaseM - 200, 1000, 0.9, 1.05, highWindDeg),
    altocumulus: make("altocumulus", acShare, midBaseM + 200, 800, 1.0, 1.0, midWindDeg),
    altostratus: make("altostratus", asShare, midBaseM - 250, 1150, 1.0 + 0.15 * stormy, 1.05, wrapDegrees(midWindDeg - 6 * hemisphereSign)),
    cumulus: make("cumulus", cuShare, lowBaseM + 100, 1900 + 600 * middayConvection, 1.0, 1.0, baseWindDeg),
    stratocumulus: make("stratocumulus", scShare, lowBaseM - 150, 1000, 0.95, 1.05, wrapDegrees(baseWindDeg + 6 * hemisphereSign)),
    stratus: make("stratus", stShare, Math.max(900, lowBaseM - 450), 650, 0.95, 1.1, wrapDegrees(baseWindDeg - 4 * hemisphereSign)),
    nimbostratus: make("nimbostratus", nsShare, Math.max(1050, lowBaseM - 350), 2400, 1.15, 1.05, wrapDegrees(baseWindDeg - 8 * hemisphereSign)),
    cumulonimbus: make("cumulonimbus", cbShare, Math.max(1150, lowBaseM - 250), 8800 + 1200 * storm, 1.18, 1.0, baseWindDeg),
  };
}

/** Resolved per-layer values after applying global Clouds amount and global Cloud height offset. */
export interface EffectiveCloudLayer extends CloudLayerState {
  readonly id: CloudGenusId;
  readonly effectiveCoverage: number;
  readonly effectiveBaseKm: number;
  readonly effectiveThicknessKm: number;
  readonly windVec: Vec2;
}

export interface ResolvedCloudSystem {
  readonly layers: Readonly<Record<CloudGenusId, EffectiveCloudLayer>>;
  /** Bounding low/vertical volume shell (km ASL). */
  readonly lowShellBaseKm: number;
  readonly lowShellTopKm: number;
  readonly hasAnyLow: boolean;
  readonly hasAnyMid: boolean;
  readonly hasAnyHigh: boolean;
  /** 0..1 overall effective cloud cover for shadow/ambient calculations. */
  readonly overallCover: number;
  /** 0..1 diffusion of direct solar shadows on terrain and trees. */
  readonly sunDiffusion: number;
  /** 0..MAX_AMBIENT_CUT reduction of sky ambient light under thick cloud decks. */
  readonly ambientCut: number;
}

export interface ResolveCloudSystemInput {
  readonly layers: CloudLayersState;
  /** Global Clouds amount (0..1) scaling all enabled layers proportionally. */
  readonly globalClouds: number;
  /** Global Cloud height control (m ASL, never negative); shifts all bands together while preserving separation. */
  readonly cloudHeightMeters: number;
}

function windVector(deg: number): Vec2 {
  const rad = deg * DEG_TO_RAD;
  return [Math.sin(rad), Math.cos(rad)];
}

/**
 * Single-source-of-truth resolver shared by Auto and Manual modes.
 * Scales every enabled layer proportionally by `globalClouds` and shifts altitude bands together
 * while strictly keeping Low < Mid < High separation and genus physical bounds.
 */
export function resolveCloudSystem(input: ResolveCloudSystemInput): ResolvedCloudSystem {
  const globalClouds = clamp(input.globalClouds, 0, 1);
  const clampedHeightM = clamp(input.cloudHeightMeters, CLOUD_HEIGHT_RANGE_M.min, CLOUD_HEIGHT_RANGE_M.max);
  const heightShiftM = clampedHeightM - DEFAULT_CLOUD_HEIGHT_M;

  // First pass: apply global shift and genus bounds to low layers so Mid and High stay strictly separated above them.
  let highestActiveLowBaseM = 0;
  const shiftedLow: Partial<Record<CloudGenusId, { baseM: number; thickM: number; effCover: number }>> = {};

  for (const id of GENERA_BY_BAND.low) {
    const raw = clampCloudLayer(id, input.layers[id]);
    const def = CLOUD_GENERA[id];
    const effCover = raw.enabled && globalClouds > PRESENCE_EPS ? clamp(raw.coverage * globalClouds, 0, 1) : 0;
    const baseM = clamp(raw.baseMeters + heightShiftM, def.baseRangeMeters[0], def.baseRangeMeters[1]);
    const thickM = clamp(raw.thicknessMeters, def.thicknessRangeMeters[0], Math.min(def.thicknessRangeMeters[1], MAX_CLOUD_TOP_M - baseM));
    shiftedLow[id] = { baseM, thickM, effCover };
    if (effCover > PRESENCE_EPS) highestActiveLowBaseM = Math.max(highestActiveLowBaseM, baseM);
  }

  let highestActiveMidBaseM = highestActiveLowBaseM > 0 ? highestActiveLowBaseM + MIN_MID_GAP_M : 0;
  const shiftedMid: Partial<Record<CloudGenusId, { baseM: number; thickM: number; effCover: number }>> = {};

  for (const id of GENERA_BY_BAND.mid) {
    const raw = clampCloudLayer(id, input.layers[id]);
    const def = CLOUD_GENERA[id];
    const effCover = raw.enabled && globalClouds > PRESENCE_EPS ? clamp(raw.coverage * globalClouds, 0, 1) : 0;
    const minSeparated = highestActiveLowBaseM > 0 ? Math.min(def.baseRangeMeters[1], highestActiveLowBaseM + MIN_MID_GAP_M) : def.baseRangeMeters[0];
    const baseM = clamp(raw.baseMeters + heightShiftM * 0.85, Math.max(def.baseRangeMeters[0], minSeparated), def.baseRangeMeters[1]);
    const thickM = clamp(raw.thicknessMeters, def.thicknessRangeMeters[0], def.thicknessRangeMeters[1]);
    shiftedMid[id] = { baseM, thickM, effCover };
    if (effCover > PRESENCE_EPS) highestActiveMidBaseM = Math.max(highestActiveMidBaseM, baseM);
  }

  const shiftedHigh: Partial<Record<CloudGenusId, { baseM: number; thickM: number; effCover: number }>> = {};
  for (const id of GENERA_BY_BAND.high) {
    const raw = clampCloudLayer(id, input.layers[id]);
    const def = CLOUD_GENERA[id];
    const effCover = raw.enabled && globalClouds > PRESENCE_EPS ? clamp(raw.coverage * globalClouds, 0, 1) : 0;
    const minSeparated = highestActiveMidBaseM > 0 ? Math.min(def.baseRangeMeters[1], highestActiveMidBaseM + MIN_HIGH_GAP_M) : def.baseRangeMeters[0];
    const baseM = clamp(raw.baseMeters + heightShiftM * 0.7, Math.max(def.baseRangeMeters[0], minSeparated), def.baseRangeMeters[1]);
    const thickM = clamp(raw.thicknessMeters, def.thicknessRangeMeters[0], def.thicknessRangeMeters[1]);
    shiftedHigh[id] = { baseM, thickM, effCover };
  }

  const effectiveEntries = CLOUD_GENUS_IDS.map((id) => {
    const raw = clampCloudLayer(id, input.layers[id]);
    const bandShift = shiftedLow[id] ?? shiftedMid[id] ?? shiftedHigh[id]!;
    const effective: EffectiveCloudLayer = {
      ...raw,
      id,
      baseMeters: Math.round(bandShift.baseM),
      thicknessMeters: Math.round(bandShift.thickM),
      effectiveCoverage: bandShift.effCover,
      effectiveBaseKm: bandShift.baseM / METERS_PER_KM,
      effectiveThicknessKm: bandShift.thickM / METERS_PER_KM,
      windVec: windVector(raw.windDirectionDeg),
    };
    return [id, effective] as const;
  });
  const layers = Object.fromEntries(effectiveEntries) as Readonly<Record<CloudGenusId, EffectiveCloudLayer>>;

  let lowMinKm = Infinity;
  let lowMaxKm = 0;
  let hasAnyLow = false;
  for (const id of GENERA_BY_BAND.low) {
    const layer = layers[id];
    if (layer.effectiveCoverage <= PRESENCE_EPS) continue;
    hasAnyLow = true;
    lowMinKm = Math.min(lowMinKm, layer.effectiveBaseKm);
    lowMaxKm = Math.max(lowMaxKm, layer.effectiveBaseKm + layer.effectiveThicknessKm);
  }
  const hasAnyMid = GENERA_BY_BAND.mid.some((id) => layers[id].effectiveCoverage > PRESENCE_EPS);
  const hasAnyHigh = GENERA_BY_BAND.high.some((id) => layers[id].effectiveCoverage > PRESENCE_EPS);

  // Combine independent layer covers probabilistically for sun diffusion and ambient darkening.
  let clearProb = 1;
  let sharpProb = 1;
  let ambientCut = 0;
  for (const id of CLOUD_GENUS_IDS) {
    const layer = layers[id];
    const cov = layer.effectiveCoverage;
    if (cov <= PRESENCE_EPS) continue;
    const def = CLOUD_GENERA[id];
    const densityFactor = clamp(layer.density, 0.3, 1.8);
    clearProb *= 1 - cov;
    sharpProb *= 1 - clamp(cov * def.diffusesSun * Math.min(1.25, densityFactor), 0, 1);
    ambientCut += cov * def.ambientCutMax * Math.min(1.3, densityFactor);
  }

  return {
    layers,
    lowShellBaseKm: hasAnyLow ? lowMinKm : 0,
    lowShellTopKm: hasAnyLow ? Math.min(MAX_CLOUD_TOP_M / METERS_PER_KM, lowMaxKm) : 0,
    hasAnyLow,
    hasAnyMid,
    hasAnyHigh,
    overallCover: clamp(1 - clearProb, 0, 1),
    sunDiffusion: clamp(1 - sharpProb, 0, 1),
    ambientCut: clamp(ambientCut, 0, MAX_AMBIENT_CUT),
  };
}

/** Packs the resolved 10-layer cloud system into GPU shader uniforms. */
export function cloudSystemUniforms(system: ResolvedCloudSystem): Record<string, number | readonly number[]> {
  const { layers } = system;
  const packShell = (id: CloudGenusId): readonly [number, number, number, number] => {
    const l = layers[id];
    // A shell represents the optical depth of the full column.
    const relativeDepth = l.thicknessMeters / CLOUD_GENERA[id].defaultThicknessMeters;
    return [l.effectiveCoverage, l.effectiveBaseKm + l.effectiveThicknessKm / 2, l.density * relativeDepth, l.scale];
  };
  const packVol = (id: CloudGenusId): readonly [number, number, number, number] => {
    const l = layers[id];
    return [l.effectiveCoverage, l.effectiveBaseKm, l.effectiveThicknessKm, l.density];
  };
  const packVolGeom = (id: CloudGenusId): Vec3 => {
    const l = layers[id];
    return [l.scale, l.windVec[0], l.windVec[1]];
  };

  return {
    cloudGlobalCover: system.overallCover,
    cloudBase: system.lowShellBaseKm,
    cloudTop: system.lowShellTopKm,
    cloudSunDiffusion: system.sunDiffusion,
    cloudAmbientCut: system.ambientCut,
    cloudCi: packShell("cirrus"),
    cloudCiWind: layers.cirrus.windVec,
    cloudCc: packShell("cirrocumulus"),
    cloudCcWind: layers.cirrocumulus.windVec,
    cloudCs: packShell("cirrostratus"),
    cloudCsWind: layers.cirrostratus.windVec,
    cloudAc: packShell("altocumulus"),
    cloudAcWind: layers.altocumulus.windVec,
    cloudAs: packShell("altostratus"),
    cloudAsWind: layers.altostratus.windVec,
    cloudCu: packVol("cumulus"),
    cloudCuGeom: packVolGeom("cumulus"),
    cloudSc: packVol("stratocumulus"),
    cloudScGeom: packVolGeom("stratocumulus"),
    cloudSt: packVol("stratus"),
    cloudStGeom: packVolGeom("stratus"),
    cloudNs: packVol("nimbostratus"),
    cloudNsGeom: packVolGeom("nimbostratus"),
    cloudCb: packVol("cumulonimbus"),
    cloudCbGeom: packVolGeom("cumulonimbus"),
  };
}

/** Compact serialization of manual cloud layers for URL hash persistence. */
export function encodeCloudLayers(layers: CloudLayersState): string {
  const parts: string[] = [];
  for (const id of CLOUD_GENUS_IDS) {
    const l = clampCloudLayer(id, layers[id]);
    if (!l.enabled) continue;
    const def = CLOUD_GENERA[id];
    parts.push(
      `${def.code}:${l.coverage * 100},${l.baseMeters},${l.thicknessMeters},${l.density * 100},${l.scale * 100},${l.windDirectionDeg}`,
    );
  }
  return parts.join(";");
}

const CODE_TO_GENUS: Readonly<Record<string, CloudGenusId>> = Object.fromEntries(
  CLOUD_GENUS_IDS.map((id) => [CLOUD_GENERA[id].code, id]),
);

/** Parses compact URL hash encoding back into a full CloudLayersState, or returns null when empty/malformed. */
export function decodeCloudLayers(encoded: string | null): CloudLayersState | null {
  if (!encoded) return null;
  const base: Record<CloudGenusId, CloudLayerState> = { ...defaultCloudLayers() };
  let parsedAny = false;
  for (const token of encoded.split(";")) {
    const [code, rawValues] = token.split(":");
    if (!code || !rawValues) continue;
    const id = CODE_TO_GENUS[code];
    if (!id) continue;
    const nums = rawValues.split(",").map(Number);
    if (nums.length < 6 || nums.some((n) => !Number.isFinite(n))) continue;
    base[id] = clampCloudLayer(id, {
      enabled: true,
      coverage: nums[0]! / 100,
      baseMeters: nums[1]!,
      thicknessMeters: nums[2]!,
      density: nums[3]! / 100,
      scale: nums[4]! / 100,
      windDirectionDeg: nums[5]!,
    });
    parsedAny = true;
  }
  return parsedAny ? base : null;
}

/** Structural equality check for CloudLayersState so unchanged edits never restart rendering. */
export function areCloudLayersEqual(first: CloudLayersState, second: CloudLayersState): boolean {
  if (first === second) return true;
  for (const id of CLOUD_GENUS_IDS) {
    const a = first[id];
    const b = second[id];
    if (a.enabled !== b.enabled) return false;
    if (!a.enabled) continue;
    if (
      a.coverage !== b.coverage ||
      a.baseMeters !== b.baseMeters ||
      a.thicknessMeters !== b.thicknessMeters ||
      a.density !== b.density ||
      a.scale !== b.scale ||
      a.windDirectionDeg !== b.windDirectionDeg
    ) {
      return false;
    }
  }
  return true;
}

/** Converts legacy km-offset cloudHeight (from old prod share links, e.g. -1..4 km) into metres ASL. */
export function normalizeCloudHeightMeters(raw: number): number {
  if (!Number.isFinite(raw)) return DEFAULT_CLOUD_HEIGHT_M;
  if (raw <= 20) {
    return clamp(roundStep(DEFAULT_CLOUD_HEIGHT_M + raw * METERS_PER_KM, CLOUD_HEIGHT_RANGE_M.step), CLOUD_HEIGHT_RANGE_M.min, CLOUD_HEIGHT_RANGE_M.max);
  }
  return clamp(roundStep(raw, CLOUD_HEIGHT_RANGE_M.step), CLOUD_HEIGHT_RANGE_M.min, CLOUD_HEIGHT_RANGE_M.max);
}
