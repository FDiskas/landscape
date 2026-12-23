import { expect, test } from "bun:test";
import { routeWater } from "./hydrology";
import { deriveWater } from "./waterModel";
import { DEFAULT_EARTH_LOCATION } from "./settings";
import { resolveEarthBiome } from "./earthBiome";

const SIZE = 64;
const PLATEAU_KM = 1.2;
const RIM_KM = 1;
const BASIN_FLOOR_KM = 0.9;
const NOTCH_KM = 0.95;
const TRENCH_KM = 0.8;

const inside = (value: number, from: number, to: number) => value >= from && value <= to;
const wrapped = (i: number) => (i + SIZE / 2) % SIZE;

/** A basin in a plateau. A notch in its low rim opens to a trench, off the line between the lowest points of the two. */
function plateauWithNotchedBasin(x: number, y: number): number {
  if (inside(x, 20, 27) && inside(y, 20, 27)) return BASIN_FLOOR_KM;
  if (x === 28 && y === 26) return NOTCH_KM;
  if ((x >= 29 && y === 26) || (x >= 31 && inside(y, 24, 27))) return TRENCH_KM - 0.001 * x;
  if (inside(x, 28, 30) && inside(y, 24, 27)) return RIM_KM;
  return PLATEAU_KM;
}

/** The heightfield as the bake reads it back: 2×2 texels per RGBA value. */
function packed(height: (x: number, y: number) => number): Float32Array {
  const probe = new Float32Array(SIZE * SIZE);
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const u = wrapped(x);
      const v = wrapped(y);
      probe[((v >> 1) * (SIZE / 2) + (u >> 1)) * 4 + (u & 1) + 2 * (v & 1)] = height(x, y);
    }
  }
  return probe;
}

test("a basin drains to the true rim between its coarse cells, so no pond ends in a square wall of water", () => {
  const biome = resolveEarthBiome({ ...DEFAULT_EARTH_LOCATION, declinationDeg: 0 });
  const water = deriveWater({
    earth: DEFAULT_EARTH_LOCATION, biome, fjord: 0, season: "summer", lighting: "noon", storminess: 0, snow: 0, seed: 1,
  });
  const { heights } = routeWater(packed(plateauWithNotchedBasin), {
    size: SIZE, valleySize: 8, spanKm: 3, seed: 1, coastal: false, tidalRange: 0, datum: 0.5, offset: 0,
    water: { ...water, discharge: 1e4 },
  });
  const surface = heights[2 * (wrapped(24) * SIZE + wrapped(24)) + 1]!;
  expect(surface).toBeGreaterThan(BASIN_FLOOR_KM);
  expect(surface).toBeLessThanOrEqual(NOTCH_KM + 1e-4);
});
