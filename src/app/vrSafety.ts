/** What VR was doing when the page last wrote it down. */
export interface VrRun {
  /** The step of the picture that was being painted, counted from 1. */
  readonly step: number;
  readonly percent: number;
}

type Notes = Pick<Storage, "getItem" | "setItem" | "removeItem">;
/** A function, because a browser that blocks storage throws as soon as a page touches it. */
type NotesAccess = () => Notes;

interface Limit {
  readonly steps: number;
  /** Time (ms) when the limit ends, because other tabs or apps may have caused the crash. */
  readonly until: number;
}

const RUN_KEY = "landscape-lab-vr-activity";
const LIMIT_KEY = "landscape-lab-vr-step-limit";
const LIMIT_MS = 24 * 60 * 60 * 1000;
const NOTED_PERCENT = 10;
/** With fewer steps the picture is too blurred to be worth a visit. */
const FEWEST_STEPS = 3;

function read<T>(notes: NotesAccess, key: string): T | null {
  try {
    return JSON.parse(notes().getItem(key) ?? "null") as T | null;
  } catch {
    return null;
  }
}

function write(notes: NotesAccess, key: string, value: unknown): void {
  try {
    notes().setItem(key, JSON.stringify(value));
  } catch {
    // Without storage a crash is only not remembered.
  }
}

/**
 * Remembers what VR is doing. A headset closes a page that takes too much without telling it, so a note that is still
 * there when the page starts means a crash, and VR then stops one step earlier.
 */
export class VrSafety {
  private noted: VrRun | null = null;
  /** What VR was doing when the page crashed; null when it did not. */
  readonly crash: VrRun | null;

  constructor(
    private readonly notes: NotesAccess,
    private readonly now: () => number = Date.now,
  ) {
    this.crash = this.recordCrash();
  }

  /** The most steps that VR may paint on this device. */
  get allowedSteps(): number {
    const limit = read<Limit>(this.notes, LIMIT_KEY);
    return limit && limit.until > this.now() ? limit.steps : Number.POSITIVE_INFINITY;
  }

  note(run: VrRun): void {
    const { noted } = this;
    const isSame = noted?.step === run.step && Math.abs(noted.percent - run.percent) < NOTED_PERCENT;
    if (isSame) return;
    this.noted = run;
    write(this.notes, RUN_KEY, run);
  }

  /** VR stopped in a normal way. */
  clear(): void {
    this.noted = null;
    try {
      this.notes().removeItem(RUN_KEY);
    } catch {
      // Nothing was stored either.
    }
  }

  /** Lowers the limit when a note is left, and returns the note. */
  recordCrash(): VrRun | null {
    const run = read<VrRun>(this.notes, RUN_KEY);
    if (!run) return null;
    write(this.notes, LIMIT_KEY, { steps: Math.max(FEWEST_STEPS, run.step - 1), until: this.now() + LIMIT_MS } satisfies Limit);
    this.clear();
    return run;
  }
}
