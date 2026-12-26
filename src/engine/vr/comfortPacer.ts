import { LATE_FACTOR } from "./panoramaPainter";

/** How much of the headset's own picture quality is kept. Later steps cost less. */
export interface EyeDetail {
  /** Share of each side of the eye picture that is drawn. */
  readonly scale: number;
  /** 0 to 1: how much coarser the edge of the view is drawn. */
  readonly foveation: number;
}

const EYE_DETAIL_STEPS: readonly [EyeDetail, ...EyeDetail[]] = [
  { scale: 1, foveation: 0 },
  { scale: 1, foveation: 0.5 },
  { scale: 0.85, foveation: 0.7 },
  { scale: 0.7, foveation: 1 },
];

/** Rates of the displays that browsers show VR on, for browsers that do not name theirs. */
const COMMON_RATES = [60, 72, 80, 90, 120] as const;
/** The rate of a Quest, until the real one is known. */
const USUAL_RATE = 72;
const FRAMES_TO_LEARN_RATE = 30;
/** Position in the sorted frame times that slow frames do not reach. */
const FAST_SHARE = 0.25;
/** Longer gaps are the headset's menu or a pause, not slow drawing. */
const PAUSE_MS = 400;
const WINDOW_FRAMES = 72;
/** Late frames in one window that call for a cheaper eye picture. */
const LATE_FRAMES_TO_STEP_DOWN = 6;
/** On-time frames before the eye pictures get sharper again; doubles with every step down, so it cannot flicker. */
const FIRST_RECOVERY_FRAMES = 720;

/** The common display rate closest to the faster frames seen. */
export function likelyDisplayRate(frameTimes: readonly number[]): number {
  const fast = frameTimes.toSorted((a, b) => a - b)[Math.floor(frameTimes.length * FAST_SHARE)] ?? 1000 / COMMON_RATES[0];
  const rate = 1000 / fast;
  return COMMON_RATES.reduce<number>((best, common) => (Math.abs(common - rate) < Math.abs(best - rate) ? common : best), COMMON_RATES[0]);
}

export interface PacedFrame {
  /** Time (ms) since the frame before. */
  readonly frameMs: number;
  /** Whether the GPU also painted the surroundings meanwhile. */
  readonly isPainting: boolean;
}

export interface PaceReport {
  readonly frames: number;
  readonly lateFrames: number;
  readonly framesPerSecond: number;
  /** Null when the visit was too short to tell. */
  readonly displayRate: number | null;
  readonly eyeDetail: EyeDetail;
}

/** Watches the headset's frame rate and lowers the sharpness of the eye pictures before comfort suffers. */
export class ComfortPacer {
  private readonly firstFrames: number[] = [];
  private detailStep = 0;
  private recoveryFrames = FIRST_RECOVERY_FRAMES;
  private calmFrames = 0;
  private windowFrames = 0;
  private windowLate = 0;
  private frames = 0;
  private lateFrames = 0;
  private elapsedMs = 0;

  constructor(private displayRate: number | null) {}

  /** Time (ms) that the display gives each frame. */
  get displayMs(): number {
    return 1000 / (this.displayRate ?? USUAL_RATE);
  }

  get eyeDetail(): EyeDetail {
    return EYE_DETAIL_STEPS[this.detailStep] ?? EYE_DETAIL_STEPS[0];
  }

  get report(): PaceReport {
    return {
      frames: this.frames,
      lateFrames: this.lateFrames,
      framesPerSecond: this.elapsedMs > 0 ? (this.frames * 1000) / this.elapsedMs : 0,
      displayRate: this.displayRate,
      eyeDetail: this.eyeDetail,
    };
  }

  /** The headset changed its rate, or names it only now. */
  changeRate(displayRate: number): void {
    this.displayRate = displayRate;
  }

  /**
   * Counts a frame. One that the painting made late says nothing about the eye pictures: the painting slows down by
   * itself, and coarse edges of the view would show against bright clouds.
   */
  record({ frameMs, isPainting }: PacedFrame): void {
    if (frameMs <= 0 || frameMs > PAUSE_MS) return;
    if (this.displayRate === null) {
      this.firstFrames.push(frameMs);
      if (this.firstFrames.length >= FRAMES_TO_LEARN_RATE) this.displayRate = likelyDisplayRate(this.firstFrames);
      return;
    }
    const isLate = frameMs > this.displayMs * LATE_FACTOR;
    this.frames += 1;
    this.elapsedMs += frameMs;
    if (isLate) this.lateFrames += 1;
    if (isPainting) return;
    this.recoverWhenCalm(isLate);
    this.stepDownWhenLate(isLate);
  }

  private recoverWhenCalm(isLate: boolean): void {
    this.calmFrames = isLate ? 0 : this.calmFrames + 1;
    if (this.detailStep === 0 || this.calmFrames < this.recoveryFrames) return;
    this.detailStep -= 1;
    this.calmFrames = 0;
  }

  private stepDownWhenLate(isLate: boolean): void {
    this.windowFrames += 1;
    if (isLate) this.windowLate += 1;
    const mustStepDown = this.windowLate >= LATE_FRAMES_TO_STEP_DOWN;
    if (mustStepDown && this.detailStep < EYE_DETAIL_STEPS.length - 1) {
      this.detailStep += 1;
      this.recoveryFrames *= 2;
    }
    if (!mustStepDown && this.windowFrames < WINDOW_FRAMES) return;
    this.windowFrames = 0;
    this.windowLate = 0;
  }
}
