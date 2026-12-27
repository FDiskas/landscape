import type { CrownModel } from "../catalog";
import type { TraceScope } from "../traceChoice";
import { ACCUMULATION_CODEC, COMMON, CUBIC_SAMPLE } from "./common";
import { EARTH_MAP } from "./earthMap";
import { FRAGMENT_OUTPUT, UNIFORMS } from "./trace/uniforms";
import { LAND_CONSTANTS } from "./trace/landConstants";
import { AIR_CONSTANTS } from "./trace/airConstants";
import { FOG_CONSTANTS } from "./trace/fogConstants";
import { CLOUD_CONSTANTS } from "./trace/cloudConstants";
import { NOISE } from "./trace/noise";
import { COAST } from "./trace/coast";
import { GROUND } from "./trace/ground";
import { LAND_COVER } from "./trace/landCover";
import { BAKE_TREE_GRID } from "./bakeTreeGrid";
import { FOREST } from "./trace/forest";
import { TREE_STAND } from "./trace/treeStand";
import { FAR_WOODS } from "./trace/farWoods";
import { GULLIES } from "./trace/gullies";
import { EYE_GROUND } from "./trace/eyeGround";
import { GROUND_DETAIL } from "./trace/groundDetail";
import { PLANT_PLACES } from "./trace/plantPlaces";
import { PLANT_MODELS } from "./trace/plantModels";
import { PLANT_FIELD } from "./trace/plantField";
import { PLANT_BOUNDS } from "./trace/plantBounds";
import { FOLIAGE_VIEW } from "./trace/foliageView";
import { PLANT_PROBE } from "./trace/plantProbe";
import { MARCH } from "./trace/march";
import { WEATHER } from "./trace/weather";
import { SKY } from "./trace/sky";
import { CLOUDS } from "./trace/clouds";
import { PRECIPITATION } from "./trace/precipitation";
import { FOG } from "./trace/fog";
import { BAKE_CLOUD_SHADOW, CLOUD_SHADE } from "./trace/cloudShade";
import { SURFACE_SHADING } from "./trace/surfaceShading";
import { MEADOW } from "./trace/meadow";
import { TERRAIN_SHADING } from "./trace/terrainShading";
import { WAVES, WATER_GEOMETRY, BAKE_SHORE, BAKE_WAVES } from "./trace/waves";
import { SEA_FOAM } from "./trace/seaFoam";
import { SPRAY } from "./trace/spray";
import { SEABED } from "./trace/seabed";
import { WATER } from "./trace/water";
import { GLOBE } from "./trace/globe";
import { FRAME } from "./trace/frame";
import { splitFrame, type SplitPass } from "./trace/splitFrame";

const SHARED = [
  COMMON, ACCUMULATION_CODEC, CUBIC_SAMPLE, UNIFORMS, LAND_CONSTANTS,
  AIR_CONSTANTS, FOG_CONSTANTS, CLOUD_CONSTANTS, NOISE, COAST, GROUND,
].join("");
export const WAVE_PASS = SHARED + LAND_COVER + FOREST + GROUND_DETAIL + WAVES + BAKE_WAVES;
export const SHORE_PASS = SHARED + BAKE_SHORE;
export const TREE_GRID_PASS = SHARED + LAND_COVER + FOREST + GROUND_DETAIL + GULLIES + TREE_STAND + PLANT_PLACES + BAKE_TREE_GRID;
/** Not a pass: the functions that tell where the ground lies under the camera. */
export const EYE_GROUND_FUNCTIONS = SHARED + LAND_COVER + FOREST + GROUND_DETAIL + GULLIES + EYE_GROUND;
const ATMOSPHERE = [EARTH_MAP, WEATHER, SKY, CLOUDS, CLOUD_SHADE].join("");
export const CLOUD_SHADOW_PASS = SHARED + ATMOSPHERE + BAKE_CLOUD_SHADOW;

/**
 * Camera pass. Marches the baked heightfield (with near-field rock ledges,
 * hummocks, boulders and conifer canopies), shades rock beds, grass blades,
 * forest, snow and water, traces reflections, integrates a cumulus layer and
 * aerial perspective (molecular and aerosol scattering).
 * Each call adds one jittered sample to the running average in `history`.
 * Volume crowns (FOLIAGE_VOLUME) are foliage like cloud, which a ray crosses
 * and gathers; solid crowns are surfaces it hits.
 *
 * GLSL needs a name declared before its use, so the chunks stay in this order.
 */
const SCENE = [
  SHARED,
  LAND_COVER,
  FOREST,
  GROUND_DETAIL,
  GULLIES,
  TREE_STAND,
  PLANT_PLACES,
  PLANT_MODELS,
  PLANT_FIELD,
  PLANT_BOUNDS,
  FOLIAGE_VIEW,
  PLANT_PROBE,
  WAVES, WATER_GEOMETRY,
  MARCH,
  ATMOSPHERE,
  PRECIPITATION,
  FOG,
  MEADOW,
  SURFACE_SHADING,
  FAR_WOODS,
  TERRAIN_SHADING,
  SPRAY,
  SEA_FOAM,
  SEABED,
  WATER,
  GLOBE,
].join("");
const TRACE = SCENE + FRAME;

/** The camera pass for a crown model and a kind of view. Each is its own program, so none pays for the others. */
export function traceShader(crowns: CrownModel, scope: TraceScope = "everything"): string {
  if (scope === "planet") return `#define PLANET_ONLY\n${TRACE}`;
  if (scope === "draft") return `#define DRAFT\n${TRACE}`;
  return (crowns === "volume" ? "#define FOLIAGE_VOLUME\n" : "") + TRACE;
}

/**
 * One of the passes that together draw what the camera pass draws. Direct3D compiles them side by side in about a
 * minute; the single shader takes it longer than anybody waits. Solid crowns only.
 */
export function splitTraceShader(pass: SplitPass): string {
  return SCENE.replace(FRAGMENT_OUTPUT, "") + splitFrame(pass);
}

/**
 * The camera pass that also keeps statistics per pixel in a second output, so that it can leave pixels alone
 * once their average has settled.
 */
export function traceShaderWithStats(crowns: CrownModel, scope?: TraceScope): string {
  return `#define SAMPLE_STATS\n#define VIEW_DISTANCE\n${traceShader(crowns, scope)}`;
}

/** One of those passes, with the statistics of `traceShaderWithStats` in a second output where it needs one. */
export function splitTraceShaderWithStats(pass: SplitPass): string {
  return `#define SAMPLE_STATS\n#define VIEW_DISTANCE\n${splitTraceShader(pass)}`;
}

/** The camera pass for one face of the panorama that VR shows: one sample and its distance, blended by the GPU. */
export function panoramaShader(crowns: CrownModel, scope?: TraceScope): string {
  return `#define PANORAMA\n#define VIEW_DISTANCE\n${traceShader(crowns, scope)}`;
}
