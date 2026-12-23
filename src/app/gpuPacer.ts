import type { DeviceClass } from "../engine/capabilities";

/** Pieces of work the GPU may hold at once: one running and one waiting, so it neither idles nor falls behind the input. */
const MAX_WAITING = 2;
/** Frame time (ms) a moving view aims for, and the band around it that changes nothing. */
const LIVE_TARGET_MS = 24;
const LIVE_SLOW_MS = 29;
const LIVE_FAST_MS = 16;
/** Share of the rays kept by each step down. */
const LIVE_STEP = 0.8;
/** Rays of a moving picture: "sharp" is the least that still looks good, "fluid" what a view that would stutter may fall to. */
export interface LivePixelFloor {
  readonly sharp: number;
  readonly fluid: number;
}

/** On a phone or headset, fluid matters more than sharp from the start. */
export const LIVE_PIXEL_FLOOR: Readonly<Record<DeviceClass, LivePixelFloor>> = {
  desktop: { sharp: 150_000, fluid: 60_000 },
  mobile: { sharp: 30_000, fluid: 30_000 },
};
/** Frame time (ms) from which a view stutters, and the one under which it can afford a sharper picture again. */
const STUTTER_MS = 45;
const STEADY_MS = 32;
/** Steps down taken before anything is measured, so the first moving frame never stalls the input. */
const LIVE_CAUTIOUS_STEPS = 6;
const SLOW_FRAMES_TO_STEP_DOWN = 3;
const FAST_FRAMES_TO_STEP_UP = 8;
/** A frame this much over the slow limit is acted on at once. */
const STALL_FACTOR = 1.6;
/** GPU time (ms) one strip of a still sample should take, so input waits no longer than that. */
const STRIP_TARGET_MS = 20;
const SHORTEST_STRIP = 4;
export const FIRST_STRIP_SHARE: Readonly<Record<DeviceClass, number>> = { desktop: 0.25, mobile: 0.05 };
const LARGEST_STRIP_GROWTH = 2;

/** Keeps the GPU's queue short and measures how long each piece of work took. */
export class GpuPacer {
  private waiting = 0;
  private finishedAt = 0;

  get isFull(): boolean {
    return this.waiting >= MAX_WAITING;
  }

  /** Counts work that was just sent; `onMeasured` gets its GPU time (ms) once `done` settles. */
  track(done: Promise<void>, onMeasured: (milliseconds: number) => void): void {
    this.waiting += 1;
    const sentAt = performance.now();
    void done.then(() => {
      this.waiting -= 1;
      const now = performance.now();
      // Work that waited behind other work only started when that finished.
      onMeasured(now - Math.max(sentAt, this.finishedAt));
      this.finishedAt = now;
    });
  }
}

/** Chooses how many rays a moving view may trace per frame so that it stays fluid on this GPU. */
export class LiveResolution {
  private steps = LIVE_CAUTIOUS_STEPS;
  /** Steps taken below the sharp floor, because the view stuttered even there. */
  private stepsBelow = 0;
  private slowFrames = 0;
  private fastFrames = 0;

  constructor(private readonly floor: LivePixelFloor) {}

  pixels(most: number): number {
    const sharp = this.sharpPixels(most);
    return Math.max(Math.min(sharp, this.floor.fluid), Math.round(sharp * LIVE_STEP ** this.stepsBelow));
  }

  record(milliseconds: number, most: number): void {
    const isAtFloor = this.sharpPixels(most) <= this.floor.sharp;
    this.slowFrames = milliseconds > (isAtFloor ? STUTTER_MS : LIVE_SLOW_MS) ? this.slowFrames + 1 : 0;
    this.fastFrames = milliseconds < (this.stepsBelow > 0 ? STEADY_MS : LIVE_FAST_MS) ? this.fastFrames + 1 : 0;
    const isSlow = this.slowFrames >= SLOW_FRAMES_TO_STEP_DOWN;
    if (isAtFloor && isSlow && this.pixels(most) > this.floor.fluid) {
      this.stepsBelow += 1;
      this.slowFrames = 0;
    } else if (!isAtFloor && (isSlow || milliseconds > LIVE_SLOW_MS * STALL_FACTOR)) {
      const stepsToTarget = Math.log(LIVE_TARGET_MS / milliseconds) / Math.log(LIVE_STEP);
      const stepsToFloor = Math.ceil(Math.log(this.floor.sharp / most) / Math.log(LIVE_STEP));
      this.steps = Math.min(stepsToFloor, this.steps + Math.max(1, Math.round(stepsToTarget)));
      this.slowFrames = 0;
    } else if (this.fastFrames >= FAST_FRAMES_TO_STEP_UP) {
      if (this.stepsBelow > 0) this.stepsBelow -= 1;
      else this.steps = Math.max(0, this.steps - 1);
      this.fastFrames = 0;
    }
  }

  /** Rays while nothing stutters. */
  private sharpPixels(most: number): number {
    return Math.max(Math.min(most, this.floor.sharp), Math.round(most * LIVE_STEP ** this.steps));
  }
}

/** Chooses how many rows of a still sample to send at once so that no piece holds the GPU for long. */
export class StripSize {
  private strip = 0;

  constructor(private readonly firstShare: number) {}

  rows(height: number, remaining: number): number {
    this.strip ||= height * this.firstShare;
    return Math.min(remaining, Math.max(SHORTEST_STRIP, Math.ceil(this.strip)));
  }

  record(milliseconds: number, rows: number, height: number): void {
    const ideal = (rows * STRIP_TARGET_MS) / Math.max(milliseconds, 0.5);
    this.strip = Math.min(height, Math.max(SHORTEST_STRIP, Math.min(ideal, rows * LARGEST_STRIP_GROWTH)));
  }
}
