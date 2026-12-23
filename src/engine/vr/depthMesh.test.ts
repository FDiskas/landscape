import { describe, expect, test } from "bun:test";
import { dot } from "./cubeFaces";
import { MESH_PATCHES, PATCH_CELLS, patchIndices, visiblePatches } from "./depthMesh";

/** Looks along +z of the scene with a 90 degree view. */
const LOOKING_AHEAD = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0];

describe("depth mesh", () => {
  test("shows every patch whose middle lies in the view", () => {
    const visible = new Set(visiblePatches(LOOKING_AHEAD));
    const inView = MESH_PATCHES.filter(({ direction: [x, y, z] }) => z > 0 && Math.abs(x) < z && Math.abs(y) < z);
    expect(inView.every((patch) => visible.has(patch))).toBe(true);
  });

  test("leaves out what lies behind", () => {
    expect(visiblePatches(LOOKING_AHEAD).some(({ direction }) => dot(direction, [0, 0, 1]) < -0.2)).toBe(false);
  });

  test("numbers only corners that exist", () => {
    expect(Math.max(...patchIndices())).toBe((PATCH_CELLS + 1) ** 2 - 1);
  });
});
