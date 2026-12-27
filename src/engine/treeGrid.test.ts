import { describe, expect, test } from "bun:test";
import { defaultSettings, resolveScene, type SceneSettings } from "./settings";
import { TREE_ATLAS_TILES } from "./treeAtlas";
import {
  CANOPY_LIMIT_KM,
  PLANT_GRID_COLUMNS,
  PLANT_GRID_ROWS,
  RECENTER_CELLS,
  SHRUB_GRID_SIZE,
  SHRUB_LIMIT_KM,
  SHRUBS_PER_TREE_CELL,
  TALLEST_TREE_KM,
  TREE_CELL_KM,
  TREE_GRID_SIZE,
  TREE_HEIGHT_SCALE_KM,
  TUFT_GRID_SIZE,
  TUFT_LIMIT_KM,
  TUFTS_PER_TREE_CELL,
  treeGridKey,
  treeGridOrigin,
} from "./treeGrid";

describe("cached tree window", () => {
  test("the tallest tree fits in the fractional part of every float32 tile index", () => {
    for (let tile = 0; tile < TREE_ATLAS_TILES; tile++) {
      const packed = Math.fround(tile + TALLEST_TREE_KM / TREE_HEIGHT_SCALE_KM);
      expect(Math.floor(packed)).toBe(tile);
      expect((packed - tile) * TREE_HEIGHT_SCALE_KM).toBeCloseTo(TALLEST_TREE_KM, 7);
    }
  });

  test("short flights reuse the grid on both sides of zero", () => {
    expect(treeGridOrigin(-0.02, 0.02)).toEqual(treeGridOrigin(0.02, -0.02));
  });

  test("a long flight recenters on whole cells", () => {
    const [x, z] = treeGridOrigin(1.6675, -1.7489);
    expect([x, z]).not.toEqual(treeGridOrigin(0, 0));
    expect([x, z].every(Number.isInteger)).toBe(true);
  });

  test("every 3×3 lookup fits even just before the window moves", () => {
    const reach = Math.ceil(CANOPY_LIMIT_KM / TREE_CELL_KM) + 1;
    let padding = TREE_GRID_SIZE;
    for (let cell = -TREE_GRID_SIZE; cell <= TREE_GRID_SIZE; cell++) {
      const km = cell * TREE_CELL_KM;
      const [left] = treeGridOrigin(km, 0);
      const index = cell - left;
      padding = Math.min(padding, index, TREE_GRID_SIZE - 1 - index);
    }
    expect(padding).toBeGreaterThanOrEqual(reach);
  });
});

describe("windows of the low plants", () => {
  const windows = [
    { name: "shrubs", cells: SHRUB_GRID_SIZE, cellsPerTree: SHRUBS_PER_TREE_CELL, limitKm: SHRUB_LIMIT_KM },
    { name: "tufts", cells: TUFT_GRID_SIZE, cellsPerTree: TUFTS_PER_TREE_CELL, limitKm: TUFT_LIMIT_KM },
  ];

  test.each(windows)("$name reach their limit even just before the window moves", ({ cells, cellsPerTree, limitKm }) => {
    const cellKm = TREE_CELL_KM / cellsPerTree;
    const farthestFromCentreKm = (RECENTER_CELLS / 2) * TREE_CELL_KM;
    const halfWindowKm = (cells / 2 - 2) * cellKm;
    expect(halfWindowKm - farthestFromCentreKm).toBeGreaterThanOrEqual(limitKm);
  });

  test("the shrubs fit beside the trees", () => {
    expect(TREE_GRID_SIZE + SHRUB_GRID_SIZE).toBeLessThanOrEqual(PLANT_GRID_COLUMNS);
  });

  test("the tufts fit above both", () => {
    expect(Math.max(TREE_GRID_SIZE, SHRUB_GRID_SIZE) + TUFT_GRID_SIZE).toBeLessThanOrEqual(PLANT_GRID_ROWS);
  });

  test.each([TREE_GRID_SIZE, SHRUB_GRID_SIZE, TUFT_GRID_SIZE])("a window of %i cells starts and ends on whole 2x2 blocks", (cells) => {
    expect(cells % 2).toBe(0);
  });
});

describe("tree placement dependencies", () => {
  const settings = defaultSettings("fjord");
  const origin = treeGridOrigin(0, 0);
  const world = { cloudOriginFrac: [0.2, 0.3, 0.4] };
  const key = (changes: Partial<SceneSettings>) => treeGridKey(resolveScene({ ...settings, ...changes }), origin, world);
  const baseline = key({});

  test("sun, finish and crown mode keep the same trees", () => {
    expect(key({ bearing: 87, exposure: 1, crowns: "volume" })).toEqual(baseline);
  });

  test("forest density invalidates the placement even on identical terrain", () => {
    expect(key({ forest: 2 })).not.toEqual(baseline);
  });

  test("new shorelines invalidate the placement", () => {
    expect(key({ water: 0.3 })).not.toEqual(baseline);
  });

  test("recentered windows invalidate the placement", () => {
    expect(treeGridKey(resolveScene(settings), treeGridOrigin(1, 0), world)).not.toEqual(baseline);
  });

  test("a new world origin changes the stand and hedgerow positions", () => {
    const moved = { cloudOriginFrac: [0.2, 0.3, 0.6] };
    expect(treeGridKey(resolveScene(settings), origin, moved)).not.toEqual(baseline);
  });
});
