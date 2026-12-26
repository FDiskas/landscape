/** Syntax tree of the GLSL ES 3.00 subset the landscape shaders are written in. */

export type NumberKind = "float" | "int" | "uint";
export type ParameterFlow = "in" | "out" | "inout";

export type Expression =
  | { readonly kind: "number"; readonly text: string; readonly type: NumberKind }
  | { readonly kind: "boolean"; readonly value: boolean }
  | { readonly kind: "name"; readonly name: string }
  | { readonly kind: "call"; readonly callee: string; readonly args: readonly Expression[] }
  | { readonly kind: "arrayLiteral"; readonly element: string; readonly size: Expression; readonly args: readonly Expression[] }
  | { readonly kind: "index"; readonly object: Expression; readonly index: Expression }
  | { readonly kind: "member"; readonly object: Expression; readonly member: string }
  | { readonly kind: "unary"; readonly operator: string; readonly operand: Expression }
  | { readonly kind: "step"; readonly operator: "++" | "--"; readonly prefix: boolean; readonly target: Expression }
  | { readonly kind: "binary"; readonly operator: string; readonly left: Expression; readonly right: Expression }
  | { readonly kind: "conditional"; readonly condition: Expression; readonly whenTrue: Expression; readonly whenFalse: Expression }
  | { readonly kind: "assign"; readonly operator: string; readonly target: Expression; readonly value: Expression }
  | { readonly kind: "sequence"; readonly items: readonly Expression[] };

export interface Declarator {
  readonly name: string;
  readonly arraySize?: Expression;
  readonly initializer?: Expression;
}

export interface Declaration {
  readonly kind: "declaration";
  readonly type: string;
  readonly isConst: boolean;
  readonly items: readonly Declarator[];
}

export type Statement =
  | Declaration
  | { readonly kind: "expression"; readonly expression: Expression }
  | { readonly kind: "block"; readonly body: readonly Statement[] }
  | { readonly kind: "if"; readonly condition: Expression; readonly then: Statement; readonly otherwise?: Statement }
  | {
      readonly kind: "for";
      readonly setup?: Statement;
      readonly condition?: Expression;
      readonly advance?: Expression;
      readonly body: Statement;
    }
  | { readonly kind: "return"; readonly value?: Expression }
  | { readonly kind: "break" }
  | { readonly kind: "continue" }
  | { readonly kind: "discard" };

export interface Parameter {
  readonly name: string;
  readonly type: string;
  readonly flow: ParameterFlow;
}

export interface FunctionDefinition {
  readonly kind: "function";
  readonly name: string;
  readonly returns: string;
  readonly parameters: readonly Parameter[];
  readonly body: readonly Statement[];
}

export interface StructDefinition {
  readonly kind: "struct";
  readonly name: string;
  readonly members: readonly Parameter[];
}

export interface GlobalDeclaration {
  readonly kind: "global";
  readonly storage: "const" | "uniform" | "out" | "private";
  readonly declaration: Declaration;
  /** Output slot, from `layout(location=n)`; zero without one. */
  readonly location: number;
}

export type ShaderItem = FunctionDefinition | StructDefinition | GlobalDeclaration;
