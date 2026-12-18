/** Tuning constants of the cloud layer: scales, base, terrain clearance and march. */
export const CLOUD_CONSTANTS = /* glsl */ `
const float CLOUD_EXTINCTION=75.;
const float CLOUD_FAR=MAX_DIST;
// Weather map, cloud body, billow and wisp scales (km).
const float WEATHER_KM=30., CLOUD_SHAPE_KM=10., CLOUD_BILLOW_KM=1.9, CLOUD_WISP_KM=.55;
// Cloud streets: the local weather map is this many times longer along the wind than across it. The wind is the cloud drift (renderer.ts).
const float STREET_STRETCH=2.2;
const vec2 CLOUD_WIND=vec2(.914,.406);
// Tower height of a fair-weather cumulus field; presets with a larger cloudTower grow taller clouds, smaller ones flat layers.
const float FAIR_WEATHER_TOWER=.4;
// Edge erosion: a fine octave (km) bites ragged tendrils into thin cloud. It fades out as a pixel (km) spans several of its texels.
const float CLOUD_MICRO_KM=.15, CLOUD_MICRO_FADE_NEAR=.002, CLOUD_MICRO_FADE_FAR=.008, CLOUD_EDGE_ERODE=.55;
// Cloud base: the layer's bottom edge sits this share of the shell up, so virga can hang below it; its undulation, and the virga columns (km).
const float CLOUD_BASE_RISE=.05, CLOUD_VIRGA_KM=.7;
// Terrain: ridges up to CLOUD_RIDGE_REACH_KM below the base lift it by CLOUD_RIDGE_LIFT of the shell. Cloud thins within
// CLOUD_WALL_CLEARANCE_KM of the ground and of walls CLOUD_WALL_REACH_KM aside; the walls are read only where the footprint (km) is finer than CLOUD_WALL_FOOTPRINT_KM: the primary march, not the light paths.
const float CLOUD_RIDGE_REACH_KM=.4, CLOUD_RIDGE_LIFT=.12;
const float CLOUD_WALL_CLEARANCE_KM=.12, CLOUD_WALL_REACH_KM=.12, CLOUD_WALL_FOOTPRINT_KM=.03;
// Footprint (km) of a shadow sample: fine enough that the lobes break the shadow's edge.
const float CLOUD_SHADOW_FOOTPRINT_KM=.12;
// Cloud march: steps grow with distance (km) and stretch across empty air.
const int CLOUD_MAX_STEPS=256;
const float CLOUD_MIN_STEP=.035, CLOUD_STEP_GROWTH=.011, CLOUD_EMPTY_STRIDE=2.5;
const float VOLUME_TEXELS=128.;
`;
