import { describe, expect, test } from "bun:test";
import { FIRST_STRIP_SHARE, GpuPacer, LIVE_FEWEST_PIXELS, LiveResolution, StripSize } from "./gpuPacer";

const MOST_PIXELS = 1_500_000;

function settle(resolution: LiveResolution, milliseconds: number, frames: number): number {
  for (let frame = 0; frame < frames; frame++) resolution.record(milliseconds, MOST_PIXELS);
  return resolution.pixels(MOST_PIXELS);
}

describe("GpuPacer", () => {
  test("is full with two pieces of work and frees a place when one finishes", async () => {
    const pacer = new GpuPacer();
    let finish = () => {};
    pacer.track(new Promise<void>((resolve) => (finish = resolve)), () => {});
    expect(pacer.isFull).toBe(false);
    pacer.track(new Promise<void>(() => {}), () => {});
    expect(pacer.isFull).toBe(true);
    finish();
    await Promise.resolve();
    expect(pacer.isFull).toBe(false);
  });
});

describe("LiveResolution", () => {
  test("starts below the limit so the first frame does not stall", () => {
    expect(new LiveResolution(LIVE_FEWEST_PIXELS.desktop).pixels(MOST_PIXELS)).toBeLessThan(MOST_PIXELS / 2);
  });

  test("grows to the limit on a fast GPU", () => {
    expect(settle(new LiveResolution(LIVE_FEWEST_PIXELS.desktop), 5, 200)).toBe(MOST_PIXELS);
  });

  test("steps down at once after a stalled frame", () => {
    const resolution = new LiveResolution(LIVE_FEWEST_PIXELS.desktop);
    const before = resolution.pixels(MOST_PIXELS);
    expect(settle(resolution, 60, 1)).toBeLessThan(before);
  });

  test("never drops below a usable picture, nor above a small limit", () => {
    expect(settle(new LiveResolution(LIVE_FEWEST_PIXELS.desktop), 500, 50)).toBeGreaterThanOrEqual(150_000);
    expect(new LiveResolution(LIVE_FEWEST_PIXELS.desktop).pixels(100_000)).toBe(100_000);
  });

  test("goes much smaller on a phone or headset to stay fluid", () => {
    expect(settle(new LiveResolution(LIVE_FEWEST_PIXELS.mobile), 500, 50)).toBeLessThan(40_000);
  });

  test("recovers soon after a long slow stretch", () => {
    const resolution = new LiveResolution(LIVE_FEWEST_PIXELS.desktop);
    const slowest = settle(resolution, 500, 50);
    expect(settle(resolution, 5, 8)).toBeGreaterThan(slowest);
  });
});

describe("StripSize", () => {
  test("shrinks strips on a slow GPU and grows them up to a whole sample", () => {
    const slow = new StripSize(FIRST_STRIP_SHARE.desktop);
    slow.record(200, 250, 1000);
    expect(slow.rows(1000, 1000)).toBe(25);
    const fast = new StripSize(FIRST_STRIP_SHARE.desktop);
    for (let strip = 0; strip < 5; strip++) fast.record(1, fast.rows(1000, 1000), 1000);
    expect(fast.rows(1000, 1000)).toBe(1000);
  });

  test("never sends more rows than remain", () => {
    expect(new StripSize(FIRST_STRIP_SHARE.desktop).rows(1000, 7)).toBe(7);
  });
});
