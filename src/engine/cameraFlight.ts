import { clampAltitude, clampPitch, type CameraState } from "./camera";
import { cameraEarthCoords, transportYaw, type EarthCoords } from "./earthDem";

/** Cursor offset from the viewport center, normalized to [-1, 1] (+x right, +y up). */
export interface CursorOffset {
  readonly x: number;
  readonly y: number;
}

export interface ViewportRect {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

export interface PointerPosition {
  readonly x: number;
  readonly y: number;
}

export interface SteeringRates {
  readonly yawRate: number;
  readonly pitchRate: number;
}

export interface FlightControls {
  readonly forward: number;
  readonly strafe: number;
  readonly climb: number;
  readonly speedScale: number;
  readonly steering: CursorOffset | null;
}

export interface FlightStepContext {
  readonly deltaSeconds: number;
  readonly surfaceLevel: (x: number, z: number) => number;
}

interface AltitudeStep {
  readonly currentAltitude: number;
  readonly verticalDelta: number;
  readonly surfaceDelta: number;
  readonly climb: number;
  readonly deltaSeconds: number;
}

export const STEERING_DEADZONE = 0.08;
export const STEERING_RESPONSE_EXPONENT = 1.6;
export const MAX_YAW_RATE_RAD_PER_SEC = 1.6;
export const MAX_PITCH_RATE_RAD_PER_SEC = 1.1;
export const BOOST_SPEED_SCALE = 4;

const BASE_FLY_SPEED_KM_PER_SEC = 0.12;
const ALTITUDE_SPEED_FACTOR = 1.5;
export const MAX_SPEED_ALTITUDE_KM = 20_000;
/** Keep the camera well inside the 96 km local patch so high-res terrain always extends >= 35 km ahead. */
export const LOCAL_RECENTER_RADIUS_KM = 10;
export const ORBITAL_RECENTER_ALTITUDE_KM = 35;
const ORBITAL_RECENTER_RADIUS_KM = 0.05;
const MANUAL_CLIMB_RATE = 1.4;
const ORBIT_PITCH_START_KM = 25;
const ORBIT_PITCH_FULL_KM = 650;
const ORBIT_TARGET_PITCH = -89.6 * (Math.PI / 180);
const ORBIT_PITCH_EASE_RATE = 2.0;
const ZERO_STEERING: SteeringRates = { yawRate: 0, pitchRate: 0 };

function clampUnit(value: number): number {
  return Math.max(-1, Math.min(1, value));
}

function normalizeHorizontalInputs(forward: number, strafe: number): { readonly forward: number; readonly strafe: number } {
  const magnitude = Math.hypot(forward, strafe);
  if (magnitude <= 1) return { forward, strafe };
  return { forward: forward / magnitude, strafe: strafe / magnitude };
}

function flightSpeed(altitude: number, speedScale: number): number {
  const effectiveAltitude = Math.min(Math.max(0, altitude), MAX_SPEED_ALTITUDE_KM);
  return (BASE_FLY_SPEED_KM_PER_SEC + effectiveAltitude * ALTITUDE_SPEED_FACTOR) * Math.max(0, speedScale);
}

function nextAltitudeAfterFlight(step: AltitudeStep): number {
  const flownAltitude = clampAltitude(step.currentAltitude + step.verticalDelta - step.surfaceDelta);
  return clampAltitude(flownAltitude * Math.exp(step.climb * step.deltaSeconds * MANUAL_CLIMB_RATE));
}

/** Converts client pointer coordinates to a clamped [-1, 1] viewport offset (+x right, +y up). */
export function normalizeCursorOffset(pointer: PointerPosition, viewport: ViewportRect): CursorOffset | null {
  if (viewport.width <= 0 || viewport.height <= 0) return null;
  const x = ((pointer.x - viewport.left) / viewport.width) * 2 - 1;
  const y = 1 - ((pointer.y - viewport.top) / viewport.height) * 2;
  return { x: clampUnit(x), y: clampUnit(y) };
}

/** Maps cursor offset from center to continuous flight-sim yaw and pitch turn rates (rad/s). */
export function computeSteeringRates(offset: CursorOffset | null): SteeringRates {
  if (!offset) return ZERO_STEERING;
  const radius = Math.hypot(offset.x, offset.y);
  if (radius <= STEERING_DEADZONE) return ZERO_STEERING;
  const clampedRadius = Math.min(1, radius);
  const normalized = (clampedRadius - STEERING_DEADZONE) / (1 - STEERING_DEADZONE);
  const strength = normalized ** STEERING_RESPONSE_EXPONENT;
  const directionX = offset.x / radius;
  const directionY = offset.y / radius;
  return {
    yawRate: directionX * strength * MAX_YAW_RATE_RAD_PER_SEC,
    pitchRate: directionY * strength * MAX_PITCH_RATE_RAD_PER_SEC,
  };
}

/** Advances the camera along its 3D heading with cursor-offset steering and terrain-safe altitude. */
export function stepCameraFlight(camera: CameraState, controls: FlightControls, context: FlightStepContext): CameraState {
  const { deltaSeconds, surfaceLevel } = context;
  if (deltaSeconds <= 0) return camera;

  const { yawRate, pitchRate } = computeSteeringRates(controls.steering);
  const yaw = camera.yaw + yawRate * deltaSeconds;
  let pitch = clampPitch(camera.pitch + pitchRate * deltaSeconds);

  const { forward, strafe } = normalizeHorizontalInputs(controls.forward, controls.strafe);
  const distance = flightSpeed(camera.altitude, controls.speedScale) * deltaSeconds;

  const cosPitch = Math.cos(pitch);
  const sinPitch = Math.sin(pitch);
  const sinYaw = Math.sin(yaw);
  const cosYaw = Math.cos(yaw);

  const deltaX = (sinYaw * cosPitch * forward + cosYaw * strafe) * distance;
  const deltaY = sinPitch * forward * distance;
  const deltaZ = (cosYaw * cosPitch * forward - sinYaw * strafe) * distance;

  const nextX = camera.x + deltaX;
  const nextZ = camera.z + deltaZ;
  const movedHorizontally = deltaX !== 0 || deltaZ !== 0;
  const surfaceDelta = movedHorizontally ? surfaceLevel(nextX, nextZ) - surfaceLevel(camera.x, camera.z) : 0;
  const altitude = nextAltitudeAfterFlight({
    currentAltitude: camera.altitude,
    verticalDelta: deltaY,
    surfaceDelta,
    climb: controls.climb,
    deltaSeconds,
  });

  // While climbing into space without manual pitch steering, tilt smoothly downward so the globe stays framed.
  if (controls.climb > 0 && pitchRate === 0 && altitude > ORBIT_PITCH_START_KM) {
    const orbitShare = Math.min(1, Math.log(altitude / ORBIT_PITCH_START_KM) / Math.log(ORBIT_PITCH_FULL_KM / ORBIT_PITCH_START_KM));
    const desiredPitch = ORBIT_TARGET_PITCH * orbitShare;
    if (pitch > desiredPitch) {
      const blend = 1 - Math.exp(-ORBIT_PITCH_EASE_RATE * deltaSeconds);
      pitch = clampPitch(pitch + (desiredPitch - pitch) * blend);
    }
  }

  return { ...camera, x: nextX, z: nextZ, altitude, yaw, pitch };
}

/** Shifts local (x, z) displacement into geographic (lat, lon) with parallel-transported yaw to avoid polar spin. */
export function recenterCameraOnEarth(camera: CameraState, fallbackOrigin: EarthCoords): CameraState {
  const distanceKm = Math.hypot(camera.x, camera.z);
  const threshold = camera.altitude >= ORBITAL_RECENTER_ALTITUDE_KM ? ORBITAL_RECENTER_RADIUS_KM : LOCAL_RECENTER_RADIUS_KM;
  if (distanceKm < threshold) return camera;
  const baseOrigin = { latDeg: camera.lat ?? fallbackOrigin.latDeg, lonDeg: camera.lon ?? fallbackOrigin.lonDeg };
  const nextCoords = cameraEarthCoords(baseOrigin, camera);
  const nextYaw = transportYaw(baseOrigin, nextCoords, camera.yaw);
  return {
    ...camera,
    x: 0,
    z: 0,
    yaw: nextYaw,
    lat: nextCoords.latDeg,
    lon: nextCoords.lonDeg,
    weatherLat: camera.weatherLat ?? baseOrigin.latDeg,
    weatherLon: camera.weatherLon ?? baseOrigin.lonDeg,
  };
}
