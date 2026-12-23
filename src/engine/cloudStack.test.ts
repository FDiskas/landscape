import { describe, expect, test } from "bun:test";
import { resolveCloudSystem, singleGenusLayers, type CloudGenusId } from "./cloudLayers";
import { cloudStackUniforms, coverThreshold } from "./cloudStack";

/** Cumuli, decks and storms of the regions that the user has not set. */
const WILD_KINDS = 3;

function stackOf(genus: CloudGenusId, globalClouds = 1) {
  const system = resolveCloudSystem({ layers: singleGenusLayers(genus), globalClouds, cloudHeightMeters: 2000 });
  return cloudStackUniforms([system], system);
}

describe("coverThreshold", () => {
  test("is zero for half the sky", () => {
    expect(coverThreshold(0.5)).toBeCloseTo(0);
  });

  test("falls as the cover grows", () => {
    expect(coverThreshold(0.8)).toBeLessThan(coverThreshold(0.2));
  });

  test("stays finite for an empty and a full sky", () => {
    expect([coverThreshold(0), coverThreshold(1)].every(Number.isFinite)).toBe(true);
  });
});

describe("cloudStackUniforms", () => {
  test("holds one layer for one low genus", () => {
    expect(stackOf("cumulus").cloudStackSize).toBe(1 + WILD_KINDS);
  });

  test("leaves out the high genera, which are not volumes", () => {
    expect(stackOf("cirrus").cloudStackSize).toBe(WILD_KINDS);
  });

  test("has none of the user's kinds under a clear sky, but those of the other regions", () => {
    expect(stackOf("cumulonimbus", 0).cloudStackSize).toBe(WILD_KINDS);
  });

  test("always fills the whole uniform array", () => {
    expect([stackOf("cirrus"), stackOf("stratus")].map(({ cloudStack }) => cloudStack.length)).toEqual([368, 368]);
  });
});
