export interface VrWork {
  /** The level that is being prepared, counted from 1. */
  readonly step: number;
  readonly steps: number;
  /** Whole percent of this level. */
  readonly percent: number;
  /** For this level; null while it is too early to tell. */
  readonly secondsLeft: number | null;
  /** Whether an earlier level is finished, so that VR can open already. */
  readonly canEnter: boolean;
}

/** Where the picture for VR stands. */
export type VrStatus =
  | { readonly phase: "idle" }
  | ({ readonly phase: "working" } & VrWork)
  | { readonly phase: "ready"; readonly step: number; readonly steps: number };

const IDLE: VrStatus = { phase: "idle" };

/** Tells the VR button and its notice about progress without drawing the rest of the page again. */
export class VrStatusStore {
  private current = IDLE;
  private readonly listeners = new Set<() => void>();

  readonly getSnapshot = (): VrStatus => this.current;

  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  show(status: VrStatus): void {
    if (JSON.stringify(status) === JSON.stringify(this.current)) return;
    this.current = status;
    for (const listener of this.listeners) listener();
  }

  showIdle(): void {
    this.show(IDLE);
  }
}

const EARLIEST_ESTIMATE = 0.05;
const ROUNDING_S = 5;

/** Seconds that a level still needs, rounded up so that the text stays calm; null while it is too early to tell. */
export function secondsLeft(elapsedMs: number, share: number): number | null {
  if (share < EARLIEST_ESTIMATE) return null;
  const seconds = (elapsedMs * (1 - share)) / share / 1000;
  return Math.ceil(seconds / ROUNDING_S) * ROUNDING_S;
}

function describeTime(seconds: number | null): string {
  if (seconds === null) return "";
  return seconds < 90 ? `, about ${seconds} s left` : `, about ${Math.round(seconds / 60)} min left`;
}

/** The progress in words; null when there is nothing to tell. */
export function describeVrStatus(status: VrStatus): string | null {
  if (status.phase === "idle") return null;
  if (status.phase === "ready") return "VR is ready. Press the headset to enter.";
  const { step, steps, percent, canEnter } = status;
  const progress = `step ${step} of ${steps}, ${percent}%${describeTime(status.secondsLeft)}`;
  if (!canEnter) return `Preparing VR: ${progress}.`;
  return `VR is ready. Press the headset to enter, or wait for a sharper picture: ${progress}.`;
}
