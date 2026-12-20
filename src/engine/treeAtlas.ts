import type { DeviceClass } from "./capabilities";

/** Number of canonical tree archetypes tiled along the X axis of `treeTex`. */
export const TREE_ATLAS_TILES = 6;

/** Tile indices inside `treeTex` (must match `bakeTree.ts` and `plantModels.ts`). */
export const TREE_TILE = {
  spruceA: 0,
  spruceB: 1,
  larch: 2,
  broadleafA: 3,
  broadleafB: 4,
  snag: 5,
} as const;

/** Symmetric SDF range in units of tree height (`[-TREE_SDF_RANGE, +TREE_SDF_RANGE]` maps to `[0, 1]`). */
export const TREE_SDF_RANGE = 0.26;

/** Vertical bounds of the canonical tree box in units of tree height (height = 1.0). */
export const TREE_Y_MIN = -0.04;
export const TREE_Y_MAX = 1.06;
export const TREE_Y_SPAN = TREE_Y_MAX - TREE_Y_MIN;

/** Horizontal half-extents of the canonical tree box in units of tree height. */
export const CONIFER_BOX_RADIUS = 0.28;
export const BROADLEAF_BOX_RADIUS = 0.48;
export const BROADLEAF_REACH = 0.51;

export interface TreeAtlasDimensions {
  readonly tileWidth: number;
  readonly tileHeight: number;
  readonly tileDepth: number;
  readonly width: number;
  readonly height: number;
  readonly depth: number;
  readonly bytes: number;
}

const DESKTOP_TILE = { width: 64, height: 96, depth: 64 } as const;
const MOBILE_TILE = { width: 48, height: 72, depth: 48 } as const;
const BYTES_PER_RGBA8_TEXEL = 4;

/** Returns 3D atlas dimensions scaled to `deviceClass` (9.0 MB desktop, 3.8 MB mobile). */
export function treeAtlasDimensions(deviceClass: DeviceClass): TreeAtlasDimensions {
  const tile = deviceClass === "mobile" ? MOBILE_TILE : DESKTOP_TILE;
  const width = tile.width * TREE_ATLAS_TILES;
  return {
    tileWidth: tile.width,
    tileHeight: tile.height,
    tileDepth: tile.depth,
    width,
    height: tile.height,
    depth: tile.depth,
    bytes: width * tile.height * tile.depth * BYTES_PER_RGBA8_TEXEL,
  };
}

/** Encodes a normalized signed distance (`sdf / height`) into `[0, 1]` for RGBA8 storage (`0.5` = surface). */
export function encodeTreeSdf(sdfNorm: number): number {
  const normalized = 0.5 + sdfNorm / (2 * TREE_SDF_RANGE);
  return Math.max(0, Math.min(1, normalized));
}

/** Decodes an `[0, 1]` channel back into normalized signed distance (`sdf / height`). */
export function decodeTreeSdf(encoded: number): number {
  return (encoded - 0.5) * (2 * TREE_SDF_RANGE);
}

/** Quantizes a normalized `[0, 1]` float to 8-bit UNORM and converts back, matching GPU RGBA8 storage. */
export function quantizeUnorm8(value: number): number {
  const clamped = Math.max(0, Math.min(1, value));
  return Math.round(clamped * 255) / 255;
}

/** Clamps a local UV coordinate inside `[0.5 / texels, 1 - 0.5 / texels]` to prevent linear filtering bleed. */
export function clampTileCoord(coord: number, texels: number): number {
  const halfTexel = 0.5 / texels;
  return Math.max(halfTexel, Math.min(1 - halfTexel, coord));
}

/** Maps a local `u` in `[0, 1]` and tile index into atlas `U` with guaranteed half-texel seam isolation. */
export function treeAtlasU(tileIndex: number, localU: number, tileWidth: number): number {
  const safeTile = Math.max(0, Math.min(TREE_ATLAS_TILES - 1, Math.floor(tileIndex)));
  const clampedU = clampTileCoord(localU, tileWidth);
  return (safeTile + clampedU) / TREE_ATLAS_TILES;
}
