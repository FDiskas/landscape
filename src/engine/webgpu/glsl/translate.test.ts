import { describe, expect, test } from "bun:test";
import { FINISH } from "../../shaders/finish";
import { HANDOVER, TEMPORAL } from "../../shaders/temporal";
import { traceShaderWithStats } from "../../shaders/trace";
import { PACK_TILE } from "../../shaders/vr";
import { translateFragmentShader } from "./translate";

const HEADER = "precision highp float;\nout vec4 frag;\n";
/** Textures one shader stage may read on every WebGPU device. */
const TEXTURES_PER_STAGE = 16;

function translated(body: string): string {
  return translateFragmentShader(HEADER + body).code;
}

describe("translateFragmentShader", () => {
  test("lays uniforms out by WGSL alignment rules", () => {
    const shader = translateFragmentShader(
      `${HEADER}uniform float a; uniform vec3 b; uniform float c; uniform vec2 d;\nvoid main(){frag=vec4(b*a*c,d.x);}`,
    );
    const offsets = Object.fromEntries(shader.uniforms.map(({ name, offset }) => [name, offset]));
    expect(offsets).toEqual({ a: 0, b: 16, c: 28, d: 32 });
    expect(shader.uniformByteLength % 16).toBe(0);
  });

  test("gives an array of vec4 room for each element", () => {
    const shader = translateFragmentShader(`${HEADER}uniform vec4 list[3]; uniform float after;\nvoid main(){frag=list[int(after)];}`);
    expect(shader.uniforms.find(({ name }) => name === "after")!.offset).toBe(48);
  });

  test("passes inout arguments by pointer", () => {
    expect(translated("void grow(inout float x){x*=2.;}\nvoid main(){float a=1.;grow(a);frag=vec4(a);}")).toContain("ptr<function");
  });

  test("gives overloads their own names", () => {
    const code = translated("float f(float x){return x;}\nfloat f(vec2 x){return x.x;}\nvoid main(){frag=vec4(f(1.)+f(vec2(1)));}");
    const names = [...code.matchAll(/fn (f(?:_\w+)?)\(/g)].map((match) => match[1]);
    expect(new Set(names).size).toBe(2);
  });

  test("leaves out functions and uniforms that main never reaches", () => {
    const shader = translateFragmentShader(`${HEADER}uniform float unused;\nfloat idle(){return unused;}\nvoid main(){frag=vec4(1);}`);
    expect(shader.uniforms).toEqual([]);
    expect(shader.code).not.toContain("idle");
  });

  test("keeps several outputs in the order of their locations", () => {
    const shader = translateFragmentShader(
      "precision highp float;\nlayout(location=0) out vec4 light;\nlayout(location=1) out vec4 track;\nvoid main(){light=vec4(1);track=vec4(0);}",
    );
    expect(shader.outputCount).toBe(2);
  });

  test("follows preprocessor conditions", () => {
    expect(translated("#define FAST\nvoid main(){\n#ifdef FAST\nfrag=vec4(.25);\n#else\nfrag=vec4(.75);\n#endif\n}")).not.toContain("0.75");
  });

  test("spares a view from space the shader of the ground", () => {
    const planet = translateFragmentShader(traceShaderWithStats("solid", "planet"));
    expect(planet.code).toContain("fn renderOrbitalView");
    expect(planet.code).not.toContain("fn traceTerrain");
    expect(planet.code.length).toBeLessThan(translateFragmentShader(traceShaderWithStats("solid")).code.length / 2);
  });

  test("keeps the parts that take a browser long out of a draft", () => {
    const draft = translateFragmentShader(traceShaderWithStats("solid", "draft"));
    expect(draft.code).toContain("fn traceTerrain");
    for (const slow of ["traceLowClouds", "shadeTerrain", "shadeWater", "renderOrbitalView"]) expect(draft.code).not.toContain(`fn ${slow}`);
    expect(draft.code.length).toBeLessThan(translateFragmentShader(traceShaderWithStats("solid")).code.length / 2);
  });

  test("translates the shaders of the WebGPU engine within its texture limit", () => {
    const shaders = [traceShaderWithStats("solid"), traceShaderWithStats("volume"), traceShaderWithStats("solid", "planet"), traceShaderWithStats("solid", "draft"), TEMPORAL, HANDOVER, FINISH, PACK_TILE].map(translateFragmentShader);
    for (const shader of shaders) expect(shader.textures.length).toBeLessThanOrEqual(TEXTURES_PER_STAGE);
  });
});
