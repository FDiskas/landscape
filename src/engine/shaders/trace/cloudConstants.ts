import { CLOUD_GENERA, opticalDepth, type CloudGenusId } from "../../cloudGenera";

const glslFloat = (value: number) => value.toFixed(3);
/** Optical depth straight up through a dome genus, from its extinction and thickness. */
const zenithDepth = (id: CloudGenusId) => glslFloat(opticalDepth(CLOUD_GENERA[id]));
/** Height (km) of the middle of the genus's base range. */
const altitudeKm = (id: CloudGenusId) => glslFloat((CLOUD_GENERA[id].baseKm[0] + CLOUD_GENERA[id].baseKm[1]) / 2);

/** Tuning constants of the multi-layer spherical cloud system: physical extinction, scales, detail handover, and march. */
export const CLOUD_CONSTANTS = /* glsl */ `
// Physical water-cloud extinction (1/km): thick cores saturate promptly while feathered rims stay soft vapor.
const float CLOUD_EXTINCTION=60.;
// The sun light march stops once the optical depth toward the sun passes this: the beam is gone.
const float CLOUD_SUN_DEPTH_CAP=24.;
const int CLOUD_SUN_STEPS=2;
// Far cloud trace reach (km) in atmospheric views; aerial haze early-outs before this near ground, while high views reach the curved horizon.
const float CLOUD_FAR_KM=480.;
// Cloud body, billow, wisp and micro scales (km) in world-fixed spherical coordinates.
const float CLOUD_SHAPE_KM=16.5, CLOUD_SHAPE_ALT_KM=27.2, CLOUD_BILLOW_KM=1.75, CLOUD_WISP_KM=.56;
// Surface wind direction for low-level cloud streets and convective shear; mid and high layers veer clockwise with altitude.
const vec2 CLOUD_WIND=vec2(.914,.406);
// Downwind lean of cumulus turrets and stronger upper-level wind shear of a cumulonimbus anvil (km).
const float CLOUD_WIND_SHEAR_KM=.55, CLOUD_ANVIL_SHEAR_KM=8.5;
// Half-width (km) of Earth's curved shadow edge on clouds at twilight.
const float CLOUD_EARTH_SHADOW_SOFT_KM=1.4;
// Tower height of a fair-weather cumulus field; presets with a larger cloudTower grow taller clouds, smaller ones flat layers.
const float FAIR_WEATHER_TOWER=.4;
// Footprint (km/px) distance-merging windows so fine detail hands over smoothly to its mean without repeating lattices or speckle.
const float CLOUD_BILLOW_FADE_NEAR=.016, CLOUD_BILLOW_FADE_FAR=.085;
const float CLOUD_WISP_FADE_NEAR=.006, CLOUD_WISP_FADE_FAR=.036;
const float CLOUD_MICRO_KM=.1875, CLOUD_MICRO_FADE_NEAR=.0025, CLOUD_MICRO_FADE_FAR=.011, CLOUD_EDGE_ERODE=.34;
// Cloud base: the layer's bottom edge sits this share of the shell up, so virga and scud can hang below it.
const float CLOUD_BASE_RISE=.05, CLOUD_VIRGA_KM=.75;
// Terrain: ridges up to CLOUD_RIDGE_REACH_KM below the base lift it by CLOUD_RIDGE_LIFT of the shell.
const float CLOUD_RIDGE_REACH_KM=.4, CLOUD_RIDGE_LIFT=.12;
const float CLOUD_WALL_CLEARANCE_KM=.12, CLOUD_WALL_REACH_KM=.12, CLOUD_WALL_FOOTPRINT_KM=.03;
// Footprint (km) of a shadow sample: fine enough that the lobes break the shadow's edge near the camera.
const float CLOUD_SHADOW_FOOTPRINT_KM=.12;
// Cloud march: geometric steps stay comfortably within desktop and phone frame budgets across the full curved horizon.
const int CLOUD_MAX_STEPS=72;
const float CLOUD_OPAQUE=.06, CLOUD_HAZED_OUT=.04;
const float CLOUD_MIN_STEP=.044, CLOUD_STEP_GROWTH=.029, CLOUD_EMPTY_STRIDE=3.2;
const float VOLUME_TEXELS=128.;
// A shell deeper than this (km) is a cumulonimbus tower: its base and its lighting keep the height they have in a standard shell.
const float CLOUD_STANDARD_SHELL_KM=2.6;
// The cumulonimbus anvil lies between these heights of the shell, only over active convective storm cores.
const float CLOUD_ANVIL_FROM=.68, CLOUD_ANVIL_TO=.96;
// Optical depths and nominal heights (km) of the mid and high cloud genera.
const float CIRRUS_TAU=${zenithDepth("cirrus")}, CIRROCUMULUS_TAU=${zenithDepth("cirrocumulus")}, CIRROSTRATUS_TAU=${zenithDepth("cirrostratus")};
const float ALTOCUMULUS_TAU=${zenithDepth("altocumulus")}, ALTOSTRATUS_TAU=${zenithDepth("altostratus")};
const float CIRRUS_KM=${altitudeKm("cirrus")}, CIRROCUMULUS_KM=${altitudeKm("cirrocumulus")}, CIRROSTRATUS_KM=${altitudeKm("cirrostratus")};
const float ALTOCUMULUS_KM=${altitudeKm("altocumulus")}, ALTOSTRATUS_KM=${altitudeKm("altostratus")};
// A lifted low layer (via Cloud height) shrinks elements moderately without triggering periodic tiling.
const float CLOUD_HIGH_SCALE=.58, CLOUD_HIGH_COVER=.58;
// Scattering gain of thin ice layers and stronger sun-disc extinction through cloud veils.
const float ICE_SCATTER=4., SUN_DISC_EXTINCTION=3.;
// Irrational 3D orthogonal rotation to break axis alignment across stacked noise octaves.
const mat3 CLOUD_ROT3=mat3(
   .36, .48,-.80,
  -.80, .60, .00,
   .48, .64, .60
);
`;
