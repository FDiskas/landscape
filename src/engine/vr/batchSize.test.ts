import { describe, expect, test } from "bun:test";
import { BatchSize } from "./batchSize";

function settle(pixelsPerMs: number): BatchSize {
  const batch = new BatchSize();
  for (let index = 0; index < 40; index++) batch.record(batch.pixels / pixelsPerMs);
  return batch;
}

describe("BatchSize", () => {
  test("settles near the target time", () => {
    expect(settle(20_000).pixels / 20_000).toBeCloseTo(16, 0);
  });

  test("keeps its size after one stall", () => {
    const batch = settle(10_000);
    const before = batch.pixels;
    batch.record(5000);
    expect(batch.pixels).toBe(before);
  });

  test("follows an expensive part of the scene after two batches", () => {
    const batch = settle(10_000);
    batch.record(batch.pixels / 1000);
    batch.record(batch.pixels / 1000);
    expect(batch.pixels / 1000).toBeCloseTo(16, 0);
  });

  test("starts small and never stops advancing", () => {
    expect(settle(1).pixels).toBe(new BatchSize().pixels);
  });
});
