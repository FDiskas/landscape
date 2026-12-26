import type { Declaration, Expression, FunctionDefinition, Statement } from "./syntax";
import { translateBuiltin } from "./wgslBuiltins";
import {
  componentCount,
  componentType,
  isBuiltInType,
  isMatrix,
  isSampler,
  matrixSize,
  vectorOf,
  wgslType,
} from "./wgslTypes";

/** WGSL keywords, reserved words and built-in names that the GLSL sources may use as plain names. */
const TAKEN_NAMES = new Set(
  (
    "active alias array as asm async atomic attribute auto await become binding_array bitcast bool break buffer case cast " +
    "catch class coherent common compile const const_assert continue continuing default demote diagnostic discard do else " +
    "enable enum export extends external f16 f32 false final fn for from get goto handle i32 if impl import inline instance " +
    "interface let loop macro main match meta mod module move mut mutable namespace new nil null of operator override " +
    "package pass patch pixelfragment precise private ptr pub public ref regardless requires resource return sampler " +
    "sampler_comparison select self set shared sizeof smooth snorm static std struct super switch target template this " +
    "throw trait true try type typedef typename u32 union unorm unsafe use using var virtual volatile where while with " +
    "yield workgroup storage uniform read write U"
  ).split(" "),
);

export function safeName(name: string): string {
  return TAKEN_NAMES.has(name) ? `${name}_` : name;
}

/** What a name stands for in the scope being translated. */
export interface NamedValue {
  readonly type: string;
  readonly arraySize?: string;
  /** WGSL text that reads or writes the value. */
  readonly code: string;
  /** Pointer to pass to an `inout` parameter; only function-scope variables have one. */
  readonly pointer?: string;
  /** Known at compile time, so it may size an array. */
  readonly constant?: boolean;
  /** Module-scope definition the name depends on. */
  readonly reference?: string;
}

export interface FunctionSignature {
  readonly definition: FunctionDefinition;
  readonly wgslName: string;
}

/** Everything a function body can see outside itself. */
export interface ModuleScope {
  lookup(name: string): NamedValue | undefined;
  overloads(name: string): readonly FunctionSignature[];
  isStruct(name: string): boolean;
  memberType(struct: string, member: string): string;
  addHelper(name: string, code: string): void;
}

interface Value {
  readonly code: string;
  readonly type: string;
  readonly arraySize?: string;
  readonly constant: boolean;
  /** Free of calls worth skipping, so both sides of a `?:` may be evaluated. */
  readonly cheap: boolean;
}

export interface EmittedFunction {
  readonly code: string;
  readonly references: ReadonlySet<string>;
}

const COMPONENT_NAMES: Readonly<Record<string, string>> = {
  x: "x", y: "y", z: "z", w: "w", r: "x", g: "y", b: "z", a: "w", s: "x", t: "y", p: "z", q: "w",
};
const LOGICAL = new Set(["&&", "||"]);
const ORDERING = new Set(["<", ">", "<=", ">="]);
const EQUALITY = new Set(["==", "!="]);
const SHIFTS = new Set(["<<", ">>"]);
const BITWISE = new Set(["&", "|", "^"]);

export function samplerReference(texture: string): string {
  return `${texture}_sampler`;
}

function wgslArrayType(type: string, arraySize: string | undefined): string {
  return arraySize === undefined ? wgslType(type) : `array<${wgslType(type)}, ${arraySize}>`;
}

function floatLiteral(text: string): string {
  const [mantissa = "", exponent] = text.toLowerCase().replace("f", "").split("e");
  const [whole = "", fraction = ""] = mantissa.split(".");
  return `${whole || "0"}.${fraction || "0"}${exponent === undefined ? "" : `e${exponent}`}`;
}

function rootName(expression: Expression): string | null {
  if (expression.kind === "name") return expression.name;
  if (expression.kind === "member" || expression.kind === "index") return rootName(expression.object);
  return null;
}

/** Translates one GLSL function, or a global initializer, into WGSL text. */
export class FunctionEmitter {
  private readonly references = new Set<string>();
  private readonly scopes: Map<string, NamedValue>[] = [new Map()];
  private readonly mutated = new Set<string>();
  private lines: string[] = [];
  private temporaries = 0;

  constructor(private readonly module: ModuleScope) {}

  emitFunction({ definition, wgslName }: FunctionSignature): EmittedFunction {
    this.findMutations(definition.body);
    const parameters: string[] = [];
    for (const { name, type, flow } of definition.parameters) {
      const local = safeName(name);
      this.referenceType(type);
      if (isSampler(type)) {
        parameters.push(`${local}: ${wgslType(type)}`, `${samplerReference(local)}: sampler`);
        this.declare(name, { type, code: local });
      } else if (flow !== "in") {
        parameters.push(`${local}: ptr<function, ${wgslType(type)}>`);
        this.declare(name, { type, code: `(*${local})`, pointer: local });
      } else if (this.mutated.has(name)) {
        parameters.push(`${local}_in: ${wgslType(type)}`);
        this.lines.push(`var ${local} = ${local}_in;`);
        this.declare(name, { type, code: local, pointer: `&${local}` });
      } else {
        parameters.push(`${local}: ${wgslType(type)}`);
        this.declare(name, { type, code: local });
      }
    }
    for (const statement of definition.body) this.emitStatement(statement);
    this.referenceType(definition.returns);
    const returns = definition.returns === "void" ? "" : ` -> ${wgslType(definition.returns)}`;
    return {
      code: `fn ${wgslName}(${parameters.join(", ")})${returns} {\n${this.lines.join("\n")}\n}`,
      references: this.references,
    };
  }

  /** WGSL text of a constant expression used at module scope. */
  emitConstant(expression: Expression): { readonly code: string; readonly references: ReadonlySet<string> } {
    const { code } = this.emit(expression);
    if (this.lines.length > 0) throw new Error("A global initializer needs statements");
    return { code, references: this.references };
  }

  // ---------------------------------------------------------------- scope

  private declare(name: string, value: NamedValue): void {
    this.scopes.at(-1)!.set(name, value);
  }

  private lookup(name: string): NamedValue {
    for (let depth = this.scopes.length - 1; depth >= 0; depth--) {
      const local = this.scopes[depth]!.get(name);
      if (local) return local;
    }
    const global = this.module.lookup(name);
    if (!global) throw new Error(`Unknown name ${name}`);
    if (global.reference) this.references.add(global.reference);
    return global;
  }

  private referenceType(type: string): void {
    if (this.module.isStruct(type)) this.references.add(type);
  }

  private temporary(): string {
    return `tmp_${this.temporaries++}`;
  }

  private inNewScope(emit: () => void): void {
    this.scopes.push(new Map());
    emit();
    this.scopes.pop();
  }

  /** Collects the lines `emit` produces instead of appending them. */
  private capture<T>(emit: () => T): { readonly lines: string[]; readonly result: T } {
    const outer = this.lines;
    this.lines = [];
    const result = emit();
    const { lines } = this;
    this.lines = outer;
    return { lines, result };
  }

  /** Records every name the body writes to; the rest can be immutable `let` bindings. */
  private findMutations(node: unknown): void {
    if (Array.isArray(node)) {
      for (const child of node) this.findMutations(child);
      return;
    }
    if (typeof node !== "object" || node === null) return;
    const expression = node as Expression;
    if (expression.kind === "assign" || expression.kind === "step") this.markMutated(expression.target);
    if (expression.kind === "call") {
      for (const { definition } of this.module.overloads(expression.callee)) {
        definition.parameters.forEach(({ flow }, index) => {
          const argument = expression.args[index];
          if (flow !== "in" && argument) this.markMutated(argument);
        });
      }
    }
    for (const child of Object.values(node)) this.findMutations(child);
  }

  private markMutated(target: Expression): void {
    const name = rootName(target);
    if (name) this.mutated.add(name);
  }

  // ---------------------------------------------------------------- statements

  private emitStatement(statement: Statement): void {
    switch (statement.kind) {
      case "declaration":
        this.emitDeclaration(statement);
        return;
      case "expression":
        this.emitEffect(statement.expression);
        return;
      case "block":
        this.lines.push("{");
        this.emitBody(statement);
        this.lines.push("}");
        return;
      case "if":
        this.lines.push(`if ${this.emitCondition(statement.condition)} {`);
        this.emitBody(statement.then);
        if (statement.otherwise) {
          this.lines.push("} else {");
          this.emitBody(statement.otherwise);
        }
        this.lines.push("}");
        return;
      case "for":
        this.inNewScope(() => this.emitLoop(statement));
        return;
      case "return":
        this.lines.push(statement.value ? `return ${this.emit(statement.value).code};` : "return;");
        return;
      default:
        this.lines.push(`${statement.kind};`);
    }
  }

  private emitBody(statement: Statement): void {
    this.inNewScope(() => {
      if (statement.kind === "block") for (const child of statement.body) this.emitStatement(child);
      else this.emitStatement(statement);
    });
  }

  private emitCondition(condition: Expression): string {
    return `(${this.emit(condition).code})`;
  }

  private emitDeclaration({ type, isConst, items }: Declaration): void {
    this.referenceType(type);
    for (const { name, arraySize, initializer } of items) {
      const size = arraySize && this.emit(arraySize).code;
      const value = initializer && this.emit(initializer);
      const local = safeName(name);
      const spelled = wgslArrayType(type, size);
      if (!value) {
        this.lines.push(`var ${local}: ${spelled};`);
        this.declare(name, { type, arraySize: size, code: local, pointer: `&${local}` });
      } else if (this.mutated.has(name) || size !== undefined) {
        this.lines.push(`var ${local}: ${spelled} = ${value.code};`);
        this.declare(name, { type, arraySize: size, code: local, pointer: `&${local}` });
      } else {
        const constant = isConst && value.constant;
        this.lines.push(`${constant ? "const" : "let"} ${local}: ${spelled} = ${value.code};`);
        this.declare(name, { type, code: local, constant });
      }
    }
  }

  /** The caller opens a scope, so loop variables stay private to the loop. */
  private emitLoop({ setup, condition, advance, body }: Extract<Statement, { kind: "for" }>): void {
    this.lines.push("{");
    if (setup) this.emitStatement(setup);
    const check = condition ? this.capture(() => this.emit(condition)) : null;
    const step = advance ? this.capture(() => this.emitEffect(advance)) : null;
    if ((check && check.lines.length > 0) || (step && step.lines.length !== 1)) {
      this.lines.push("loop {");
      if (check) this.lines.push(...check.lines, `if !(${check.result.code}) { break; }`);
      this.emitBody(body);
      if (step) this.lines.push("continuing {", ...step.lines, "}");
    } else {
      this.lines.push(`for (; ${check?.result.code ?? ""}; ${step?.lines[0]?.replace(/;$/, "") ?? ""}) {`);
      this.emitBody(body);
    }
    this.lines.push("}", "}");
  }

  /** An expression evaluated only for what it changes. */
  private emitEffect(expression: Expression): void {
    switch (expression.kind) {
      case "sequence":
        for (const item of expression.items) this.emitEffect(item);
        return;
      case "assign":
        this.emitAssignment(expression);
        return;
      case "step":
        this.lines.push(`${this.emit(expression.target).code}${expression.operator};`);
        return;
      case "call": {
        const { code } = this.emit(expression);
        if (code !== "") this.lines.push(`${code};`);
        return;
      }
      default:
        throw new Error(`Statement without effect: ${expression.kind}`);
    }
  }

  private emitAssignment({ operator, target, value }: Extract<Expression, { kind: "assign" }>): void {
    if (target.kind === "member" && target.member.length > 1) {
      const object = this.emit(target.object);
      if (componentCount(object.type) > 1) {
        const next: Expression = operator === "=" ? value : { kind: "binary", operator: operator.slice(0, -1), left: target, right: value };
        this.assignComponents(object.code, target.member, this.emit(next).code);
        return;
      }
    }
    const { code: destination, type } = this.emit(target);
    const source = this.emit(value);
    const operand = operator === "=" ? source.code : this.matchOperand(operator.slice(0, -1), type, source);
    this.lines.push(`${destination} ${operator} ${operand};`);
  }

  /** WGSL cannot assign to a swizzle, so each component is written on its own. */
  private assignComponents(object: string, swizzle: string, value: string): void {
    const parts = this.temporary();
    this.lines.push(`let ${parts} = ${value};`);
    [...swizzle].forEach((component, index) => {
      this.lines.push(`${object}.${COMPONENT_NAMES[component]} = ${parts}.${"xyzw"[index]};`);
    });
  }

  // ---------------------------------------------------------------- expressions

  private emit(expression: Expression): Value {
    switch (expression.kind) {
      case "number":
        return {
          code: expression.type === "float" ? floatLiteral(expression.text) : expression.text.toLowerCase(),
          type: expression.type,
          constant: true,
          cheap: true,
        };
      case "boolean":
        return { code: String(expression.value), type: "bool", constant: true, cheap: true };
      case "name": {
        const { code, type, arraySize, constant = false } = this.lookup(expression.name);
        return { code, type, arraySize, constant, cheap: true };
      }
      case "member":
        return this.emitMember(expression);
      case "index":
        return this.emitIndex(expression);
      case "unary": {
        const operand = this.emit(expression.operand);
        return { ...operand, code: `(${expression.operator === "+" ? "" : expression.operator}${operand.code})` };
      }
      case "binary":
        return this.emitBinary(expression);
      case "conditional":
        return this.emitConditional(expression);
      case "arrayLiteral":
        return this.emitArrayLiteral(expression);
      case "call":
        return this.emitCall(expression.callee, expression.args);
      case "assign":
        this.emitAssignment(expression);
        return this.emit(expression.target);
      case "step":
        return this.emitStep(expression);
      case "sequence": {
        for (const item of expression.items.slice(0, -1)) this.emitEffect(item);
        return this.emit(expression.items.at(-1)!);
      }
    }
  }

  private emitMember({ object, member }: Extract<Expression, { kind: "member" }>): Value {
    const value = this.emit(object);
    if (this.module.isStruct(value.type)) {
      return { ...value, code: `${value.code}.${safeName(member)}`, type: this.module.memberType(value.type, member) };
    }
    const swizzle = [...member].map((component) => COMPONENT_NAMES[component]).join("");
    return { ...value, code: `${value.code}.${swizzle}`, type: vectorOf(componentType(value.type), member.length) };
  }

  private emitIndex({ object, index }: Extract<Expression, { kind: "index" }>): Value {
    const value = this.emit(object);
    const at = this.emit(index);
    const elementType = value.arraySize !== undefined
      ? value.type
      : isMatrix(value.type)
        ? vectorOf("float", matrixSize(value.type))
        : componentType(value.type);
    return { code: `${value.code}[${at.code}]`, type: elementType, constant: false, cheap: value.cheap && at.cheap };
  }

  private emitArrayLiteral({ element, size, args }: Extract<Expression, { kind: "arrayLiteral" }>): Value {
    const arraySize = this.emit(size).code;
    const values = args.map((argument) => this.emit(argument));
    return {
      code: `${wgslArrayType(element, arraySize)}(${values.map(({ code }) => code).join(", ")})`,
      type: element,
      arraySize,
      constant: values.every(({ constant }) => constant),
      cheap: false,
    };
  }

  private emitStep({ operator, prefix, target }: Extract<Expression, { kind: "step" }>): Value {
    const value = this.emit(target);
    if (prefix) {
      this.lines.push(`${value.code}${operator};`);
      return value;
    }
    const before = this.temporary();
    this.lines.push(`let ${before} = ${value.code};`, `${value.code}${operator};`);
    return { ...value, code: before };
  }

  /** The right operand spelled the way WGSL wants it: shifts take unsigned counts, bit masks need equal shapes. */
  private matchOperand(operator: string, leftType: string, right: Value): string {
    if (SHIFTS.has(operator)) return this.convert(right, vectorOf("uint", componentCount(leftType)));
    if (BITWISE.has(operator)) return this.convert(right, leftType);
    return right.code;
  }

  private emitBinary({ operator, left, right }: Extract<Expression, { kind: "binary" }>): Value {
    if (LOGICAL.has(operator)) return this.emitLogical(operator, left, right);
    const a = this.emit(left);
    const b = this.emit(right);
    const traits = { constant: a.constant && b.constant, cheap: a.cheap && b.cheap };
    if (EQUALITY.has(operator) && componentCount(a.type) > 1) {
      return { code: `${operator === "==" ? "all" : "any"}(${a.code} ${operator} ${b.code})`, type: "bool", ...traits };
    }
    if (EQUALITY.has(operator) || ORDERING.has(operator)) {
      return { code: `(${a.code} ${operator} ${b.code})`, type: "bool", ...traits };
    }
    if (operator === "^^") return { code: `(${a.code} != ${b.code})`, type: "bool", ...traits };
    const code = `(${a.code} ${operator} ${this.matchOperand(operator, a.type, b)})`;
    return { code, type: arithmeticType(a.type, b.type), ...traits };
  }

  /** Keeps short-circuit order when the right side needs statements of its own. */
  private emitLogical(operator: string, left: Expression, right: Expression): Value {
    const a = this.emit(left);
    const { lines, result: b } = this.capture(() => this.emit(right));
    if (lines.length === 0) {
      return { code: `(${a.code} ${operator} ${b.code})`, type: "bool", constant: false, cheap: a.cheap && b.cheap };
    }
    const outcome = this.temporary();
    this.lines.push(`var ${outcome}: bool = ${a.code};`);
    this.lines.push(`if ${operator === "&&" ? outcome : `!${outcome}`} {`, ...lines, `${outcome} = ${b.code};`, "}");
    return { code: outcome, type: "bool", constant: false, cheap: true };
  }

  /** Cheap sides become `select`; costly ones a branch, so only the chosen side runs. */
  private emitConditional({ condition, whenTrue, whenFalse }: Extract<Expression, { kind: "conditional" }>): Value {
    const test = this.emit(condition);
    const yes = this.capture(() => this.emit(whenTrue));
    const no = this.capture(() => this.emit(whenFalse));
    const { type } = yes.result;
    const needsBranch = yes.lines.length > 0 || no.lines.length > 0 || !yes.result.cheap || !no.result.cheap;
    if (!needsBranch) {
      return {
        code: `select(${no.result.code}, ${yes.result.code}, ${test.code})`,
        type,
        constant: test.constant && yes.result.constant && no.result.constant,
        cheap: test.cheap,
      };
    }
    const chosen = this.temporary();
    this.lines.push(`var ${chosen}: ${wgslType(type)};`, `if ${test.code} {`, ...yes.lines, `${chosen} = ${yes.result.code};`);
    this.lines.push("} else {", ...no.lines, `${chosen} = ${no.result.code};`, "}");
    return { code: chosen, type, constant: false, cheap: true };
  }

  // ---------------------------------------------------------------- calls

  private emitCall(callee: string, args: readonly Expression[]): Value {
    if (isBuiltInType(callee)) return this.construct(callee, args.map((argument) => this.emit(argument)));
    if (this.module.isStruct(callee)) {
      this.references.add(callee);
      const values = args.map((argument) => this.emit(argument));
      return {
        code: `${callee}(${values.map(({ code }) => code).join(", ")})`,
        type: callee,
        constant: false,
        cheap: values.every(({ cheap }) => cheap),
      };
    }
    const overloads = this.module.overloads(callee);
    if (overloads.length > 0) return this.callFunction(overloads, args);
    return this.callTexture(callee, args) ?? this.callBuiltin(callee, args);
  }

  private callBuiltin(name: string, args: readonly Expression[]): Value {
    const values = args.map((argument) => this.emit(argument));
    const call = translateBuiltin(name, values);
    if (!call) throw new Error(`Unknown function ${name}`);
    if (call.helper) {
      this.module.addHelper(call.helper.name, call.helper.code);
      this.references.add(call.helper.name);
    }
    return {
      code: call.code,
      type: call.type,
      constant: !call.helper && values.every(({ constant }) => constant),
      cheap: values.every(({ cheap }) => cheap),
    };
  }

  private callTexture(name: string, args: readonly Expression[]): Value | null {
    if (!["textureLod", "texelFetch", "textureSize"].includes(name)) return null;
    const texture = this.emit(args[0]!);
    const level = this.emit(args.at(-1)!);
    const dimensions = texture.type === "sampler3D" ? 3 : 2;
    if (name === "textureSize") {
      const type = vectorOf("int", dimensions);
      return { code: `${wgslType(type)}(textureDimensions(${texture.code}, ${level.code}))`, type, constant: false, cheap: true };
    }
    const at = this.emit(args[1]!);
    const result = { type: texture.type === "usampler2D" ? "uvec4" : "vec4", constant: false, cheap: false };
    if (name === "texelFetch") return { code: `textureLoad(${texture.code}, ${at.code}, ${level.code})`, ...result };
    const sampler = this.referenceSampler(args[0]!);
    if (texture.type !== "sampler2DArray") {
      return { code: `textureSampleLevel(${texture.code}, ${sampler}, ${at.code}, ${level.code})`, ...result };
    }
    const place = this.temporary();
    this.lines.push(`let ${place} = ${at.code};`);
    const coordinates = `${place}.xy, i32(round(${place}.z))`;
    return { code: `textureSampleLevel(${texture.code}, ${sampler}, ${coordinates}, ${level.code})`, ...result };
  }

  private referenceSampler(texture: Expression): string {
    const { code, reference } = this.lookup(rootName(texture) ?? "");
    const sampler = samplerReference(code);
    if (reference) this.references.add(sampler);
    return sampler;
  }

  private callFunction(overloads: readonly FunctionSignature[], args: readonly Expression[]): Value {
    const { definition, wgslName } = this.resolveOverload(overloads, args);
    this.references.add(wgslName);
    const passed: string[] = [];
    const copiesOut: string[] = [];
    definition.parameters.forEach(({ type, flow }, index) => {
      const argument = args[index]!;
      if (isSampler(type)) {
        passed.push(this.emit(argument).code, this.referenceSampler(argument));
        return;
      }
      const value = this.emit(argument);
      if (flow === "in") {
        passed.push(value.code);
        return;
      }
      const direct = argument.kind === "name" ? this.lookup(argument.name).pointer : undefined;
      if (direct) {
        passed.push(direct);
        return;
      }
      const copy = this.temporary();
      this.lines.push(`var ${copy}: ${wgslType(type)} = ${value.code};`);
      copiesOut.push(`${value.code} = ${copy};`);
      passed.push(`&${copy}`);
    });
    const code = `${wgslName}(${passed.join(", ")})`;
    const result = { type: definition.returns, constant: false };
    if (copiesOut.length === 0) return { code, cheap: false, ...result };
    if (definition.returns === "void") {
      this.lines.push(`${code};`, ...copiesOut);
      return { code: "", cheap: false, ...result };
    }
    const returned = this.temporary();
    this.lines.push(`let ${returned} = ${code};`, ...copiesOut);
    return { code: returned, cheap: true, ...result };
  }

  private resolveOverload(overloads: readonly FunctionSignature[], args: readonly Expression[]): FunctionSignature {
    if (overloads.length === 1) return overloads[0]!;
    const types = args.map((argument) => this.capture(() => this.emit(argument)).result.type);
    const match = overloads.find(
      ({ definition }) =>
        definition.parameters.length === types.length &&
        definition.parameters.every(({ type }, index) => type === types[index]),
    );
    if (!match) throw new Error(`No overload of ${overloads[0]!.definition.name} takes (${types.join(", ")})`);
    return match;
  }

  /** Converts a scalar or vector to another component type, repeating a scalar to fill a vector. */
  private convert(value: Value, type: string): string {
    return value.type === type ? value.code : `${wgslType(type)}(${value.code})`;
  }

  private construct(type: string, args: readonly Value[]): Value {
    const traits = {
      type,
      constant: args.every(({ constant }) => constant),
      cheap: args.every(({ cheap }) => cheap),
    };
    if (isMatrix(type)) return { code: `${wgslType(type)}(${args.map(({ code }) => code).join(", ")})`, ...traits };
    const count = componentCount(type);
    const component = componentType(type);
    const [only] = args;
    if (args.length === 1 && only) {
      const given = componentCount(only.type);
      const source = given > count ? { ...only, code: `${only.code}.${"xyzw".slice(0, count)}`, type: vectorOf(componentType(only.type), count) } : only;
      return { code: this.convert(source, type), ...traits };
    }
    const parts = args.map((argument) => this.convert(argument, vectorOf(component, componentCount(argument.type))));
    return { code: `${wgslType(type)}(${parts.join(", ")})`, ...traits };
  }
}

function arithmeticType(left: string, right: string): string {
  if (isMatrix(left)) return isMatrix(right) || componentCount(right) === 1 ? left : right;
  if (isMatrix(right)) return componentCount(left) === 1 ? right : left;
  return componentCount(right) > componentCount(left) ? right : left;
}
