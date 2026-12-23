import { describe, expect, test } from "bun:test";
import { needsCloudShadow } from "./cloudShadowMap";
import type { Frame } from "./frame";

const scene = { cloudSystem: { overallCover: 0.5 } };
const frameAt = (time: number, camera: object = {}): Frame =>
  ({ scene, time, camera: { altitude: 0.4, offsetX: 0, offsetZ: 0, lat: 54, lon: 25, ...camera } }) as unknown as Frame;

describe("needsCloudShadow", () => {
  test("draws the first map", () => {
    expect(needsCloudShadow(frameAt(0), undefined)).toBe(true);
  });

  test("keeps the map while the clouds have not visibly moved", () => {
    expect(needsCloudShadow(frameAt(10.4), frameAt(10))).toBe(false);
  });

  test("draws again once the clouds have moved, also back in time", () => {
    expect(needsCloudShadow(frameAt(10.5), frameAt(10))).toBe(true);
    expect(needsCloudShadow(frameAt(9.5), frameAt(10))).toBe(true);
  });

  test("draws again at another place", () => {
    expect(needsCloudShadow(frameAt(10, { offsetX: 12 }), frameAt(10))).toBe(true);
  });
});
