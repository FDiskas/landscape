import type { Region } from "../frame";

/** Rows traced together. GPUs shade squares of 2 by 2 pixels, so single rows would waste half of the work. */
const BAND = 4;

/** The fewest rays that one step can trace. */
export const FEWEST_RAYS = BAND * BAND;

const wholeBands = (pixels: number) => Math.max(BAND, Math.floor(pixels / BAND) * BAND);

/** Walks over a square tile in steps of any size. */
export class TileCursor {
  private row = 0;
  private column = 0;

  constructor(private readonly edge: number) {}

  get isDone(): boolean {
    return this.row >= this.edge;
  }

  /** Share of the tile that was handed out, 0 to 1. */
  get progress(): number {
    return (this.row * this.edge + this.column * BAND) / this.edge ** 2;
  }

  /** The next piece of the tile, with about this many pixels. */
  next(pixels: number): Region {
    const isBandOpen = this.column > 0;
    if (isBandOpen || pixels < this.edge * BAND) return this.nextInBand(pixels);
    const height = Math.min(this.edge - this.row, wholeBands(pixels / this.edge));
    const region = { x: 0, y: this.row, width: this.edge, height };
    this.row += height;
    return region;
  }

  private nextInBand(pixels: number): Region {
    const width = Math.min(this.edge - this.column, wholeBands(pixels / BAND));
    const region = { x: this.column, y: this.row, width, height: BAND };
    this.column += width;
    if (this.column >= this.edge) {
      this.column = 0;
      this.row += BAND;
    }
    return region;
  }
}
