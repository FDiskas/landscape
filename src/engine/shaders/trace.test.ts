import { describe, expect, test } from "bun:test";
import { CLOUD_SHADOW_PASS, traceShader } from "./trace";
import { CLOUDS } from "./trace/clouds";

/** Names that the shader gives to more than one constant. WebGL 2 refuses them; WebGPU silently takes one. */
function repeatedConstants(source: string): string[] {
  const always = source.replace(/#else[\s\S]*?#endif/g, "");
  const names = [...always.matchAll(/^const \w+ ([^;]+);/gm)].flatMap(([, list]) =>
    [...list!.replace(/\([^()]*(\([^()]*\)[^()]*)*\)/g, "").matchAll(/(\w+)(?:\[\w*\])?\s*=/g)].map(([, name]) => name!),
  );
  return names.filter((name, index) => names.indexOf(name) !== index);
}

describe("camera shader", () => {
  test("names every constant once", () => {
    expect(repeatedConstants(traceShader("solid"))).toEqual([]);
    expect(repeatedConstants(CLOUD_SHADOW_PASS)).toEqual([]);
  });
});

test("clouds do not follow the axes of the view, which move along with a flight", () => {
  expect(CLOUDS).not.toMatch(/earth(East|Up|North)/);
});
