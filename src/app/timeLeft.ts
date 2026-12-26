/** Before this, the speed so far says little about the rest. */
const MIN_ELAPSED_MS = 2000;
const MIN_PROGRESS = 0.05;
/** Steps in which the seconds count down, so that the text does not flicker. */
const SECONDS_STEP = 5;
const MINUTES_FROM_SECONDS = 90;
const SECONDS_PER_MINUTE = 60;

/** The time that a task still needs in plain words, or null while that is a guess. */
export function describeTimeLeft(progress: number, elapsedMs: number): string | null {
  if (elapsedMs < MIN_ELAPSED_MS || progress < MIN_PROGRESS || progress >= 1) return null;
  const secondsLeft = (elapsedMs * (1 - progress)) / progress / 1000;
  if (secondsLeft <= SECONDS_STEP) return "a few seconds left";
  if (secondsLeft < MINUTES_FROM_SECONDS) return `about ${Math.ceil(secondsLeft / SECONDS_STEP) * SECONDS_STEP} s left`;
  return `about ${Math.round(secondsLeft / SECONDS_PER_MINUTE)} min left`;
}
