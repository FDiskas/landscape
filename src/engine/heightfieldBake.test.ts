import { describe, expect, test } from "bun:test";
import { patchUniforms } from "./heightfieldBake";
import { defaultSettings, resolveScene } from "./settings";
import { BAKE_TALUS, BAKE_TERRAIN, EROSION_RESOLVE } from "./shaders/bake";

const GRID = 2048;

function valueUniforms(glsl: string): string[] {
  const declarations = [...glsl.matchAll(/^uniform (?!.*sampler)(?:highp )?\w+ ([^;]+);/gm)];
  return declarations.flatMap(([, names]) => names!.split(",").map((name) => name.trim()));
}

describe("patchUniforms", () => {
  const given = Object.keys(patchUniforms(resolveScene(defaultSettings("dolomites", "sunset")).terrain, GRID));

  test.each([
    ["terrain", BAKE_TERRAIN, []],
    ["erosion resolve", EROSION_RESOLVE, ["areaScale"]],
    ["talus", BAKE_TALUS, ["texelKm"]],
  ])("feeds every value that the %s pass reads, since a missing one is silently 0", (_, glsl, ownUniforms) => {
    expect(valueUniforms(glsl).filter((name) => !given.includes(name) && !(ownUniforms as string[]).includes(name))).toEqual([]);
  });
});
