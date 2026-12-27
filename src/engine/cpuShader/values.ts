import type { TexelLattice } from "./texelLattice";

/**
 * A GLSL value on the CPU: vectors, matrices (column by column), structs and arrays are all lists. Nothing changes a list
 * once it is made, so assigning one is safe without a copy.
 */
export type Value = number | boolean | TexelLattice | readonly Value[];

const isList = (value: Value): value is readonly number[] => Array.isArray(value);
const at = (value: Value, index: number): number => (isList(value) ? value[index]! : (value as number));

/** Applies a scalar function to each component; scalars stand for vectors of equal components. */
export function eachComponent(apply: (...components: number[]) => number, args: readonly Value[]): Value {
  const longest = args.find(isList);
  if (!longest) return apply(...(args as number[]));
  return longest.map((_, index) => apply(...args.map((arg) => at(arg, index))));
}

/** `eachComponent` for the two operands of an operator, which is most of the work of a shader. */
export function pairComponents(apply: (a: number, b: number) => number, a: Value, b: Value): Value {
  if (typeof a === "number" && typeof b === "number") return apply(a, b);
  const { length } = isList(a) ? a : (b as readonly number[]);
  const result = new Array<number>(length);
  for (let index = 0; index < length; index++) result[index] = apply(at(a, index), at(b, index));
  return result;
}

export function dot(a: Value, b: Value): number {
  if (!isList(a)) return (a as number) * (b as number);
  let sum = 0;
  for (let index = 0; index < a.length; index++) sum += a[index]! * at(b, index);
  return sum;
}
