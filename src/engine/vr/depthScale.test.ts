import { describe, expect, test } from "bun:test";
import { comfortable, drawnMetres, fromHalfFloat, MOST_EYE_DISTANCE, mostEyeDistance, nearestOf, TRUE_SCALE_M } from "./depthScale";

const DISTANCES_M = [0.5, 1, 2, 45, 200, 1000, 10_000, 110_000];

describe("drawnMetres", () => {
  test("keeps the true scale without depth", () => {
    expect(DISTANCES_M.map((metres) => drawnMetres(metres, 0))).toEqual(DISTANCES_M);
  });

  test.each([0.3, 0.7, 1])("keeps the order of near and far at depth %p", (depth) => {
    const drawn = DISTANCES_M.map((metres) => drawnMetres(metres, depth));
    expect(drawn).toEqual([...new Set(drawn)].sort((a, b) => a - b));
  });

  test("has no step where the true scale ends", () => {
    expect(drawnMetres(TRUE_SCALE_M * 1.0001, 1)).toBeCloseTo(TRUE_SCALE_M, 3);
  });

  test("pulls mountains into the range where eyes see depth", () => {
    expect(drawnMetres(10_000, 1)).toBeLessThan(12);
  });
});

describe("mostEyeDistance", () => {
  test("leaves the eyes as they are over ground at the feet", () => {
    expect(mostEyeDistance(0.0005, 0)).toBe(1);
  });

  test("lets them go wide when everything is far away", () => {
    expect(mostEyeDistance(Number.POSITIVE_INFINITY, 0.7)).toBe(MOST_EYE_DISTANCE);
  });

  test("becomes stricter when depth pulls the ground closer", () => {
    expect(mostEyeDistance(0.014, 1)).toBeLessThan(mostEyeDistance(0.014, 0.5));
  });
});

describe("comfortable", () => {
  test("keeps a wish that the scene allows", () => {
    expect(comfortable({ depth: 0.7, eyeDistance: 3 }, 0.2)).toEqual({ depth: 0.7, eyeDistance: 3 });
  });

  test("lowers a wish that would strain the eyes", () => {
    expect(comfortable({ depth: 0.7, eyeDistance: 20 }, 0.002).eyeDistance).toBeLessThan(5);
  });
});

describe("nearestOf", () => {
  test("ignores a few outliers", () => {
    expect(nearestOf([0.001, ...Array.from({ length: 999 }, () => 0.2)])).toBeCloseTo(0.2, 6);
  });

  test("finds near ground among far more sky", () => {
    const distances = Array.from({ length: 100_000 }, (_, index) => (index % 20 === 0 ? 0.01 : 110));
    expect(nearestOf(distances)).toBeCloseTo(0.01, 6);
  });

  test("takes an empty scene for endlessly far", () => {
    expect(nearestOf([])).toBe(Number.POSITIVE_INFINITY);
  });
});

describe("fromHalfFloat", () => {
  test.each([
    [0x0000, 0],
    [0x0001, 2 ** -24],
    [0x3c00, 1],
    [0x3555, 0.333251953125],
    [0x7bff, 65504],
  ])("reads %p", (bits, value) => {
    expect(fromHalfFloat(bits)).toBe(value);
  });
});
