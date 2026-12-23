import { CLOUD_GENERA } from "../../cloudLayers";

const glslFloat = (value: number) => value.toFixed(3);

/** Tuning constants of the unified 10-layer spherical cloud system. */
export const CLOUD_CONSTANTS = /* glsl */ `
// Extinction (1/km) in the heart of a cumulus: for the eye, and for the light, which scatters on forward.
const float CLOUD_EXTINCTION=54.;
const float CLOUD_LIGHT_EXTINCTION=46.;
// Light toward the sun: first step (km), how many, and the depth past which more cloud changes nothing.
const float CLOUD_SUN_STEP_KM=.045;
const float CLOUD_SUN_DEPTH_CAP=28.;
// Size of the shapes a light step sees, as a share of its length: smaller ones average out along it.
const float CLOUD_SUN_BLUR=.42;
const int CLOUD_SUN_STEPS=4;
// The cloud field changes more slowly than a true distance: this turns its fall toward the sun into a cosine.
const float CLOUD_FACING_GAIN=1.15;
// How far (km) a ray follows the low clouds once it has reached them.
const float CLOUD_FAR_KM=420.;
// Half-width (km) of Earth's curved shadow edge on clouds at twilight.
const float CLOUD_EARTH_SHADOW_SOFT_KM=1.4;
// Clouds keep this far (km) off the cliffs they stand beside.
const float CLOUD_WALL_CLEARANCE_KM=.38, CLOUD_WALL_REACH_KM=.25, CLOUD_WALL_FOOTPRINT_KM=.04;
// Footprint (km) of a shadow sample.
const float CLOUD_SHADOW_FOOTPRINT_KM=.105;
// Steps of a view ray, its shortest step (km) at a cloud's surface and how that grows with distance.
const int CLOUD_MAX_STEPS=96;
const float CLOUD_OPAQUE=.02, CLOUD_HAZED_OUT=.03;
const float CLOUD_MIN_STEP=.022, CLOUD_STEP_GROWTH=.0055;
/** Steps a ray takes at least from the top of the low clouds to where it leaves them. */
const float CLOUD_LEAST_STEPS=18.;
// How often a view ray may turn back to a surface that it stepped over.
const int CLOUD_RETURNS=6;
const float VOLUME_TEXELS=128.;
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
