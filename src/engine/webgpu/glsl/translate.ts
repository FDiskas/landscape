import { FunctionEmitter, safeName, samplerReference, type FunctionSignature, type ModuleScope, type NamedValue } from "./functionEmitter";
import { parseGlsl } from "./parser";
import type { GlobalDeclaration, ShaderItem, StructDefinition } from "./syntax";
import { isSampler, layoutUniforms, textureDimension, wgslType, type UniformDeclaration, type UniformField } from "./wgslTypes";

export interface TextureBinding {
  readonly name: string;
  readonly dimension: GPUTextureViewDimension;
  /** Holds whole numbers, which a shader reads without a sampler. */
  readonly isInteger: boolean;
  readonly binding: number;
  /** Binding of the sampler; absent when the shader only fetches texels. */
  readonly samplerBinding?: number;
}

export interface TranslatedShader {
  readonly code: string;
  readonly uniforms: readonly UniformField[];
  readonly uniformByteLength: number;
  readonly textures: readonly TextureBinding[];
  readonly outputCount: number;
}

export const FRAGMENT_ENTRY = "fragmentMain";
const FRAGMENT_COORDINATE = "gl_FragCoord";
const ENTRY_FUNCTION = "main";

interface ModuleDefinition {
  readonly code: string;
  readonly references: ReadonlySet<string>;
}

/** Collects a shader's module-scope definitions, then keeps only those its entry point reaches. */
class ShaderModule implements ModuleScope {
  private readonly globals = new Map<string, NamedValue>();
  private readonly structs = new Map<string, StructDefinition>();
  private readonly functions = new Map<string, FunctionSignature[]>();
  private readonly definitions = new Map<string, ModuleDefinition>();
  private readonly uniforms: UniformDeclaration[] = [];
  private readonly outputs: { readonly name: string; readonly type: string; readonly location: number }[] = [];

  constructor(items: readonly ShaderItem[]) {
    this.definePrivate(FRAGMENT_COORDINATE, "vec4");
    for (const item of items) if (item.kind === "function") this.registerFunction({ definition: item, wgslName: "" });
    for (const item of items) {
      if (item.kind === "struct") this.defineStruct(item);
      if (item.kind === "global") this.defineGlobal(item);
    }
    for (const signature of [...this.functions.values()].flat()) {
      this.definitions.set(signature.wgslName, new FunctionEmitter(this).emitFunction(signature));
    }
  }

  lookup(name: string): NamedValue | undefined {
    return this.globals.get(name);
  }

  overloads(name: string): readonly FunctionSignature[] {
    return this.functions.get(name) ?? [];
  }

  isStruct(name: string): boolean {
    return this.structs.has(name);
  }

  memberType(struct: string, member: string): string {
    const found = this.structs.get(struct)?.members.find(({ name }) => name === member);
    if (!found) throw new Error(`${struct} has no member ${member}`);
    return found.type;
  }

  addHelper(name: string, code: string): void {
    this.definitions.set(name, { code, references: new Set() });
  }

  translate(): TranslatedShader {
    const reached = this.reachableFrom(safeName(ENTRY_FUNCTION));
    const { fields, byteLength } = layoutUniforms(this.uniforms.filter(({ name, type }) => !isSampler(type) && reached.has(uniformKey(name))));
    const textures = this.bindTextures(reached);
    const members = fields.map(({ name, type, arraySize }) => {
      const element = type === "bool" ? "u32" : wgslType(type);
      return `${safeName(name)}: ${arraySize ? `array<${element}, ${arraySize}>` : element},`;
    });
    const code = [
      fields.length > 0 ? `struct Uniforms {\n${members.join("\n")}\n}\n@group(0) @binding(0) var<uniform> U: Uniforms;` : "",
      ...textures.map((texture) => this.textureDeclaration(texture)),
      ...[...this.definitions].filter(([name]) => reached.has(name)).map(([, definition]) => definition.code),
      this.fragmentEntry(),
    ].join("\n");
    return { code, uniforms: fields, uniformByteLength: byteLength, textures, outputCount: this.outputs.length };
  }

  private registerFunction({ definition }: FunctionSignature): void {
    const overloads = this.functions.get(definition.name) ?? [];
    const suffix = overloads.length === 0 ? "" : `_overload${overloads.length}`;
    overloads.push({ definition, wgslName: safeName(definition.name) + suffix });
    this.functions.set(definition.name, overloads);
  }

  private defineStruct(struct: StructDefinition): void {
    this.structs.set(struct.name, struct);
    const members = struct.members.map(({ name, type }) => `${safeName(name)}: ${wgslType(type)},`);
    const references = new Set(struct.members.map(({ type }) => type).filter((type) => this.structs.has(type)));
    this.definitions.set(struct.name, { code: `struct ${struct.name} { ${members.join(" ")} }`, references });
  }

  private defineGlobal({ storage, declaration, location }: GlobalDeclaration): void {
    const { type, items } = declaration;
    for (const { name, arraySize, initializer } of items) {
      if (storage === "uniform") {
        const size = arraySize && new FunctionEmitter(this).emitConstant(arraySize).code;
        this.uniforms.push({ name, type, arraySize: size ? parseInt(size, 10) : undefined });
        this.globals.set(name, { ...uniformValue(name, type), arraySize: size });
      } else if (storage === "const") {
        const size = arraySize && new FunctionEmitter(this).emitConstant(arraySize).code;
        const value = new FunctionEmitter(this).emitConstant(initializer!);
        const local = safeName(name);
        const spelled = size === undefined ? wgslType(type) : `array<${wgslType(type)}, ${size}>`;
        this.definitions.set(local, { code: `const ${local}: ${spelled} = ${value.code};`, references: value.references });
        this.globals.set(name, { type, arraySize: size, code: local, constant: true, reference: local });
      } else {
        this.definePrivate(name, type);
        if (storage === "out") this.outputs.push({ name, type, location });
      }
    }
  }

  private definePrivate(name: string, type: string): void {
    const local = safeName(name);
    this.definitions.set(local, { code: `var<private> ${local}: ${wgslType(type)};`, references: new Set() });
    this.globals.set(name, { type, code: local, reference: local });
  }

  private reachableFrom(entry: string): ReadonlySet<string> {
    const reached = new Set<string>([FRAGMENT_COORDINATE, ...this.outputs.map(({ name }) => safeName(name))]);
    const pending = [entry];
    while (pending.length > 0) {
      const name = pending.pop()!;
      if (reached.has(name)) continue;
      reached.add(name);
      pending.push(...(this.definitions.get(name)?.references ?? []));
    }
    return reached;
  }

  /** Binding 0 is the uniform block; every texture takes the next free slots. */
  private bindTextures(reached: ReadonlySet<string>): TextureBinding[] {
    let next = 1;
    const bindings: TextureBinding[] = [];
    for (const { name, type } of this.uniforms) {
      if (!isSampler(type) || !reached.has(uniformKey(name))) continue;
      const binding = next++;
      const samplerBinding = reached.has(samplerReference(safeName(name))) ? next++ : undefined;
      bindings.push({ name, dimension: textureDimension(type), isInteger: type === "usampler2D", binding, samplerBinding });
    }
    return bindings;
  }

  private textureDeclaration({ name, binding, samplerBinding }: TextureBinding): string {
    const { type, code } = this.globals.get(name)!;
    const texture = `@group(0) @binding(${binding}) var ${code}: ${wgslType(type)};`;
    if (samplerBinding === undefined) return texture;
    return `${texture}\n@group(0) @binding(${samplerBinding}) var ${samplerReference(code)}: sampler;`;
  }

  private fragmentEntry(): string {
    const members = this.outputs.map(({ name, type, location }) => `@location(${location}) ${safeName(name)}: ${wgslType(type)},`);
    return [
      `struct FragmentOutput { ${members.join(" ")} }`,
      `@fragment fn ${FRAGMENT_ENTRY}(@builtin(position) position: vec4<f32>) -> FragmentOutput {`,
      `${FRAGMENT_COORDINATE} = position;`,
      `${safeName(ENTRY_FUNCTION)}();`,
      `return FragmentOutput(${this.outputs.map(({ name }) => safeName(name)).join(", ")});`,
      "}",
    ].join("\n");
  }
}

function uniformKey(name: string): string {
  return `uniform ${name}`;
}

function uniformValue(name: string, type: string): NamedValue {
  const local = safeName(name);
  if (isSampler(type)) return { type, code: local, reference: uniformKey(name) };
  return { type, code: type === "bool" ? `(U.${local} != 0u)` : `U.${local}`, reference: uniformKey(name) };
}

/** Translates a GLSL ES 3.00 fragment shader of this project into a WGSL module with its binding layout. */
export function translateFragmentShader(source: string): TranslatedShader {
  return new ShaderModule(parseGlsl(source)).translate();
}
