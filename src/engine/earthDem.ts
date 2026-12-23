import type { Vec3 } from "./catalog";
import { smoothstep } from "./mathUtil";

export const EARTH_RADIUS_KM = 6371;
export const DEG_TO_RAD = Math.PI / 180;
export const RAD_TO_DEG = 180 / Math.PI;

const MAGIC_HEADER = "EDEM0001";
const HEADER_BYTES = 16;
const MAX_UINT16 = 65_535;
const MAX_UINT8 = 255;
const METERS_PER_KM = 1000;
const MIN_LAND_ELEVATION_KM = 0.005;
const MAX_SEED_ATTEMPTS = 256;
/** sin(76°) keeps random seeds off the polar singularity while reaching Svalbard, Greenland, and Antarctica. */
const MAX_SEED_LAT_SIN = Math.sin(76 * DEG_TO_RAD);
const MIN_SEED_LAT_SIN = Math.sin(-68 * DEG_TO_RAD);
const RELIEF_PROBE_KM = 28;
const WIDE_COAST_PROBE_KM = 50;
const PATCH_WATER_PROBE_KM = 18;
const PATCH_WATER_STEP_KM = 3;
/** Natural Earth lakes are rasterized at 255/255; rivers at 170/255 (~0.667). */
const MAPPED_LAKE_THRESHOLD = 0.82;
const MAPPED_RIVER_THRESHOLD = 0.45;
const OCEAN_ELEVATION_CEILING_KM = 0.002;
const PACIFIC_SEED_LAT = 0;
const PACIFIC_SEED_LON = -160;
const MERCATOR_POLE_BLEND_START_DEG = 85.0;
const MERCATOR_POLE_BLEND_END_DEG = 89.2;
const OCEAN_PROXIMITY_RINGS_KM = [35, 110, 260, 520] as const;
const MAX_LATITUDE_DEG = 90;

export interface EarthCoords {
  readonly latDeg: number;
  readonly lonDeg: number;
}

export interface EarthSample {
  readonly elevationKm: number;
  readonly waterMask: number;
  readonly isOcean: boolean;
}

export interface EarthLocation extends EarthCoords, EarthSample {
  readonly localReliefKm: number;
  readonly minNearbyElevationKm: number;
  readonly patchMinElevationKm: number;
  /** True only when the local patch touches or borders the connected global ocean (excludes Dead Sea, Caspian, Death Valley). */
  readonly isCoastalOcean: boolean;
  /** 1 at the ocean coast, decaying smoothly to 0 deep inland (~500 km). */
  readonly oceanProximity: number;
  /** Natural surface elevation (km) of a mapped inland lake inside the 48 km patch, or null if none. */
  readonly lakeElevationKm: number | null;
  /** True when a mapped river crosses the local 48 km patch. */
  readonly hasRiver: boolean;
  /** Azimuth (radians, 0 = North, +PI/2 = East) from target toward the lowest open valley/water vantage. */
  readonly vantageAzimuthRad?: number;
}

export interface EnuFrame {
  readonly east: Vec3;
  readonly up: Vec3;
  readonly north: Vec3;
}

export interface WorldTileOrigin {
  readonly cell: Vec3;
  readonly frac: Vec3;
}

export interface EarthDem {
  readonly width: number;
  readonly height: number;
  readonly elevationsKm: Float32Array;
  readonly waterMask: Float32Array;
  /** 1 for cells flood-filled from the open ocean (elevation <= 2 m), 0 for land and endorheic basins. */
  readonly oceanMask: Uint8Array;
  /** Interleaved RG32F upload buffer: [elevationKm, waterMask] per texel. */
  readonly gpuData: Float32Array;
}

export function wrapLongitude(lonDeg: number): number {
  return ((((lonDeg + 180) % 360) + 360) % 360) - 180;
}

function clampLatitude(latDeg: number): number {
  return Math.max(-MAX_LATITUDE_DEG, Math.min(MAX_LATITUDE_DEG, latDeg));
}

function dot3(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function cross3(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function nextUint32(state: number): number {
  let value = (state + 0x6d2b79f5) | 0;
  value = Math.imul(value ^ (value >>> 15), 1 | value);
  value ^= value + Math.imul(value ^ (value >>> 7), 61 | value);
  return (value ^ (value >>> 14)) >>> 0;
}

function unitRandom(state: number): readonly [number, number] {
  const next = nextUint32(state);
  return [next / 0x1_0000_0000, next];
}

function validateHeader(raw: Uint8Array): void {
  if (raw.length < HEADER_BYTES) throw new Error("Earth DEM binary is truncated.");
  for (let i = 0; i < MAGIC_HEADER.length; i++) {
    if (raw[i] !== MAGIC_HEADER.charCodeAt(i)) throw new Error("Invalid Earth DEM header.");
  }
}

/**
 * Removes equirectangular radial pinch artifacts poleward of 85° (where source Web Mercator tiles clamp)
 * by blending each polar row smoothly toward its zonal mean as latitude approaches ±90°.
 */
function smoothPolarCaps(elevationsKm: Float32Array, waterMask: Float32Array, width: number, height: number): void {
  for (let y = 0; y < height; y++) {
    const absLat = Math.abs(90 - ((y + 0.5) / height) * 180);
    if (absLat <= MERCATOR_POLE_BLEND_START_DEG) continue;
    const blend = smoothstep(MERCATOR_POLE_BLEND_START_DEG, MERCATOR_POLE_BLEND_END_DEG, absLat);
    const rowStart = y * width;
    let sumElev = 0;
    let sumWater = 0;
    for (let x = 0; x < width; x++) {
      sumElev += elevationsKm[rowStart + x] ?? 0;
      sumWater += waterMask[rowStart + x] ?? 0;
    }
    const meanElev = sumElev / width;
    const meanWater = sumWater / width;
    for (let x = 0; x < width; x++) {
      const idx = rowStart + x;
      elevationsKm[idx] = (elevationsKm[idx] ?? 0) * (1 - blend) + meanElev * blend;
      waterMask[idx] = (waterMask[idx] ?? 0) * (1 - blend) + meanWater * blend;
    }
  }
}

/** Flood-fills from the open Pacific Ocean so endorheic basins below sea level (Dead Sea, Caspian, Death Valley) are never mistaken for sea. */
function computeOceanMask(elevationsKm: Float32Array, width: number, height: number): Uint8Array {
  const count = width * height;
  const mask = new Uint8Array(count);
  const queue = new Int32Array(count);
  const seedX = Math.floor(((PACIFIC_SEED_LON + 180) / 360) * width);
  const seedY = Math.floor(((90 - PACIFIC_SEED_LAT) / 180) * height);
  const startIdx = seedY * width + seedX;
  if ((elevationsKm[startIdx] ?? 1) > OCEAN_ELEVATION_CEILING_KM) return mask;

  let head = 0;
  let tail = 0;
  mask[startIdx] = 1;
  queue[tail++] = startIdx;

  while (head < tail) {
    const idx = queue[head++]!;
    const y = (idx / width) | 0;
    const x = idx - y * width;
    const left = y * width + (x === 0 ? width - 1 : x - 1);
    const right = y * width + (x === width - 1 ? 0 : x + 1);
    if (mask[left] === 0 && (elevationsKm[left] ?? 1) <= OCEAN_ELEVATION_CEILING_KM) {
      mask[left] = 1;
      queue[tail++] = left;
    }
    if (mask[right] === 0 && (elevationsKm[right] ?? 1) <= OCEAN_ELEVATION_CEILING_KM) {
      mask[right] = 1;
      queue[tail++] = right;
    }
    if (y > 0) {
      const up = idx - width;
      if (mask[up] === 0 && (elevationsKm[up] ?? 1) <= OCEAN_ELEVATION_CEILING_KM) {
        mask[up] = 1;
        queue[tail++] = up;
      }
    }
    if (y + 1 < height) {
      const down = idx + width;
      if (mask[down] === 0 && (elevationsKm[down] ?? 1) <= OCEAN_ELEVATION_CEILING_KM) {
        mask[down] = 1;
        queue[tail++] = down;
      }
    }
  }
  return mask;
}

/** Decodes an uncompressed EDEM0001 buffer into float arrays ready for CPU sampling and RG32F upload. */
export function decodeEarthDemBinary(raw: Uint8Array): EarthDem {
  validateHeader(raw);
  const view = new DataView(raw.buffer, raw.byteOffset, raw.byteLength);
  const width = view.getUint16(8, true);
  const height = view.getUint16(10, true);
  const minMeters = view.getInt16(12, true);
  const maxMeters = view.getInt16(14, true);
  const count = width * height;
  if (raw.length < HEADER_BYTES + count * 3) throw new Error("Earth DEM payload is incomplete.");

  const elevationsKm = new Float32Array(count);
  const waterMask = new Float32Array(count);
  const hiOffset = HEADER_BYTES;
  const loOffset = HEADER_BYTES + count;
  const waterOffset = HEADER_BYTES + count * 2;
  const meterScale = (maxMeters - minMeters) / MAX_UINT16;

  let code = 0;
  for (let i = 0; i < count; i++) {
    const delta = ((raw[hiOffset + i] ?? 0) << 8) | (raw[loOffset + i] ?? 0);
    code = (code + delta) & MAX_UINT16;
    elevationsKm[i] = (minMeters + code * meterScale) / METERS_PER_KM;
    waterMask[i] = (raw[waterOffset + i] ?? 0) / MAX_UINT8;
  }

  smoothPolarCaps(elevationsKm, waterMask, width, height);
  const oceanMask = computeOceanMask(elevationsKm, width, height);

  const gpuData = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    gpuData[i * 2] = elevationsKm[i]!;
    gpuData[i * 2 + 1] = waterMask[i]!;
  }
  return { width, height, elevationsKm, waterMask, oceanMask, gpuData };
}

/** Fetches and gunzips the bundled offline global Earth DEM in the browser. */
export async function loadEarthDem(url: string): Promise<EarthDem> {
  const response = await fetch(url);
  if (!response.ok || !response.body) {
    throw new Error(`Could not load Earth elevation data (${response.status}).`);
  }
  const decompressed = response.body.pipeThrough(new DecompressionStream("gzip"));
  const buffer = await new Response(decompressed).arrayBuffer();
  return decodeEarthDemBinary(new Uint8Array(buffer));
}

/** Bilinearly samples real Earth elevation (km), inland water mask (0..1), and open-ocean membership. */
export function sampleEarthDem(dem: EarthDem, latDeg: number, lonDeg: number): EarthSample {
  const { width, height, elevationsKm, waterMask, oceanMask } = dem;
  const u = (wrapLongitude(lonDeg) + 180) / 360;
  const v = Math.max(0, Math.min(1, (90 - clampLatitude(latDeg)) / 180));
  const fx = u * width - 0.5;
  const fy = Math.max(0, Math.min(height - 1, v * height - 0.5));
  const x0 = ((Math.floor(fx) % width) + width) % width;
  const x1 = (x0 + 1) % width;
  const y0 = Math.floor(fy);
  const y1 = Math.min(height - 1, y0 + 1);
  const tx = fx - Math.floor(fx);
  const ty = fy - y0;

  const sampleGrid = (grid: Float32Array): number => {
    const a = grid[y0 * width + x0] ?? 0;
    const b = grid[y0 * width + x1] ?? 0;
    const c = grid[y1 * width + x0] ?? 0;
    const d = grid[y1 * width + x1] ?? 0;
    return (a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty;
  };
  const nearX = tx < 0.5 ? x0 : x1;
  const nearY = ty < 0.5 ? y0 : y1;
  const isOcean = (oceanMask[nearY * width + nearX] ?? 0) === 1;
  return { elevationKm: sampleGrid(elevationsKm), waterMask: sampleGrid(waterMask), isOcean };
}

interface LocalNeighborhood {
  readonly localReliefKm: number;
  readonly minNearbyElevationKm: number;
  readonly patchMinElevationKm: number;
  readonly isCoastalOcean: boolean;
  readonly oceanProximity: number;
  readonly lakeElevationKm: number | null;
  readonly hasRiver: boolean;
  readonly vantageAzimuthRad: number;
}

const VANTAGE_PROBE_RADII_KM = [4.5, 9] as const;
const VANTAGE_DIRECTIONS = 12;

/** Finds the compass azimuth (0 = North, +PI/2 = East) with the lowest open valley or water approach. */
function findOpenVantageAzimuth(dem: EarthDem, origin: EarthCoords): number {
  let bestAzimuth = Math.PI;
  let bestScore = Infinity;
  for (let i = 0; i < VANTAGE_DIRECTIONS; i++) {
    const azimuth = (i * Math.PI * 2) / VANTAGE_DIRECTIONS;
    const sinA = Math.sin(azimuth);
    const cosA = Math.cos(azimuth);
    let score = 0;
    for (const radiusKm of VANTAGE_PROBE_RADII_KM) {
      const point = offsetEarthCoords(origin, [sinA * radiusKm, cosA * radiusKm]);
      const sample = sampleEarthDem(dem, point.latDeg, point.lonDeg);
      // Prefer open valleys and water surfaces over high ridges so the camera has an unobstructed view of the target.
      const waterBonus = sample.isOcean || sample.waterMask >= MAPPED_LAKE_THRESHOLD ? -0.35 : 0;
      score += sample.elevationKm + waterBonus;
    }
    if (score < bestScore) {
      bestScore = score;
      bestAzimuth = azimuth;
    }
  }
  return bestAzimuth;
}

function measureOceanProximity(dem: EarthDem, origin: EarthCoords): number {
  let score = 0;
  const ringWeights = [0.45, 0.3, 0.15, 0.1] as const;
  for (let r = 0; r < OCEAN_PROXIMITY_RINGS_KM.length; r++) {
    const dist = OCEAN_PROXIMITY_RINGS_KM[r]!;
    let hits = 0;
    const directions = 8;
    for (let d = 0; d < directions; d++) {
      const angle = (d * Math.PI * 2) / directions;
      const point = offsetEarthCoords(origin, [Math.cos(angle) * dist, Math.sin(angle) * dist]);
      if (sampleEarthDem(dem, point.latDeg, point.lonDeg).isOcean) hits++;
    }
    if (hits > 0) score += (ringWeights[r] ?? 0) * Math.min(1, hits / 3);
  }
  return Math.min(1, score);
}

function measureLocalNeighborhood(dem: EarthDem, latDeg: number, lonDeg: number): LocalNeighborhood {
  const origin: EarthCoords = { latDeg, lonDeg };
  let minNearKm = Infinity;
  let maxNearKm = -Infinity;
  let minWideKm = Infinity;
  let oceanNearCount = 0;

  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const nearPt = offsetEarthCoords(origin, [dx * RELIEF_PROBE_KM, dy * RELIEF_PROBE_KM]);
      const nearSample = sampleEarthDem(dem, nearPt.latDeg, nearPt.lonDeg);
      if (nearSample.elevationKm < minNearKm) minNearKm = nearSample.elevationKm;
      if (nearSample.elevationKm > maxNearKm) maxNearKm = nearSample.elevationKm;
      if (nearSample.isOcean) oceanNearCount++;

      const widePt = offsetEarthCoords(origin, [dx * WIDE_COAST_PROBE_KM, dy * WIDE_COAST_PROBE_KM]);
      const wideSample = sampleEarthDem(dem, widePt.latDeg, widePt.lonDeg);
      if (wideSample.elevationKm < minWideKm) minWideKm = wideSample.elevationKm;
    }
  }

  let patchMinElevationKm = Infinity;
  let hasOceanInPatch = false;
  let hasRiver = false;
  const lakeSamples: number[] = [];

  for (let dz = -PATCH_WATER_PROBE_KM; dz <= PATCH_WATER_PROBE_KM; dz += PATCH_WATER_STEP_KM) {
    for (let dx = -PATCH_WATER_PROBE_KM; dx <= PATCH_WATER_PROBE_KM; dx += PATCH_WATER_STEP_KM) {
      const point = offsetEarthCoords(origin, [dx, dz]);
      const sample = sampleEarthDem(dem, point.latDeg, point.lonDeg);
      if (sample.elevationKm < patchMinElevationKm) patchMinElevationKm = sample.elevationKm;
      if (sample.isOcean) hasOceanInPatch = true;
      if (sample.waterMask >= MAPPED_LAKE_THRESHOLD) {
        lakeSamples.push(sample.elevationKm);
      } else if (sample.waterMask >= MAPPED_RIVER_THRESHOLD) {
        hasRiver = true;
      }
    }
  }

  let lakeElevationKm: number | null = null;
  if (lakeSamples.length > 0) {
    lakeSamples.sort((a, b) => a - b);
    // Use the lowest lake basin floor cell so coarse shoreline foothills never lift lake level above its banks.
    const idx = Math.floor((lakeSamples.length - 1) * 0.02);
    lakeElevationKm = lakeSamples[idx] ?? lakeSamples[0]!;
  }

  const isCoastalOcean = hasOceanInPatch || (oceanNearCount > 0 && patchMinElevationKm <= 0.15);
  const oceanProximity = isCoastalOcean ? 1 : measureOceanProximity(dem, origin);
  const vantageAzimuthRad = findOpenVantageAzimuth(dem, origin);

  return {
    localReliefKm: Math.max(0, maxNearKm - minNearKm),
    minNearbyElevationKm: Math.min(minNearKm, minWideKm),
    patchMinElevationKm,
    isCoastalOcean,
    oceanProximity,
    lakeElevationKm,
    hasRiver,
    vantageAzimuthRad,
  };
}

/** Samples elevation, inland water, ocean connectivity, and local relief at a real Earth coordinate. */
export function sampleEarthLocation(dem: EarthDem, latDeg: number, lonDeg: number): EarthLocation {
  const clampedLat = clampLatitude(latDeg);
  const wrappedLon = wrapLongitude(lonDeg);
  const sample = sampleEarthDem(dem, clampedLat, wrappedLon);
  return { latDeg: clampedLat, lonDeg: wrappedLon, ...sample, ...measureLocalNeighborhood(dem, clampedLat, wrappedLon) };
}

/** Deterministically maps a seed to an area-weighted random land location on Earth. */
export function seedToEarthLocation(dem: EarthDem, seed: number): EarthLocation {
  let state = (Math.imul(seed | 0, 0x9e3779b1) ^ 0x517cc1b7) >>> 0;
  for (let attempt = 0; attempt < MAX_SEED_ATTEMPTS; attempt++) {
    const [uLon, s1] = unitRandom(state);
    const [uLat, s2] = unitRandom(s1);
    state = s2;
    const lonDeg = uLon * 360 - 180;
    const sinLat = MIN_SEED_LAT_SIN + uLat * (MAX_SEED_LAT_SIN - MIN_SEED_LAT_SIN);
    const latDeg = Math.asin(sinLat) * RAD_TO_DEG;
    const sample = sampleEarthDem(dem, latDeg, lonDeg);
    if (!sample.isOcean && sample.elevationKm > MIN_LAND_ELEVATION_KM) {
      return { latDeg, lonDeg, ...sample, ...measureLocalNeighborhood(dem, latDeg, lonDeg) };
    }
  }
  return sampleEarthLocation(dem, 46.55, 7.98);
}

/** Orthonormal East-North-Up basis in ECEF (+Y North Pole, +X 0° lon, +Z 90°E), continuous all the way to ±90°. */
export function enuFrameAt(latDeg: number, lonDeg: number): EnuFrame {
  const phi = clampLatitude(latDeg) * DEG_TO_RAD;
  const lambda = wrapLongitude(lonDeg) * DEG_TO_RAD;
  const cosPhi = Math.cos(phi);
  const sinPhi = Math.sin(phi);
  const cosLon = Math.cos(lambda);
  const sinLon = Math.sin(lambda);
  return {
    east: [-sinLon, 0, cosLon],
    up: [cosPhi * cosLon, sinPhi, cosPhi * sinLon],
    north: [-sinPhi * cosLon, cosPhi, -sinPhi * sinLon],
  };
}

/** Splits the ECEF surface position of `enu.up` into integer tile cell + [0, 1) fraction for float32-safe world noise. */
export function worldTileOrigin(enu: EnuFrame, tileKm: number): WorldTileOrigin {
  const scale = EARTH_RADIUS_KM / tileKm;
  const tileX = enu.up[0] * scale;
  const tileY = enu.up[1] * scale;
  const tileZ = enu.up[2] * scale;
  const cellX = Math.floor(tileX);
  const cellY = Math.floor(tileY);
  const cellZ = Math.floor(tileZ);
  return {
    cell: [cellX, cellY, cellZ],
    frac: [tileX - cellX, tileY - cellY, tileZ - cellZ],
  };
}

export interface LocalCameraOffset {
  readonly x: number;
  readonly z: number;
  readonly altitude: number;
}

/** Shifts geographic coordinates along the exact spherical great circle for a local ENU displacement (eastKm, northKm). */
export function offsetEarthCoords(origin: EarthCoords, offsetKm: readonly [number, number]): EarthCoords {
  const [eastKm, northKm] = offsetKm;
  const distanceKm = Math.hypot(eastKm, northKm);
  if (distanceKm < 1e-9) return { latDeg: clampLatitude(origin.latDeg), lonDeg: wrapLongitude(origin.lonDeg) };
  const enu = enuFrameAt(origin.latDeg, origin.lonDeg);
  const angle = distanceKm / EARTH_RADIUS_KM;
  const cosA = Math.cos(angle);
  const sinA = Math.sin(angle);
  const dirEast = eastKm / distanceKm;
  const dirNorth = northKm / distanceKm;
  const ecefX = cosA * enu.up[0] + sinA * (dirEast * enu.east[0] + dirNorth * enu.north[0]);
  const ecefY = cosA * enu.up[1] + sinA * (dirEast * enu.east[1] + dirNorth * enu.north[1]);
  const ecefZ = cosA * enu.up[2] + sinA * (dirEast * enu.east[2] + dirNorth * enu.north[2]);
  const latDeg = Math.asin(Math.max(-1, Math.min(1, ecefY))) * RAD_TO_DEG;
  const lonDeg = Math.abs(ecefY) > 1 - 1e-10 ? wrapLongitude(origin.lonDeg) : Math.atan2(ecefZ, ecefX) * RAD_TO_DEG;
  return { latDeg, lonDeg: wrapLongitude(lonDeg) };
}

/**
 * Parallel-transports a local camera yaw angle from `origin` to `nextOrigin` along the great circle
 * so recentering near the poles or across the antimeridian never spins the camera.
 */
export function transportYaw(origin: EarthCoords, nextOrigin: EarthCoords, yaw: number): number {
  const oldEnu = enuFrameAt(origin.latDeg, origin.lonDeg);
  const newEnu = enuFrameAt(nextOrigin.latDeg, nextOrigin.lonDeg);
  const sinY = Math.sin(yaw);
  const cosY = Math.cos(yaw);
  const fwd: Vec3 = [
    sinY * oldEnu.east[0] + cosY * oldEnu.north[0],
    sinY * oldEnu.east[1] + cosY * oldEnu.north[1],
    sinY * oldEnu.east[2] + cosY * oldEnu.north[2],
  ];
  // Rotate fwd by the minimal rotation carrying oldEnu.up to newEnu.up (Rodrigues formula).
  const axis = cross3(oldEnu.up, newEnu.up);
  const sinTheta = Math.hypot(axis[0], axis[1], axis[2]);
  let transported = fwd;
  if (sinTheta > 1e-9) {
    const cosTheta = Math.max(-1, Math.min(1, dot3(oldEnu.up, newEnu.up)));
    const k: Vec3 = [axis[0] / sinTheta, axis[1] / sinTheta, axis[2] / sinTheta];
    const kCrossV = cross3(k, fwd);
    const kDotV = dot3(k, fwd);
    transported = [
      fwd[0] * cosTheta + kCrossV[0] * sinTheta + k[0] * kDotV * (1 - cosTheta),
      fwd[1] * cosTheta + kCrossV[1] * sinTheta + k[1] * kDotV * (1 - cosTheta),
      fwd[2] * cosTheta + kCrossV[2] * sinTheta + k[2] * kDotV * (1 - cosTheta),
    ];
  }
  return Math.atan2(dot3(transported, newEnu.east), dot3(transported, newEnu.north));
}

/** Geographic coordinates directly beneath a camera offset (x East, z North, altitude) from `origin`. */
export function cameraEarthCoords(origin: EarthCoords, offset: LocalCameraOffset): EarthCoords {
  if (offset.x === 0 && offset.z === 0) return origin;
  const surfaceScale = EARTH_RADIUS_KM / (EARTH_RADIUS_KM + Math.max(0, offset.altitude));
  return offsetEarthCoords(origin, [offset.x * surfaceScale, offset.z * surfaceScale]);
}

/** Uploads the global Earth DEM (R = elevation in km, G = inland water mask) into the first of `rows` rows of an RG32F texture. */
export function uploadEarthDemTexture(gl: WebGL2RenderingContext, dem: EarthDem, rows: number): WebGLTexture {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RG32F, dem.width, rows);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, dem.width, dem.height, gl.RG, gl.FLOAT, dem.gpuData);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return texture;
}

const DECIMAL_COORD_DIGITS = 3;
const COORD_TOKEN_PATTERN = /^([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*°?\s*([NSEWnsew])?$/;

interface AxisSpec {
  readonly positive: string;
  readonly negative: string;
  readonly maxAbs: number;
}

const LAT_AXIS: AxisSpec = { positive: "N", negative: "S", maxAbs: 90 };
const LON_AXIS: AxisSpec = { positive: "E", negative: "W", maxAbs: 180 };

function parseCoordinateAxis(token: string, axis: AxisSpec): number | null {
  const match = COORD_TOKEN_PATTERN.exec(token.trim());
  if (!match) return null;
  const rawNumber = match[1]!;
  const hemisphere = match[2]?.toUpperCase();
  const hasExplicitSign = rawNumber.startsWith("+") || rawNumber.startsWith("-");
  if (hemisphere && hasExplicitSign) return null;
  if (hemisphere && hemisphere !== axis.positive && hemisphere !== axis.negative) return null;
  const parsed = Number(rawNumber);
  if (!Number.isFinite(parsed)) return null;
  const value = hemisphere === axis.negative ? -parsed : parsed;
  return Math.abs(value) <= axis.maxAbs ? value : null;
}

/** Formats coordinates as signed decimal `lat, lon`, e.g. `-24.739, 15.471`. */
export function formatDecimalCoords(coords: EarthCoords): string {
  return `${coords.latDeg.toFixed(DECIMAL_COORD_DIGITS)}, ${wrapLongitude(coords.lonDeg).toFixed(DECIMAL_COORD_DIGITS)}`;
}

/** Parses `lat, lon` strings such as `-24.739, 15.471` or `24.739°S, 15.471°E`. Returns null when invalid. */
export function parseEarthCoords(input: string): EarthCoords | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  const parts = trimmed.includes(",") ? trimmed.split(",") : trimmed.split(/\s+/);
  if (parts.length !== 2) return null;
  const latDeg = parseCoordinateAxis(parts[0]!, LAT_AXIS);
  const lonDeg = parseCoordinateAxis(parts[1]!, LON_AXIS);
  if (latDeg === null || lonDeg === null) return null;
  return { latDeg, lonDeg };
}
