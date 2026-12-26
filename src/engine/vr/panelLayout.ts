import { MOST_EYE_DISTANCE, type DepthSettings } from "./depthScale";
import type { PlatePoint } from "./roomPlate";

export type SliderId = keyof DepthSettings;

/** Places and sizes are in px of the panel's picture, from its upper left corner. */
export interface PanelPixel {
  readonly x: number;
  readonly y: number;
}

export interface PanelBox {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

export interface Track {
  readonly left: number;
  readonly right: number;
  /** Height of its middle. */
  readonly y: number;
}

export interface Slider {
  readonly id: SliderId;
  readonly label: string;
  readonly hint: string;
  /** The value at a place on the track, 0 to 1. */
  readonly valueAt: (share: number) => number;
  readonly shareOf: (value: number) => number;
  readonly format: (value: number) => string;
}

export type PanelTarget =
  | { readonly kind: "scene"; readonly index: number }
  | { readonly kind: "slider"; readonly id: SliderId }
  | { readonly kind: "reset" | "exit" | "panel" | "outside" };

export const SLIDERS: Readonly<Record<SliderId, Slider>> = {
  depth: {
    id: "depth",
    label: "Depth",
    hint: "Brings far land closer. 0% is the true scale.",
    valueAt: (share) => share,
    shareOf: (value) => value,
    format: (value) => `${Math.round(value * 100)}%`,
  },
  eyeDistance: {
    id: "eyeDistance",
    label: "Eye distance",
    hint: "Stronger 3D, but the land looks smaller.",
    // Each step to the right multiplies, because twice as wide feels like one step at any width.
    valueAt: (share) => MOST_EYE_DISTANCE ** share,
    shareOf: (value) => Math.log(value) / Math.log(MOST_EYE_DISTANCE),
    format: (value) => `${value.toFixed(1)}×`,
  },
};

const PANEL_WIDTH = 1024;
export const PANEL_MARGIN = 56;
const HEADER_HEIGHT = 92;
const TILES_PER_ROW = 4;
const TILE_GAP = 20;
const TILE_WIDTH = (PANEL_WIDTH - 2 * PANEL_MARGIN - (TILES_PER_ROW - 1) * TILE_GAP) / TILES_PER_ROW;
/** The picture of a tile; its name stands below. */
export const TILE_PICTURE_HEIGHT = 120;
const TILE_NAME_HEIGHT = 40;
const TILE_ROW_HEIGHT = TILE_PICTURE_HEIGHT + TILE_NAME_HEIGHT + 12;
const COLUMN_GAP = 88;
const COLUMN_WIDTH = (PANEL_WIDTH - 2 * PANEL_MARGIN - COLUMN_GAP) / 2;
const RIGHT_COLUMN = PANEL_MARGIN + COLUMN_WIDTH + COLUMN_GAP;
const TRACK_BELOW_TILES = 72;
const BUTTONS_BELOW_TRACK = 84;
const BUTTON_HEIGHT = 60;
const BOTTOM_MARGIN = 36;
/** A slider can be taken this far above and below its track, and beyond its ends. */
const GRAB_REACH = 56;
const GRAB_BEYOND = 40;

const contains = ({ left, top, width, height }: PanelBox, { x, y }: PanelPixel): boolean =>
  x >= left && x <= left + width && y >= top && y <= top + height;

function tileBox(index: number): PanelBox {
  const [column, row] = [index % TILES_PER_ROW, Math.floor(index / TILES_PER_ROW)];
  return {
    left: PANEL_MARGIN + column * (TILE_WIDTH + TILE_GAP),
    top: HEADER_HEIGHT + row * TILE_ROW_HEIGHT,
    width: TILE_WIDTH,
    height: TILE_PICTURE_HEIGHT + TILE_NAME_HEIGHT,
  };
}

/** Where everything on the panel lies. Its height follows from how many scenes there are. */
export class PanelLayout {
  readonly width = PANEL_WIDTH;
  readonly height: number;
  readonly tiles: readonly PanelBox[];
  readonly tracks: Readonly<Record<SliderId, Track>>;
  readonly resetButton: PanelBox;
  readonly exitButton: PanelBox;

  constructor(sceneCount: number) {
    this.tiles = Array.from({ length: sceneCount }, (_, index) => tileBox(index));
    const y = HEADER_HEIGHT + Math.ceil(sceneCount / TILES_PER_ROW) * TILE_ROW_HEIGHT + TRACK_BELOW_TILES;
    this.tracks = {
      depth: { left: PANEL_MARGIN, right: PANEL_MARGIN + COLUMN_WIDTH, y },
      eyeDistance: { left: RIGHT_COLUMN, right: RIGHT_COLUMN + COLUMN_WIDTH, y },
    };
    const button = { top: y + BUTTONS_BELOW_TRACK, width: COLUMN_WIDTH, height: BUTTON_HEIGHT };
    this.resetButton = { ...button, left: PANEL_MARGIN };
    this.exitButton = { ...button, left: RIGHT_COLUMN };
    this.height = button.top + BUTTON_HEIGHT + BOTTOM_MARGIN;
  }

  pixelAt({ across, upward }: PlatePoint): PanelPixel {
    return { x: ((across + 1) / 2) * this.width, y: ((1 - upward) / 2) * this.height };
  }

  /** Place along a track, 0 to 1, also for points beyond its ends. */
  shareAt({ x }: PanelPixel, id: SliderId): number {
    const { left, right } = this.tracks[id];
    return Math.min(1, Math.max(0, (x - left) / (right - left)));
  }

  targetAt(pixel: PanelPixel): PanelTarget {
    if (!contains({ left: 0, top: 0, width: this.width, height: this.height }, pixel)) return { kind: "outside" };
    if (contains(this.resetButton, pixel)) return { kind: "reset" };
    if (contains(this.exitButton, pixel)) return { kind: "exit" };
    const index = this.tiles.findIndex((tile) => contains(tile, pixel));
    if (index >= 0) return { kind: "scene", index };
    const slider = Object.values(SLIDERS).find(({ id }) => this.isOnTrack(pixel, this.tracks[id]));
    return slider ? { kind: "slider", id: slider.id } : { kind: "panel" };
  }

  private isOnTrack({ x, y }: PanelPixel, track: Track): boolean {
    return x >= track.left - GRAB_BEYOND && x <= track.right + GRAB_BEYOND && Math.abs(y - track.y) <= GRAB_REACH;
  }
}
