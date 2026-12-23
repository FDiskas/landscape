import type { Vec3 } from "./catalog";
import { DEG_TO_RAD } from "./earthDem";

/** Earth's axial obliquity (J2000, degrees). */
const OBLIQUITY_DEG = 23.4392911;
const OBLIQUITY_RAD = OBLIQUITY_DEG * DEG_TO_RAD;
const SIN_OBLIQUITY = Math.sin(OBLIQUITY_RAD);
const COS_OBLIQUITY = Math.cos(OBLIQUITY_RAD);
const HORIZONTAL_EPSILON = 1e-6;
const TAU = Math.PI * 2;

export interface CelestialSkyInput {
  readonly latDeg: number;
  /** Local ENU unit vector (East, Up, North) of the active lighting emitter (Sun, or Full Moon in Moonlight). */
  readonly emitterDir: Vec3;
  /** True in Moonlight: emitter is a Full Moon opposite the Sun on the celestial sphere. */
  readonly isMoonlight: boolean;
}

/**
 * Orthonormal columns mapping a local ENU direction `(East, Up, North)` into ICRF / J2000 celestial
 * Cartesian coordinates `(cos dec cos ra, sin dec, cos dec sin ra)`.
 */
export interface CelestialFrame {
  readonly east: Vec3;
  readonly up: Vec3;
  readonly north: Vec3;
  /** Derived local sidereal time in radians `[0, 2π)`. */
  readonly localSiderealRad: number;
  /** Derived solar declination in radians (clamped to Earth's axial obliquity). */
  readonly solarDeclinationRad: number;
}

function wrapAngle(radians: number): number {
  return ((radians % TAU) + TAU) % TAU;
}

function clampUnit(value: number): number {
  return Math.max(-1, Math.min(1, value));
}

/**
 * Derives season (solar declination / right ascension) and local solar hour angle from latitude and
 * the emitter direction, returning the exact local-ENU-to-celestial rotation basis.
 * Pole-safe at ±90° latitude and invariant to camera position, yaw, pitch and FOV.
 */
export function celestialFrameForSky(input: CelestialSkyInput): CelestialFrame {
  const phi = Math.max(-90, Math.min(90, input.latDeg)) * DEG_TO_RAD;
  const sinPhi = Math.sin(phi);
  const cosPhi = Math.cos(phi);
  const sign = input.isMoonlight ? -1 : 1;
  const sunE = input.emitterDir[0] * sign;
  const sunU = input.emitterDir[1] * sign;
  const sunN = input.emitterDir[2] * sign;

  // Invert horizontal-to-equatorial coordinates to recover solar declination and hour angle.
  const rawSinDec = clampUnit(sinPhi * sunU + cosPhi * sunN);
  const eclipticLon = Math.asin(clampUnit(rawSinDec / SIN_OBLIQUITY));
  const solarDeclinationRad = Math.asin(SIN_OBLIQUITY * Math.sin(eclipticLon));
  const sunRa = Math.atan2(COS_OBLIQUITY * Math.sin(eclipticLon), Math.cos(eclipticLon));

  const cosHour = cosPhi * sunU - sinPhi * sunN;
  const sinHour = -sunE;
  const hourAngle = Math.hypot(cosHour, sinHour) > HORIZONTAL_EPSILON ? Math.atan2(sinHour, cosHour) : 0;
  const localSiderealRad = wrapAngle(sunRa + hourAngle);

  const cosLst = Math.cos(localSiderealRad);
  const sinLst = Math.sin(localSiderealRad);

  return {
    east: [-sinLst, 0, cosLst],
    up: [cosLst * cosPhi, sinPhi, sinLst * cosPhi],
    north: [-cosLst * sinPhi, cosPhi, -sinLst * sinPhi],
    localSiderealRad,
    solarDeclinationRad,
  };
}

/** Rotates a local ENU direction `(East, Up, North)` into ICRF / J2000 celestial Cartesian coordinates. */
export function localDirToCelestial(frame: CelestialFrame, localDir: Vec3): Vec3 {
  const [e, u, n] = localDir;
  return [
    e * frame.east[0] + u * frame.up[0] + n * frame.north[0],
    e * frame.east[1] + u * frame.up[1] + n * frame.north[1],
    e * frame.east[2] + u * frame.up[2] + n * frame.north[2],
  ];
}
