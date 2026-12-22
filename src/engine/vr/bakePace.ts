export interface BakePlan {
  /** Rays of each stage, in the order in which they are traced. */
  readonly stageRays: readonly number[];
  /** Stages that a picture needs, however long they take. */
  readonly fewestStages: number;
  /** Further stages only make the picture calmer: none begins that would end after this time. */
  readonly timeLimitMs: number;
}

const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);

/** Decides how much of a picture is worth waiting for on this GPU, and how far that is. */
export class BakePace {
  private tracedRays = 0;
  private shown = 0;

  constructor(private readonly plan: BakePlan) {}

  record(rays: number): void {
    this.tracedRays += rays;
  }

  /** Whether to trace this stage (from 0), at this time after the start. */
  isWorthwhile(stage: number, elapsedMs: number): boolean {
    return stage < this.affordableStages(elapsedMs);
  }

  /** Share of the expected work that is done, 0 to 1. It never goes back when the GPU gets slower. */
  progress(elapsedMs: number): number {
    const expected = sum(this.plan.stageRays.slice(0, this.affordableStages(elapsedMs)));
    this.shown = Math.max(this.shown, Math.min(1, this.tracedRays / expected));
    return this.shown;
  }

  /** Stages that end within the time limit at the speed so far, but never fewer than a picture needs. */
  private affordableStages(elapsedMs: number): number {
    const { stageRays, fewestStages, timeLimitMs } = this.plan;
    const raysPerMs = this.tracedRays / Math.max(1, elapsedMs);
    let stages = Math.min(fewestStages, stageRays.length);
    while (stages < stageRays.length && sum(stageRays.slice(0, stages + 1)) <= raysPerMs * timeLimitMs) stages++;
    return stages;
  }
}
