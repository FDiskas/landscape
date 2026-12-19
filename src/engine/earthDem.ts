import type { Vec3 } from "./catalog";

export const EARTH_RADIUS_KM = 6371;
export const DEG_TO_RAD = Math.PI / 180;
export const RAD_TO_DEG = 180 / Math.PI;
const KM_PER_DEG_LAT = EARTH_RADIUS_KM * DEG_TO_RAD;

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
const RELIEF_PROBE_DEG = 0.25;
const NEARBY_SEA_PROBE_DEG = 0.45;
const PATCH_WATER_PROBE_KM = 18;
const PATCH_WATER_STEP_KM = 3;
const MAPPED_LAKE_THRESHOLD = 0.72;
const MAX_LATITUDE_DEG = 89.5;

export interface EarthCoords {
  readonly latDeg: number;
  readonly lonDeg: number;
}

export interface EarthSample {
  readonly elevationKm: number;
  readonly waterMask: number;
}

export interface EarthLocation extends EarthCoords, EarthSample {
  readonly localReliefKm: number;
  readonly minNearbyElevationKm: number;
  readonly patchMinElevationKm: number;
  /** Natural surface elevation (km) of a mapped inland lake inside the 48 km patch, or null if none. */
  readonly lakeElevationKm: number | null;
}

export interface EnuFrame {
  readonly east: Vec3;
  readonly up: Vec3;
  readonly north: Vec3;
}

export interface EarthDem {
  readonly width: number;
  readonly height: number;
  readonly elevationsKm: Float32Array;
  readonly waterMask: Float32Array;
  /** Interleaved RG32F upload buffer: [elevationKm, waterMask] per texel. */
  readonly gpuData: Float32Array;
}

function wrapLongitude(lonDeg: number): number {
  return ((((lonDeg + 180) % 360) + 360) % 360) - 180;
}

function clampLatitude(latDeg: number): number {
  return Math.max(-MAX_LATITUDE_DEG, Math.min(MAX_LATITUDE_DEG, latDeg));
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
  const gpuData = new Float32Array(count * 2);
  const hiOffset = HEADER_BYTES;
  const loOffset = HEADER_BYTES + count;
  const waterOffset = HEADER_BYTES + count * 2;
  const meterScale = (maxMeters - minMeters) / MAX_UINT16;

  let code = 0;
  for (let i = 0; i < count; i++) {
    const delta = ((raw[hiOffset + i] ?? 0) << 8) | (raw[loOffset + i] ?? 0);
    code = (code + delta) & MAX_UINT16;
    const elevationKm = (minMeters + code * meterScale) / METERS_PER_KM;
    const water = (raw[waterOffset + i] ?? 0) / MAX_UINT8;
    elevationsKm[i] = elevationKm;
    waterMask[i] = water;
    gpuData[i * 2] = elevationKm;
    gpuData[i * 2 + 1] = water;
  }
  return { width, height, elevationsKm, waterMask, gpuData };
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

/** Bilinearly samples real Earth elevation (km) and inland water mask (0..1) at any latitude and longitude. */
export function sampleEarthDem(dem: EarthDem, latDeg: number, lonDeg: number): EarthSample {
  const { width, height, elevationsKm, waterMask } = dem;
  const u = (wrapLongitude(lonDeg) + 180) / 360;
  const v = Math.max(0, Math.min(1, (90 - latDeg) / 180));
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
  return { elevationKm: sampleGrid(elevationsKm), waterMask: sampleGrid(waterMask) };
}

interface LocalNeighborhood {
  readonly localReliefKm: number;
  readonly minNearbyElevationKm: number;
  readonly patchMinElevationKm: number;
  readonly lakeElevationKm: number | null;
}

function measureLocalNeighborhood(dem: EarthDem, latDeg: number, lonDeg: number): LocalNeighborhood {
  let minNearKm = Infinity;
  let maxNearKm = -Infinity;
  let minWideKm = Infinity;
  const cosLat = Math.max(0.2, Math.cos(latDeg * DEG_TO_RAD));
  const dLonNear = RELIEF_PROBE_DEG / cosLat;
  const dLonWide = NEARBY_SEA_PROBE_DEG / cosLat;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const elevNear = sampleEarthDem(dem, latDeg + dy * RELIEF_PROBE_DEG, lonDeg + dx * dLonNear).elevationKm;
      if (elevNear < minNearKm) minNearKm = elevNear;
      if (elevNear > maxNearKm) maxNearKm = elevNear;
      const elevWide = sampleEarthDem(dem, latDeg + dy * NEARBY_SEA_PROBE_DEG, lonDeg + dx * dLonWide).elevationKm;
      if (elevWide < minWideKm) minWideKm = elevWide;
    }
  }
  let patchMinElevationKm = Infinity;
  let lakeMinElevationKm = Infinity;
  let hasMappedLake = false;
  const origin: EarthCoords = { latDeg, lonDeg };
  for (let dz = -PATCH_WATER_PROBE_KM; dz <= PATCH_WATER_PROBE_KM; dz += PATCH_WATER_STEP_KM) {
    for (let dx = -PATCH_WATER_PROBE_KM; dx <= PATCH_WATER_PROBE_KM; dx += PATCH_WATER_STEP_KM) {
      const point = offsetEarthCoords(origin, [dx, dz]);
      const sample = sampleEarthDem(dem, point.latDeg, point.lonDeg);
      if (sample.elevationKm < patchMinElevationKm) patchMinElevationKm = sample.elevationKm;
      if (sample.waterMask >= MAPPED_LAKE_THRESHOLD) {
        hasMappedLake = true;
        if (sample.elevationKm < lakeMinElevationKm) lakeMinElevationKm = sample.elevationKm;
      }
    }
  }
  return {
    localReliefKm: Math.max(0, maxNearKm - minNearKm),
    minNearbyElevationKm: Math.min(minNearKm, minWideKm),
    patchMinElevationKm,
    lakeElevationKm: hasMappedLake ? lakeMinElevationKm : null,
  };
}

/** Samples elevation, inland water, local relief, and coastal proximity at a real Earth coordinate. */
export function sampleEarthLocation(dem: EarthDem, latDeg: number, lonDeg: number): EarthLocation {
  const sample = sampleEarthDem(dem, latDeg, lonDeg);
  return { latDeg, lonDeg, ...sample, ...measureLocalNeighborhood(dem, latDeg, lonDeg) };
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
    if (sample.elevationKm > MIN_LAND_ELEVATION_KM) {
      return { latDeg, lonDeg, ...sample, ...measureLocalNeighborhood(dem, latDeg, lonDeg) };
    }
  }
  return sampleEarthLocation(dem, 46.55, 7.98);
}

/** Orthonormal East-North-Up basis in ECEF (+Y North Pole, +X 0° lon, +Z 90°E). */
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

export interface LocalCameraOffset {
  readonly x: number;
  readonly z: number;
  readonly altitude: number;
}

/** Shifts geographic coordinates by a local tangent displacement (eastKm, northKm). */
export function offsetEarthCoords(origin: EarthCoords, offsetKm: readonly [number, number]): EarthCoords {
  const [eastKm, northKm] = offsetKm;
  const latDeg = clampLatitude(origin.latDeg + northKm / KM_PER_DEG_LAT);
  const cosLat = Math.max(0.05, Math.cos(latDeg * DEG_TO_RAD));
  const lonDeg = wrapLongitude(origin.lonDeg + eastKm / (KM_PER_DEG_LAT * cosLat));
  return { latDeg, lonDeg };
}

/** Geographic coordinates directly beneath a camera offset (x East, z North, altitude) from `origin`. */
export function cameraEarthCoords(origin: EarthCoords, offset: LocalCameraOffset): EarthCoords {
  if (offset.x === 0 && offset.z === 0) return origin;
  const surfaceScale = EARTH_RADIUS_KM / (EARTH_RADIUS_KM + Math.max(0, offset.altitude));
  return offsetEarthCoords(origin, [offset.x * surfaceScale, offset.z * surfaceScale]);
}

/** Uploads the global Earth DEM (R = elevation in km, G = inland water mask) as a repeating RG32F texture. */
export function uploadEarthDemTexture(gl: WebGL2RenderingContext, dem: EarthDem): WebGLTexture {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RG32F, dem.width, dem.height);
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
  return `${coords.latDeg.toFixed(DECIMAL_COORD_DIGITS)}, ${coords.lonDeg.toFixed(DECIMAL_COORD_DIGITS)}`;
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
