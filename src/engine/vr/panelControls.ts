import { comfortable, DEFAULT_DEPTH_SETTINGS, mostEyeDistance, type DepthSettings } from "./depthScale";
import { SLIDERS, type PanelLayout, type PanelPixel, type PanelTarget, type SliderId } from "./panelLayout";
import type { HeadPose } from "./roomAnchor";
import { facingOf, placeAround, pointOnPlate, type PlatePlace, type Ray } from "./roomPlate";

/** A controller or a hand, as it points in this frame. */
export interface RoomPointer {
  /** Tells the pointers apart from frame to frame. */
  readonly source: object;
  readonly ray: Ray;
  /** Whether it was pressed since the frame before. */
  readonly wasPressed: boolean;
  readonly isHeld: boolean;
  /** Thumbstick to the side, -1 to 1. */
  readonly stick: number;
}

export interface ControlMoment {
  readonly head: HeadPose;
  readonly pointers: readonly RoomPointer[];
  /** Time since the frame before. */
  readonly seconds: number;
}

/** Within reach of a look, a little below it, so that the land stays in sight. */
const PANEL_DISTANCE = 1.3;
const METRES_PER_PIXEL = 0.72 / 768;
const PANEL_DROP = 0.2;
/** A thumbstick at rest is never exactly in the middle. */
const STICK_DEAD_ZONE = 0.2;
/** Share of a track that a thumbstick covers in one second. */
const STICK_SPEED = 0.5;

export interface PanelActions {
  readonly onClose: (settings: DepthSettings) => void;
  /** A scene was pressed; scenes count from 0 in the order of the layout. */
  readonly onScene: (index: number) => void;
  readonly onExit: () => void;
}

/** What the panel in the headset does: a press opens it, a press beside it closes it. */
export class PanelControls {
  /** Where the panel floats; null while it is closed. */
  place: PlatePlace | null = null;
  /** True distance (km) of the nearest ground, which limits how wide the eyes may go. */
  nearestKm = Number.POSITIVE_INFINITY;
  private grabbed: { readonly source: object; readonly slider: SliderId } | null = null;
  private lastSlider: SliderId = "depth";

  constructor(
    readonly layout: PanelLayout,
    /** What the person asked for; a scene may allow less. */
    private wanted: DepthSettings,
    private readonly actions: PanelActions,
  ) {}

  /** What the eyes get. */
  get settings(): DepthSettings {
    return comfortable(this.wanted, this.nearestKm);
  }

  get mostEyeDistance(): number {
    return mostEyeDistance(this.nearestKm, this.wanted.depth);
  }

  update({ head, pointers, seconds }: ControlMoment): void {
    for (const pointer of pointers) if (pointer.wasPressed) this.press(pointer, head);
    this.drag(pointers);
    for (const pointer of pointers) this.nudge(pointer, seconds);
  }

  close(): void {
    if (!this.place) return;
    this.place = null;
    this.grabbed = null;
    this.actions.onClose(this.wanted);
  }

  private press(pointer: RoomPointer, head: HeadPose): void {
    if (!this.place) {
      this.open(head);
      return;
    }
    const target = this.targetOf(pointer);
    switch (target.kind) {
      case "outside":
        return this.close();
      case "reset":
        this.wanted = DEFAULT_DEPTH_SETTINGS;
        return;
      case "exit":
        return this.actions.onExit();
      case "scene":
        return this.actions.onScene(target.index);
      case "slider":
        return this.grab(pointer, target.id);
      case "panel":
        return;
    }
  }

  private open(head: HeadPose): void {
    const { heading, pitch } = facingOf(head);
    const size = {
      distance: PANEL_DISTANCE,
      halfWidth: (this.layout.width / 2) * METRES_PER_PIXEL,
      halfHeight: (this.layout.height / 2) * METRES_PER_PIXEL,
    };
    this.place = placeAround(head.position, { heading, pitch: pitch - PANEL_DROP }, size);
  }

  private grab(pointer: RoomPointer, slider: SliderId): void {
    this.grabbed = { source: pointer.source, slider };
    this.lastSlider = slider;
    this.dragTo(pointer, slider);
  }

  private drag(pointers: readonly RoomPointer[]): void {
    if (!this.grabbed) return;
    const { source, slider } = this.grabbed;
    const holder = pointers.find((pointer) => pointer.source === source && pointer.isHeld);
    if (holder) this.dragTo(holder, slider);
    else this.grabbed = null;
  }

  private dragTo(pointer: RoomPointer, slider: SliderId): void {
    const pixel = this.pixelOf(pointer);
    if (pixel) this.moveTo(slider, this.layout.shareAt(pixel, slider));
  }

  private nudge(pointer: RoomPointer, seconds: number): void {
    if (!this.place || Math.abs(pointer.stick) < STICK_DEAD_ZONE) return;
    const target = this.targetOf(pointer);
    if (target.kind === "slider") this.lastSlider = target.id;
    const share = SLIDERS[this.lastSlider].shareOf(this.settings[this.lastSlider]) + pointer.stick * STICK_SPEED * seconds;
    this.moveTo(this.lastSlider, Math.min(1, Math.max(0, share)));
  }

  private moveTo(slider: SliderId, share: number): void {
    const moved = { ...this.wanted, [slider]: SLIDERS[slider].valueAt(share) };
    // Less depth lets the eyes go wide again, so only their own slider gives up what the scene does not allow.
    this.wanted = slider === "eyeDistance" ? comfortable(moved, this.nearestKm) : moved;
  }

  private pixelOf({ ray }: RoomPointer): PanelPixel | null {
    const point = this.place && pointOnPlate(ray, this.place);
    return point && this.layout.pixelAt(point);
  }

  private targetOf(pointer: RoomPointer): PanelTarget {
    const pixel = this.pixelOf(pointer);
    return pixel ? this.layout.targetAt(pixel) : { kind: "outside" };
  }
}
