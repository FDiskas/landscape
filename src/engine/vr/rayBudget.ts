import { FEWEST_RAYS } from "./tileCursor";

const FIRST_RAYS = 128;
const MOST_RAYS = 400_000;
const GROWTH = 1.3;
/** How far below the amount that made a frame late the budget stays. */
const SHARE_AFTER_LATE = 0.55;
/** An amount that went well before cannot be this wrong, so trouble never takes more than this share of it at once. */
const KEPT_OF_PROVEN = 0.5;
/** The ceiling doubles in about 700 steps, because other rays may cost less. */
const CEILING_RECOVERY = 1.001;
/** One late frame may have any cause. Another one within this many steps is taken for a sign of too many rays. */
const SUSPICIOUS_STEPS = 60;
/** Frames without any tracing after a late one, so that one stumble stays one stumble. */
const REST_FRAMES = 12;

/** Chooses how many rays fit beside the eye pictures in each frame. Smooth frames always come first. */
export class RayBudget {
  private rays = FIRST_RAYS;
  private ceiling = MOST_RAYS;
  /** The most rays that lately went well. */
  private proven = 0;
  private stepsSinceLate = SUSPICIOUS_STEPS;
  private restingFrames = 0;

  /** Whether it still leaves the GPU alone after a late frame. */
  get isResting(): boolean {
    return this.restingFrames > 0;
  }

  /** Rays for the next frame; 0 to leave the GPU alone. */
  next(): number {
    if (this.isResting) {
      this.restingFrames -= 1;
      return 0;
    }
    this.stepsSinceLate += 1;
    this.proven = Math.max(this.proven, this.rays);
    this.ceiling = Math.min(MOST_RAYS, this.ceiling * CEILING_RECOVERY);
    this.rays = Math.min(this.ceiling, this.rays * GROWTH);
    return Math.round(this.rays);
  }

  /** The last rays made a frame late. */
  recordLate(): void {
    const reduced = Math.max(FEWEST_RAYS, this.rays * SHARE_AFTER_LATE);
    if (this.stepsSinceLate < SUSPICIOUS_STEPS) {
      this.ceiling = Math.max(reduced, this.proven * KEPT_OF_PROVEN);
      this.proven = this.ceiling;
    }
    this.rays = Math.min(reduced, this.ceiling);
    this.stepsSinceLate = 0;
    this.restingFrames = REST_FRAMES;
  }
}
