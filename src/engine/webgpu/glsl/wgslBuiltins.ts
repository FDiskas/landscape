import { componentCount, componentType, vectorOf, wgslType } from "./wgslTypes";

/** GLSL built-ins whose WGSL twin takes the same arguments once every one has the widest argument's type. */
const SAME_SHAPE: Readonly<Record<string, string>> = {
  abs: "abs", acos: "acos", asin: "asin", ceil: "ceil", clamp: "clamp", cos: "cos", exp: "exp", exp2: "exp2",
  floor: "floor", fract: "fract", inversesqrt: "inverseSqrt", log: "log", log2: "log2", max: "max", min: "min",
  pow: "pow", radians: "radians", round: "round", sign: "sign", sin: "sin", sqrt: "sqrt", step: "step",
  tan: "tan", tanh: "tanh", trunc: "trunc", normalize: "normalize", reflect: "reflect", cross: "cross",
};
/** Built-ins that store numbers in whole ones, or read them back: the WGSL twin and the type of the result. */
const PACKING: Readonly<Record<string, { readonly twin: string; readonly type: string }>> = {
  packHalf2x16: { twin: "pack2x16float", type: "uint" },
  unpackHalf2x16: { twin: "unpack2x16float", type: "vec2" },
  packSnorm2x16: { twin: "pack2x16snorm", type: "uint" },
  unpackSnorm2x16: { twin: "unpack2x16snorm", type: "vec2" },
  floatBitsToUint: { twin: "bitcast<u32>", type: "uint" },
  uintBitsToFloat: { twin: "bitcast<f32>", type: "float" },
};
const SCALAR_RESULT = new Set(["dot", "length", "distance"]);
const COMPARISONS: Readonly<Record<string, string>> = {
  lessThan: "<", lessThanEqual: "<=", greaterThan: ">", greaterThanEqual: ">=", equal: "==", notEqual: "!=",
};

/** GLSL functions that WGSL lacks or defines more strictly, written per operand type. */
const HELPERS: Readonly<Record<string, (type: string) => string>> = {
  // WGSL's % truncates toward zero; GLSL's mod floors.
  mod: (type) => `fn glsl_mod_NAME(x: ${type}, y: ${type}) -> ${type} { return x - y * floor(x / y); }`,
  // WGSL's smoothstep rejects descending edges, which the shaders use for falling ramps.
  smoothstep: (type) =>
    `fn glsl_smoothstep_NAME(a: ${type}, b: ${type}, x: ${type}) -> ${type} { ` +
    `let t = clamp((x - a) / (b - a), ${type}(0.0), ${type}(1.0)); return t * t * (3.0 - 2.0 * t); }`,
};

export interface BuiltinArgument {
  readonly code: string;
  readonly type: string;
}

export interface BuiltinCall {
  readonly code: string;
  readonly type: string;
  /** Module-scope helper this call needs. */
  readonly helper?: { readonly name: string; readonly code: string };
}

function splat(argument: BuiltinArgument, type: string): string {
  return argument.type === type ? argument.code : `${wgslType(type)}(${argument.code})`;
}

function widest(args: readonly BuiltinArgument[]): string {
  return args.reduce((best, { type }) => (componentCount(type) > componentCount(best) ? type : best), args[0]!.type);
}

/** Translates a non-texture GLSL built-in; null when the name is not one. */
export function translateBuiltin(name: string, args: readonly BuiltinArgument[]): BuiltinCall | null {
  const codes = args.map((argument) => argument.code);
  if (SCALAR_RESULT.has(name)) return { code: `${name}(${codes.join(", ")})`, type: componentType(args[0]!.type) };
  const packing = PACKING[name];
  if (packing) return { code: `${packing.twin}(${codes[0]})`, type: packing.type };
  const comparison = COMPARISONS[name];
  if (comparison) return { code: `(${codes.join(` ${comparison} `)})`, type: vectorOf("bool", componentCount(args[0]!.type)) };
  if (name === "any" || name === "all") return { code: `${name}(${codes[0]})`, type: "bool" };
  if (name === "not") return { code: `(!${codes[0]})`, type: args[0]!.type };
  if (name === "transpose") return { code: `transpose(${codes[0]})`, type: args[0]!.type };
  if (name === "refract") return { code: `refract(${codes.join(", ")})`, type: args[0]!.type };
  if (name === "mix") return translateMix(args);

  const shape = args.length > 0 ? widest(args) : "float";
  const widened = args.map((argument) => splat(argument, shape)).join(", ");
  if (name === "atan") return { code: `${args.length === 2 ? "atan2" : "atan"}(${widened})`, type: shape };
  const helper = HELPERS[name];
  if (helper) {
    const helperName = `glsl_${name}_${shape}`;
    return {
      code: `${helperName}(${widened})`,
      type: shape,
      helper: { name: helperName, code: helper(wgslType(shape)).replace("NAME", shape) },
    };
  }
  const twin = SAME_SHAPE[name];
  return twin ? { code: `${twin}(${widened})`, type: shape } : null;
}

/** `mix` keeps a scalar blend factor scalar, and picks by component for a boolean one. */
function translateMix(args: readonly BuiltinArgument[]): BuiltinCall {
  const [from, to, blend] = args as [BuiltinArgument, BuiltinArgument, BuiltinArgument];
  const type = from.type;
  if (componentType(blend.type) === "bool") return { code: `select(${from.code}, ${to.code}, ${blend.code})`, type };
  return { code: `mix(${from.code}, ${to.code}, ${blend.code})`, type };
}
