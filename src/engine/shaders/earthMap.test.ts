import { expect, test } from "bun:test";
import { BAKE_TERRAIN } from "./bake";
import { EARTH_MAP } from "./earthMap";
import { GLOBE } from "./trace/globe";

/** Direct3D's asin and atan are hundreds of metres off on the ground, so WebGL there would bake another coast than WebGPU. */
test.each([
  ["Earth map", EARTH_MAP],
  ["terrain bake", BAKE_TERRAIN],
  ["globe", GLOBE],
])("the %s finds places on the Earth without the driver's inverse trigonometry", (_, glsl) => {
  const code = glsl.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, "");
  expect(code).not.toMatch(/\b(asin|acos|atan)\(/);
});
