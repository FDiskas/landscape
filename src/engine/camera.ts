import { LANDSCAPES, type LandscapeId, type Vec3 } from "./catalog";
import { resolveEarthBiome } from "./earthBiome";
import { EARTH_RADIUS_KM, type EarthLocation } from "./earthDem";

/** A camera that rides at a set height above the ground or water. Angles in radians, fov in degrees. */
export interface CameraState {
  readonly x: number;
  readonly z: number;
  readonly altitude: number;
  readonly yaw: number;
  readonly pitch: number;
  readonly fov: number;
  /** Real-world latitude and longitude (degrees) of the local tangent origin; falls back to seed when omitted. */
  readonly lat?: number;
  readonly lon?: number;
  /** Where on Earth (degrees) the user set the weather, once the view has left that place; lat and lon when omitted. */
  readonly weatherLat?: number;
  readonly weatherLon?: number;
  /** Travel across previous tangent patches, for continuous weather and wave phase. */
  readonly offsetX?: number;
  readonly offsetZ?: number;
}

export interface CameraBasis {
  readonly eye: Vec3;
  readonly forward: Vec3;
  readonly right: Vec3;
  readonly up: Vec3;
  readonly tanHalfFov: number;
}

export const DEG = Math.PI / 180;
export const MIN_ALTITUDE_KM = 0.004;
export const MAX_ALTITUDE_KM = 30_000;
export const MAX_PITCH = 89.8 * DEG;
const YAW_VARIATION = 12 * DEG;
const DEFAULT_FRAME_FOV = 55;

export function defaultCamera(landscape: LandscapeId, seed: number): CameraState {
  const recipe = LANDSCAPES[landscape].camera;
  const variation = Math.sin(seed * 12.9898) * YAW_VARIATION;
  return {
    x: Math.sin(variation) * recipe.distance * 0.3,
    z: -recipe.distance,
    altitude: recipe.altitude,
    yaw: variation * 0.5,
    pitch: recipe.pitch * DEG,
    fov: recipe.fov,
  };
}

/** Default camera framing combined with the landscape preset's representative Earth coordinates. */
export function landscapeCamera(landscape: LandscapeId, seed: number): CameraState {
  const { previewCoords } = LANDSCAPES[landscape];
  return { ...defaultCamera(landscape, seed), lat: previewCoords.lat, lon: previewCoords.lon };
}

const DEFAULT_VANTAGE_AZIMUTH_RAD = Math.PI;
const FJORD_VANTAGE_DIST_KM = 4.4;
const CANYON_VANTAGE_OFFSET_KM = [-2.5, -2.1] as const;
const DUNE_VANTAGE_DIST_KM = 2.5;
const MOUNTAIN_VANTAGE_DIST_KM = 4.0;
const HILL_VANTAGE_DIST_KM = 2.8;
const LOWLAND_VANTAGE_DIST_KM = 2.0;

/** Places the camera at an open scenic vantage facing `location`, tuned to fjords, canyons, dunes, or peaks. */
export function frameEarthTarget(location: EarthLocation, fov = DEFAULT_FRAME_FOV): CameraState {
  const lat = Number(location.latDeg.toFixed(4));
  const lon = Number(location.lonDeg.toFixed(4));
  const base = { lat, lon, fov };
  const biome = resolveEarthBiome(location);

  if (biome.fjordPotential >= 0.35) {
    return { ...base, x: 0, z: -FJORD_VANTAGE_DIST_KM, altitude: 0.18, yaw: 0, pitch: 3 * DEG };
  }
  if (biome.canyonPotential >= 0.35) {
    const [offsetX, offsetZ] = CANYON_VANTAGE_OFFSET_KM;
    return { ...base, x: offsetX, z: offsetZ, altitude: 0.24, yaw: Math.atan2(-offsetX, -offsetZ), pitch: -5 * DEG };
  }
  if (biome.duneStrength >= 0.45) {
    return { ...base, x: 0, z: -DUNE_VANTAGE_DIST_KM, altitude: 0.14, yaw: 0.1, pitch: -1.5 * DEG };
  }

  const azimuth = location.vantageAzimuthRad ?? DEFAULT_VANTAGE_AZIMUTH_RAD;
  const placeAlongVantage = (distanceKm: number, altitude: number, pitchDeg: number): CameraState => {
    const x = Math.sin(azimuth) * distanceKm;
    const z = Math.cos(azimuth) * distanceKm;
    return { ...base, x, z, altitude, yaw: Math.atan2(-x, -z), pitch: pitchDeg * DEG };
  };

  if (location.elevationKm >= 1.5 || location.localReliefKm >= 0.9) {
    return placeAlongVantage(MOUNTAIN_VANTAGE_DIST_KM, 0.34, 4);
  }
  if (location.elevationKm >= 0.45 || location.localReliefKm >= 0.35) {
    return placeAlongVantage(HILL_VANTAGE_DIST_KM, 0.22, -1.5);
  }
  return placeAlongVantage(LOWLAND_VANTAGE_DIST_KM, 0.12, -2);
}

export function clampPitch(pitch: number): number {
  return Math.max(-MAX_PITCH, Math.min(MAX_PITCH, pitch));
}

export function clampAltitude(altitude: number): number {
  return Number.isFinite(altitude) ? Math.min(MAX_ALTITUDE_KM, Math.max(MIN_ALTITUDE_KM, altitude)) : MIN_ALTITUDE_KM;
}

export function cameraBasis(camera: CameraState, surfaceY: number): CameraBasis {
  const cosPitch = Math.cos(camera.pitch);
  const forward: Vec3 = [Math.sin(camera.yaw) * cosPitch, Math.sin(camera.pitch), Math.cos(camera.yaw) * cosPitch];
  const right: Vec3 = [Math.cos(camera.yaw), 0, -Math.sin(camera.yaw)];
  const up: Vec3 = [
    forward[1] * right[2] - forward[2] * right[1],
    forward[2] * right[0] - forward[0] * right[2],
    forward[0] * right[1] - forward[1] * right[0],
  ];
  const earthDropKm = (camera.x * camera.x + camera.z * camera.z) / (2 * EARTH_RADIUS_KM);
  return {
    eye: [camera.x, surfaceY - earthDropKm + camera.altitude, camera.z],
    forward,
    right,
    up,
    tanHalfFov: Math.tan((camera.fov * DEG) / 2),
  };
}

/**
 * Vertical field of view that keeps an image of `targetAspect` inside a view
 * of `viewAspect` with the same framing, so the export matches the preview crop.
 */
export function fovForAspect(fov: number, viewAspect: number, targetAspect: number): number {
  if (targetAspect <= viewAspect) return fov;
  const tanHalf = Math.tan((fov * DEG) / 2) * (viewAspect / targetAspect);
  return (2 * Math.atan(tanHalf)) / DEG;
}

/** Screen position (0..1, y up) of a direction, or null when it is behind the camera. */
export function projectDirection(basis: CameraBasis, direction: Vec3, aspect: number): readonly [number, number] | null {
  const dot = (a: Vec3) => a[0] * direction[0] + a[1] * direction[1] + a[2] * direction[2];
  const depth = dot(basis.forward);
  if (depth <= 0.01) return null;
  const x = dot(basis.right) / (depth * basis.tanHalfFov);
  const y = dot(basis.up) / (depth * basis.tanHalfFov);
  return [0.5 + x / (2 * aspect), 0.5 + y / 2];
}
