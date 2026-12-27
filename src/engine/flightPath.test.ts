import { describe, expect, test } from "bun:test";
import { GALLERY } from "../app/gallery";
import { enuFrameAt, transportYaw } from "./earthDem";
import { FlightPath, flightDistanceKm, type Waypoint } from "./flightPath";

const DOLOMITES: Waypoint = { latDeg: 46.62, lonDeg: 12.27, yaw: 1.95 };
const BIG_SUR: Waypoint = { latDeg: 36.43, lonDeg: -121.95, yaw: -2.88 };
const NEAR_DOLOMITES: Waypoint = { latDeg: 46.7, lonDeg: 12.4, yaw: -1 };
/** Both turns of a flight between these two take many rounds to meet. */
const SOUTH_OF_DOLOMITES: Waypoint = { latDeg: 46.35, lonDeg: 12.05, yaw: 1.2 };
const SHARES = Array.from({ length: 2001 }, (_, index) => index / 2000);
/** Height above which only the globe shows. */
const SPACE_KM = 38;

/** Angle between two directions. Near a pole the compass turns although the flight goes straight on. */
function turnBetween(from: Waypoint, to: Waypoint): number {
  const turn = to.yaw - transportYaw(from, to, from.yaw);
  return Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn)));
}

describe("flight path", () => {
  test("starts at the first view", () => {
    const { latDeg, lonDeg, yaw, climbKm } = new FlightPath(DOLOMITES, BIG_SUR).at(0);
    expect([latDeg, lonDeg, yaw, climbKm]).toEqual([DOLOMITES.latDeg, DOLOMITES.lonDeg, DOLOMITES.yaw, 0].map((value) => expect.closeTo(value, 6)));
  });

  test("ends at the last view", () => {
    const { latDeg, lonDeg, yaw, climbKm } = new FlightPath(DOLOMITES, BIG_SUR).at(1);
    expect([latDeg, lonDeg, yaw, climbKm]).toEqual([BIG_SUR.latDeg, BIG_SUR.lonDeg, BIG_SUR.yaw, 0].map((value) => expect.closeTo(value, 6)));
  });

  test.each([
    ["far", BIG_SUR],
    ["near", NEAR_DOLOMITES],
  ])("has no jump on a %s flight", (_, target) => {
    const path = new FlightPath(DOLOMITES, target);
    const points = SHARES.map((share) => path.at(share));
    const leaps = points.slice(1).map((point, index) => flightDistanceKm(points[index]!, point) / (point.climbKm + 0.15));
    expect(Math.max(...leaps)).toBeLessThan(0.1);
  });

  test("turns gently between any two gallery scenes", () => {
    const places = GALLERY.map(({ view: { camera } }): Waypoint => ({ latDeg: camera.lat!, lonDeg: camera.lon!, yaw: camera.yaw }));
    const turns = places.flatMap((from) =>
      places
        .filter((to) => to !== from)
        .flatMap((to) => {
          const path = new FlightPath(from, to);
          const points = SHARES.map((share) => path.at(share));
          return points.slice(1).map((point, index) => turnBetween(points[index]!, point));
        }),
    );
    expect(Math.max(...turns)).toBeLessThan(0.03);
  });

  test("both turns meet on a near flight", () => {
    const path = new FlightPath(SOUTH_OF_DOLOMITES, DOLOMITES);
    const points = SHARES.map((share) => path.at(share));
    const turns = points.slice(1).map((point, index) => turnBetween(points[index]!, point));
    expect(Math.max(...turns)).toBeLessThan(0.01);
  });

  test("looks where it goes", () => {
    const path = new FlightPath(DOLOMITES, BIG_SUR);
    const [here, next] = [path.at(0.2), path.at(0.201)];
    const { east, north } = enuFrameAt(here.latDeg, here.lonDeg);
    const { up } = enuFrameAt(next.latDeg, next.lonDeg);
    const along = (axis: readonly [number, number, number]) => axis[0] * up[0] + axis[1] * up[1] + axis[2] * up[2];
    expect(turnBetween(here, { ...here, yaw: Math.atan2(along(east), along(north)) })).toBeLessThan(0.02);
  });

  test("rises into space on a far flight", () => {
    const span = new FlightPath(DOLOMITES, BIG_SUR).above(SPACE_KM);
    expect(span && span.to - span.from).toBeGreaterThan(0.2);
  });

  test("leaves the patch upward, not over its edge", () => {
    const path = new FlightPath(DOLOMITES, BIG_SUR);
    expect(path.at(path.above(SPACE_KM)!.from).endDistanceKm).toBeLessThan(40);
  });

  test("stays low on a near flight", () => {
    expect(new FlightPath(DOLOMITES, NEAR_DOLOMITES).above(SPACE_KM)).toBeNull();
  });

  test("crosses the antimeridian the short way", () => {
    const path = new FlightPath({ latDeg: 0, lonDeg: 179, yaw: Math.PI / 2 }, { latDeg: 0, lonDeg: -179, yaw: Math.PI / 2 });
    expect(Math.abs(path.at(0.5).lonDeg)).toBeCloseTo(180, 1);
  });
});
