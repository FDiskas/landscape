/**
 * Where cold air pools: for every point of the baked tile, the floor of the valley it lies in (km). Fog fills a
 * valley from this floor (or from the water, where that lies higher) up to the Fog top, so slopes and peaks rise
 * out of it. The grid is world-fixed (it follows the heightfield, not the camera), so fog never moves with the eye.
 */

/** Cells per side of the grid: 1.5 km cells over the 96 km tile. */
export const VALLEY_FLOOR_SIZE = 64;
/** Reach (cells) of the main valley floor: the lowest ground within about 6 km, so a whole valley shares one floor. */
const VALLEY_RADIUS_CELLS = 4;
/** Reach (cells) of a hollow's floor: the lowest ground within about 2 km, where a calm night pools cold air. */
const HOLLOW_RADIUS_CELLS = 1;
/** Box blurs that round the floors off, so the fog top has no seams or steps. */
const SMOOTHING_PASSES = 2;

type Grid = Float32Array;

/**
 * Valley floors from the heightfield probe (RGBA = a 2×2 block of heightfield texels per probe texel).
 * Returns the grid interleaved: R the valley floor, G the hollow floor (never lower than the valley floor).
 */
export function valleyFloorGrid(probe: Float32Array, probeSize: number): Float32Array {
  return valleyFloorFromMinima(cellMinimum(probe, probeSize));
}

export function valleyFloorFromMinima(lowest: Grid): Float32Array {
  const valley = smoothed(minimumAround(lowest, VALLEY_RADIUS_CELLS));
  const hollow = smoothed(minimumAround(lowest, HOLLOW_RADIUS_CELLS));
  const out = new Float32Array(VALLEY_FLOOR_SIZE * VALLEY_FLOOR_SIZE * 2);
  for (let i = 0; i < valley.length; i++) {
    const valleyFloor = valley[i] ?? 0;
    out[i * 2] = valleyFloor;
    out[i * 2 + 1] = Math.max(valleyFloor, hollow[i] ?? 0);
  }
  return out;
}

function cellMinimum(probe: Float32Array, probeSize: number): Grid {
  const size = VALLEY_FLOOR_SIZE;
  const block = probeSize / size;
  const grid = new Float32Array(size * size).fill(Infinity);
  for (let y = 0; y < probeSize; y++) {
    const row = Math.floor(y / block) * size;
    for (let x = 0; x < probeSize; x++) {
      const at = (y * probeSize + x) * 4;
      const lowest = Math.min(probe[at] ?? 0, probe[at + 1] ?? 0, probe[at + 2] ?? 0, probe[at + 3] ?? 0);
      const cell = row + Math.floor(x / block);
      if (lowest < (grid[cell] ?? Infinity)) grid[cell] = lowest;
    }
  }
  return grid;
}

const wrapped = (i: number) => ((i % VALLEY_FLOOR_SIZE) + VALLEY_FLOOR_SIZE) % VALLEY_FLOOR_SIZE;
const cellOf = (x: number, y: number) => wrapped(y) * VALLEY_FLOOR_SIZE + wrapped(x);

/** Lowest value within a round reach of each cell; the tile repeats, so the reach wraps. */
function minimumAround(grid: Grid, radius: number): Grid {
  const size = VALLEY_FLOOR_SIZE;
  const out = new Float32Array(grid.length);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let lowest = Infinity;
      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          if (dx * dx + dy * dy > radius * radius + radius) continue;
          lowest = Math.min(lowest, grid[cellOf(x + dx, y + dy)] ?? Infinity);
        }
      }
      out[y * size + x] = lowest;
    }
  }
  return out;
}

function smoothed(grid: Grid): Grid {
  let current = grid;
  for (let pass = 0; pass < SMOOTHING_PASSES; pass++) current = boxBlur(current);
  return current;
}

function boxBlur(grid: Grid): Grid {
  const size = VALLEY_FLOOR_SIZE;
  const out = new Float32Array(grid.length);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let sum = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) sum += grid[cellOf(x + dx, y + dy)] ?? 0;
      }
      out[y * size + x] = sum / 9;
    }
  }
  return out;
}
