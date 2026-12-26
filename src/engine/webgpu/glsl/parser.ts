import { tokenize, type Token } from "./lexer";
import type {
  Declaration,
  Declarator,
  Expression,
  FunctionDefinition,
  GlobalDeclaration,
  Parameter,
  ParameterFlow,
  ShaderItem,
  Statement,
  StructDefinition,
} from "./syntax";

const BUILT_IN_TYPE =
  /^(void|bool|int|uint|float|[biu]?vec[234]|mat[234]|u?sampler2D|sampler3D|samplerCube|sampler2DArray)$/;
const PRECISION = new Set(["highp", "mediump", "lowp"]);
const ASSIGNMENTS = new Set(["=", "+=", "-=", "*=", "/=", "%=", "&=", "|=", "^=", "<<=", ">>="]);
/** Binary operators from the loosest to the tightest binding. */
const PRECEDENCE: readonly (readonly string[])[] = [
  ["||"], ["^^"], ["&&"], ["|"], ["^"], ["&"], ["==", "!="], ["<", ">", "<=", ">="], ["<<", ">>"], ["+", "-"], ["*", "/", "%"],
];

/** Recursive-descent parser for the shader subset of GLSL ES 3.00. */
class Parser {
  private position = 0;
  private readonly structs = new Set<string>();

  constructor(private readonly tokens: readonly Token[]) {}

  parseShader(): ShaderItem[] {
    const items: ShaderItem[] = [];
    while (this.current.kind !== "end") {
      if (this.accept(";")) continue;
      if (this.accept("precision")) this.skipPast(";");
      else if (this.is("struct")) items.push(this.parseStruct());
      else {
        const item = this.parseTopLevel();
        if (item) items.push(item);
      }
    }
    return items;
  }

  private get current(): Token {
    return this.tokens[this.position]!;
  }

  private is(text: string): boolean {
    return this.current.text === text;
  }

  private accept(text: string): boolean {
    if (!this.is(text)) return false;
    this.position++;
    return true;
  }

  private expect(text: string): void {
    if (!this.accept(text)) this.fail(`expected "${text}"`);
  }

  private fail(reason: string): never {
    throw new Error(`GLSL line ${this.current.line}: ${reason}, found "${this.current.text}"`);
  }

  private skipPast(text: string): void {
    while (!this.accept(text)) this.position++;
  }

  private takeName(): string {
    if (this.current.kind !== "name") this.fail("expected a name");
    return this.tokens[this.position++]!.text;
  }

  private skipPrecision(): void {
    while (PRECISION.has(this.current.text)) this.position++;
  }

  private isType(name: string): boolean {
    return BUILT_IN_TYPE.test(name) || this.structs.has(name);
  }

  private takeType(): string {
    this.skipPrecision();
    if (!this.isType(this.current.text)) this.fail("expected a type");
    return this.takeName();
  }

  private parseStruct(): StructDefinition {
    this.expect("struct");
    const name = this.takeName();
    this.structs.add(name);
    this.expect("{");
    const members: Parameter[] = [];
    while (!this.accept("}")) {
      const type = this.takeType();
      do members.push({ name: this.takeName(), type, flow: "in" });
      while (this.accept(","));
      this.expect(";");
    }
    this.expect(";");
    return { kind: "struct", name, members };
  }

  /** A function, a global, or null for a forward declaration (WGSL needs none). */
  private parseTopLevel(): FunctionDefinition | GlobalDeclaration | null {
    const location = this.parseLayout();
    const storage = this.takeStorage();
    const type = this.takeType();
    const name = this.takeName();
    if (this.is("(")) return this.parseFunction(type, name);
    const items = this.parseDeclarators(name);
    this.expect(";");
    return { kind: "global", storage, location, declaration: { kind: "declaration", type, isConst: storage === "const", items } };
  }

  private parseLayout(): number {
    if (!this.accept("layout")) return 0;
    this.expect("(");
    this.expect("location");
    this.expect("=");
    const location = Number(this.current.text);
    this.position++;
    this.expect(")");
    return location;
  }

  private takeStorage(): GlobalDeclaration["storage"] {
    for (const storage of ["const", "uniform", "out"] as const) if (this.accept(storage)) return storage;
    return "private";
  }

  private parseFunction(returns: string, name: string): FunctionDefinition | null {
    const parameters = this.parseParameters();
    if (this.accept(";")) return null;
    return { kind: "function", name, returns, parameters, body: this.parseBlock() };
  }

  private parseParameters(): Parameter[] {
    const parameters: Parameter[] = [];
    this.expect("(");
    if (this.accept(")")) return parameters;
    do {
      this.accept("const");
      const flow = this.takeFlow();
      const type = this.takeType();
      parameters.push({ type, flow, name: this.takeName() });
    } while (this.accept(","));
    this.expect(")");
    return parameters;
  }

  private takeFlow(): ParameterFlow {
    for (const flow of ["inout", "out", "in"] as const) if (this.accept(flow)) return flow;
    return "in";
  }

  private parseBlock(): Statement[] {
    this.expect("{");
    const body: Statement[] = [];
    while (!this.accept("}")) {
      if (!this.accept(";")) body.push(this.parseStatement());
    }
    return body;
  }

  private parseStatement(): Statement {
    if (this.is("{")) return { kind: "block", body: this.parseBlock() };
    if (this.accept("if")) return this.parseIf();
    if (this.accept("for")) return this.parseFor();
    if (this.accept("while")) return this.parseWhile();
    if (this.accept("return")) {
      const value = this.is(";") ? undefined : this.parseExpression();
      this.expect(";");
      return { kind: "return", value };
    }
    for (const kind of ["break", "continue", "discard"] as const) {
      if (!this.accept(kind)) continue;
      this.expect(";");
      return { kind };
    }
    const statement = this.parseSimpleStatement();
    this.expect(";");
    return statement;
  }

  /** A declaration or an expression, without its semicolon. */
  private parseSimpleStatement(): Statement {
    return this.startsDeclaration() ? this.parseDeclaration() : { kind: "expression", expression: this.parseExpression() };
  }

  private startsDeclaration(): boolean {
    if (this.is("const") || PRECISION.has(this.current.text)) return true;
    return this.isType(this.current.text) && this.tokens[this.position + 1]?.kind === "name";
  }

  private parseDeclaration(): Declaration {
    const isConst = this.accept("const");
    const type = this.takeType();
    return { kind: "declaration", type, isConst, items: this.parseDeclarators(this.takeName()) };
  }

  private parseDeclarators(firstName: string): Declarator[] {
    const items = [this.parseDeclarator(firstName)];
    while (this.accept(",")) items.push(this.parseDeclarator(this.takeName()));
    return items;
  }

  private parseDeclarator(name: string): Declarator {
    let arraySize: Expression | undefined;
    if (this.accept("[")) {
      arraySize = this.parseExpression();
      this.expect("]");
    }
    const initializer = this.accept("=") ? this.parseAssignment() : undefined;
    return { name, arraySize, initializer };
  }

  private parseCondition(): Expression {
    this.expect("(");
    const condition = this.parseExpression();
    this.expect(")");
    return condition;
  }

  private parseIf(): Statement {
    const condition = this.parseCondition();
    const then = this.parseStatement();
    const otherwise = this.accept("else") ? this.parseStatement() : undefined;
    return { kind: "if", condition, then, otherwise };
  }

  private parseWhile(): Statement {
    const condition = this.parseCondition();
    return { kind: "for", condition, body: this.parseStatement() };
  }

  private parseFor(): Statement {
    this.expect("(");
    const setup = this.is(";") ? undefined : this.parseSimpleStatement();
    this.expect(";");
    const condition = this.is(";") ? undefined : this.parseExpression();
    this.expect(";");
    const advance = this.is(")") ? undefined : this.parseExpression();
    this.expect(")");
    return { kind: "for", setup, condition, advance, body: this.parseStatement() };
  }

  private parseExpression(): Expression {
    const first = this.parseAssignment();
    if (!this.is(",")) return first;
    const items = [first];
    while (this.accept(",")) items.push(this.parseAssignment());
    return { kind: "sequence", items };
  }

  private parseAssignment(): Expression {
    const target = this.parseConditional();
    const operator = this.current.text;
    if (!ASSIGNMENTS.has(operator)) return target;
    this.position++;
    return { kind: "assign", operator, target, value: this.parseAssignment() };
  }

  private parseConditional(): Expression {
    const condition = this.parseBinary(0);
    if (!this.accept("?")) return condition;
    const whenTrue = this.parseAssignment();
    this.expect(":");
    return { kind: "conditional", condition, whenTrue, whenFalse: this.parseAssignment() };
  }

  private parseBinary(level: number): Expression {
    const operators = PRECEDENCE[level];
    if (!operators) return this.parseUnary();
    let left = this.parseBinary(level + 1);
    while (this.current.kind === "symbol" && operators.includes(this.current.text)) {
      const operator = this.current.text;
      this.position++;
      left = { kind: "binary", operator, left, right: this.parseBinary(level + 1) };
    }
    return left;
  }

  private parseUnary(): Expression {
    for (const operator of ["++", "--"] as const) {
      if (this.accept(operator)) return { kind: "step", operator, prefix: true, target: this.parseUnary() };
    }
    for (const operator of ["-", "+", "!", "~"]) {
      if (this.accept(operator)) return { kind: "unary", operator, operand: this.parseUnary() };
    }
    return this.parsePostfix();
  }

  private parsePostfix(): Expression {
    let expression = this.parsePrimary();
    for (;;) {
      if (this.accept(".")) expression = { kind: "member", object: expression, member: this.takeName() };
      else if (this.accept("[")) {
        expression = { kind: "index", object: expression, index: this.parseExpression() };
        this.expect("]");
      } else if (this.is("++") || this.is("--")) {
        const operator = this.current.text as "++" | "--";
        this.position++;
        expression = { kind: "step", operator, prefix: false, target: expression };
      } else return expression;
    }
  }

  private parsePrimary(): Expression {
    if (this.accept("(")) {
      const inner = this.parseExpression();
      this.expect(")");
      return inner;
    }
    if (this.current.kind === "number") return this.parseNumber();
    const name = this.takeName();
    if (name === "true" || name === "false") return { kind: "boolean", value: name === "true" };
    if (this.isType(name) && this.accept("[")) return this.parseArrayLiteral(name);
    if (!this.is("(")) return { kind: "name", name };
    return { kind: "call", callee: name, args: this.parseArguments() };
  }

  private parseArrayLiteral(element: string): Expression {
    const size = this.parseExpression();
    this.expect("]");
    return { kind: "arrayLiteral", element, size, args: this.parseArguments() };
  }

  private parseArguments(): Expression[] {
    const args: Expression[] = [];
    this.expect("(");
    if (this.accept(")")) return args;
    do args.push(this.parseAssignment());
    while (this.accept(","));
    this.expect(")");
    return args;
  }

  private parseNumber(): Expression {
    const { text } = this.current;
    this.position++;
    if (/[uU]$/.test(text)) return { kind: "number", type: "uint", text };
    if (/^0[xX]/.test(text) || /^\d+$/.test(text)) return { kind: "number", type: "int", text };
    return { kind: "number", type: "float", text };
  }
}

export function parseGlsl(source: string): ShaderItem[] {
  return new Parser(tokenize(source)).parseShader();
}
