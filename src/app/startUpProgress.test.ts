import { describe, expect, test } from "bun:test";
import { startUpProgress } from "./startUpProgress";

const ALL_BUT_CAMERA_SHADER = { done: 19, total: 20 };

describe("startUpProgress", () => {
  test("starts empty before the renderer is there", () => {
    expect(startUpProgress(null, 0)).toBe(0);
  });

  test("stays a number when no parts are known", () => {
    expect(startUpProgress({ done: 0, total: 0 }, 0)).toBe(0);
  });

  test("grows with each finished part", () => {
    expect(startUpProgress({ done: 5, total: 20 }, 3)).toBeGreaterThan(startUpProgress({ done: 4, total: 20 }, 3));
  });

  test("keeps growing while only the camera shader is left", () => {
    expect(startUpProgress(ALL_BUT_CAMERA_SHADER, 30)).toBeGreaterThan(startUpProgress(ALL_BUT_CAMERA_SHADER, 29));
  });

  test("is not nearly full when the long wait for the camera shader begins", () => {
    expect(startUpProgress(ALL_BUT_CAMERA_SHADER, 5)).toBeLessThan(0.5);
  });

  test("never closes the ring before the view is there", () => {
    expect(startUpProgress({ done: 20, total: 20 }, 3600)).toBeLessThan(1);
  });
});
