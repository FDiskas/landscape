import type { CameraBasis } from "./camera";
import type { Frame } from "./frame";
import { smoothstep } from "./mathUtil";
import { basisInPatch, isNearPatch, patchOrigin } from "./patchFrame";

/** Time (ms) in which the land of a moving view turns into the land that takes its place. */
const FADE_MS = 1_000;
/** After a pause (ms) as long as this the picture before is no longer worth keeping. */
const LONGEST_GAP_MS = 1_500;
/** An eye that moves by more than this share of its altitude (plus some km) between two pictures has jumped. */
const JUMP_PER_ALTITUDE = 0.5;
const SMALLEST_JUMP_KM = 0.05;
/** One picture never replaces more than this share, so that the noise of its few rays does not show at the end. */
const MOST_PER_PICTURE = 0.25;

/** Which land a picture shows. Null where it shows none of that kind, so that nothing can take its place. */
export interface LandShown {
  /** The baked patch around the view. */
  readonly patch: string | null;
  /** The map of the region that is seen from higher up. */
  readonly region: string | null;
}

interface Picture {
  readonly frame: Frame;
  readonly basis: CameraBasis;
  readonly land: LandShown;
  readonly at: number;
}

const differs = (before: string | null, now: string | null): boolean => before !== null && now !== null && before !== now;

function hasSuddenChange(before: Picture, now: Picture): boolean {
  if ((before.frame.cut ?? 0) !== (now.frame.cut ?? 0)) return true;
  return differs(before.land.patch, now.land.patch) || differs(before.land.region, now.land.region);
}

/** Whether the later picture goes on from where the earlier one was, so that one can turn into the other. */
function goesOn(before: Picture, now: Picture): boolean {
  if (now.at - before.at > LONGEST_GAP_MS) return false;
  const step = { from: patchOrigin(before.frame), to: patchOrigin(now.frame) };
  if (!isNearPatch(step, now.frame.camera.altitude)) return false;
  const { eye: from } = basisInPatch(before.basis, step);
  const { eye: to } = now.basis;
  const wayKm = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
  return wayKm < SMALLEST_JUMP_KM + JUMP_PER_ALTITUDE * now.frame.camera.altitude;
}

/** Notices when other land takes the place of the land in a moving view, and has the pictures fade into each other. */
export class LandFade {
  private last: Picture | null = null;
  private startedAt = -Infinity;

  isFading(now: number): boolean {
    return now - this.startedAt < FADE_MS;
  }

  /** Share (0..1) by which the picture now drawn replaces the one before it; null when there is nothing to fade. */
  next(picture: Picture): number | null {
    const { last } = this;
    this.last = picture;
    if (!last || !goesOn(last, picture)) {
      this.startedAt = -Infinity;
      return null;
    }
    // A change in the middle of a fade makes it longer. To start again would hold back the first change.
    if (hasSuddenChange(last, picture)) this.startedAt = Math.max(this.startedAt, last.at - (this.isFading(last.at) ? FADE_MS / 2 : 0));
    if (!this.isFading(picture.at)) return null;
    const shareAt = (time: number) => smoothstep(0, FADE_MS, time - this.startedAt);
    const before = shareAt(last.at);
    return Math.min(MOST_PER_PICTURE, (shareAt(picture.at) - before) / (1 - before));
  }

  /** The view stands still or has been drawn anew. */
  reset(): void {
    this.last = null;
    this.startedAt = -Infinity;
  }
}
