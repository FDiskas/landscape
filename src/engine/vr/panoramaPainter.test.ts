import { describe, expect, test } from "bun:test";
import type { GpuFences } from "../landscapeRenderer";
import type { Panorama } from "./panorama";
import { PanoramaPainter } from "./panoramaPainter";

const DISPLAY_MS = 1000 / 72;
const FRAMES = 72 * 20;

interface Headset {
  /** Rays that fit into a frame beside the eye pictures. */
  readonly capacity: number;
  /** Frame time (ms) without any rays. */
  readonly usualMs?: number;
  /** Frames until the browser notices that the GPU is done. */
  readonly noticeFrames?: number;
}

/** Paints for 20 seconds in a made-up headset; returns the rays and the frames that the rays made late. */
function paintIn({ capacity, usualMs = DISPLAY_MS, noticeFrames = 2 }: Headset): { rays: number; lateFrames: number } {
  let [frame, doneAt, sent, rays, lateFrames] = [0, 0, 0, 0, 0];
  const fences: GpuFences = {
    createFence: () => {
      doneAt = frame + noticeFrames;
      return {};
    },
    isFenceDone: () => frame >= doneAt,
    deleteFence: () => undefined,
  };
  const panorama = {
    canBeShown: true,
    fade: () => undefined,
    aim: () => "ground 0",
    trace: (count: number) => {
      sent += count;
      return count;
    },
  } as unknown as Panorama;
  const painter = new PanoramaPainter(fences, panorama);
  for (; frame < FRAMES; frame++) {
    const isLate = sent > capacity;
    if (isLate) lateFrames += 1;
    rays += sent;
    sent = 0;
    painter.paint({ gaze: [0, 0, 1], frameMs: isLate ? usualMs * 2 : usualMs, displayMs: DISPLAY_MS });
  }
  return { rays, lateFrames };
}

describe("PanoramaPainter", () => {
  test.each([2, 8])("uses the GPU well when the browser notices %p frames later that it is done", (noticeFrames) => {
    const { rays, lateFrames } = paintIn({ capacity: 1000, noticeFrames });
    const steps = FRAMES / noticeFrames;
    expect(rays).toBeGreaterThan(steps * 1000 * 0.4);
    expect(lateFrames).toBeLessThan(FRAMES * 0.01);
  });

  test("goes on in a headset that never reaches its display's rate", () => {
    const { rays } = paintIn({ capacity: 1000, usualMs: DISPLAY_MS * 2 });
    expect(rays).toBeGreaterThan((FRAMES / 2) * 1000 * 0.4);
  });
});
