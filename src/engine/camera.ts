import { LANDSCAPES, type LandscapeId, type Vec3 } from "./catalog";
import type { EarthLocation } from "./earthDem";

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

/** Places the camera at a scenic vantage point south-southwest of `location`, framing the target ahead. */
export function frameEarthTarget(location: EarthLocation, fov = DEFAULT_FRAME_FOV): CameraState {
  const base = { lat: location.latDeg, lon: location.lonDeg, fov };
  if (location.elevationKm >= 1.8 || location.localReliefKm >= 1.1) {
    return { ...base, x: -1.1, z: -4.8, altitude: 0.55, yaw: Math.atan2(1.1, 4.8), pitch: 2 * DEG };
  }
  if (location.elevationKm >= 0.45 || location.localReliefKm >= 0.35) {
    return { ...base, x: -0.6, z: -3.6, altitude: 0.48, yaw: Math.atan2(0.6, 3.6), pitch: -8 * DEG };
  }
  return { ...base, x: 0, z: -2.2, altitude: 0.14, yaw: 0, pitch: -6 * DEG };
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
  return {
    eye: [camera.x, surfaceY + camera.altitude, camera.z],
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
