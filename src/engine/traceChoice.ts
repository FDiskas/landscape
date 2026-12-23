import { ORBITAL_SKIP_BAKE_KM } from "./bakeLayout";
import type { CrownModel } from "./catalog";
import type { Frame } from "./frame";

/**
 * What a camera shader can draw: any view, only one from so high up that no baked land shows, or a simple picture of
 * the ground for the time in which the shader for everything compiles.
 */
export type TraceScope = "everything" | "planet" | "draft";

/** Below this altitude (km) a descending view will soon need the shader for the ground. */
const GROUND_AHEAD_KM = 60;

export interface TraceBuilder<Program> {
  /** Starts to compile a camera shader. */
  readonly build: (scope: TraceScope, crowns: CrownModel) => Program;
  readonly isReady: (program: Program) => boolean;
  /** Whether shaders that a view does not need yet are compiled as well. A phone or headset stalls on each of them. */
  readonly compilesAhead: boolean;
}

export const isPlanetView = ({ camera }: Pick<Frame, "camera">): boolean => camera.altitude >= ORBITAL_SKIP_BAKE_KM;

/**
 * Picks the camera shader for a view. The one for the ground can draw everything, but it is three times the size of
 * the one for the planet, which is all that a view from space needs.
 */
export class TraceChoice<Program> {
  private readonly built = new Map<string, Program>();

  constructor(private readonly builder: TraceBuilder<Program>) {}

  get programs(): Iterable<Program> {
    return this.built.values();
  }

  /** The shader to draw this frame with; null while it compiles. */
  find(frame: Pick<Frame, "scene" | "camera">): Program | null {
    const { crowns } = frame.scene;
    if (!isPlanetView(frame)) return this.readyOne(this.get("everything", crowns));
    const { compilesAhead } = this.builder;
    const hasOther = this.built.has(this.keyOf("everything", crowns));
    const planet = compilesAhead || !hasOther || this.built.has(this.keyOf("planet", crowns)) ? this.readyOne(this.get("planet", crowns)) : null;
    const found = planet ?? (hasOther ? this.readyOne(this.get("everything", crowns)) : null);
    if (found && (compilesAhead || frame.camera.altitude < GROUND_AHEAD_KM)) this.get("everything", crowns);
    return found;
  }

  /** The simple shader to draw the ground with until `find` has one; null while it compiles, and where it would only add to the wait. */
  findDraft(frame: Pick<Frame, "scene" | "camera">): Program | null {
    if (!this.builder.compilesAhead || isPlanetView(frame)) return null;
    return this.readyOne(this.get("draft", frame.scene.crowns));
  }

  clear(): void {
    this.built.clear();
  }

  private readyOne(program: Program): Program | null {
    return this.builder.isReady(program) ? program : null;
  }

  private get(scope: TraceScope, crowns: CrownModel): Program {
    const key = this.keyOf(scope, crowns);
    const known = this.built.get(key);
    if (known) return known;
    const program = this.builder.build(scope, crowns);
    this.built.set(key, program);
    return program;
  }

  /** No tree shows from space and a draft has only simple ones, so all crown models share these shaders. */
  private keyOf(scope: TraceScope, crowns: CrownModel): string {
    return scope === "everything" ? crowns : scope;
  }
}
