import { describe, expect, test } from "bun:test";
import type { GpuCapabilities } from "./capabilities";
import type { Frame } from "./frame";
import { splitTraceShader } from "./shaders/trace";
import type { SplitPass } from "./shaders/trace/splitFrame";
import { needsSplitTrace, planetShare } from "./splitTrace";

const WINDOWS_PC = {
  gpu: "ANGLE (NVIDIA, NVIDIA GeForce RTX 4080 SUPER Direct3D11 vs_5_0 ps_5_0, D3D11)",
  deviceClass: "desktop",
  accumulation: "rgba16f",
} as Pick<GpuCapabilities, "gpu" | "deviceClass" | "accumulation">;

describe("needsSplitTrace", () => {
  test("splits the camera shader on a desktop with Direct3D", () => {
    expect(needsSplitTrace(WINDOWS_PC)).toBe(true);
  });

  test("keeps the single shader where the driver compiles it well", () => {
    expect(needsSplitTrace({ ...WINDOWS_PC, gpu: "ANGLE (Apple, ANGLE Metal Renderer: Apple M3)" })).toBe(false);
  });

  test("keeps the single shader on a phone", () => {
    expect(needsSplitTrace({ ...WINDOWS_PC, deviceClass: "mobile" })).toBe(false);
  });

  test("keeps the single shader without float targets", () => {
    expect(needsSplitTrace({ ...WINDOWS_PC, accumulation: "rgba8" })).toBe(false);
  });
});

describe("planetShare", () => {
  const share = (altitude: number, patchShare?: number) => planetShare({ camera: { altitude }, patchShare } as Pick<Frame, "camera" | "patchShare">);

  test("is nothing up to the start of the blend", () => {
    expect(share(12)).toBe(0);
  });

  test("is half in the middle of the blend", () => {
    expect(share(17)).toBeCloseTo(0.5);
  });

  test("is everything from the end of the blend", () => {
    expect(share(22)).toBe(1);
  });

  test("fills in for baked land that fades in", () => {
    expect(share(1, 0.25)).toBe(0.75);
  });
});

describe("splitTraceShader", () => {
  const PASSES: readonly SplitPass[] = ["hit", "ground", "water", "globe", "air", "mirror", "picture"];

  test.each(PASSES)("%s writes one texture, or Direct3D compiles it again at the first draw", (pass) => {
    expect(splitTraceShader(pass).match(/layout\(location=\d\) out /g)).toHaveLength(1);
  });
});