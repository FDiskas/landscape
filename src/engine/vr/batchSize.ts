/** GPU time (ms) of one batch. The browser and the headset need the same GPU for every picture they show. */
const TARGET_MS = 16;
const FEWEST_PIXELS = 4096;
const MOST_PIXELS = 2_000_000;
const LARGEST_GROWTH = 2;
/** The middle one of these tells the GPU's speed, so that a single stall does not count. */
const REMEMBERED_BATCHES = 3;

/** Finds how many pixels this GPU traces in one batch. */
export class BatchSize {
  private current = FEWEST_PIXELS;
  private recentSpeeds: number[] = [];

  get pixels(): number {
    return this.current;
  }

  record(milliseconds: number): void {
    const speed = this.current / Math.max(1, milliseconds);
    this.recentSpeeds = [...this.recentSpeeds, speed].slice(-REMEMBERED_BATCHES);
    const middle = this.recentSpeeds.toSorted((a, b) => a - b)[Math.floor(this.recentSpeeds.length / 2)] ?? speed;
    const allowed = Math.min(MOST_PIXELS, this.current * LARGEST_GROWTH);
    this.current = Math.round(Math.max(FEWEST_PIXELS, Math.min(allowed, middle * TARGET_MS)));
  }
}
