import { describe, expect, test } from "bun:test";
import { BAKE_NOISE_VOLUME } from "../shaders/bake";
import { COMMON } from "../shaders/common";
import { CpuShader } from "./cpuShader";
import { noiseTexel } from "./noiseVolume";
import { latticeOf } from "./texelLattice";
import type { Value } from "./values";

function run(body: string, returns = "float", outside = ""): Value {
  return new CpuShader(`${outside}\n${returns} f(){${body}}`).call("f", []);
}

describe("GLSL on the CPU", () => {
  test.each([
    ["whole numbers divide without a rest", "int a=-7;return a/2;", "int", -3],
    ["unsigned numbers wrap", "uint a=4294967295u;return a*a+3u;", "uint", 4],
    ["a unary minus keeps the type", "uint a=1u;return -a;", "uint", 4294967295],
    ["hexadecimal numbers that end in f", "return 0xffu;", "uint", 255],
    ["conversion cuts toward zero", "return int(-1.7);", "int", -1],
    ["swizzles read and write", "vec3 v=vec3(1,2,3);v.zx=v.xy;return v;", "vec3", [2, 2, 1]],
    ["a copy does not change with its original", "vec2 a=vec2(1);vec2 b=a;a.x=5.;return b;", "vec2", [1, 1]],
    ["matrices hold columns", "return mat2(1.,2.,3.,4.)*vec2(1,10);", "vec2", [31, 42]],
    ["a scalar meets each component", "return max(vec2(-1,3)*2.,0.);", "vec2", [0, 6]],
    ["loops skip and end", "int n=0;for(int i=0;i<9;i++){if(i==2)continue;if(i>4)break;n+=i;}return n;", "int", 8],
    ["a return leaves the loop", "for(int i=0;;i++){if(i>3)return i;}return -1;", "int", 4],
    ["an increment gives the value before it", "int i=4;int before=i++;return before*10+i;", "int", 45],
    ["arrays are written by place", "float a[3];a[1]=2.;return a[0]+a[1];", "float", 2],
  ] as [string, string, string, Value][])("%s", (_, body, returns, expected) => {
    expect(run(body, returns)).toEqual(expected);
  });

  test("parameters hand values back, also into a member of a struct", () => {
    const outside = "struct S{vec2 at;float n;};void grow(inout float x){x*=3.;}";
    expect(run("S s=S(vec2(1,2),4.);grow(s.at.y);return s.at.y+s.n;", "float", outside)).toBe(10);
  });

  test("the right overload is chosen by type", () => {
    expect(run("return g(ivec2(1));", "float", "float g(vec2 a){return 1.;}float g(ivec2 a){return 2.;}")).toBe(2);
  });

  test("module variables start afresh in each call", () => {
    const shader = new CpuShader("float n=1.;float f(){n+=1.;return n;}");
    shader.call("f", []);
    expect(shader.call("f", [])).toBe(2);
  });

  test("a missing input is named", () => {
    expect(() => run("return depth;", "float", "uniform float depth;")).toThrow("depth");
  });

  test("textures repeat and filter between texels", () => {
    const shader = new CpuShader("uniform sampler2D t;vec4 f(float x){return textureLod(t,vec2(x,.25),0.);}");
    shader.bind({ t: latticeOf(new Float32Array([0, 8, 0, 8]), { size: 2, channels: 1 }) });
    expect(shader.call("f", [1.375])).toEqual([2, 0, 0, 0]);
  });

  test("a coarser level holds the mean of its texels", () => {
    expect(latticeOf(new Float32Array([1, 2, 3, 6]), { size: 2, channels: 1 }).texel([0, 0], 1)[0]).toBe(3);
  });

  test("cells hash as in the shaders, also left of the origin", () => {
    const hash = new CpuShader(COMMON).call("hashCell", [[-3, 7, 41], 659]) as number[];
    expect(hash.every((share) => share >= 0 && share <= 1)).toBe(true);
  });
});

test("the noise volume holds what the GPU bakes into it", () => {
  const bake = new CpuShader(BAKE_NOISE_VOLUME);
  for (const [x, y, z] of [[0, 0, 0], [127, 3, 64], [41, 90, 17]] as const) {
    bake.bind({ layer: z, volumeSize: 128 });
    const baked = bake.drawPixel([x, y], "frag") as number[];
    noiseTexel([x, y, z]).forEach((value, channel) => expect(value).toBeCloseTo(baked[channel]!, 6));
  }
});
