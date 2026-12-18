import { CLOUD_GENERA, opticalDepth, type CloudGenusId } from "../../cloudGenera";

const glslFloat = (value: number) => value.toFixed(3);
/** Optical depth straight up through a dome genus, from its extinction and thickness. */
const zenithDepth = (id: CloudGenusId) => glslFloat(opticalDepth(CLOUD_GENERA[id]));
/** Height (km) of the middle of the genus's base range. */
const altitudeKm = (id: CloudGenusId) => glslFloat((CLOUD_GENERA[id].baseKm[0] + CLOUD_GENERA[id].baseKm[1]) / 2);

/** Tuning constants of the cloud layer: scales, base, terrain clearance and march. */
export const CLOUD_CONSTANTS = /* glsl */ `
const float CLOUD_EXTINCTION=75.;
// The sun light march stops once the optical depth toward the sun passes this: the beam is gone.
const float CLOUD_SUN_DEPTH_CAP=40.;
const int CLOUD_SUN_STEPS=6;
const float CLOUD_FAR=MAX_DIST;
// Weather map, cloud body, billow and wisp scales (km).
const float WEATHER_KM=30., CLOUD_SHAPE_KM=10., CLOUD_BILLOW_KM=1.25, CLOUD_WISP_KM=.42;
// Cloud streets: the local weather map is this many times longer along the wind than across it. The wind is the cloud drift (renderer.ts).
const float STREET_STRETCH=2.2;
const vec2 CLOUD_WIND=vec2(.914,.406);
// Downwind lean of cumulus turrets and stronger upper-level wind shear of a cumulonimbus anvil (km).
const float CLOUD_WIND_SHEAR_KM=.42, CLOUD_ANVIL_SHEAR_KM=3.2;
// Half-width (km) of Earth's curved shadow edge on clouds at twilight.
const float CLOUD_EARTH_SHADOW_SOFT_KM=1.4;
// Tower height of a fair-weather cumulus field; presets with a larger cloudTower grow taller clouds, smaller ones flat layers.
const float FAIR_WEATHER_TOWER=.4;
// Edge erosion: a fine octave (km) sculpts turbulent rims into thin cloud. It fades out as a pixel (km) spans several of its texels.
const float CLOUD_MICRO_KM=.16, CLOUD_MICRO_FADE_NEAR=.003, CLOUD_MICRO_FADE_FAR=.012, CLOUD_EDGE_ERODE=.34;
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
// The march stops once the cloud passes this little light, or once the air in front of it lets this little of it through.
const float CLOUD_OPAQUE=.025, CLOUD_HAZED_OUT=.04;
const float CLOUD_MIN_STEP=.035, CLOUD_STEP_GROWTH=.014, CLOUD_EMPTY_STRIDE=2.5;
const float VOLUME_TEXELS=128.;
// A shell deeper than this (km) is a cumulonimbus tower: its base and its lighting keep the height they have in a standard shell.
const float CLOUD_STANDARD_SHELL_KM=2.6;
// The cumulonimbus anvil lies between these heights of the shell.
const float CLOUD_ANVIL_FROM=.66, CLOUD_ANVIL_TO=.94;
// Veils of the sky dome. Each genus has the zenith optical depth its density and thickness give, and the height (km)
// its parallax follows: a layer at this height shifts against the sky by about CLOUD_HORIZON_KM over it.
const float CIRRUS_TAU=${zenithDepth("cirrus")}, CIRROCUMULUS_TAU=${zenithDepth("cirrocumulus")}, CIRROSTRATUS_TAU=${zenithDepth("cirrostratus")};
const float ALTOCUMULUS_TAU=${zenithDepth("altocumulus")}, ALTOSTRATUS_TAU=${zenithDepth("altostratus")};
const float CIRRUS_KM=${altitudeKm("cirrus")}, CIRROCUMULUS_KM=${altitudeKm("cirrocumulus")}, CIRROSTRATUS_KM=${altitudeKm("cirrostratus")};
const float ALTOCUMULUS_KM=${altitudeKm("altocumulus")}, ALTOSTRATUS_KM=${altitudeKm("altostratus")};
const float CLOUD_HORIZON_KM=.8;
// A fully lifted layer (altocumulus): its elements are this share of the usual size, and it keeps this share of the cover.
const float CLOUD_HIGH_SCALE=.3, CLOUD_HIGH_COVER=.42;
// How strongly a thin ice veil scatters, against its optical depth, and how much faster the sun's disc is lost
// behind a veil than the sky behind it (the beam is scattered out of the disc well before the sky is hidden).
const float ICE_SCATTER=4., SUN_DISC_EXTINCTION=3.;
`;
