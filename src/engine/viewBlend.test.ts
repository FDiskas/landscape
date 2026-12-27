import { describe, expect, test } from "bun:test";
import { defaultSettings, resolveScene } from "./settings";
import { blendLight, blendSettings } from "./viewBlend";

const from = { ...defaultSettings("alpine", "golden"), bearing: 170, snow: 0, relief: 1 };
const to = { ...defaultSettings("fjord", "storm"), bearing: -170, snow: 2, relief: 1.8 };

describe("settings between two views", () => {
  test("are the first ones at the start", () => {
    expect(blendSettings({ from, to }, 0, from)).toBe(from);
  });

  test("are the last ones at the end", () => {
    expect(blendSettings({ from, to }, 1, to)).toBe(to);
  });

  test("lie halfway in the middle", () => {
    expect(blendSettings({ from, to }, 0.5, from).snow).toBe(1);
  });

  test("turn the sun the short way round", () => {
    expect(Math.abs(blendSettings({ from, to }, 0.5, from).bearing)).toBe(180);
  });

  test("do not reshape the land on the way", () => {
    const { landscape, relief } = blendSettings({ from, to }, 0.5, from);
    expect({ landscape, relief }).toEqual({ landscape: "alpine", relief: 1 });
  });
});

describe("light between two presets", () => {
  const golden = resolveScene(from);
  const storm = resolveScene({ ...from, lighting: "storm" });

  test("lies halfway in the middle", () => {
    expect(blendLight(golden, storm, 0.5).sunColor[0]).toBeCloseTo((golden.sunColor[0] + storm.sunColor[0]) / 2);
  });

  test("is the other light at the end", () => {
    const { zenith } = blendLight(golden, storm, 1).shading;
    expect(zenith).toEqual((storm.shading.zenith as number[]).map((channel) => expect.closeTo(channel, 9)));
  });

  test("leaves the land as it is", () => {
    expect(blendLight(golden, storm, 0.5).terrainKey).toBe(golden.terrainKey);
  });
});
