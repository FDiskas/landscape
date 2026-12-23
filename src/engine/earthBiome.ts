import type { Vec3 } from "./catalog";
import { mix, smoothstep } from "./mathUtil";
import { DEG_TO_RAD, RAD_TO_DEG } from "./earthDem";

/** Default solar declination (+20° ≈ mid-June): Northern Hemisphere summer, Southern Hemisphere winter. */
export const DEFAULT_SOLAR_DECLINATION_DEG = 20;
const MAX_SOLAR_DECLINATION_DEG = 23.44;

export interface EarthBiome {
  /** 0 = humid temperate/tropical, 1 = hyper-arid desert (Namib, Sahara, Arabia, Atacama, Outback). */
  readonly aridity: number;
  /** 0..1 climatic moisture (inverse of aridity, lifted by coasts, rivers, and wetlands). */
  readonly moisture: number;
  /** 0 = rocky/alpine terrain, 1 = wind-sculpted sand dune sea (Sossusvlei, Sahara, Arabia). */
  readonly duneStrength: number;
  /** 0 = standard rock, 1 = sedimentary red-rock / plateau stratification. */
  readonly strataStrength: number;
  /** 0..1 glaciated coastal fjord potential (Norway, Fiordland, Patagonia, SE Alaska, Greenland). */
  readonly fjordPotential: number;
  /** 0..1 deep stratified arid canyon potential (Colorado Plateau / Grand Canyon). */
  readonly canyonPotential: number;
  /** 0..1 wetland, riparian corridor, or coastal mangrove influence (Nile, Everglades, deltas). */
  readonly wetland: number;
  /** 0..1 permanent glacier / ice-sheet influence (Vatnajökull, Greenland, Antarctica, high alpine). */
  readonly glacier: number;
  /** Climatic snow line (km above sea level) for the local hemisphere season. */
  readonly snowLineKm: number;
  /** Climatic tree line (km above sea level). */
  readonly treeLineKm: number;
  /** Natural greenery multiplier (0..1.25): low in deserts, lush in temperate/tropical/wetland zones. */
  readonly greeneryScale: number;
  /** Natural forest density multiplier (0..1.1): low in deserts/tundra, open in lowlands, rich in moist slopes. */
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
  /** Minimum real DEM elevation within ~35 km. */
  readonly minNearbyElevationKm: number;
  /** Local elevation span (km) within ~28 km; optional for backwards compatibility. */
  readonly localReliefKm?: number;
  /** 0..1 coastal ocean proximity (1 at coast, 0 deep inland); optional for backwards compatibility. */
  readonly oceanProximity?: number;
  /** 0..1 inland river/lake mask at or near the point. */
  readonly waterMask?: number;
  /** Solar declination in degrees (-23.44° Dec solstice .. +23.44° Jun solstice). */
  readonly declinationDeg?: number;
}

export interface SolarAngles {
  readonly bearing: number;
  readonly elevation: number;
}

function wrapLonDelta(lon: number, center: number): number {
  return ((((lon - center + 180) % 360) + 360) % 360) - 180;
}

function latBand(lat: number, low: number, high: number, feather: number): number {
  return smoothstep(low - feather, low + feather, lat) * (1 - smoothstep(high - feather, high + feather, lat));
}

/** Dateline-safe geographic region mask centered at `(centerLon, [minLat, maxLat])` with half-width `halfLon`. */
function geoRegion(lat: number, lon: number, bounds: readonly [number, number, number, number], feather: number): number {
  const [minLat, maxLat, minLon, maxLon] = bounds;
  const centerLon = (minLon + maxLon) * 0.5;
  const halfLon = (maxLon - minLon) * 0.5;
  const dLon = Math.abs(wrapLonDelta(lon, centerLon));
  const lonMask = 1 - smoothstep(halfLon - feather, halfLon + feather, dLon);
  return latBand(lat, minLat, maxLat, feather) * lonMask;
}

/**
 * Resolves real-world climate, moisture, seasonal snow/tree lines, and land-cover signals
 * (deserts, wetlands/riparian oases, glaciers, sedimentary strata, temperate lowlands) from coordinates and DEM.
 */
export function resolveEarthBiome(input: BiomeSampleInput): EarthBiome {
  const { latDeg, lonDeg, elevationKm, minNearbyElevationKm } = input;
  const absLat = Math.abs(latDeg);
  const declination = input.declinationDeg ?? DEFAULT_SOLAR_DECLINATION_DEG;
  const oceanProximity = input.oceanProximity ?? (1 - smoothstep(0.02, 0.25, minNearbyElevationKm));
  const localReliefKm = input.localReliefKm ?? Math.max(0, elevationKm - minNearbyElevationKm);
  const waterMask = input.waterMask ?? 0;

  // Hemisphere seasonal warmth: +1 in local summer, -1 in local winter, 0 at equator.
  const localSummer = Math.tanh(latDeg / 22) * (declination / MAX_SOLAR_DECLINATION_DEG);

  // Major arid and semi-arid climatic zones (dateline-safe).
  const namibKalahari = geoRegion(latDeg, lonDeg, [-30, -16, 11, 25], 3.5);
  const namibDunes = geoRegion(latDeg, lonDeg, [-27.5, -21, 13.5, 17.5], 2.2);
  const coloradoSouthwest = geoRegion(latDeg, lonDeg, [26, 40.5, -119, -104], 3.5);
  const coloradoPlateau = geoRegion(latDeg, lonDeg, [34.5, 38.5, -114.5, -108.5], 1.8);
  const saharaArabia = geoRegion(latDeg, lonDeg, [14, 33, -18, 60], 4.5);
  const centralAsia = geoRegion(latDeg, lonDeg, [36, 46, 54, 106], 4);
  const outback = geoRegion(latDeg, lonDeg, [-31, -18, 114, 144], 4);
  // The sandstone desert of Hisma, with Wadi Rum in it: red towers of rock between flat corridors of sand.
  const hisma = geoRegion(latDeg, lonDeg, [28.7, 30.1, 34.95, 36.6], 0.3);
  const atacama = geoRegion(latDeg, lonDeg, [-29, -15, -73, -66], 2.5);
  const patagoniaSteppe = geoRegion(latDeg, lonDeg, [-51, -38, -71, -64], 2.5) * (1 - smoothstep(0.4, 1.0, oceanProximity));

  // Subtropical dry belt baseline modulated by continental deserts vs humid eastern margins/ITCZ.
  const regionalDry = Math.max(
    namibKalahari,
    coloradoSouthwest,
    saharaArabia,
    centralAsia,
    outback,
    atacama,
    patagoniaSteppe * 0.55,
  );
  // Riparian river corridors (e.g. Nile, deltas) retain moisture even inside arid zones;
  // exclude hypersaline desert lakes (waterMask ~ 1.0 like Dead Sea / Great Salt Lake) so desert shores stay arid.
  const warmCoastalMarsh =
    (1 - smoothstep(0.015, 0.06, Math.max(0, elevationKm))) *
    oceanProximity *
    (1 - smoothstep(26, 40, absLat)) *
    (1 - regionalDry * 0.85);
  const riverSignal = smoothstep(0.18, 0.55, waterMask) * (1 - smoothstep(0.76, 0.92, waterMask));
  const riparianWet = riverSignal * (1 - smoothstep(0.15, 0.8, Math.max(0, elevationKm)));
  const wetland = Math.min(1, Math.max(warmCoastalMarsh, riparianWet * 0.85));

  // High alpine peaks cool and condense moisture even in dry belts (Andes, Atlas, Rockies).
  const highAltitudeRelief = 1 - smoothstep(3.2, 5.2, elevationKm);
  const aridity = Math.min(1, Math.max(0, regionalDry * highAltitudeRelief * (1 - wetland * 0.72)));
  const moisture = Math.min(1, Math.max(0, 1 - aridity + wetland * 0.35 + oceanProximity * 0.15 * (1 - regionalDry)));

  // Dunes only on low-relief hyper-arid sandy basins; stratified sandstone on arid plateaus.
  const saharaSand = geoRegion(latDeg, lonDeg, [16, 31, -14, 56], 4) * (1 - smoothstep(0.9, 1.8, elevationKm));
  const duneStrength = Math.min(
    1,
    Math.max(namibDunes * 0.96, saharaSand * 0.72, outback * 0.42) *
      (1 - smoothstep(1.2, 2.0, elevationKm)) *
      (1 - wetland) *
      (1 - 0.9 * hisma),
  );
  const strataStrength = Math.min(1, Math.max(coloradoPlateau * 0.95, coloradoSouthwest * 0.45));
  const canyonPotential = Math.min(1, strataStrength * smoothstep(0.35, 0.85, localReliefKm));

  // Glaciated high-latitude coastal fjord belts: steep maritime mountains carved by Pleistocene ice sheets.
  const fjordBelts = Math.max(
    geoRegion(latDeg, lonDeg, [58, 71.5, 4, 27], 2.5),
    geoRegion(latDeg, lonDeg, [-47.5, -43.2, 166, 169.5], 1.5),
    geoRegion(latDeg, lonDeg, [-55.5, -41, -76.5, -71.5], 2),
    geoRegion(latDeg, lonDeg, [52, 62, -152, -126], 2.5),
    geoRegion(latDeg, lonDeg, [60, 72, -55, -13], 2.5),
  );
  const fjordPotential = Math.min(
    1,
    fjordBelts *
      smoothstep(0.35, 0.65, oceanProximity) *
      smoothstep(0.55, 0.92, localReliefKm) *
      (1 - aridity),
  );

  // Climatic snow line: latitude + maritime warmth + hemisphere season + aridity precipitation deficit.
  const maritimeEurope = geoRegion(latDeg, lonDeg, [45, 70, -12, 24], 5);
  const baseSnowKm = mix(5.0, 0.32, smoothstep(0, 78, absLat) ** 1.45);
  const seasonShiftKm = localSummer * 0.55 * smoothstep(12, 55, absLat);
  const maritimeLiftKm = maritimeEurope * 0.55;
  const aridLiftKm = aridity * 2.1;
  // Dry, sunny summers far from the sea: trees grow up to 2.2 km near Banff, where they would stop at 1.4 km in Europe.
  const rockiesLiftKm = geoRegion(latDeg, lonDeg, [42, 54, -120.5, -108], 2.5) * 0.8;
  const snowLineKm = Math.max(0.15, baseSnowKm + seasonShiftKm + maritimeLiftKm + rockiesLiftKm + aridLiftKm);

  // Permanent glaciers / ice sheets: Greenland, Antarctica, high Iceland/Patagonia/Alps above snow line.
  const greenland = geoRegion(latDeg, lonDeg, [60, 83, -72, -16], 3) * smoothstep(0.4, 1.1, elevationKm);
  const antarctica = smoothstep(-64, -70, latDeg);
  const highGlacier = smoothstep(snowLineKm + 0.15, snowLineKm + 0.9, elevationKm) * smoothstep(0.2, 0.6, moisture);
  const glacier = Math.min(1, Math.max(greenland, antarctica, highGlacier));

  // Tree line sits ~1.05 km below snow line in moist climates; drops smoothly with aridity.
  const climaticTreeLineKm = Math.max(0.05, snowLineKm - 1.05);
  const treeLineKm = mix(climaticTreeLineKm, 0.08, smoothstep(0.55, 0.92, aridity));

  // Vegetation distinguishes deserts, wetlands/mangroves, cultivated open lowlands, and moist forests.
  const baseGreenery = mix(1.0, 0.08, smoothstep(0.28, 0.85, aridity));
  const greeneryScale = Math.min(1.25, baseGreenery + wetland * 0.65);
  const lowlandOpenness = mix(0.58, 1.0, smoothstep(0.18, 0.85, elevationKm));
  const baseForest = mix(lowlandOpenness, 0.0, smoothstep(0.35, 0.78, aridity));
  const polarTundraCut = 1 - smoothstep(64, 73, absLat);
  const forestScale = Math.min(1.1, (baseForest + wetland * 0.45) * polarTundraCut);

  // Warm terracotta sands/rock in Namib, Colorado Plateau, Outback; golden ochre in Sahara/Gobi.
  const redDesert = Math.max(namibKalahari, coloradoSouthwest, outback * 0.75, hisma * 0.8);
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
    moisture,
    duneStrength,
    strataStrength,
    fjordPotential,
    canyonPotential,
    wetland,
    glacier,
    snowLineKm,
    treeLineKm,
    greeneryScale,
    forestScale,
    desertSand,
    rockTint,
  };
}

/**
 * Adapts a lighting preset's sun bearing & elevation to a real latitude and solar declination:
 * Northern Hemisphere sun arches through the South, Southern Hemisphere through the North,
 * and polar latitudes respect physical midnight-sun / polar-night elevation bounds.
 */
export function solarAnglesForLocation(
  latDeg: number,
  presetAngles: SolarAngles,
  declinationDeg = DEFAULT_SOLAR_DECLINATION_DEG,
): SolarAngles {
  // Maximum and minimum physical solar altitude at this latitude and declination.
  const latRad = latDeg * DEG_TO_RAD;
  const declRad = declinationDeg * DEG_TO_RAD;
  const maxSunDeg = Math.asin(Math.max(-1, Math.min(1, Math.sin(latRad) * Math.sin(declRad) + Math.cos(latRad) * Math.cos(declRad)))) * RAD_TO_DEG;
  const minSunDeg = Math.asin(Math.max(-1, Math.min(1, Math.sin(latRad) * Math.sin(declRad) - Math.cos(latRad) * Math.cos(declRad)))) * RAD_TO_DEG;

  // Flip north-south sun component in the Southern Hemisphere (sun crosses the northern sky instead of southern).
  let bearing = presetAngles.bearing;
  if (latDeg < -5) {
    const rad = bearing * DEG_TO_RAD;
    bearing = Math.atan2(Math.sin(rad), -Math.cos(rad)) * RAD_TO_DEG;
  }

  // Clamp elevation into the physically reachable solar band at this latitude/season.
  const clampedElev = Math.max(Math.min(-8, minSunDeg), Math.min(Math.max(-8, maxSunDeg), presetAngles.elevation));
  const polarCapElev = Math.max(-8, Math.min(75, clampedElev));
  return {
    bearing: Math.round(bearing),
    elevation: Math.round(polarCapElev * 2) / 2,
  };
}

/**
 * Keeps the user's current sun angles when moving to a new Earth location: flips the north-south
 * component only when crossing between hemispheres and clamps elevation only to physical polar bounds.
 */
export function adaptSolarForLocation(
  current: SolarAngles,
  fromLatDeg: number | null,
  toLatDeg: number,
  declinationDeg = DEFAULT_SOLAR_DECLINATION_DEG,
): SolarAngles {
  const latRad = toLatDeg * DEG_TO_RAD;
  const declRad = declinationDeg * DEG_TO_RAD;
  const maxSunDeg =
    Math.asin(Math.max(-1, Math.min(1, Math.sin(latRad) * Math.sin(declRad) + Math.cos(latRad) * Math.cos(declRad)))) *
    RAD_TO_DEG;
  const minSunDeg =
    Math.asin(Math.max(-1, Math.min(1, Math.sin(latRad) * Math.sin(declRad) - Math.cos(latRad) * Math.cos(declRad)))) *
    RAD_TO_DEG;

  let bearing = current.bearing;
  const crossedHemisphere =
    fromLatDeg !== null && ((fromLatDeg >= 5 && toLatDeg < -5) || (fromLatDeg <= -5 && toLatDeg > 5));
  if (crossedHemisphere) {
    const rad = bearing * DEG_TO_RAD;
    bearing = Math.atan2(Math.sin(rad), -Math.cos(rad)) * RAD_TO_DEG;
  }

  const minAllowed = Math.max(-8, Math.min(minSunDeg, -8));
  const maxAllowed = Math.min(75, Math.max(-8, maxSunDeg));
  const clampedElev = Math.max(minAllowed, Math.min(maxAllowed, current.elevation));
  return {
    bearing: Math.round(bearing),
    elevation: Math.round(clampedElev * 2) / 2,
  };
}
