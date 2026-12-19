export type Vec2 = readonly [number, number];
export type Vec3 = readonly [number, number, number];

/** Terrain recipe in normalized height units; `reliefKm` scales it to kilometres. */
export interface TerrainShape {
  readonly baseCells: number;
  readonly octaves: number;
  readonly ridge: number;
  readonly warp: number;
  readonly sharpness: number;
  readonly terrace: number;
  readonly basinDepth: number;
  readonly basinFloor: number;
  readonly basinRadius: Vec2;
  readonly ringHeight: number;
  readonly ringRadius: Vec2;
  readonly erosion: number;
  readonly reliefKm: number;
}

export interface CameraRecipe {
  /** Distance south of the basin centre, km. */
  readonly distance: number;
  /** Height above ground or water, km. */
  readonly altitude: number;
  readonly pitch: number;
  readonly fov: number;
}

export interface LandscapeDefinition {
  readonly name: string;
  readonly caption: string;
  readonly shape: TerrainShape;
  /** Water level as a fraction of relief. */
  readonly waterFraction: number;
  /** Snow and tree lines as fractions of the tallest ranges. */
  readonly snowFraction: number;
  readonly treeFraction: number;
  readonly forest: number;
  readonly flowers: number;
  /** How green the grass is; multiplies the Greenery slider. */
  readonly lushness: number;
  /** Stream-power erosion rate; multiplies the Erosion slider. */
  readonly fluvial: number;
  /** Tint of bare rock over a neutral grey: warm pale limestone above 1, dark schist below. */
  readonly rock: Vec3;
  /** Absorption per km and in-scattering tint of the water body. */
  readonly waterAbsorb: Vec3;
  readonly waterScatter: Vec3;
  readonly camera: CameraRecipe;
  /** Representative real-Earth coordinates used to render distinctive preset thumbnails. */
  readonly previewCoords: { readonly lat: number; readonly lon: number };
}

export const LANDSCAPES = {
  alpine: {
    name: "Alpine lake",
    caption: "Glacial lake under eroded peaks",
    shape: {
      baseCells: 6, octaves: 9, ridge: 0.8, warp: 0.35, sharpness: 1.25, terrace: 0,
      basinDepth: 1, basinFloor: 0, basinRadius: [2.3, 5.5], ringHeight: 1, ringRadius: [4, 13],
      erosion: 0.035, reliefKm: 2.2,
    },
    waterFraction: 0.1, snowFraction: 0.5, treeFraction: 0.33, forest: 0.9, flowers: 0.4, lushness: 1, fluvial: 0.0016,
    rock: [1, 0.96, 0.9], waterAbsorb: [300, 45, 38], waterScatter: [0.01, 0.075, 0.08],
    camera: { distance: 6.5, altitude: 0.45, pitch: -11, fov: 60 },
    previewCoords: { lat: 46.58, lon: 7.96 },
  },
  dolomites: {
    name: "Dolomites",
    caption: "Pale towers above flowering meadows",
    shape: {
      baseCells: 8, octaves: 8, ridge: 0.95, warp: 0.5, sharpness: 1.7, terrace: 0.55,
      basinDepth: 0.9, basinFloor: 0.06, basinRadius: [3, 4.5], ringHeight: 1.3, ringRadius: [3.5, 10],
      erosion: 0.025, reliefKm: 1.9,
    },
    waterFraction: 0.13, snowFraction: 0.72, treeFraction: 0.28, forest: 1.1, flowers: 1, lushness: 1.2, fluvial: 0.001,
    rock: [1.4, 1.24, 1], waterAbsorb: [320, 60, 40], waterScatter: [0.01, 0.06, 0.05],
    camera: { distance: 4.5, altitude: 0.16, pitch: 4, fov: 56 },
    previewCoords: { lat: 46.54, lon: 12.14 },
  },
  highlands: {
    name: "Highlands",
    caption: "Rolling moorland and a dark loch",
    shape: {
      baseCells: 6, octaves: 8, ridge: 0.55, warp: 0.55, sharpness: 1.2, terrace: 0,
      basinDepth: 1, basinFloor: 0, basinRadius: [1.3, 6.5], ringHeight: 0.9, ringRadius: [1.6, 7],
      erosion: 0.04, reliefKm: 1.05,
    },
    waterFraction: 0.07, snowFraction: 2, treeFraction: 0.3, forest: 0.25, flowers: 0.3, lushness: 0.9, fluvial: 0.0024,
    rock: [0.78, 0.76, 0.72], waterAbsorb: [380, 140, 90], waterScatter: [0.02, 0.085, 0.07],
    camera: { distance: 4.2, altitude: 0.04, pitch: 0, fov: 52 },
    previewCoords: { lat: 56.68, lon: -5.0 },
  },
  fjord: {
    name: "Fjord",
    caption: "Sheer walls over a deep sea inlet",
    shape: {
      baseCells: 6, octaves: 9, ridge: 0.85, warp: 0.3, sharpness: 1.15, terrace: 0,
      basinDepth: 1, basinFloor: -0.25, basinRadius: [1.6, 14], ringHeight: 0.7, ringRadius: [2.2, 9],
      erosion: 0.06, reliefKm: 1.5,
    },
    waterFraction: 0.2, snowFraction: 0.68, treeFraction: 0.42, forest: 1, flowers: 0.1, lushness: 1.1, fluvial: 0.0016,
    rock: [0.85, 0.86, 0.88], waterAbsorb: [420, 90, 55], waterScatter: [0.004, 0.03, 0.04],
    camera: { distance: 10, altitude: 0.05, pitch: 2, fov: 52 },
    previewCoords: { lat: 62.10, lon: 7.09 },
  },
  meadows: {
    name: "Meadows",
    caption: "Flower fields, woods and distant ranges",
    shape: {
      baseCells: 4, octaves: 8, ridge: 0.35, warp: 0.7, sharpness: 1.3, terrace: 0,
      basinDepth: 1, basinFloor: 0, basinRadius: [2, 3.2], ringHeight: 3.5, ringRadius: [4, 12],
      erosion: 0.03, reliefKm: 0.65,
    },
    waterFraction: 0.12, snowFraction: 0.7, treeFraction: 0.55, forest: 0.9, flowers: 1.4, lushness: 1.6, fluvial: 0.0012,
    rock: [1.05, 1, 0.9], waterAbsorb: [300, 80, 60], waterScatter: [0.01, 0.05, 0.04],
    camera: { distance: 3, altitude: 0.05, pitch: -2, fov: 60 },
    previewCoords: { lat: 47.42, lon: 12.84 },
  },
  archipelago: {
    name: "Archipelago",
    caption: "Forested islands in a clear sea",
    shape: {
      baseCells: 16, octaves: 7, ridge: 0.45, warp: 0.5, sharpness: 1.6, terrace: 0,
      basinDepth: 0.5, basinFloor: 0, basinRadius: [1.2, 1.8], ringHeight: 0.3, ringRadius: [6, 15],
      erosion: 0.03, reliefKm: 0.7,
    },
    waterFraction: 0.3, snowFraction: 2, treeFraction: 0.6, forest: 0.9, flowers: 0.2, lushness: 1.2, fluvial: 0.0014,
    rock: [0.95, 0.9, 0.84], waterAbsorb: [280, 40, 25], waterScatter: [0.006, 0.05, 0.06],
    camera: { distance: 2.2, altitude: 0.16, pitch: -5, fov: 55 },
    previewCoords: { lat: 59.35, lon: 18.85 },
  },
} as const satisfies Record<string, LandscapeDefinition>;

export type LandscapeId = keyof typeof LANDSCAPES;

/** Linear RGB. The direct beam, skylight and ground bounce are separate spectra. */
export interface LightingRig {
  readonly name: string;
  readonly bearing: number;
  readonly elevation: number;
  readonly zenith: Vec3;
  readonly horizon: Vec3;
  readonly below: Vec3;
  readonly direct: Vec3;
  readonly sky: Vec3;
  readonly bounce: Vec3;
  readonly mist: number;
  readonly halo: number;
  readonly clouds: number;
  /** Valley fog the preset starts with: still, cool mornings leave it in the valleys. */
  readonly fog: number;
  readonly cirrus: number;
  readonly stars: number;
  readonly exposure: number;
  /**
   * Which clouds the preset's weather makes. `dewSpread`: air temperature minus dew point (degrees C); every thermal
   * condenses about 125 m higher per degree, so a damp morning has low bases and a dry noon high ones. `tower`: 0 is
   * a flat fair-weather cumulus humilis, 1 is congestus. `layer`: how much of the cloud is a sheet and not puffs: 0 is
   * cumulus, 0.6 a broken stratocumulus layer, 1 stratus. `dark`: how dark and blue-grey the bases are.
   */
  readonly cloudType: { readonly dewSpread: number; readonly tower: number; readonly layer: number; readonly dark: number };
  /** Film look of the preset: tint of the shadows and of the highlights (1 = neutral), and extra mid-tone contrast. */
  readonly grade: { readonly shadows: Vec3; readonly highlights: Vec3; readonly punch: number };
}

export const LIGHTING = {
  dawn: {
    name: "Pastel dawn", bearing: -60, elevation: 6,
    zenith: [0.049, 0.135, 0.38], horizon: [1.35, 0.77, 0.62], below: [0.167, 0.137, 0.29],
    direct: [3.45, 1.49, 0.93], sky: [0.5, 0.45, 0.75], bounce: [0.21, 0.147, 0.24],
    mist: 1.1, halo: 0.67, clouds: 0.3, fog: 0.8, cirrus: 0.55, stars: 0, exposure: 0.1,
    cloudType: { dewSpread: 3, tower: 0.1, layer: 0.65, dark: 0.2 },
    grade: { shadows: [0.94, 0.96, 1.08], highlights: [1.06, 1.0, 0.94], punch: -0.02 },
  },
  morning: {
    name: "Clear morning", bearing: 105, elevation: 24,
    zenith: [0.006, 0.062, 0.215], horizon: [0.52, 0.89, 1.32], below: [0.076, 0.22, 0.47],
    direct: [2.68, 2.53, 2.32], sky: [0.3, 0.48, 0.8], bounce: [0.13, 0.16, 0.2],
    mist: 0.7, halo: 0.32, clouds: 0.42, fog: 0.5, cirrus: 0.3, stars: 0, exposure: -0.1,
    cloudType: { dewSpread: 8, tower: 0.15, layer: 0, dark: 0.3 },
    grade: { shadows: [0.96, 0.99, 1.05], highlights: [1.03, 1.01, 0.97], punch: 0.04 },
  },
  noon: {
    name: "High summer", bearing: 165, elevation: 55,
    zenith: [0.01, 0.07, 0.25], horizon: [0.6, 0.95, 1.35], below: [0.1, 0.25, 0.5],
    direct: [3, 2.9, 2.75], sky: [0.33, 0.52, 0.88], bounce: [0.15, 0.17, 0.2],
    mist: 0.78, halo: 0.25, clouds: 0.5, fog: 0, cirrus: 0.2, stars: 0, exposure: -0.3,
    cloudType: { dewSpread: 12, tower: 0.15, layer: 0, dark: 0.3 },
    grade: { shadows: [0.95, 0.98, 1.05], highlights: [1.02, 1.0, 0.97], punch: -0.02 },
  },
  golden: {
    name: "Golden hour", bearing: 60, elevation: 7,
    zenith: [0.009, 0.061, 0.185], horizon: [0.96, 0.69, 0.49], below: [0.047, 0.121, 0.248],
    direct: [4.84, 2.27, 0.89], sky: [0.3, 0.46, 0.8], bounce: [0.15, 0.115, 0.1],
    mist: 1.04, halo: 0.92, clouds: 0.45, fog: 0, cirrus: 0.45, stars: 0, exposure: 0,
    cloudType: { dewSpread: 9, tower: 0.15, layer: 0.55, dark: 0.3 },
    grade: { shadows: [0.9, 0.96, 1.1], highlights: [1.1, 1.0, 0.86], punch: 0.06 },
  },
  sunset: {
    name: "Afterglow", bearing: -25, elevation: 2,
    zenith: [0.012, 0.015, 0.056], horizon: [1.17, 0.228, 0.071], below: [0.061, 0.024, 0.064],
    direct: [5.85, 1.04, 0.25], sky: [0.255, 0.153, 0.34], bounce: [0.112, 0.039, 0.056],
    mist: 1.15, halo: 1.14, clouds: 0.4, fog: 0, cirrus: 0.6, stars: 0, exposure: 0.2,
    cloudType: { dewSpread: 7, tower: 0.2, layer: 0.35, dark: 0.4 },
    grade: { shadows: [0.92, 0.94, 1.12], highlights: [1.1, 0.98, 0.88], punch: 0.05 },
  },
  bluehour: {
    name: "Blue hour", bearing: -20, elevation: -4,
    zenith: [0.01, 0.025, 0.09], horizon: [0.3, 0.22, 0.32], below: [0.04, 0.05, 0.11],
    direct: [0.6, 0.3, 0.25], sky: [0.16, 0.2, 0.4], bounce: [0.04, 0.04, 0.07],
    mist: 0.9, halo: 0.6, clouds: 0.3, fog: 0, cirrus: 0.4, stars: 0.25, exposure: 0.7,
    cloudType: { dewSpread: 5, tower: 0.2, layer: 0.5, dark: 0.4 },
    grade: { shadows: [0.94, 0.98, 1.1], highlights: [1.04, 0.98, 1.0], punch: 0 },
  },
  storm: {
    name: "Storm light", bearing: 40, elevation: 9,
    zenith: [0.01, 0.025, 0.041], horizon: [0.257, 0.334, 0.34], below: [0.022, 0.051, 0.077],
    direct: [1.71, 1.64, 1.29], sky: [0.11, 0.19, 0.26], bounce: [0.056, 0.076, 0.1],
    mist: 1.32, halo: 0.745, clouds: 0.85, fog: 0, cirrus: 0.45, stars: 0, exposure: 0.35,
    cloudType: { dewSpread: 2, tower: 0.95, layer: 0, dark: 1.0 },
    grade: { shadows: [0.96, 1.0, 1.04], highlights: [1.0, 1.0, 0.99], punch: 0.08 },
  },
  night: {
    name: "Moonlight", bearing: 150, elevation: 18,
    zenith: [0.002, 0.004, 0.016], horizon: [0.037, 0.08, 0.16], below: [0.003, 0.009, 0.034],
    direct: [0.292, 0.51, 0.84], sky: [0.047, 0.093, 0.2], bounce: [0.011, 0.021, 0.041],
    mist: 0.78, halo: 0.52, clouds: 0.25, fog: 0, cirrus: 0.2, stars: 1, exposure: 1.4,
    cloudType: { dewSpread: 6, tower: 0.2, layer: 0.3, dark: 0.4 },
    grade: { shadows: [0.92, 0.98, 1.12], highlights: [0.98, 1.0, 1.04], punch: 0 },
  },
} as const satisfies Record<string, LightingRig>;

export type LightingId = keyof typeof LIGHTING;

/** How tree crowns are drawn: solid surfaces, or foliage as a volume like cloud. */
export const CROWN_MODELS = { solid: "Solid", volume: "Volume" } as const;

export type CrownModel = keyof typeof CROWN_MODELS;

export const LANDSCAPE_IDS = Object.keys(LANDSCAPES) as LandscapeId[];
export const LIGHTING_IDS = Object.keys(LIGHTING) as LightingId[];
