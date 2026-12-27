import { describe, expect, test } from "bun:test";
import { cameraBasis, type CameraState } from "./camera";
import { basisInPatch, isNearPatch, moveToPatch, placeUnder, pointInPatch } from "./patchFrame";
import { defaultSettings, resolveScene } from "./settings";

const FROM = { latDeg: 46.5, lonDeg: 8 };
const TO = { latDeg: 46.6, lonDeg: 8.15 };
const THERE = { from: FROM, to: TO };
const BACK = { from: TO, to: FROM };
const CAMERA: CameraState = {
  x: 12, z: 9, altitude: 6, yaw: 0.7, pitch: -0.4, fov: 50, lat: FROM.latDeg, lon: FROM.lonDeg, offsetX: 3, offsetZ: -2,
};

describe("moveToPatch", () => {
  test("comes back to the same camera", () => {
    const back = moveToPatch(moveToPatch(CAMERA, THERE), BACK);
    for (const key of ["x", "z", "yaw", "pitch"] as const) expect(back[key]).toBeCloseTo(CAMERA[key], 3);
    expect(back.lat).toBe(FROM.latDeg);
    expect(back.lon).toBe(FROM.lonDeg);
  });

  test("keeps the place on Earth under the camera", () => {
    const scene = resolveScene(defaultSettings());
    const before = placeUnder({ scene, camera: CAMERA });
    const after = placeUnder({ scene, camera: moveToPatch(CAMERA, THERE) });
    expect(after.latDeg).toBeCloseTo(before.latDeg, 3);
    expect(after.lonDeg).toBeCloseTo(before.lonDeg, 3);
  });

  test("leaves clouds and waves where they were", () => {
    const moved = moveToPatch(CAMERA, THERE);
    expect(moved.x + moved.offsetX!).toBeCloseTo(CAMERA.x + CAMERA.offsetX!, 9);
    expect(moved.z + moved.offsetZ!).toBeCloseTo(CAMERA.z + CAMERA.offsetZ!, 9);
  });

  test("keeps the heading of a camera that looks straight down", () => {
    const moved = moveToPatch({ ...CAMERA, pitch: -Math.PI / 2 }, THERE);
    expect(moved.yaw).toBeCloseTo(CAMERA.yaw, 1);
  });
});

test("a point of one patch keeps its distance to another point in the next patch", () => {
  const [a, b] = [pointInPatch([1, 2, 3], THERE), pointInPatch([4, 6, 3], THERE)];
  expect(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])).toBeCloseTo(5, 6);
});

test("the basis of an unmoved patch is returned as it is", () => {
  const basis = cameraBasis(CAMERA, 1);
  expect(basisInPatch(basis, { from: FROM, to: FROM })).toBe(basis);
});

test("patches count as near only while they share land", () => {
  expect(isNearPatch(THERE, 1)).toBe(true);
  expect(isNearPatch({ from: FROM, to: { latDeg: 48, lonDeg: 8 } }, 1)).toBe(false);
});

test("patches further apart count as near from high up", () => {
  expect(isNearPatch({ from: FROM, to: { latDeg: 48, lonDeg: 8 } }, 1000)).toBe(true);
});
