import type { DeviceClass } from "./capabilities";

/** Texture units of the bake and camera passes. */
export const UNIT = {
  height: 0, surface: 1, shadow: 2, noise: 3, history: 4, image: 5,
  bakeSource: 6, bakeEroded: 7, bakeOriginal: 8, blueNoise: 9, earthDem: 10, starMap: 11, valleyFloor: 12, tree: 13,
  // The trace pass reuses the terrain erosion input unit after baking.
  wave: 5, flow: 7, coast: 8, treeGrid: 6, cloudShadow: 14, refinement: 15,
  // Global bloom & light-shaft guide bound during tiled still resolve.
  bloomGuide: 1,
  // Past the units of a split camera trace: only the pass that draws the waves reads the shore under them.
  shore: 23,
} as const;

/** Texture units of what the passes of a split camera trace hand over, by the name of the shader's input. */
export const SPLIT_UNIT = {
  hitTex: 16, landTex: 17, globeTex: 18, airTex: 19, mirrorTex: 20, mirrorAirTex: 21, planetTex: 22,
} as const;

/** Edge (km) of the local baked terrain patch (radius 48 km). */
export const TILE_KM = 96;
/** Above this altitude the camera only sees the spherical globe. */
export const ORBITAL_SKIP_BAKE_KM = 28;
/** World-space wavelength reference (km) for procedural terrain noise lattices. */
export const NOISE_TILE_KM = 48;
export const HEIGHTMAP_SIZE = 2048;
export const MOBILE_HEIGHTMAP_SIZE = 1024;
/** One texel per 93.75 m on desktop (187.5 m on mobile) for solar transmission and precipitation fields. */
export const CLOUD_SHADOW_SIZE = 1024;
export const MOBILE_CLOUD_SHADOW_SIZE = 512;

export function terrainHeightmapSize(deviceClass: DeviceClass): number {
  return deviceClass === "mobile" ? MOBILE_HEIGHTMAP_SIZE : HEIGHTMAP_SIZE;
}

export function cloudShadowMapSize(deviceClass: DeviceClass): number {
  return deviceClass === "mobile" ? MOBILE_CLOUD_SHADOW_SIZE : CLOUD_SHADOW_SIZE;
}
