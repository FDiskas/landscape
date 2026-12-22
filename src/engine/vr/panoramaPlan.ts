import type { Region } from "../frame";
import { CUBE_FACES } from "./cubeFaces";

/** Edge (px) of the squares a face is traced in. */
export const PANORAMA_TILE = 256;

export interface PanoramaSize {
  /** Edge (px) of each of the six cube faces. */
  readonly faceSize: number;
  /** Rays averaged in every pixel. */
  readonly samples: number;
}

/** Some rows of one tile, for one sample. */
export interface TraceStep {
  readonly face: number;
  readonly sample: number;
  readonly region: Region;
  /** Lower left corner of the tile that the region belongs to. */
  readonly tileOrigin: readonly [number, number];
  /** Set with the last rows of the last sample of a tile. */
  readonly completesTile: boolean;
}

/** Splits a panorama into steps small enough for any GPU, and finishes one tile after the other. */
export class PanoramaPlan {
  private readonly tilesPerSide: number;
  private readonly totalPixels: number;
  private tile = 0;
  private sample = 0;
  private row = 0;
  private tracedPixels = 0;

  constructor(private readonly size: PanoramaSize) {
    this.tilesPerSide = Math.ceil(size.faceSize / PANORAMA_TILE);
    this.totalPixels = CUBE_FACES.length * size.faceSize ** 2 * size.samples;
  }

  get isFinished(): boolean {
    return this.tracedPixels >= this.totalPixels;
  }

  /** Share of the work that is done, 0 to 1. */
  get progress(): number {
    return this.tracedPixels / this.totalPixels;
  }

  /** The next step, about `pixels` large but at least one row; null when the panorama is finished. */
  next(pixels: number): TraceStep | null {
    if (this.isFinished) return null;
    const { faceSize, samples } = this.size;
    const { sample } = this;
    const face = Math.floor(this.tile / this.tilesPerSide ** 2);
    const x = (this.tile % this.tilesPerSide) * PANORAMA_TILE;
    const y = (Math.floor(this.tile / this.tilesPerSide) % this.tilesPerSide) * PANORAMA_TILE;
    const width = Math.min(PANORAMA_TILE, faceSize - x);
    const tileRows = Math.min(PANORAMA_TILE, faceSize - y);
    const height = Math.min(tileRows - this.row, Math.max(1, Math.floor(pixels / width)));
    const region = { x, y: y + this.row, width, height };
    const completesSample = this.row + height >= tileRows;
    const completesTile = completesSample && sample + 1 >= samples;
    this.tracedPixels += width * height;
    this.row = completesSample ? 0 : this.row + height;
    if (completesSample) this.sample = completesTile ? 0 : sample + 1;
    if (completesTile) this.tile += 1;
    return { face, sample, region, tileOrigin: [x, y], completesTile };
  }
}
