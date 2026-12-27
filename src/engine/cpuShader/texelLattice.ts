export type Texel = readonly number[];

export interface LatticeSource {
  /** Texels along each edge, a power of two. */
  readonly size: number;
  readonly dimensions: 2 | 3;
  /** The texel of the finest level at a place inside the texture. */
  readonly read: (cell: readonly number[]) => Texel;
  /** Set when a texel takes long to work out. */
  readonly isCostly?: boolean;
}

/** Remembered texels before all are forgotten: a camera in flight would else gather them for ever. */
const MOST_REMEMBERED = 60_000;

/** A repeating texture with linear filtering and mipmaps on the CPU, whose texels are worked out when a shader reads them. */
export class TexelLattice {
  private readonly remembered = new Map<number, Texel>();
  private readonly coarsest: number;

  constructor(private readonly source: LatticeSource) {
    this.coarsest = Math.log2(source.size);
  }

  sizeAt(level: number): number[] {
    return new Array<number>(this.source.dimensions).fill(this.source.size >> level);
  }

  /** What `textureLod` returns: `place` runs from 0 to 1 across the texture. */
  sample(place: readonly number[], lod: number): Texel {
    const wanted = Math.min(Math.max(lod, 0), this.coarsest);
    const level = Math.floor(wanted);
    const fine = this.filter(place, level);
    const share = wanted - level;
    if (share === 0) return fine;
    const coarse = this.filter(place, level + 1);
    return fine.map((value, channel) => value + (coarse[channel]! - value) * share);
  }

  /** What `texelFetch` returns. */
  texel(cell: readonly number[], level: number): Texel {
    const size = this.source.size >> level;
    const inside = cell.map((index) => ((index % size) + size) % size);
    if (!this.source.isCostly) return this.compute(inside, level);
    const key = inside.reduce((sum, index) => sum * size + index, 0) * (this.coarsest + 1) + level;
    const known = this.remembered.get(key);
    if (known) return known;
    const texel = this.compute(inside, level);
    if (this.remembered.size >= MOST_REMEMBERED) this.remembered.clear();
    this.remembered.set(key, texel);
    return texel;
  }

  private compute(cell: readonly number[], level: number): Texel {
    if (level === 0) return this.source.read(cell);
    const corners = 1 << this.source.dimensions;
    return this.sumCorners((corner) => ({ share: 1 / corners, texel: this.texel(cell.map((index, axis) => index * 2 + ((corner >> axis) & 1)), level - 1) }));
  }

  private filter(place: readonly number[], level: number): Texel {
    const size = this.source.size >> level;
    const inTexels = place.slice(0, this.source.dimensions).map((coordinate) => coordinate * size - 0.5);
    const first = inTexels.map(Math.floor);
    return this.sumCorners((corner) => {
      let share = 1;
      const cell = first.map((index, axis) => {
        const isFar = (corner >> axis) & 1;
        const past = inTexels[axis]! - index;
        share *= isFar ? past : 1 - past;
        return index + isFar;
      });
      return { share, texel: share > 0 ? this.texel(cell, level) : [] };
    });
  }

  private sumCorners(cornerAt: (corner: number) => { readonly share: number; readonly texel: Texel }): Texel {
    const sum = [0, 0, 0, 0];
    for (let corner = 0; corner < 1 << this.source.dimensions; corner++) {
      const { share, texel } = cornerAt(corner);
      for (let channel = 0; channel < texel.length; channel++) sum[channel]! += texel[channel]! * share;
    }
    return sum;
  }
}

/** A square texture whose texels lie in an array, row by row. Channels that it lacks read as 0. */
export function latticeOf(texels: Float32Array, { size, channels }: { readonly size: number; readonly channels: number }): TexelLattice {
  const read = ([x = 0, y = 0]: readonly number[]): Texel => {
    const first = (y * size + x) * channels;
    return [0, 1, 2, 3].map((channel) => (channel < channels ? texels[first + channel]! : 0));
  };
  return new TexelLattice({ size, dimensions: 2, read });
}
