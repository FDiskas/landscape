import { describe, expect, test } from "bun:test";
import { RayBudget } from "./rayBudget";

const FRAMES_PER_MINUTE = 72 * 60;

/**
 * Runs for a minute on a GPU that has time for `capacity` rays in a frame, in a headset that also stumbles by itself
 * every `stumbleFrames`; returns the rays of every frame.
 */
function runMinute(capacity: number, stumbleFrames = Number.POSITIVE_INFINITY): number[] {
  const budget = new RayBudget();
  let previous = 0;
  return Array.from({ length: FRAMES_PER_MINUTE }, (_, frame) => {
    if (previous > capacity || frame % stumbleFrames === stumbleFrames - 1) budget.recordLate();
    previous = budget.next();
    return previous;
  });
}

const lateFrames = (rays: readonly number[], capacity: number) => rays.filter((count) => count > capacity).length;

describe("RayBudget", () => {
  test("rests after a late frame", () => {
    const budget = new RayBudget();
    budget.next();
    budget.recordLate();
    expect(budget.next()).toBe(0);
  });

  test.each([60, 1000, 50_000])("makes few late frames and uses the GPU well when %p rays fit", (capacity) => {
    const rays = runMinute(capacity);
    expect(lateFrames(rays, capacity)).toBeLessThan(FRAMES_PER_MINUTE * 0.005);
    expect(rays.reduce((sum, count) => sum + count, 0) / rays.length).toBeGreaterThan(capacity * 0.5);
  });

  test("does not slow down for good when the headset stumbles by itself", () => {
    const [capacity, everyTwoSeconds] = [1000, 144];
    const lastSeconds = runMinute(capacity, everyTwoSeconds).slice(-everyTwoSeconds * 5);
    expect(lastSeconds.reduce((sum, count) => sum + count, 0) / lastSeconds.length).toBeGreaterThan(capacity * 0.4);
  });

  test("keeps going on a GPU that is always too slow", () => {
    expect(runMinute(1).slice(-100).some((count) => count > 0)).toBe(true);
  });
});
