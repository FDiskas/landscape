import type { Vec3 } from "../catalog";
import type { UniformValues } from "../gl";
import type { GpuFence, GpuFences } from "../landscapeRenderer";
import type { Panorama, RayKind } from "./panorama";
import { RayBudget } from "./rayBudget";
import type { Surroundings } from "./surroundings";
import { FEWEST_RAYS } from "./tileCursor";
import type { EyeView, PaintMoment, VrPicture } from "./vrPicture";

/** A frame this many times longer than the display's own is one the wearer missed. */
export const LATE_FACTOR = 1.5;
/** Until there is a picture nothing can stutter, so the first one may take this much more of each frame. */
const LATE_FACTOR_BEFORE_PICTURE = 4;
/** How much each frame without any painting counts for the headset's usual frame time. */
const USUAL_SHARE = 0.1;
/** Longer than this many frames of the display is a pause, not the usual time. */
const LONGEST_USUAL_FRAMES = 4;

/** Makes a panorama sharper beside the eye pictures: never more than one piece of work waits for the GPU. */
export class PanoramaPainter implements VrPicture {
  private readonly budgets = new Map<RayKind, RayBudget>();
  /** The one that chose the last rays, and gets the blame for a late frame. */
  private budget = new RayBudget();
  private fence: GpuFence | null = null;
  /** Frame time (ms) without any painting. A headset that is slow by itself must not stop the painting. */
  private usualMs = 0;

  constructor(
    private readonly fences: GpuFences,
    private readonly panorama: Panorama,
  ) {}

  get finishedStages(): number {
    return this.panorama.finishedStages;
  }

  get canBeShown(): boolean {
    return this.panorama.canBeShown;
  }

  get isPainting(): boolean {
    return this.fence !== null;
  }

  get surroundings(): Surroundings {
    return this.panorama.surroundings;
  }

  progressAt(gaze: Vec3): number {
    return this.panorama.progressAt(gaze);
  }

  drawEye(view: EyeView): void {
    this.panorama.drawEye(view);
  }

  bindDistances(): UniformValues {
    return this.panorama.bindDistances();
  }

  /** Does this frame's share of the work, if there is time and anything to do. */
  paint({ gaze, frameMs, displayMs }: PaintMoment): void {
    const { panorama } = this;
    panorama.fade(frameMs / 1000);
    const hadPicture = panorama.canBeShown;
    const isLate = frameMs > this.usualFrame(displayMs) * (hadPicture ? LATE_FACTOR : LATE_FACTOR_BEFORE_PICTURE);
    if (this.fence && isLate && !this.budget.isResting) this.budget.recordLate();
    if (!this.fence && frameMs > 0) this.usualMs += (Math.min(frameMs, displayMs * LONGEST_USUAL_FRAMES) - this.usualMs) * USUAL_SHARE;
    if (this.isGpuBusy()) return;
    const kind = panorama.aim(gaze);
    if (!kind) return;
    if (!this.budget.isResting) this.budget = this.budgetFor(kind);
    const rays = this.budget.next();
    if (rays === 0) return;
    this.trace(rays, kind, gaze);
    this.fence = this.fences.createFence();
    // The first picture was made in a hurry; from now on the eye pictures need most of each frame.
    if (panorama.canBeShown !== hadPicture) this.budgets.clear();
  }

  /** Goes on from tile to tile while the rays last and stay of the same kind. */
  private trace(rays: number, kind: RayKind, gaze: Vec3): void {
    for (let left = rays; left >= FEWEST_RAYS && this.panorama.aim(gaze) === kind; ) left -= this.panorama.trace(left);
  }

  private usualFrame(displayMs: number): number {
    return Math.max(displayMs, this.usualMs);
  }

  private budgetFor(kind: RayKind): RayBudget {
    const known = this.budgets.get(kind);
    if (known) return known;
    const budget = new RayBudget();
    this.budgets.set(kind, budget);
    return budget;
  }

  dispose(): void {
    if (this.fence) this.fences.deleteFence(this.fence);
    this.fence = null;
    this.panorama.dispose();
  }

  private isGpuBusy(): boolean {
    if (!this.fence) return false;
    if (!this.fences.isFenceDone(this.fence)) return true;
    this.fences.deleteFence(this.fence);
    this.fence = null;
    return false;
  }
}
