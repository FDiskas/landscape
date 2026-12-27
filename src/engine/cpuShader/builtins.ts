import { componentCount, componentType, vectorOf } from "../webgpu/glsl/wgslTypes";
import type { TexelLattice } from "./texelLattice";
import { dot, eachComponent, pairComponents, type Value } from "./values";

export interface Builtin {
  readonly returns: (argumentTypes: readonly string[]) => string;
  readonly run: (args: readonly Value[]) => Value;
}

const clamp = (x: number, low: number, high: number) => Math.min(Math.max(x, low), high);
const smoothstep = (from: number, to: number, x: number) => {
  const share = clamp((x - from) / (to - from), 0, 1);
  return share * share * (3 - 2 * share);
};
/** Rounds halves to the even neighbour, as graphics drivers do. */
const round = (x: number) => {
  const nearest = Math.round(x);
  return nearest - x === 0.5 && nearest % 2 !== 0 ? nearest - 1 : nearest;
};

const COMPONENT_FUNCTIONS: Readonly<Record<string, (...components: number[]) => number>> = {
  abs: Math.abs,
  acos: Math.acos,
  asin: Math.asin,
  atan: (y, x) => (x === undefined ? Math.atan(y!) : Math.atan2(y!, x)),
  ceil: Math.ceil,
  clamp: (x, low, high) => clamp(x!, low!, high!),
  cos: Math.cos,
  exp: Math.exp,
  exp2: (x) => 2 ** x!,
  floor: Math.floor,
  fract: (x) => x! - Math.floor(x!),
  inversesqrt: (x) => 1 / Math.sqrt(x!),
  log: Math.log,
  log2: Math.log2,
  max: Math.max,
  min: Math.min,
  mix: (a, b, share) => a! + (b! - a!) * share!,
  mod: (x, y) => x! - y! * Math.floor(x! / y!),
  pow: Math.pow,
  round: (x) => round(x!),
  sign: Math.sign,
  sin: Math.sin,
  smoothstep: (from, to, x) => smoothstep(from!, to!, x!),
  sqrt: Math.sqrt,
  step: (edge, x) => (x! < edge! ? 0 : 1),
  tan: Math.tan,
};

const longestType = (types: readonly string[]) => types.reduce((longest, type) => (componentCount(type) > componentCount(longest) ? type : longest));
const textureEdges = (sampler: string) => (sampler === "sampler3D" ? 3 : 2);
const difference = (a: Value, b: Value) => pairComponents((x, y) => x - y, a, b);
const length = (vector: Value) => Math.sqrt(dot(vector, vector));

const BUILTINS = new Map<string, Builtin>([
  ...Object.entries(COMPONENT_FUNCTIONS).map(([name, apply]) => [name, { returns: longestType, run: (args) => eachComponent(apply, args) }] as [string, Builtin]),
  ["dot", { returns: () => "float", run: ([a, b]) => dot(a!, b!) }],
  ["length", { returns: () => "float", run: ([vector]) => length(vector!) }],
  ["distance", { returns: () => "float", run: ([a, b]) => length(difference(a!, b!)) }],
  ["normalize", { returns: longestType, run: ([vector]) => pairComponents((x, size) => x / size, vector!, length(vector!)) }],
  ["textureLod", { returns: () => "vec4", run: ([texture, place, lod]) => (texture as TexelLattice).sample(place as number[], lod as number) }],
  ["texelFetch", { returns: () => "vec4", run: ([texture, cell, level]) => (texture as TexelLattice).texel(cell as number[], level as number) }],
  ["textureSize", { returns: ([sampler]) => `ivec${textureEdges(sampler!)}`, run: ([texture, level]) => (texture as TexelLattice).sizeAt(level as number) }],
]);

type Operator = (a: number, b: number) => number;
const SHARED_OPERATORS: Readonly<Record<string, Operator>> = { "+": (a, b) => a + b, "-": (a, b) => a - b };
const FLOAT_OPERATORS: Readonly<Record<string, Operator>> = { ...SHARED_OPERATORS, "*": (a, b) => a * b, "/": (a, b) => a / b };
const INTEGER_OPERATORS: Readonly<Record<string, Operator>> = {
  ...SHARED_OPERATORS,
  "*": Math.imul,
  "/": (a, b) => Math.trunc(a / b),
  "%": (a, b) => a % b,
  "&": (a, b) => a & b,
  "|": (a, b) => a | b,
  "^": (a, b) => a ^ b,
  "<<": (a, b) => a << b,
};
const wrapped = (operators: Readonly<Record<string, Operator>>, wrap: (x: number) => number) =>
  Object.fromEntries(Object.entries(operators).map(([name, apply]) => [name, (a: number, b: number) => wrap(apply(a, b))]));
const toInt = (x: number) => x | 0;
const toUint = (x: number) => x >>> 0;
const ARITHMETIC: Readonly<Record<string, Readonly<Record<string, Operator>>>> = {
  // Far from the origin of its noise a shader sees places rounded to centimetres, and draws the rock accordingly.
  float: wrapped(FLOAT_OPERATORS, Math.fround),
  int: wrapped({ ...INTEGER_OPERATORS, ">>": (a, b) => a >> b }, toInt),
  uint: wrapped({ ...INTEGER_OPERATORS, ">>": (a, b) => a >>> b }, toUint),
};

export function findBuiltin(name: string): Builtin | undefined {
  return BUILTINS.get(name);
}

/** The arithmetic of an operator on scalars of a type, with the overflow that the graphics card gives it. */
export function arithmetic(operator: string, component: string): Operator {
  const apply = ARITHMETIC[component]?.[operator];
  if (!apply) throw new Error(`No ${operator} for ${component}`);
  return apply;
}

const CONVERSIONS: Readonly<Record<string, (x: number | boolean) => number | boolean>> = {
  float: Number,
  int: (x) => Math.trunc(Number(x)) | 0,
  uint: (x) => Math.trunc(Number(x)) >>> 0,
  bool: Boolean,
};

/** `vec3(a, b)`, `float(x)` and the like: takes the components of all arguments in turn. */
export function constructVector(type: string, args: readonly Value[]): Value {
  const count = componentCount(type);
  const convert = CONVERSIONS[componentType(type)]!;
  const components = (args.flat() as (number | boolean)[]).map(convert);
  if (count === 1) return components[0]!;
  return components.length === 1 ? new Array<number | boolean>(count).fill(components[0]!) : components.slice(0, count);
}

/** Matrix times vector; both lists hold column after column. */
export function transform(matrix: Value, vector: Value): Value {
  const columns = matrix as readonly number[];
  const factors = vector as readonly number[];
  const size = factors.length;
  return factors.map((_, row) => factors.reduce((sum, factor, column) => sum + columns[column * size + row]! * factor, 0));
}

export const columnType = (matrixEdge: number): string => vectorOf("float", matrixEdge);
