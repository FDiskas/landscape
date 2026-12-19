/** Texture units of the bake and camera passes. */
export const UNIT = {
  height: 0, surface: 1, shadow: 2, noise: 3, history: 4, image: 5,
  bakeSource: 6, bakeEroded: 7, bakeOriginal: 8, blueNoise: 9, earthDem: 10, starMap: 11,
} as const;

/** Edge (km) of the square tile the terrain repeats over. */
export const TILE_KM = 48;
export const HEIGHTMAP_SIZE = 2048;
