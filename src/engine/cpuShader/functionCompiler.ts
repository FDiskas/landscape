import type { Declaration, Expression, FunctionDefinition, Statement, StructDefinition } from "../webgpu/glsl/syntax";
import { componentCount, componentType, isBuiltInType, isMatrix, matrixSize, vectorOf } from "../webgpu/glsl/wgslTypes";
import { arithmetic, columnType, constructVector, findBuiltin, transform } from "./builtins";
import { pairComponents, type Value } from "./values";

/** The variables of one call, by the slot that the compiler gave each of them. */
export interface Frame {
  readonly slots: Value[];
  result: Value;
}

/** A value that code can read and, unless it is constant, write. */
export interface Reference {
  readonly type: string;
  readonly get: (frame: Frame) => Value;
  readonly set?: (frame: Frame, value: Value) => void;
}

export interface CompiledFunction {
  readonly definition: FunctionDefinition;
  /** Runs it. Parameters that it hands back are written into `args`. */
  readonly call: (args: Value[]) => Value;
}

/** Everything a function can see outside itself. */
export interface ProgramScope {
  lookup(name: string): Reference | undefined;
  overloads(name: string): readonly CompiledFunction[];
  struct(name: string): StructDefinition | undefined;
  zero(type: string): Value;
}

/** How a statement leaves: on to the next one, out of or on in its loop, or out of the function. */
const enum Exit { none, break, continue, return }
type Step = (frame: Frame) => Exit;

const COMPONENTS: Readonly<Record<string, number>> = { x: 0, y: 1, z: 2, w: 3, r: 0, g: 1, b: 2, a: 3, s: 0, t: 1, p: 2, q: 3 };
const COMPARISONS: Readonly<Record<string, (a: number, b: number) => boolean>> = {
  "<": (a, b) => a < b,
  ">": (a, b) => a > b,
  "<=": (a, b) => a <= b,
  ">=": (a, b) => a >= b,
};

function isEqual(a: Value, b: Value): boolean {
  return Array.isArray(a) ? a.every((item, index) => isEqual(item, (b as readonly Value[])[index]!)) : a === b;
}

function replaced(list: Value, index: number, value: Value): Value {
  const copy = (list as readonly Value[]).slice();
  copy[index] = value;
  return copy;
}

/** Turns the syntax tree of one function into JavaScript functions that run it. */
export class FunctionCompiler {
  private readonly scopes: Map<string, Reference>[] = [new Map()];
  private slotCount = 0;

  constructor(private readonly program: ProgramScope) {}

  /** The function, whose body is compiled at its first call. */
  compileLater(definition: FunctionDefinition): CompiledFunction {
    let body: Step | undefined;
    const call = (args: Value[]): Value => {
      body ??= this.compileBody(definition);
      const frame: Frame = { slots: args, result: 0 };
      body(frame);
      return frame.result;
    };
    return { definition, call };
  }

  /** The value of an expression that needs no variables. */
  evaluate(expression: Expression): Value {
    return this.compile(expression).get({ slots: [], result: 0 });
  }

  private compileBody({ parameters, body }: FunctionDefinition): Step {
    for (const { name, type } of parameters) this.declare(name, type);
    return this.compileBlock(body);
  }

  private declare(name: string, type: string): Required<Reference> {
    const slot = this.slotCount++;
    const variable: Required<Reference> = {
      type,
      get: ({ slots }) => slots[slot]!,
      set: ({ slots }, value) => {
        slots[slot] = value;
      },
    };
    this.scopes.at(-1)!.set(name, variable);
    return variable;
  }

  private lookup(name: string): Reference {
    for (let depth = this.scopes.length - 1; depth >= 0; depth--) {
      const local = this.scopes[depth]!.get(name);
      if (local) return local;
    }
    const global = this.program.lookup(name);
    if (!global) throw new Error(`Unknown name ${name}`);
    return global;
  }

  private inScope<T>(compile: () => T): T {
    this.scopes.push(new Map());
    try {
      return compile();
    } finally {
      this.scopes.pop();
    }
  }

  private compileBlock(body: readonly Statement[]): Step {
    const steps = this.inScope(() => body.map((statement) => this.compileStatement(statement)));
    return (frame) => {
      for (const step of steps) {
        const exit = step(frame);
        if (exit !== Exit.none) return exit;
      }
      return Exit.none;
    };
  }

  private compileStatement(statement: Statement): Step {
    switch (statement.kind) {
      case "declaration":
        return this.compileDeclaration(statement);
      case "expression": {
        const { get } = this.compile(statement.expression);
        return (frame) => (get(frame), Exit.none);
      }
      case "block":
        return this.compileBlock(statement.body);
      case "if": {
        const condition = this.compile(statement.condition);
        const then = this.compileBlock([statement.then]);
        const otherwise = statement.otherwise && this.compileBlock([statement.otherwise]);
        return (frame) => (condition.get(frame) ? then(frame) : (otherwise?.(frame) ?? Exit.none));
      }
      case "for":
        return this.inScope(() => this.compileLoop(statement));
      case "return": {
        const value = statement.value && this.compile(statement.value);
        return (frame) => {
          if (value) frame.result = value.get(frame);
          return Exit.return;
        };
      }
      case "break":
        return () => Exit.break;
      case "continue":
        return () => Exit.continue;
      case "discard":
        throw new Error("A shader on the CPU has no pixel to discard");
    }
  }

  private compileDeclaration({ type, items }: Declaration): Step {
    const steps = items.map(({ name, arraySize, initializer }) => {
      const value = initializer && this.compile(initializer);
      const size = arraySize && (this.evaluate(arraySize) as number);
      const start: Value = value ? 0 : size ? new Array<Value>(size).fill(this.program.zero(type)) : this.program.zero(type);
      const variable = this.declare(name, size ? `${type}[]` : type);
      return (frame: Frame) => variable.set(frame, value ? value.get(frame) : start);
    });
    return (frame) => {
      for (const step of steps) step(frame);
      return Exit.none;
    };
  }

  private compileLoop(loop: Extract<Statement, { kind: "for" }>): Step {
    const setup = loop.setup && this.compileStatement(loop.setup);
    const condition = loop.condition && this.compile(loop.condition);
    const advance = loop.advance && this.compile(loop.advance);
    const body = this.compileBlock([loop.body]);
    return (frame) => {
      for (setup?.(frame); condition?.get(frame) ?? true; advance?.get(frame)) {
        const exit = body(frame);
        if (exit === Exit.return) return exit;
        if (exit === Exit.break) break;
      }
      return Exit.none;
    };
  }

  private compile(expression: Expression): Reference {
    switch (expression.kind) {
      case "number": {
        const exact = Number(expression.text.replace(/^(?!0x)(.*)f$/i, "$1").replace(/u$/i, ""));
        const value = expression.type === "float" ? Math.fround(exact) : exact;
        return { type: expression.type, get: () => value };
      }
      case "boolean":
        return { type: "bool", get: () => expression.value };
      case "name":
        return this.lookup(expression.name);
      case "call":
        return this.compileCall(expression.callee, expression.args);
      case "arrayLiteral": {
        const items = expression.args.map((item) => this.compile(item));
        return { type: `${expression.element}[]`, get: (frame) => items.map((item) => item.get(frame)) };
      }
      case "index":
        return this.compileIndex(this.compile(expression.object), this.compile(expression.index));
      case "member":
        return this.compileMember(this.compile(expression.object), expression.member);
      case "unary":
        return this.compileUnary(expression.operator, this.compile(expression.operand));
      case "step":
        return this.compileStep(expression);
      case "binary":
        return this.compileBinary(expression.operator, this.compile(expression.left), this.compile(expression.right));
      case "conditional": {
        const [condition, whenTrue, whenFalse] = [expression.condition, expression.whenTrue, expression.whenFalse].map((part) => this.compile(part));
        return { type: whenTrue!.type, get: (frame) => (condition!.get(frame) ? whenTrue! : whenFalse!).get(frame) };
      }
      case "assign": {
        const target = this.compile(expression.target);
        const operand = this.compile(expression.value);
        const value = expression.operator === "=" ? operand : this.compileBinary(expression.operator.slice(0, -1), target, operand);
        return this.assignment(target, value);
      }
      case "sequence": {
        const items = expression.items.map((item) => this.compile(item));
        return { type: items.at(-1)!.type, get: (frame) => items.map((item) => item.get(frame)).at(-1)! };
      }
    }
  }

  private assignment({ type, set }: Reference, value: Reference): Reference {
    if (!set) throw new Error("Cannot assign to a constant");
    const get = (frame: Frame) => {
      const next = value.get(frame);
      set(frame, next);
      return next;
    };
    return { type, get };
  }

  private compileStep({ operator, prefix, target }: Extract<Expression, { kind: "step" }>): Reference {
    const counter = this.compile(target);
    const next = this.compileBinary(operator[0]!, counter, { type: componentType(counter.type), get: () => 1 });
    const { get } = this.assignment(counter, next);
    if (prefix) return { type: counter.type, get };
    return {
      type: counter.type,
      get: (frame) => {
        const before = counter.get(frame);
        get(frame);
        return before;
      },
    };
  }

  private compileIndex(object: Reference, index: Reference): Reference {
    const { get, set } = object;
    if (isMatrix(object.type)) {
      const edge = matrixSize(object.type);
      return {
        type: columnType(edge),
        get: (frame) => {
          const first = (index.get(frame) as number) * edge;
          return (get(frame) as readonly Value[]).slice(first, first + edge);
        },
      };
    }
    return {
      type: object.type.endsWith("[]") ? object.type.slice(0, -2) : componentType(object.type),
      get: (frame) => (get(frame) as readonly Value[])[index.get(frame) as number]!,
      set: set && ((frame, value) => set(frame, replaced(get(frame), index.get(frame) as number, value))),
    };
  }

  private compileMember(object: Reference, member: string): Reference {
    const { get, set } = object;
    const struct = this.program.struct(object.type);
    const places = struct ? [struct.members.findIndex(({ name }) => name === member)] : [...member].map((letter) => COMPONENTS[letter] ?? -1);
    if (places.includes(-1)) throw new Error(`${object.type} has no member ${member}`);
    const [first] = places as [number];
    if (places.length === 1) {
      return {
        type: struct ? struct.members[first]!.type : componentType(object.type),
        get: (frame) => (get(frame) as readonly Value[])[first]!,
        set: set && ((frame, value) => set(frame, replaced(get(frame), first, value))),
      };
    }
    return {
      type: vectorOf(componentType(object.type), places.length),
      get: (frame) => {
        const vector = get(frame) as readonly number[];
        return places.map((place) => vector[place]!);
      },
      set: set && ((frame, value) => set(frame, places.reduce((vector, place, index) => replaced(vector, place, (value as readonly Value[])[index]!), get(frame)))),
    };
  }

  private compileUnary(operator: string, operand: Reference): Reference {
    if (operator === "+") return operand;
    if (operator === "!") return { type: "bool", get: (frame) => !operand.get(frame) };
    if (operator === "~") return this.compileBinary("^", operand, { type: componentType(operand.type), get: () => -1 });
    return this.compileBinary("-", { type: componentType(operand.type), get: () => 0 }, operand);
  }

  private compileBinary(operator: string, left: Reference, right: Reference): Reference {
    const [a, b] = [left.get, right.get];
    if (operator === "&&") return { type: "bool", get: (frame) => (a(frame) && b(frame)) as boolean };
    if (operator === "||") return { type: "bool", get: (frame) => (a(frame) || b(frame)) as boolean };
    if (operator === "==") return { type: "bool", get: (frame) => isEqual(a(frame), b(frame)) };
    if (operator === "!=") return { type: "bool", get: (frame) => !isEqual(a(frame), b(frame)) };
    const compare = COMPARISONS[operator];
    if (compare) return { type: "bool", get: (frame) => compare(a(frame) as number, b(frame) as number) };
    if (isMatrix(left.type) || isMatrix(right.type)) return this.compileTransform(operator, left, right);
    const apply = arithmetic(operator, componentType(left.type));
    return {
      type: componentCount(left.type) >= componentCount(right.type) ? left.type : right.type,
      get: (frame) => pairComponents(apply, a(frame), b(frame)),
    };
  }

  private compileTransform(operator: string, matrix: Reference, vector: Reference): Reference {
    if (operator !== "*" || !isMatrix(matrix.type) || componentCount(vector.type) !== matrixSize(matrix.type)) {
      throw new Error(`No ${operator} for ${matrix.type} and ${vector.type}`);
    }
    return { type: vector.type, get: (frame) => transform(matrix.get(frame), vector.get(frame)) };
  }

  private compileCall(callee: string, argumentsGiven: readonly Expression[]): Reference {
    const args = argumentsGiven.map((argument) => this.compile(argument));
    const evaluate = (frame: Frame) => args.map((argument) => argument.get(frame));
    if (this.program.struct(callee)) return { type: callee, get: evaluate };
    if (isMatrix(callee)) return { type: callee, get: (frame) => evaluate(frame).flat() as Value };
    if (isBuiltInType(callee)) return { type: callee, get: (frame) => constructVector(callee, evaluate(frame)) };
    const types = args.map(({ type }) => type);
    if (this.program.overloads(callee).length > 0) return this.compileOwnCall(callee, args);
    const builtin = findBuiltin(callee);
    if (!builtin) throw new Error(`Unknown function ${callee}`);
    return { type: builtin.returns(types), get: (frame) => builtin.run(evaluate(frame)) };
  }

  private compileOwnCall(callee: string, args: readonly Reference[]): Reference {
    const found = this.program
      .overloads(callee)
      .find(({ definition: { parameters } }) => parameters.length === args.length && parameters.every(({ type }, index) => type === args[index]!.type));
    if (!found) throw new Error(`No ${callee}(${args.map(({ type }) => type).join(", ")})`);
    const { parameters, returns } = found.definition;
    const handedBack = parameters.flatMap(({ flow }, index) => (flow === "in" ? [] : [index]));
    return {
      type: returns,
      get: (frame) => {
        const values = args.map((argument) => argument.get(frame));
        const result = found.call(values);
        for (const index of handedBack) args[index]!.set!(frame, values[index]!);
        return result;
      },
    };
  }
}
