import { describe, expect, test } from "bun:test";
import { FEWEST_RAYS, TileCursor } from "./tileCursor";

const EDGE = 64;

/** How often each pixel of the tile was handed out when the steps have these sizes, over and over. */
function coverage(sizes: readonly number[]): number[] {
  const cursor = new TileCursor(EDGE);
  const counts = new Array<number>(EDGE * EDGE).fill(0);
  for (let step = 0; !cursor.isDone; step++) {
    const { x, y, width, height } = cursor.next(sizes[step % sizes.length]!);
    for (let row = y; row < y + height; row++) for (let column = x; column < x + width; column++) counts[row * EDGE + column]! += 1;
  }
  return counts;
}

describe("TileCursor", () => {
  test.each([[[1]], [[90]], [[EDGE * 4]], [[1_000_000]], [[20, 700, 3000]]])("covers each pixel once with steps of %p", (sizes) => {
    expect(coverage(sizes).every((count) => count === 1)).toBe(true);
  });

  test("keeps the smallest step small", () => {
    const { width, height } = new TileCursor(EDGE).next(1);
    expect(width * height).toBe(FEWEST_RAYS);
  });

  test("does not hand out many more pixels than asked", () => {
    const { width, height } = new TileCursor(EDGE).next(1000);
    expect(width * height).toBeLessThanOrEqual(1000);
  });

  test("tells how far it is", () => {
    const cursor = new TileCursor(EDGE);
    cursor.next((EDGE * EDGE) / 2);
    expect(cursor.progress).toBe(0.5);
  });
});
