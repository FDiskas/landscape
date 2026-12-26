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
/** How the strips of a still sample are cut on one kind of device. */
export interface StripLimits {
  /** Share of the image in the very first strip, before anything is measured. */
  readonly firstShare: number;
  /** GPU time (ms) of one strip: well below a frame of the screen, because the browser draws its page with the same GPU. */
  readonly targetMs: number;
}

/** A headset draws the room and all of its windows 72 to 120 times a second beside the page. */
export const STRIP_LIMITS: Readonly<Record<DeviceClass | "headset", StripLimits>> = {
  desktop: { firstShare: 0.05, targetMs: 8 },
  mobile: { firstShare: 0.05, targetMs: 8 },
  headset: { firstShare: 0.025, targetMs: 5 },
};
const SHORTEST_STRIP = 4;
/** Keeps a slow GPU, or one whose answers come late, from refining forever. */
const MOST_STRIPS_PER_SAMPLE = 40;
const LARGEST_STRIP_GROWTH = 2;
/** Parts of the image, from bottom to top, whose cost is known apart: ground costs up to ten times more than sky. */
const COST_BANDS = 32;
const SHORTEST_MEASURED_MS = 0.5;
/** Most of a measured time (ms) that can be the wait for the answer: timers in a page are up to this late. */
const LONGEST_ANSWER_DELAY_MS = 4;
/** Keeps the GPU's queue short and measures how long each piece of work took. */
export class GpuPacer {
  private waiting = 0;
  private finishedAt = 0;

  get isFull(): boolean {
    return this.waiting >= MAX_WAITING;
  }

  get isBusy(): boolean {
    return this.waiting > 0;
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

/**
 * Takes out of a measured time how late the browser tells that the GPU is done. Counted as work, that delay would
 * make strips ever smaller without any gain.
 */
export class AnswerDelay {
  private shortestMs = LONGEST_ANSWER_DELAY_MS;

  workIn(milliseconds: number): number {
    this.shortestMs = Math.min(this.shortestMs, milliseconds);
    return milliseconds - this.shortestMs;
  }
}

/** Some rows of an image. */
export interface Strip {
  readonly firstRow: number;
  readonly rows: number;
  readonly height: number;
}

/** Chooses how many rows of a still sample to send at once so that no piece holds the GPU for long. */
export class StripSize {
  /** What the whole image would cost (ms) at the price of each band; empty where this view was not measured yet. */
  private bandCosts: (number | undefined)[] = [];
  private lastCost: number;
  private lastShare: number;

  constructor(private readonly limits: StripLimits) {
    this.lastCost = limits.targetMs / limits.firstShare;
    this.lastShare = limits.firstShare / LARGEST_STRIP_GROWTH;
  }

  /** Forgets where the last view was cheap, and starts as if all of the new one were as dear as its dearest part. */
  startView(): void {
    const known = this.bandCosts.filter((cost) => cost !== undefined);
    this.bandCosts = [];
    if (known.length === 0) return;
    this.lastCost = Math.max(...known);
    this.lastShare = this.limits.targetMs / this.lastCost;
  }

  rows(height: number, firstRow: number): number {
    const shortest = Math.max(SHORTEST_STRIP, height / MOST_STRIPS_PER_SAMPLE);
    const wanted = Math.max(shortest, this.affordableShare(firstRow / height) * height);
    return Math.min(height - firstRow, Math.ceil(wanted));
  }

  record(milliseconds: number, { firstRow, rows, height }: Strip): void {
    this.lastShare = rows / height;
    this.lastCost = Math.max(milliseconds, SHORTEST_MEASURED_MS) / this.lastShare;
    const lastBand = Math.ceil(((firstRow + rows) / height) * COST_BANDS);
    for (let band = Math.floor((firstRow / height) * COST_BANDS); band < lastBand; band++) this.bandCosts[band] = this.lastCost;
  }

  /** Share of the image, from `start` up, that fits in the target time. Grows slowly over parts that were not measured. */
  private affordableShare(start: number): number {
    let share = 0;
    let budgetMs = this.limits.targetMs;
    let isMeasured = true;
    for (let band = Math.floor(start * COST_BANDS); band < COST_BANDS && budgetMs > 0; band++) {
      const cost = this.bandCosts[band];
      isMeasured &&= cost !== undefined;
      const bandShare = (band + 1) / COST_BANDS - Math.max(start, band / COST_BANDS);
      const affordable = Math.min(bandShare, budgetMs / (cost ?? this.lastCost));
      share += affordable;
      budgetMs = affordable < bandShare ? 0 : budgetMs - affordable * (cost ?? this.lastCost);
    }
    return isMeasured ? share : Math.min(share, this.lastShare * LARGEST_STRIP_GROWTH);
  }
}
