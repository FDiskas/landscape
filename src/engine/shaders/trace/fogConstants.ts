/** Tuning constants of the valley fog and slope mist. */
export const FOG_CONSTANTS = /* glsl */ `
// Valley fog: extinction per km inside a bank at density 1 (about 220 m of sight), the
// banks' and veils' noise scales (km), how many veils stack per km of height, and the
// march: its steps and how far (km) it reaches.
const float FOG_EXTINCTION=4.5;
const float FOG_BANK_KM=3.1, FOG_WISP_KM=.42, FOG_SWELL_KM=14., FOG_STREAK_KM=1.;
const float FOG_LAYERS=7.;
// The fog thins out below its height and ends at most at this multiple of it.
const float FOG_CEILING=1.2;
// Trim of the fog's whole light, so that the extra glow and the softer shadows keep a scene's mean brightness.
const float FOG_LIGHT_SCALE=.92;
// Depth of the fog's breathing: the share its density swings by.
const float FOG_BREATH=.18;
// Share of the Fog height that the thinnest fog fills, and the fog value at which the layer is at full height.
const float FOG_FILM=.12, FOG_FILM_FULL=.45, FOG_FILM_BOOST=2.2;
const int FOG_STEPS=20, FOG_STEPS_MOTION=14;
const float FOG_FAR=40.;
// Shadows in fog: the share of the beam that reaches fog in a ridge's shadow, and how far (of the distance to the ridge) its edge is smeared.
const float FOG_SHADOW_FLOOR=.12, FOG_SHADOW_SMEAR=.12;
// Least share of the beam that cloud shade leaves in fog: the shade of a cloud is soft, a dimming and not a cut.
const float FOG_CLOUD_SHADE=.45;
// Ground mist on slopes: plan noise scale (km), how many layers' heights it climbs, and its vertical optical depth.
const float SLOPE_MIST_KM=.9, SLOPE_MIST_REACH=6.;
const float SLOPE_MIST_DENSITY=.6;
`;
