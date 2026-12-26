import { describe, expect, test } from "bun:test";
import { BakePace } from "./bakePace";

const PLAN = { stageRays: [100, 1000, 1000, 1000, 1000], fewestStages: 3, timeLimitMs: 4000 };

function paceAfter(rays: number): BakePace {
  const pace = new BakePace(PLAN);
  pace.record(rays);
  return pace;
}

describe("BakePace", () => {
  test("traces everything on a fast GPU, and no more", () => {
    expect(paceAfter(3100).isWorthwhile(4, 310)).toBe(true);
    expect(paceAfter(4100).isWorthwhile(5, 410)).toBe(false);
  });

  test("traces what a picture needs, however slow the GPU is", () => {
    expect(paceAfter(1100).isWorthwhile(2, 60_000)).toBe(true);
    expect(paceAfter(2100).isWorthwhile(3, 60_000)).toBe(false);
  });

  test("begins no extra stage that would end after the limit", () => {
    expect(paceAfter(2100).isWorthwhile(3, 2100)).toBe(true);
    expect(paceAfter(3100).isWorthwhile(4, 3100)).toBe(false);
  });

  test("reaches the end with the last stage that it can afford", () => {
    const pace = paceAfter(3100);
    expect(pace.isWorthwhile(4, 3500)).toBe(false);
    expect(pace.progress(3500)).toBe(1);
  });

  test("never lets the progress go back", () => {
    const pace = paceAfter(1000);
    const early = pace.progress(10);
    expect(early).toBeGreaterThan(0);
    expect(pace.progress(9000)).toBeGreaterThanOrEqual(early);
    pace.record(3100);
    expect(pace.progress(9500)).toBe(1);
  });

  test("keeps the progress moving when a faster GPU can afford more stages", () => {
    const pace = paceAfter(1000);
    const slow = pace.progress(9000);
    pace.record(10);
    expect(pace.progress(100)).toBeGreaterThan(slow);
  });

  test("does not reach the end while a stage that has begun is open", () => {
    expect(paceAfter(2600).progress(60_000)).toBeLessThan(1);
  });
});
