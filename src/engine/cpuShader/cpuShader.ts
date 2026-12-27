import { parseGlsl } from "../webgpu/glsl/parser";
import type { Declaration, FunctionDefinition, GlobalDeclaration, StructDefinition } from "../webgpu/glsl/syntax";
import { componentCount, isMatrix, isSampler, matrixSize } from "../webgpu/glsl/wgslTypes";
import { FunctionCompiler, type CompiledFunction, type ProgramScope, type Reference } from "./functionCompiler";
import type { Value } from "./values";

const FRAGMENT_COORDINATE = "gl_FragCoord";
const PIXEL_MIDDLE = 0.5;

/** What a shader reads from outside: numbers, vectors and textures by the names of its uniforms. */
export type ShaderInputs = Readonly<Record<string, unknown>>;

/**
 * Runs a GLSL shader of this project on the CPU, for the few places where the page has to know at once what the graphics
 * card will compute. It works out one point, slowly. A function is compiled when it is first called, so what the CPU
 * cannot do (derivatives, cube maps) matters only where it is reached.
 */
export class CpuShader implements ProgramScope {
  private readonly structs = new Map<string, StructDefinition>();
  private readonly functions = new Map<string, CompiledFunction[]>();
  private readonly constants = new Map<string, Reference>();
  private readonly uniformTypes = new Map<string, string>();
  private readonly variableTypes = new Map<string, string>([[FRAGMENT_COORDINATE, "vec4"]]);
  private readonly initial = new Map<string, Value>([[FRAGMENT_COORDINATE, [0, 0, 0, 1]]]);
  private variables = new Map<string, Value>();
  private inputs: ShaderInputs = {};

  constructor(glsl: string) {
    for (const item of parseGlsl(glsl)) {
      if (item.kind === "struct") this.structs.set(item.name, item);
      else if (item.kind === "function") this.defineFunction(item);
      else this.defineGlobal(item);
    }
  }

  bind(inputs: ShaderInputs): void {
    this.inputs = inputs;
  }

  call(name: string, args: readonly Value[]): Value {
    this.variables = new Map(this.initial);
    return this.run(name, args);
  }

  /** What the shader writes to `output` for one pixel. */
  drawPixel([x = 0, y = 0]: readonly number[], output: string): Value {
    this.variables = new Map(this.initial);
    this.variables.set(FRAGMENT_COORDINATE, [x + PIXEL_MIDDLE, y + PIXEL_MIDDLE, 0, 1]);
    this.run("main", []);
    return this.variables.get(output)!;
  }

  private run(name: string, args: readonly Value[]): Value {
    const [found] = this.overloads(name);
    if (!found) throw new Error(`The shader has no function ${name}`);
    return found.call(args.map((arg) => (Array.isArray(arg) ? arg.map(Math.fround) : arg)));
  }

  lookup(name: string): Reference | undefined {
    const constant = this.constants.get(name);
    if (constant) return constant;
    const variable = this.variableTypes.get(name);
    if (variable) return { type: variable, get: () => this.variables.get(name)!, set: (_, value) => void this.variables.set(name, value) };
    const uniform = this.uniformTypes.get(name);
    return uniform ? { type: uniform, get: () => this.readInput(name) } : undefined;
  }

  overloads(name: string): readonly CompiledFunction[] {
    return this.functions.get(name) ?? [];
  }

  struct(name: string): StructDefinition | undefined {
    return this.structs.get(name);
  }

  zero(type: string): Value {
    const struct = this.structs.get(type);
    if (struct) return struct.members.map((member) => this.zero(member.type));
    if (type === "bool") return false;
    const count = isMatrix(type) ? matrixSize(type) ** 2 : componentCount(type);
    if (count === 0) throw new Error(`${type} has no value to start from`);
    return count === 1 ? 0 : new Array<number>(count).fill(0);
  }

  private readInput(name: string): Value {
    const value = this.inputs[name];
    if (value === undefined) throw new Error(`The shader reads ${name}, which it was not given`);
    if (typeof value === "number") return Math.fround(value);
    return (Array.isArray(value) || ArrayBuffer.isView(value) ? Array.from(value as ArrayLike<number>, Math.fround) : value) as Value;
  }

  private defineFunction(definition: FunctionDefinition): void {
    const overloads = this.functions.get(definition.name) ?? [];
    overloads.push(new FunctionCompiler(this).compileLater(definition));
    this.functions.set(definition.name, overloads);
  }

  private defineGlobal({ storage, declaration }: GlobalDeclaration): void {
    if (storage === "const") return this.defineConstants(declaration);
    for (const { name, initializer } of declaration.items) {
      if (storage === "uniform") {
        this.uniformTypes.set(name, declaration.type);
        continue;
      }
      this.variableTypes.set(name, declaration.type);
      if (isSampler(declaration.type)) throw new Error(`Texture ${name} is not a uniform`);
      this.initial.set(name, initializer ? new FunctionCompiler(this).evaluate(initializer) : this.zero(declaration.type));
    }
  }

  private defineConstants({ type, items }: Declaration): void {
    for (const { name, arraySize, initializer } of items) {
      const value = new FunctionCompiler(this).evaluate(initializer!);
      this.constants.set(name, { type: arraySize ? `${type}[]` : type, get: () => value });
    }
  }
}
