import type { Vec3 } from "./catalog";
import { EARTH_RADIUS_KM, enuFrameAt, type EarthCoords } from "./earthDem";
import { smoothstep } from "./mathUtil";

export type { EarthCoords };

/** The clouds that the user set at a place fill the sky up to the first distance (km) from it, and are gone at the second. */
export const PLACE_WEATHER_KM = { full: 26, gone: 62 } as const;
/** Most places with clouds of their own that the shader draws at once. */
export const MOST_WEATHER_PLACES = 4;

export function distanceKm(a: EarthCoords, b: EarthCoords): number {
  const [from, to] = [enuFrameAt(a.latDeg, a.lonDeg).up, enuFrameAt(b.latDeg, b.lonDeg).up];
  return Math.hypot(from[0] - to[0], from[1] - to[1], from[2] - to[2]) * EARTH_RADIUS_KM;
}

/**
 * How much (0..1) the weather of each place counts at one point. What is missing to 1 is the region's own weather.
 * Where places overlap the nearer one wins, whichever was set first. The places and the point are unit vectors.
 */
export function placeShares(places: readonly Vec3[], point: Vec3): number[] {
  const reach = places.map((place) => {
    const away = Math.hypot(place[0] - point[0], place[1] - point[1], place[2] - point[2]) * EARTH_RADIUS_KM;
    return 1 - smoothstep(PLACE_WEATHER_KM.full, PLACE_WEATHER_KM.gone, away);
  });
  const total = reach.reduce((sum, share) => sum + share * share, 0);
  const most = Math.max(...reach);
  return reach.map((share) => (total > 0 ? (share * share * most) / total : 0));
}
