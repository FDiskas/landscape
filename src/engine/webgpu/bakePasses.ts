import {
  BAKE_NOISE_VOLUME,
  BAKE_PROBE,
  BAKE_SHADOW,
  BAKE_SURFACE,
  BAKE_TALUS,
  BAKE_TERRAIN,
  EROSION_FLOW,
  EROSION_RESOLVE,
  EROSION_SEED,
  EROSION_STEP,
} from "../shaders/bake";
import { BAKE_TREE_VOLUME } from "../shaders/bakeTree";
import { CLOUD_SHADOW_PASS, SHORE_PASS, TREE_GRID_PASS, WAVE_PASS } from "../shaders/trace";
import { FullscreenPass } from "./fullscreenPass";
import type { GpuDevice } from "./gpuDevice";

/** Each bake with the format it draws into. */
const BAKES = {
  terrain: { label: "Terrain", glsl: BAKE_TERRAIN, formats: ["rg32float"] },
  erosionFlow: { label: "Erosion flow", glsl: EROSION_FLOW, formats: ["rgba32float"] },
  erosionStep: { label: "Erosion step", glsl: EROSION_STEP, formats: ["rgba32float"] },
  erosionSeed: { label: "Erosion seed", glsl: EROSION_SEED, formats: ["rgba32float"] },
  erosionResolve: { label: "Erosion resolve", glsl: EROSION_RESOLVE, formats: ["rg32float"] },
  talus: { label: "Talus", glsl: BAKE_TALUS, formats: ["rg32float"] },
  probe: { label: "Probe", glsl: BAKE_PROBE, formats: ["rgba32float"] },
  surface: { label: "Surface", glsl: BAKE_SURFACE, formats: ["rgba16float"] },
  shadow: { label: "Shadow", glsl: BAKE_SHADOW, formats: ["r8unorm"] },
  waves: { label: "Breaking waves", glsl: WAVE_PASS, formats: ["rgba16float"] },
  shore: { label: "Shore map", glsl: SHORE_PASS, formats: ["rgba16float"] },
  cloudShadow: { label: "Cloud shadow", glsl: CLOUD_SHADOW_PASS, formats: ["rg8unorm"] },
  noise: { label: "Noise", glsl: BAKE_NOISE_VOLUME, formats: ["rgba8unorm"] },
  tree: { label: "Tree volume", glsl: BAKE_TREE_VOLUME, formats: ["rgba8unorm"] },
  treeGrid: { label: "Tree grid", glsl: TREE_GRID_PASS, formats: ["rgba32float"] },
} as const satisfies Record<string, { label: string; glsl: string; formats: readonly GPUTextureFormat[] }>;

export type BakePasses = Readonly<Record<keyof typeof BAKES, FullscreenPass>>;

export function createBakePasses(gpu: GpuDevice): BakePasses {
  const entries = Object.entries(BAKES).map(([name, source]) => [name, new FullscreenPass(gpu, source)] as const);
  return Object.fromEntries(entries) as BakePasses;
}
