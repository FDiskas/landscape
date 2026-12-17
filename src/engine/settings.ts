import {
  LANDSCAPES,
  LIGHTING,
  type CrownModel,
  type LandscapeId,
  type LightingId,
  type Vec3,
} from "./catalog";
import type { UniformValues } from "./gl";

export interface SceneSettings {
  readonly landscape: LandscapeId;
  readonly lighting: LightingId;
  readonly seed: number;
  readonly crowns: CrownModel;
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
  /** Valley fog: its density, and how high (km) above the lake its top lies. */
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

export type AdjustableKey = Exclude<keyof SceneSettings, "landscape" | "lighting" | "seed" | "crowns">;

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
      { key: "fog", label: "Fog", min: 0, max: 3, step: 0.01 },
      { key: "fogHeight", label: "Fog height", min: 0.03, max: 0.5, step: 0.01, unit: " km" },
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

const NEUTRAL_ADJUSTMENTS = {
  relief: 1, erosion: 1, water: 0, snow: 1, greenery: 1, forest: 1, flowers: 1,
  ripples: 0.3, haze: 1, fogHeight: 0.15, cloudHeight: 0, contrast: 0.12, saturation: 1.05, warmth: 0, bloom: 1, grain: 0.3, vignette: 0.35,
} as const;

const DEFAULT_SEED = 7;
const MAX_SEED = 99999;

export function lightingDefaults(id: LightingId) {
  const rig = LIGHTING[id];
  return { lighting: id, bearing: rig.bearing, elevation: rig.elevation, clouds: rig.clouds, fog: rig.fog, exposure: rig.exposure };
}

export function defaultSettings(landscape: LandscapeId = "alpine", lighting: LightingId = "golden"): SceneSettings {
  return { landscape, seed: DEFAULT_SEED, crowns: "solid", ...NEUTRAL_ADJUSTMENTS, ...lightingDefaults(lighting) };
}

export function withLighting(settings: SceneSettings, id: LightingId): SceneSettings {
  return { ...settings, ...lightingDefaults(id) };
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
  readonly terrain: UniformValues;
  readonly erosion: ErosionParams;
  readonly sunDir: Vec3;
  readonly sunColor: Vec3;
  readonly waterLevel: number;
  readonly haloStrength: number;
  readonly haze: number;
  /** Lift (km) of the cloud layer above its usual height. */
  readonly cloudLift: number;
  /** Offset (km) of the cloud field: each seed has its own sky. */
  readonly cloudShift: readonly [number, number];
  readonly shading: UniformValues;
  readonly grade: UniformValues;
}

const SNOW_LINE_SHIFT = 0.16;
const WATER_STEP = 0.08;
const CLOUD_DRIFT_KM = 97;
/** The default camera looks north along the basin from its southern end. */
const BASIN_CENTER = [0, 0] as const;

export function resolveScene(settings: SceneSettings): ResolvedScene {
  const land = LANDSCAPES[settings.landscape];
  const rig = LIGHTING[settings.lighting];
  const reliefKm = land.shape.reliefKm * settings.relief;
  const peakKm = reliefKm * (1 + land.shape.ringHeight);
  const waterLevel = reliefKm * (land.waterFraction + settings.water * WATER_STEP);
  const sunDir = sunDirection(settings.bearing, settings.elevation);
  const terrain = {
    ...land.shape,
    basinCenter: BASIN_CENTER,
    reliefKm,
    erosion: land.shape.erosion * settings.erosion,
    seed: settings.seed,
  };
  const erosion = { strength: land.fluvial * settings.erosion, baseLevel: reliefKm * land.waterFraction };
  const terrainKey = JSON.stringify({ terrain, erosion });
  const haze = settings.haze * rig.mist;
  return {
    terrainKey,
    crowns: settings.crowns,
    shadowKey: `${terrainKey}|${sunDir.join()}`,
    terrain,
    erosion,
    sunDir,
    sunColor: rig.direct,
    waterLevel,
    haloStrength: rig.halo,
    haze,
    cloudLift: settings.cloudHeight,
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
      cirrus: rig.cirrus * (0.4 + settings.clouds),
      waterLevel,
      snowLine: peakKm * (land.snowFraction - (settings.snow - 1) * SNOW_LINE_SHIFT),
      treeLine: peakKm * land.treeFraction,
      snow: Math.min(settings.snow, 1),
      greenery: settings.greenery * land.lushness,
      forest: land.forest * settings.forest,
      flowers: land.flowers * settings.flowers,
      ripples: settings.ripples,
      haze,
      fog: settings.fog,
      // The fog lies on the valley floor, which the lake level stands for.
      fogFloor: reliefKm * land.waterFraction,
      fogHeight: settings.fogHeight,
      rockTint: land.rock,
      waterAbsorb: land.waterAbsorb,
      waterScatter: land.waterScatter,
      cloudCoverage: settings.clouds,
    },
    grade: {
      exposure: settings.exposure,
      contrast: settings.contrast,
      saturation: settings.saturation,
      warmth: settings.warmth,
      bloom: settings.bloom,
      grain: settings.grain,
      vignette: settings.vignette,
    },
  };
}
