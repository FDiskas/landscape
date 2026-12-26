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
  /** The progress that was told last, and the rays that it stood for. */
  private shown = 0;
  private shownRays = 0;

  constructor(private readonly plan: BakePlan) {}

  record(rays: number): void {
    this.tracedRays += rays;
  }

  /** Whether to trace this stage (from 0), at this time after the start. */
  isWorthwhile(stage: number, elapsedMs: number): boolean {
    return stage < this.affordableStages(elapsedMs);
  }

  /**
   * How much of the work is done, 0 to 1. The expected end moves with the speed of the GPU, so new rays fill their
   * part of what was still open: the value always grows with them, and never goes back.
   */
  progress(elapsedMs: number): number {
    const stages = Math.max(this.begunStages, this.affordableStages(elapsedMs));
    const openRays = sum(this.plan.stageRays.slice(0, stages)) - this.shownRays;
    if (openRays > 0) this.shown = Math.min(1, this.shown + ((1 - this.shown) * (this.tracedRays - this.shownRays)) / openRays);
    this.shownRays = this.tracedRays;
    return this.shown;
  }

  /** Stages that have any rays yet. A stage that has begun is always finished. */
  private get begunStages(): number {
    const { stageRays } = this.plan;
    let stages = 0;
    while (stages < stageRays.length && sum(stageRays.slice(0, stages)) < this.tracedRays) stages++;
    return stages;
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
