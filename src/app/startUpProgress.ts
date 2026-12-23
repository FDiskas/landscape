import type { Readiness } from "../engine/landscapeRenderer";

/** Share of the ring that finished parts fill. The rest fills with time: the camera shader is one part but takes most of the wait. */
const PARTS_SHARE = 0.3;
/** Seconds after which about two thirds of the timed share is full. A desktop compiles the camera shader in about 55 s. */
const TIME_SCALE_SECONDS = 28;
/** The ring closes only when the view is there. */
const MOST_PROGRESS = 0.99;

/** How far the start of live 3D is, from 0 to 1. An estimate: the browser does not tell how far a shader is. */
export function startUpProgress(readiness: Pick<Readiness, "done" | "total"> | null, seconds: number): number {
  const finishedParts = readiness && readiness.total > 0 ? readiness.done / readiness.total : 0;
  const passedTime = 1 - Math.exp(-seconds / TIME_SCALE_SECONDS);
  return Math.min(MOST_PROGRESS, PARTS_SHARE * finishedParts + (1 - PARTS_SHARE) * passedTime);
}
