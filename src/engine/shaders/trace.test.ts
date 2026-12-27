import { describe, expect, test } from "bun:test";
import { CLOUD_SHADOW_PASS, SHORE_PASS, WAVE_PASS, traceShader } from "./trace";
import { CLOUDS } from "./trace/clouds";

/** Names that the shader gives to more than one constant. WebGL 2 refuses them; WebGPU silently takes one. */
function repeatedConstants(source: string): string[] {
  const always = source.replace(/#else[\s\S]*?#endif/g, "");
  const names = [...always.matchAll(/^const \w+ ([^;]+);/gm)].flatMap(([, list]) =>
    [...list!.replace(/\([^()]*(\([^()]*\)[^()]*)*\)/g, "").matchAll(/(\w+)(?:\[\w*\])?\s*=/g)].map(([, name]) => name!),
  );
  return names.filter((name, index) => names.indexOf(name) !== index);
}

const RESERVED_WORDS =
  "flat|smooth|centroid|sample|patch|resource|common|partition|active|filter|input|output|half|fixed|using|union|cast|template|this|coherent|volatile|restrict|readonly|writeonly|noperspective|asm|class|enum|typedef|goto|inline|public|static|extern|external|interface|long|short|double|unsigned|superp|sizeof|namespace";

/** Variables and parameters whose name GLSL ES 3.00 keeps for itself. WebGL 2 refuses them; the WGSL translator lets them pass. */
function reservedNames(source: string): string[] {
  const declared = new RegExp(`\\b(?:float|int|uint|bool|[iub]?vec[234]|mat[234]) (${RESERVED_WORDS})\\b`, "g");
  return [...source.matchAll(declared)].map(([, name]) => name!);
}

describe("camera shader", () => {
  test("gives no variable a reserved name", () => {
    for (const shader of [traceShader("solid"), CLOUD_SHADOW_PASS, SHORE_PASS, WAVE_PASS]) expect(reservedNames(shader)).toEqual([]);
  });

  test("names every constant once", () => {
    for (const shader of [traceShader("solid"), CLOUD_SHADOW_PASS, SHORE_PASS, WAVE_PASS]) expect(repeatedConstants(shader)).toEqual([]);
  });
});

test("clouds do not follow the axes of the view, which move along with a flight", () => {
  expect(CLOUDS).not.toMatch(/earth(East|Up|North)/);
});
