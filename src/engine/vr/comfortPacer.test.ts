import { describe, expect, test } from "bun:test";
import { ComfortPacer, likelyDisplayRate } from "./comfortPacer";

const RATE = 72;
const FRAME_MS = 1000 / RATE;
const LATE_MS = FRAME_MS * 2;

function record(pacer: ComfortPacer, frameMs: number, times: number): void {
  for (let index = 0; index < times; index++) pacer.record(frameMs);
}

describe("ComfortPacer", () => {
  test("keeps the eye pictures sharp after a few late frames", () => {
    const pacer = new ComfortPacer(RATE);
    record(pacer, LATE_MS, 3);
    record(pacer, FRAME_MS, 200);
    expect(pacer.eyeDetail.scale).toBe(1);
  });

  test("lowers the eye pictures when frames stay late", () => {
    const pacer = new ComfortPacer(RATE);
    record(pacer, LATE_MS, 40);
    expect(pacer.eyeDetail.scale).toBeLessThan(1);
  });

  test("brings the eye pictures back after a long calm time", () => {
    const pacer = new ComfortPacer(RATE);
    record(pacer, LATE_MS, 40);
    const lowest = pacer.eyeDetail.scale;
    record(pacer, FRAME_MS, RATE * 600);
    expect(pacer.eyeDetail.scale).toBeGreaterThan(lowest);
  });

  test("ignores the gap while the headset's menu is open", () => {
    const pacer = new ComfortPacer(RATE);
    pacer.record(5000);
    expect(pacer.report.frames).toBe(0);
  });

  test("reports the frame rate that was held", () => {
    const pacer = new ComfortPacer(RATE);
    record(pacer, FRAME_MS, RATE);
    expect(pacer.report.framesPerSecond).toBeCloseTo(RATE, 5);
  });

  test("learns the rate of a display that the browser does not name", () => {
    const pacer = new ComfortPacer(null);
    record(pacer, 1000 / 60, 40);
    expect(pacer.report.displayRate).toBe(60);
  });
});

describe("likelyDisplayRate", () => {
  test("is not misled by many late frames", () => {
    const frames = [...Array(18).fill(33.3), ...Array(12).fill(16.7)];
    expect(likelyDisplayRate(frames)).toBe(60);
  });
});
