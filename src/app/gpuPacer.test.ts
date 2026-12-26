import { describe, expect, test } from "bun:test";
import { AnswerDelay, GpuPacer, LIVE_PIXEL_FLOOR, LiveResolution, STRIP_LIMITS, StripSize } from "./gpuPacer";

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

  test("is busy until the last piece of work finishes", async () => {
    const pacer = new GpuPacer();
    expect(pacer.isBusy).toBe(false);
    pacer.track(Promise.resolve(), () => {});
    expect(pacer.isBusy).toBe(true);
    await Promise.resolve();
    expect(pacer.isBusy).toBe(false);
  });
});

describe("LiveResolution", () => {
  test("starts below the limit so the first frame does not stall", () => {
    expect(new LiveResolution(LIVE_PIXEL_FLOOR.desktop).pixels(MOST_PIXELS)).toBeLessThan(MOST_PIXELS / 2);
  });

  test("grows to the limit on a fast GPU", () => {
    expect(settle(new LiveResolution(LIVE_PIXEL_FLOOR.desktop), 5, 200)).toBe(MOST_PIXELS);
  });

  test("steps down at once after a stalled frame", () => {
    const resolution = new LiveResolution(LIVE_PIXEL_FLOOR.desktop);
    const before = resolution.pixels(MOST_PIXELS);
    expect(settle(resolution, 60, 1)).toBeLessThan(before);
  });

  test("stays sharp on a slow desktop as long as the view does not stutter", () => {
    expect(settle(new LiveResolution(LIVE_PIXEL_FLOOR.desktop), 40, 50)).toBe(LIVE_PIXEL_FLOOR.desktop.sharp);
  });

  test("gives up sharpness for a view that stutters, and takes it back once it is steady", () => {
    const resolution = new LiveResolution(LIVE_PIXEL_FLOOR.desktop);
    const stuttering = settle(resolution, 120, 50);
    expect(stuttering).toBeWithin(LIVE_PIXEL_FLOOR.desktop.fluid, LIVE_PIXEL_FLOOR.desktop.sharp);
    expect(settle(resolution, 38, 50)).toBe(stuttering);
    expect(settle(resolution, 25, 50)).toBe(LIVE_PIXEL_FLOOR.desktop.sharp);
  });

  test("never drops below a usable picture, nor above a small limit", () => {
    expect(settle(new LiveResolution(LIVE_PIXEL_FLOOR.desktop), 500, 50)).toBeGreaterThanOrEqual(LIVE_PIXEL_FLOOR.desktop.fluid);
    expect(new LiveResolution(LIVE_PIXEL_FLOOR.desktop).pixels(100_000)).toBe(100_000);
  });

  test("goes much smaller on a phone or headset to stay fluid", () => {
    expect(settle(new LiveResolution(LIVE_PIXEL_FLOOR.mobile), 500, 50)).toBeLessThan(40_000);
  });

  test("recovers soon after a long slow stretch", () => {
    const resolution = new LiveResolution(LIVE_PIXEL_FLOOR.desktop);
    const slowest = settle(resolution, 500, 50);
    expect(settle(resolution, 5, 8)).toBeGreaterThan(slowest);
  });
});

describe("AnswerDelay", () => {
  test("takes the shortest time seen as the delay of every answer", () => {
    const delay = new AnswerDelay();
    delay.workIn(3);
    expect(delay.workIn(11)).toBe(8);
  });

  test("does not take the work of a slow GPU for a delay", () => {
    expect(new AnswerDelay().workIn(30)).toBe(26);
  });
});

const HEIGHT = 1000;
const HORIZON = 500;

/** Milliseconds per row of a view with dear ground below a cheap sky. */
const groundAndSky = (row: number) => (row < HORIZON ? 0.4 : 0.01);

/** Draws one sample strip by strip and returns how long each strip took. */
function drawSample(size: StripSize, costOfRow: (row: number) => number): number[] {
  const times: number[] = [];
  for (let firstRow = 0; firstRow < HEIGHT; ) {
    const rows = size.rows(HEIGHT, firstRow);
    let milliseconds = 0;
    for (let row = firstRow; row < firstRow + rows; row++) milliseconds += costOfRow(row);
    size.record(milliseconds, { firstRow, rows, height: HEIGHT });
    times.push(milliseconds);
    firstRow += rows;
  }
  return times;
}

describe("StripSize", () => {
  const { targetMs } = STRIP_LIMITS.desktop;

  test("starts with a small strip", () => {
    expect(new StripSize(STRIP_LIMITS.desktop).rows(HEIGHT, 0)).toBe(HEIGHT * STRIP_LIMITS.desktop.firstShare);
  });

  test("grows to a whole sample on a fast GPU", () => {
    const size = new StripSize(STRIP_LIMITS.desktop);
    drawSample(size, () => 0.001);
    expect(size.rows(HEIGHT, 0)).toBe(HEIGHT);
  });

  test("keeps dear ground short after a cheap sky", () => {
    const size = new StripSize(STRIP_LIMITS.desktop);
    drawSample(size, groundAndSky);
    expect(Math.max(...drawSample(size, groundAndSky))).toBeLessThan(targetMs * 1.5);
  });

  test("starts a new view as carefully as the dearest part of the last one", () => {
    const size = new StripSize(STRIP_LIMITS.desktop);
    drawSample(size, groundAndSky);
    size.startView();
    expect(size.rows(HEIGHT, HORIZON) * groundAndSky(0)).toBeLessThanOrEqual(STRIP_LIMITS.desktop.targetMs * 1.5);
  });

  test("finishes a sample in a limited number of strips on a very slow GPU", () => {
    const size = new StripSize(STRIP_LIMITS.headset);
    drawSample(size, () => 5);
    expect(drawSample(size, () => 5).length).toBeLessThanOrEqual(40);
  });

  test("never sends more rows than remain", () => {
    expect(new StripSize(STRIP_LIMITS.desktop).rows(HEIGHT, 993)).toBe(7);
  });
});
