/** GLSL type names mapped to WGSL, with the few facts the translator needs about each. */

export type SamplerType = "sampler2D" | "usampler2D" | "sampler3D" | "samplerCube" | "sampler2DArray";

const SCALAR_WGSL: Readonly<Record<string, string>> = { float: "f32", int: "i32", uint: "u32", bool: "bool" };
const VECTOR = /^([biu]?)vec([234])$/;
const VECTOR_COMPONENT: Readonly<Record<string, string>> = { "": "float", i: "int", u: "uint", b: "bool" };
const VECTOR_PREFIX: Readonly<Record<string, string>> = { float: "", int: "i", uint: "u", bool: "b" };
const MATRIX = /^mat([234])$/;
const TEXTURE_WGSL: Readonly<Record<SamplerType, string>> = {
  sampler2D: "texture_2d<f32>",
  usampler2D: "texture_2d<u32>",
  sampler3D: "texture_3d<f32>",
  samplerCube: "texture_cube<f32>",
  sampler2DArray: "texture_2d_array<f32>",
};
const TEXTURE_DIMENSION: Readonly<Record<SamplerType, GPUTextureViewDimension>> = {
  sampler2D: "2d",
  usampler2D: "2d",
  sampler3D: "3d",
  samplerCube: "cube",
  sampler2DArray: "2d-array",
};

export function isSampler(type: string): type is SamplerType {
  return type in TEXTURE_WGSL;
}

export function textureDimension(type: SamplerType): GPUTextureViewDimension {
  return TEXTURE_DIMENSION[type];
}

/** Number of components of a scalar or vector; zero for anything else. */
export function componentCount(type: string): number {
  if (type in SCALAR_WGSL) return 1;
  return Number(type.match(VECTOR)?.[2] ?? 0);
}

export function componentType(type: string): string {
  const vector = type.match(VECTOR);
  return vector ? VECTOR_COMPONENT[vector[1] ?? ""]! : type;
}

export function vectorOf(component: string, count: number): string {
  return count === 1 ? component : `${VECTOR_PREFIX[component] ?? ""}vec${count}`;
}

export function isMatrix(type: string): boolean {
  return MATRIX.test(type);
}

export function matrixSize(type: string): number {
  return Number(type.match(MATRIX)?.[1] ?? 0);
}

export function isBuiltInType(type: string): boolean {
  return componentCount(type) > 0 || isMatrix(type);
}

/** WGSL spelling of a GLSL type; struct names pass through. */
export function wgslType(type: string): string {
  if (isSampler(type)) return TEXTURE_WGSL[type];
  const scalar = SCALAR_WGSL[type];
  if (scalar) return scalar;
  const count = componentCount(type);
  if (count > 1) return `vec${count}<${SCALAR_WGSL[componentType(type)]}>`;
  const size = matrixSize(type);
  return size > 0 ? `mat${size}x${size}<f32>` : type;
}

export interface UniformField {
  readonly name: string;
  readonly type: string;
  /** Byte offset inside the uniform buffer. */
  readonly offset: number;
  /** Number of elements when it is an array. */
  readonly arraySize?: number;
}

export interface UniformDeclaration {
  readonly name: string;
  readonly type: string;
  readonly arraySize?: number;
}

/** WGSL pads the elements of any other uniform array, so only these arrays are packed like in GLSL. */
const ARRAY_ELEMENT = "vec4";

const SCALAR_BYTES = 4;
const UNIFORM_BLOCK_ALIGNMENT = 16;

/** Lays uniforms out by the WGSL uniform address-space rules (scalars, vectors and arrays of vec4). */
export function layoutUniforms(uniforms: readonly UniformDeclaration[]): {
  readonly fields: readonly UniformField[];
  readonly byteLength: number;
} {
  let cursor = 0;
  const fields = uniforms.map(({ name, type, arraySize }) => {
    const count = componentCount(type);
    if (count === 0 || (arraySize && type !== ARRAY_ELEMENT)) throw new Error(`Uniform ${name} has unsupported type ${type}`);
    const alignment = (count === 3 ? 4 : count) * SCALAR_BYTES;
    const offset = Math.ceil(cursor / alignment) * alignment;
    cursor = offset + count * (arraySize ?? 1) * SCALAR_BYTES;
    return { name, type, offset, arraySize };
  });
  return { fields, byteLength: Math.max(1, Math.ceil(cursor / UNIFORM_BLOCK_ALIGNMENT)) * UNIFORM_BLOCK_ALIGNMENT };
}
