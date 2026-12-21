import { CLOUD_GENERA } from "../../cloudLayers";

const glslFloat = (value: number) => value.toFixed(3);

/** Tuning constants of the unified 10-layer spherical cloud system. */
export const CLOUD_CONSTANTS = /* glsl */ `
// Physical water-cloud extinction (1/km): balanced for rich contrast without per-pixel speckling in dark rain decks.
const float CLOUD_EXTINCTION=44.;
const float CLOUD_SUN_DEPTH_CAP=18.;
const int CLOUD_SUN_STEPS=4;
// Far cloud trace reach (km) in atmospheric views; aerial haze early-outs before this near ground, while high views reach the curved horizon.
const float CLOUD_FAR_KM=420.;
// Low/vertical cloud macro, billow, wisp and micro scales (km) in world-fixed spherical coordinates.
const float CLOUD_SHAPE_KM=10.5, CLOUD_SHAPE_ALT_KM=15.4, CLOUD_BILLOW_KM=1.55, CLOUD_WISP_KM=.48;
// Downwind lean of cumulus turrets and wide upper-level spreading of a cumulonimbus anvil (km).
const float CLOUD_WIND_SHEAR_KM=.65, CLOUD_ANVIL_SHEAR_KM=14.0;
// Half-width (km) of Earth's curved shadow edge on clouds at twilight.
const float CLOUD_EARTH_SHADOW_SOFT_KM=1.4;
// Footprint (km/px) distance-merging windows so fine detail hands over smoothly to its mean without repeating lattices or speckle.
const float CLOUD_BILLOW_FADE_NEAR=.018, CLOUD_BILLOW_FADE_FAR=.095;
const float CLOUD_WISP_FADE_NEAR=.006, CLOUD_WISP_FADE_FAR=.038;
const float CLOUD_MICRO_KM=.19, CLOUD_MICRO_FADE_NEAR=.0025, CLOUD_MICRO_FADE_FAR=.011, CLOUD_EDGE_ERODE=.12;
// Soft precipitation virga scale beneath rain-bearing bases (Ns, Cb).
const float CLOUD_VIRGA_KM=.85;
// Smooth aerodynamic terrain lift and wide clearance so clouds never show hard vertical walls against mountain peaks.
const float CLOUD_RIDGE_REACH_KM=.85, CLOUD_RIDGE_LIFT=.32;
const float CLOUD_WALL_CLEARANCE_KM=.38, CLOUD_WALL_REACH_KM=.25, CLOUD_WALL_FOOTPRINT_KM=.04;
// Footprint (km) of a shadow sample.
const float CLOUD_SHADOW_FOOTPRINT_KM=.105;
// Cloud march step budget tuned for desktop and mobile frame budgets.
const int CLOUD_MAX_STEPS=88;
const float CLOUD_OPAQUE=.06, CLOUD_HAZED_OUT=.04;
const float CLOUD_MIN_STEP=.037, CLOUD_STEP_GROWTH=.018, CLOUD_EMPTY_STRIDE=3.4;
const float VOLUME_TEXELS=128.;
// Anvil vertical band inside a Cumulonimbus layer (fraction of Cb thickness).
const float CLOUD_ANVIL_FROM=.66, CLOUD_ANVIL_TO=.98;
// Base zenith optical depths of High and Mid genera (thin ice veils stay translucent; mid layers shade clearly).
const float CIRRUS_TAU=${glslFloat(CLOUD_GENERA.cirrus.baseOpticalDepth)};
const float CIRROCUMULUS_TAU=${glslFloat(CLOUD_GENERA.cirrocumulus.baseOpticalDepth)};
const float CIRROSTRATUS_TAU=${glslFloat(CLOUD_GENERA.cirrostratus.baseOpticalDepth)};
const float ALTOCUMULUS_TAU=${glslFloat(CLOUD_GENERA.altocumulus.baseOpticalDepth)};
const float ALTOSTRATUS_TAU=${glslFloat(CLOUD_GENERA.altostratus.baseOpticalDepth)};
// Balanced scattering gain of thin ice layers (avoids glowing opaque peach slabs) and sun-disc extinction.
const float ICE_SCATTER=1.65, SUN_DISC_EXTINCTION=2.6;
// Irrational 3D orthogonal rotation to break axis alignment across stacked noise octaves.
const mat3 CLOUD_ROT3=mat3(
   .36, .48,-.80,
  -.80, .60, .00,
   .48, .64, .60
);
`;
