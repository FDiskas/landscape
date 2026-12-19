import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import {
  cameraEarthCoords,
  decodeEarthDemBinary,
  EARTH_RADIUS_KM,
  enuFrameAt,
  formatDecimalCoords,
  offsetEarthCoords,
  parseEarthCoords,
  sampleEarthDem,
  sampleEarthLocation,
  seedToEarthLocation,
  transportYaw,
  worldTileOrigin,
  type EarthDem,
} from "./earthDem";
import { NOISE_TILE_KM } from "./bakeLayout";

const dem: EarthDem = decodeEarthDemBinary(new Uint8Array(gunzipSync(readFileSync("src/assets/earth-dem.bin.gz"))));

describe("Earth DEM dataset", () => {
  test("decodes expected 2048x1024 dimensions", () => {
    expect(dem.width).toBe(2048);
    expect(dem.height).toBe(1024);
  });

  test("samples high elevation in the Himalayas near Mount Everest", () => {
    const everest = sampleEarthDem(dem, 27.9881, 86.925);
    expect(everest.elevationKm).toBeGreaterThan(5);
  });

  test("samples deep ocean bathymetry in the Pacific Mariana Trench", () => {
    const trench = sampleEarthDem(dem, 11.35, 142.2);
    expect(trench.elevationKm).toBeLessThan(-6);
  });

  test("preserves inland water mask on Lake Baikal", () => {
    const baikal = sampleEarthDem(dem, 53.5587, 108.165);
    expect(baikal.elevationKm).toBeGreaterThan(0.2);
    expect(baikal.waterMask).toBeGreaterThan(0.5);
  });

  test("wraps longitude seamlessly across the antimeridian", () => {
    const west = sampleEarthDem(dem, 0, -179.5);
    const wrapped = sampleEarthDem(dem, 0, 180.5);
    expect(wrapped.elevationKm).toBeCloseTo(west.elevationKm, 5);
  });

  test("rejects malformed binary headers", () => {
    expect(() => decodeEarthDemBinary(new Uint8Array(32))).toThrow("Invalid Earth DEM header.");
  });
});

describe("seedToEarthLocation", () => {
  test("maps seeds deterministically to land locations worldwide", () => {
    const first = seedToEarthLocation(dem, 42);
    const repeat = seedToEarthLocation(dem, 42);
    expect(repeat).toEqual(first);
    expect(first.elevationKm).toBeGreaterThan(0);
  });

  test("lands above sea level across 200 distinct seeds", () => {
    const lons = new Set<number>();
    for (let seed = 0; seed < 200; seed++) {
      const spot = seedToEarthLocation(dem, seed * 397);
      expect(spot.elevationKm).toBeGreaterThan(0);
      expect(spot.latDeg).toBeGreaterThanOrEqual(-70);
      expect(spot.latDeg).toBeLessThanOrEqual(78);
      lons.add(Math.round(spot.lonDeg / 30));
    }
    expect(lons.size).toBeGreaterThanOrEqual(8);
  });
});

describe("geographic transforms", () => {
  test("enuFrameAt produces an orthonormal basis", () => {
    const frame = enuFrameAt(46.5, 7.9);
    const dot = (a: readonly [number, number, number], b: readonly [number, number, number]) =>
      a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    expect(dot(frame.east, frame.east)).toBeCloseTo(1, 6);
    expect(dot(frame.up, frame.up)).toBeCloseTo(1, 6);
    expect(dot(frame.north, frame.north)).toBeCloseTo(1, 6);
    expect(dot(frame.east, frame.up)).toBeCloseTo(0, 6);
    expect(dot(frame.east, frame.north)).toBeCloseTo(0, 6);
    expect(dot(frame.up, frame.north)).toBeCloseTo(0, 6);
  });

  test("offsetEarthCoords moves north and wraps across the antimeridian", () => {
    const moved = offsetEarthCoords({ latDeg: 0, lonDeg: 179.9 }, [50, 111.195]);
    expect(moved.latDeg).toBeCloseTo(1, 1);
    expect(moved.lonDeg).toBeLessThan(-179);
  });

  test("offsetEarthCoords crosses the North Pole smoothly instead of clamping", () => {
    const crossed = offsetEarthCoords({ latDeg: 89.5, lonDeg: 0 }, [0, 100]);
    expect(crossed.latDeg).toBeCloseTo(89.6, 1);
    expect(Math.abs(crossed.lonDeg)).toBeCloseTo(180, 1);
  });

  test("transportYaw flips local heading by 180 deg when crossing over the North Pole", () => {
    const start = { latDeg: 89.5, lonDeg: 0 };
    const end = offsetEarthCoords(start, [0, 100]);
    const nextYaw = transportYaw(start, end, 0);
    expect(Math.abs(nextYaw)).toBeCloseTo(Math.PI, 2);
  });

  test("ocean flood-fill distinguishes Pacific Ocean from endorheic below-sea-level basins", () => {
    const pacific = sampleEarthLocation(dem, 0, -150);
    const deadSea = sampleEarthLocation(dem, 31.5, 35.5);
    const caspian = sampleEarthLocation(dem, 41.5, 50.5);
    expect(pacific.isOcean).toBe(true);
    expect(deadSea.isOcean).toBe(false);
    expect(caspian.isOcean).toBe(false);
  });

  test("cameraEarthCoords tracks local camera displacement and scales with orbital altitude", () => {
    const origin = { latDeg: 46.58, lonDeg: 7.96 };
    const ground = cameraEarthCoords(origin, { x: 0, z: 11.12, altitude: 0.5 });
    const highOrbit = cameraEarthCoords(origin, { x: 0, z: 11.12, altitude: 6371 });
    expect(ground.latDeg - origin.latDeg).toBeCloseTo(0.1, 2);
    expect(highOrbit.latDeg - origin.latDeg).toBeCloseTo(0.05, 2);
    expect(cameraEarthCoords(origin, { x: 0, z: 0, altitude: 1 })).toEqual(origin);
  });

  test("formatDecimalCoords formats signed decimal latitude and longitude", () => {
    expect(formatDecimalCoords({ latDeg: -24.739, lonDeg: 15.471 })).toBe("-24.739, 15.471");
    expect(formatDecimalCoords({ latDeg: 46.58, lonDeg: 7.96 })).toBe("46.580, 7.960");
  });
});

describe("parseEarthCoords", () => {
  test("parses signed decimal coordinates separated by a comma", () => {
    expect(parseEarthCoords("-24.739, 15.471")).toEqual({ latDeg: -24.739, lonDeg: 15.471 });
    expect(parseEarthCoords("-24.739,15.471")).toEqual({ latDeg: -24.739, lonDeg: 15.471 });
  });

  test("parses whitespace-separated coordinates", () => {
    expect(parseEarthCoords("46.58 7.96")).toEqual({ latDeg: 46.58, lonDeg: 7.96 });
  });

  test("parses hemisphere suffix coordinates", () => {
    expect(parseEarthCoords("24.739°S, 15.471°E")).toEqual({ latDeg: -24.739, lonDeg: 15.471 });
    expect(parseEarthCoords("46.58N, 7.96W")).toEqual({ latDeg: 46.58, lonDeg: -7.96 });
  });

  test("accepts exact polar and antimeridian boundaries", () => {
    expect(parseEarthCoords("-90, -180")).toEqual({ latDeg: -90, lonDeg: -180 });
    expect(parseEarthCoords("90, 180")).toEqual({ latDeg: 90, lonDeg: 180 });
  });

  test("rejects out-of-range, malformed, or ambiguous inputs", () => {
    expect(parseEarthCoords("")).toBeNull();
    expect(parseEarthCoords("46.58")).toBeNull();
    expect(parseEarthCoords("91, 10")).toBeNull();
    expect(parseEarthCoords("-91, 10")).toBeNull();
    expect(parseEarthCoords("10, 181")).toBeNull();
    expect(parseEarthCoords("10, -181")).toBeNull();
    expect(parseEarthCoords("-24.7S, 15.4E")).toBeNull();
    expect(parseEarthCoords("24.7E, 15.4N")).toBeNull();
    expect(parseEarthCoords("not coords")).toBeNull();
  });
});

describe("worldTileOrigin", () => {
  test("splits ECEF tile coordinates into integer cell and unit fraction", () => {
    const enu = enuFrameAt(-44.641, 167.897);
    const origin = worldTileOrigin(enu, NOISE_TILE_KM);
    for (let axis = 0; axis < 3; axis++) {
      expect(Number.isInteger(origin.cell[axis])).toBe(true);
      expect(origin.frac[axis]).toBeGreaterThanOrEqual(0);
      expect(origin.frac[axis]).toBeLessThan(1);
      expect(origin.cell[axis]! + origin.frac[axis]!).toBeCloseTo((enu.up[axis]! * EARTH_RADIUS_KM) / NOISE_TILE_KM, 10);
    }
  });

  test("maps the same physical point on Earth to identical world tile coordinates after recentering", () => {
    const startOrigin = { latDeg: -44.641, lonDeg: 167.897 };
    const shiftKm: readonly [number, number] = [3.2, 10.0];
    const nextOrigin = offsetEarthCoords(startOrigin, shiftKm);

    const worldPosAt = (lat: number, lon: number, relX: number, relZ: number) => {
      const enu = enuFrameAt(lat, lon);
      const tile = worldTileOrigin(enu, NOISE_TILE_KM);
      const r2 = relX * relX + relZ * relZ;
      const radialDrop = -r2 / (EARTH_RADIUS_KM + Math.sqrt(EARTH_RADIUS_KM * EARTH_RADIUS_KM - r2));
      return [0, 1, 2].map(
        (axis) =>
          tile.cell[axis]! +
          tile.frac[axis]! +
          (relX * enu.east[axis]! + relZ * enu.north[axis]! + radialDrop * enu.up[axis]!) / NOISE_TILE_KM,
      );
    };

    const fromStart = worldPosAt(startOrigin.latDeg, startOrigin.lonDeg, shiftKm[0], shiftKm[1]);
    const fromRecentered = worldPosAt(nextOrigin.latDeg, nextOrigin.lonDeg, 0, 0);
    for (let axis = 0; axis < 3; axis++) {
      expect(fromStart[axis]).toBeCloseTo(fromRecentered[axis]!, 5);
    }
  });
});
