import { MOST_EYE_DISTANCE, type DepthSettings } from "./depthScale";
import type { PlatePoint } from "./roomPlate";

export type SliderId = keyof DepthSettings;
export type PanelTarget = SliderId | "reset" | "panel" | "outside";

export interface Slider {
  readonly id: SliderId;
  readonly label: string;
  readonly hint: string;
  /** Height (px) of the middle of its track. */
  readonly trackY: number;
  /** The value at a place on the track, 0 to 1. */
  readonly valueAt: (share: number) => number;
  readonly shareOf: (value: number) => number;
  readonly format: (value: number) => string;
}

/** Size and places in px of the panel's picture, from its upper left corner. */
export const PANEL_WIDTH = 768;
export const PANEL_HEIGHT = 512;
export const TRACK_LEFT = 56;
export const TRACK_RIGHT = PANEL_WIDTH - 56;
/** A slider can be taken this far above and below its track, and beyond its ends. */
const GRAB_REACH = 56;
const GRAB_BEYOND = 40;
export const RESET_BUTTON = { left: 284, top: 424, width: 200, height: 60 } as const;

export const SLIDERS: readonly Slider[] = [
  {
    id: "depth",
    label: "Depth",
    hint: "Brings far land closer. 0% is the true scale.",
    trackY: 176,
    valueAt: (share) => share,
    shareOf: (value) => value,
    format: (value) => `${Math.round(value * 100)}%`,
  },
  {
    id: "eyeDistance",
    label: "Eye distance",
    hint: "Stronger 3D, but the land looks smaller.",
    trackY: 336,
    // Each step to the right multiplies, because twice as wide feels like one step at any width.
    valueAt: (share) => MOST_EYE_DISTANCE ** share,
    shareOf: (value) => Math.log(value) / Math.log(MOST_EYE_DISTANCE),
    format: (value) => `${value.toFixed(1)}×`,
  },
];

export function sliderOf(id: SliderId): Slider {
  return SLIDERS.find((slider) => slider.id === id)!;
}

export interface PanelPixel {
  readonly x: number;
  readonly y: number;
}

export function panelPixel({ across, upward }: PlatePoint): PanelPixel {
  return { x: ((across + 1) / 2) * PANEL_WIDTH, y: ((1 - upward) / 2) * PANEL_HEIGHT };
}

/** Place along a track, 0 to 1, also for points beyond its ends. */
export function shareAt({ x }: PanelPixel): number {
  return Math.min(1, Math.max(0, (x - TRACK_LEFT) / (TRACK_RIGHT - TRACK_LEFT)));
}

export function targetAt({ x, y }: PanelPixel): PanelTarget {
  if (x < 0 || x > PANEL_WIDTH || y < 0 || y > PANEL_HEIGHT) return "outside";
  const { left, top, width, height } = RESET_BUTTON;
  if (x >= left && x <= left + width && y >= top && y <= top + height) return "reset";
  const isAlongTrack = x >= TRACK_LEFT - GRAB_BEYOND && x <= TRACK_RIGHT + GRAB_BEYOND;
  const slider = SLIDERS.find(({ trackY }) => isAlongTrack && Math.abs(y - trackY) <= GRAB_REACH);
  return slider?.id ?? "panel";
}
