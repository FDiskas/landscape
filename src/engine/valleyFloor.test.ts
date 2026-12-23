import { describe, expect, test } from "bun:test";
import { VALLEY_FLOOR_SIZE, valleyFloorGrid } from "./valleyFloor";

/** Two probe texels per grid cell; each probe texel packs a 2×2 block of heights. */
const PROBE_SIZE = VALLEY_FLOOR_SIZE * 2;

/** A probe of a heightfield given per grid column (km): a valley that runs along the second axis. */
function probeOfColumns(heightAtColumn: (column: number) => number): Float32Array {
  const probe = new Float32Array(PROBE_SIZE * PROBE_SIZE * 4);
  for (let y = 0; y < PROBE_SIZE; y++) {
    for (let x = 0; x < PROBE_SIZE; x++) {
      probe.fill(heightAtColumn(Math.floor(x / 2)), (y * PROBE_SIZE + x) * 4, (y * PROBE_SIZE + x + 1) * 4);
    }
  }
  return probe;
}

const VALLEY_COLUMN = 32;
const vShapedValley = (column: number) => 0.2 + Math.abs(column - VALLEY_COLUMN) * 0.1;
const valleyAt = (grid: Float32Array, column: number) => grid[(10 * VALLEY_FLOOR_SIZE + column) * 2] ?? NaN;
const hollowAt = (grid: Float32Array, column: number) => grid[(10 * VALLEY_FLOOR_SIZE + column) * 2 + 1] ?? NaN;

describe("valley floor grid", () => {
  test("a point in the valley gets about the valley bottom as its floor", () => {
    const grid = valleyFloorGrid(probeOfColumns(vShapedValley), PROBE_SIZE);
    expect(valleyAt(grid, VALLEY_COLUMN)).toBeCloseTo(0.2, 0);
  });

  test("a point high on the valley side keeps the valley floor, far below its own ground", () => {
    const grid = valleyFloorGrid(probeOfColumns(vShapedValley), PROBE_SIZE);
    const sideColumn = VALLEY_COLUMN + 3;
    expect(valleyAt(grid, sideColumn)).toBeLessThan(vShapedValley(sideColumn) - 0.15);
  });

  test("the hollow floor is never below the valley floor", () => {
    const grid = valleyFloorGrid(probeOfColumns(vShapedValley), PROBE_SIZE);
    for (let column = 0; column < VALLEY_FLOOR_SIZE; column++) {
      expect(hollowAt(grid, column)).toBeGreaterThanOrEqual(valleyAt(grid, column));
    }
  });

  test("the floor is never steeper than the ground, so it has no steps", () => {
    const grid = valleyFloorGrid(probeOfColumns(vShapedValley), PROBE_SIZE);
    const groundStep = Math.abs(vShapedValley(1) - vShapedValley(0));
    for (let column = 1; column < VALLEY_FLOOR_SIZE; column++) {
      expect(Math.abs(valleyAt(grid, column) - valleyAt(grid, column - 1))).toBeLessThanOrEqual(groundStep + 1e-4);
    }
  });
});
