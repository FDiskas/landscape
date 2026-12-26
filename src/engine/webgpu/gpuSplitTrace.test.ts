import { describe, expect, test } from "bun:test";
import { splitTraceShaderWithStats } from "../shaders/trace";
import { SPLIT_PASSES } from "../shaders/trace/splitFrame";
import { translateFragmentShader } from "./glsl/translate";

describe("splitTraceShaderWithStats", () => {
  const outputs = Object.fromEntries(SPLIT_PASSES.map((pass) => [pass, translateFragmentShader(splitTraceShaderWithStats(pass)).outputCount]));

  test("has a second output only for the view's distance and effects and for the statistics", () => {
    expect(outputs).toEqual({ hit: 1, ground: 1, water: 1, globe: 1, air: 2, mirror: 1, picture: 2 });
  });
});
