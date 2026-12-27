import { describe, expect, test } from "bun:test";
import {
  BROADLEAF_BOX_RADIUS,
  CONIFER_BOX_RADIUS,
  TREE_ATLAS_TILES,
  TREE_SDF_RANGE,
  TREE_TILE,
  TREE_Y_MAX,
  TREE_Y_MIN,
  TREE_Y_SPAN,
  clampTileCoord,
  decodeTreeSdf,
  encodeTreeSdf,
  quantizeUnorm8,
  treeAtlasDimensions,
  treeAtlasU,
} from "./treeAtlas";

const MAX_QUANTIZATION_ERROR_NORM = TREE_SDF_RANGE / 255;
const PLANT_BOUNDS_TOP_MARGIN = 1.08;

describe("treeAtlas SDF packing", () => {
  test("encodes zero crossing to exact 0.5", () => {
    expect(encodeTreeSdf(0)).toBe(0.5);
  });

  test("decodes 0.5 back to exact zero", () => {
    expect(decodeTreeSdf(0.5)).toBe(0);
  });

  test("clamps out-of-range SDF values to [0, 1]", () => {
    expect(encodeTreeSdf(-TREE_SDF_RANGE * 2)).toBe(0);
    expect(encodeTreeSdf(TREE_SDF_RANGE * 2)).toBe(1);
  });

  test("round-trips RGBA8 quantized distances within half a quantization step", () => {
    const samples = [-TREE_SDF_RANGE, -0.08, -0.02, -0.005, 0, 0.005, 0.02, 0.08, TREE_SDF_RANGE];
    for (const sdf of samples) {
      const decoded = decodeTreeSdf(quantizeUnorm8(encodeTreeSdf(sdf)));
      expect(Math.abs(decoded - sdf)).toBeLessThanOrEqual(MAX_QUANTIZATION_ERROR_NORM + 1e-9);
    }
  });
});

describe("treeAtlas UV tile clamping", () => {
  test("clamps local coordinates away from tile borders by half a texel", () => {
    const tileWidth = 64;
    expect(clampTileCoord(-0.5, tileWidth)).toBeCloseTo(0.5 / tileWidth, 12);
    expect(clampTileCoord(1.5, tileWidth)).toBeCloseTo(1 - 0.5 / tileWidth, 12);
  });

  test("keeps adjacent tiles strictly separated across every seam", () => {
    const tileWidth = 64;
    for (let tile = 0; tile < TREE_ATLAS_TILES - 1; tile++) {
      const rightEdge = treeAtlasU(tile, 1, tileWidth);
      const nextLeftEdge = treeAtlasU(tile + 1, 0, tileWidth);
      const seam = (tile + 1) / TREE_ATLAS_TILES;
      expect(rightEdge).toBeLessThan(seam);
      expect(nextLeftEdge).toBeGreaterThan(seam);
    }
  });

  test("clamps out-of-bounds tile indices into valid range", () => {
    const tileWidth = 64;
    expect(treeAtlasU(-3, 0.5, tileWidth)).toBeCloseTo(treeAtlasU(0, 0.5, tileWidth), 12);
    expect(treeAtlasU(99, 0.5, tileWidth)).toBeCloseTo(treeAtlasU(TREE_ATLAS_TILES - 1, 0.5, tileWidth), 12);
  });
});

describe("treeAtlas dimensions and conservative bounds", () => {
  test("keeps every atlas within the 2048 texels that WebGPU guarantees for a volume", () => {
    for (const deviceClass of ["desktop", "mobile"] as const) {
      const { width, height, depth } = treeAtlasDimensions(deviceClass);
      expect(Math.max(width, height, depth)).toBeLessThanOrEqual(2048);
    }
  });

  test("keeps the desktop atlas under 64 MiB", () => {
    expect(treeAtlasDimensions("desktop").bytes).toBeLessThan(64 * 1024 * 1024);
  });

  test("sizes mobile atlas smaller than desktop to protect VRAM", () => {
    expect(treeAtlasDimensions("mobile").bytes).toBeLessThan(treeAtlasDimensions("desktop").bytes * 0.2);
  });

  test("keeps canonical box strictly within plantBounds limits", () => {
    expect(TREE_Y_MAX).toBeLessThan(PLANT_BOUNDS_TOP_MARGIN);
    expect(TREE_Y_SPAN).toBeCloseTo(TREE_Y_MAX - TREE_Y_MIN, 12);
    expect(CONIFER_BOX_RADIUS).toBeLessThan(BROADLEAF_BOX_RADIUS);
  });

  test("numbers the tiles from zero without a gap", () => {
    const tiles = Object.values(TREE_TILE).sort((a, b) => a - b);
    expect(tiles).toEqual(Array.from({ length: TREE_ATLAS_TILES }, (_, tile) => tile) as typeof tiles);
  });
});
