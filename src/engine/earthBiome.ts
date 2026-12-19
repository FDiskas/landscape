import type { Vec3 } from "./catalog";
import { mix, smoothstep } from "./mathUtil";

export interface EarthBiome {
  /** 0 = humid temperate/tropical, 1 = hyper-arid desert (Namib, Sahara, Colorado Plateau, Outback). */
  readonly aridity: number;
  /** 0 = rocky/alpine terrain, 1 = wind-sculpted sand dune sea (Sossusvlei, Sahara, Arabia). */
  readonly duneStrength: number;
  /** 0 = standard mountain relief, 1 = terraced plateau / canyon rock (Grand Canyon, Monument Valley). */
  readonly canyonTerrace: number;
  /** 0 = dry inland, 1 = high-latitude coastal fjord zone (Norway, Patagonia, Alaska, Milford Sound). */
  readonly fjordPotential: number;
  /** Summer climatic snow line (km above sea level). */
  readonly snowLineKm: number;
  /** Climatic tree line (km above sea level). */
  readonly treeLineKm: number;
  /** Multiplies greenery (0..1.2): near zero in deserts, lush in temperate/tropical zones. */
  readonly greeneryScale: number;
  /** Multiplies forest density (0..1): zero in deserts, moderate in European plains, full in mountain valleys. */
  readonly forestScale: number;
  /** Warm desert/sandstone albedo tint (linear RGB). */
  readonly desertSand: Vec3;
  /** Regional rock tint blended with the active preset's rock tint. */
  readonly rockTint: Vec3;
}

export interface BiomeSampleInput {
  readonly latDeg: number;
  readonly lonDeg: number;
  readonly elevationKm: number;
  /** Minimum real DEM elevation within ~35 km (detects coastal fjord proximity to sea). */
  readonly minNearbyElevationKm: number;
}

function band(value: number, low: number, high: number, feather: number): number {
  return smoothstep(low - feather, low + feather, value) * (1 - smoothstep(high - feather, high + feather, value));
}

function regionBox(lat: number, lon: number, bounds: readonly [number, number, number, number], feather: number): number {
  const [minLat, maxLat, minLon, maxLon] = bounds;
  return band(lat, minLat, maxLat, feather) * band(lon, minLon, maxLon, feather);
}

/** Resolves real-world climate, aridity, snow line, dunes, canyons, and vegetation from Earth coordinates. */
export function resolveEarthBiome(input: BiomeSampleInput): EarthBiome {
  const { latDeg, lonDeg, elevationKm, minNearbyElevationKm } = input;
  const absLat = Math.abs(latDeg);

  // Major arid and desert regions of Earth (latMin, latMax, lonMin, lonMax).
  const namibKalahari = regionBox(latDeg, lonDeg, [-30, -16, 11, 25], 3.5);
  const namibDunes = regionBox(latDeg, lonDeg, [-27.5, -21, 13.5, 17.5], 2.2);
  const coloradoSouthwest = regionBox(latDeg, lonDeg, [27, 40.5, -119, -104], 3.5);
  const coloradoPlateau = regionBox(latDeg, lonDeg, [34.5, 38.2, -114.5, -108.5], 1.6);
  const saharaArabia = regionBox(latDeg, lonDeg, [14, 33, -18, 60], 4.5);
  const centralAsia = regionBox(latDeg, lonDeg, [36, 46, 54, 106], 4);
  const outback = regionBox(latDeg, lonDeg, [-31, -18, 114, 144], 4);
  const atacama = regionBox(latDeg, lonDeg, [-29, -15, -73, -66], 2.5);

  const rawAridity = Math.max(namibKalahari, coloradoSouthwest, saharaArabia, centralAsia, outback, atacama);
  // High alpine peaks above 3.6 km cool down even in dry belts (e.g. Andes, Atlas, Rockies).
  const aridity = Math.min(1, rawAridity * (1 - smoothstep(3.4, 5.2, elevationKm)));

  const saharaSand = regionBox(latDeg, lonDeg, [16, 31, -14, 56], 4) * (1 - smoothstep(0.9, 1.8, elevationKm));
  const duneStrength = Math.min(1, Math.max(namibDunes * 0.96, saharaSand * 0.72, outback * 0.45) * (1 - smoothstep(1.2, 2.0, elevationKm)));
  const canyonTerrace = Math.min(1, coloradoPlateau * 0.95);

  // Gulf Stream / maritime warmth raises the summer snow line over Western Europe & Scandinavia.
  const maritimeEurope = regionBox(latDeg, lonDeg, [45, 70, -12, 24], 5);
  const baseSnowKm = mix(5.1, 0.35, smoothstep(0, 78, absLat) ** 1.45);
  const maritimeLiftKm = maritimeEurope * 0.65;
  const aridLiftKm = aridity * 2.2;
  const snowLineKm = Math.max(0.25, baseSnowKm + maritimeLiftKm + aridLiftKm);

  // Tree line sits ~1.1 km below the snow line in temperate/alpine zones, dropping to 0 in deserts.
  const climaticTreeLineKm = Math.max(0.05, snowLineKm - 1.05);
  const treeLineKm = mix(climaticTreeLineKm, 0.02, smoothstep(0.5, 0.85, aridity));

  // High-latitude coastal mountains (Norway, Alaska, Patagonia, NZ) form glacially carved fjords.
  const nearOcean = 1 - smoothstep(0.02, 0.22, minNearbyElevationKm);
  const highLat = smoothstep(43, 55, absLat);
  const mountainCoast = smoothstep(0.28, 0.85, elevationKm);
  const fjordPotential = nearOcean * highLat * mountainCoast * (1 - aridity);

  // Vegetation follows aridity and latitude: deserts are bare rock/sand, European lowlands stay open green.
  const greeneryScale = mix(1.0, 0.06, smoothstep(0.25, 0.82, aridity));
  const lowlandOpenness = mix(0.55, 1.0, smoothstep(0.22, 0.9, elevationKm));
  const forestScale = mix(lowlandOpenness, 0.0, smoothstep(0.32, 0.72, aridity));

  // Namib & Colorado Plateau have rich red-terracotta sands/rock; Sahara/Gobi run warmer golden ochre.
  const redDesert = Math.max(namibKalahari, coloradoSouthwest, outback * 0.75);
  const desertSand: Vec3 = [
    mix(0.42, 0.52, redDesert),
    mix(0.30, 0.21, redDesert),
    mix(0.16, 0.10, redDesert),
  ];
  const rockTint: Vec3 = [
    mix(1.0, mix(1.22, 1.48, redDesert), aridity),
    mix(1.0, mix(1.02, 0.72, redDesert), aridity),
    mix(1.0, mix(0.84, 0.44, redDesert), aridity),
  ];

  return {
    aridity,
    duneStrength,
    canyonTerrace,
    fjordPotential,
    snowLineKm,
    treeLineKm,
    greeneryScale,
    forestScale,
    desertSand,
    rockTint,
  };
}
