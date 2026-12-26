/** Tuning constants of the fog. */
export const FOG_CONSTANTS = /* glsl */ `
// Extinction per km at density 1 and Fog 1 (about 870 m of sight); the share of it that grows linearly with Fog,
// the rest grows with its square, so thin fog is a light mist and Fog 3 is about 160 m of sight.
const float FOG_EXTINCTION=4.5, FOG_LINEAR_SHARE=.6;
// The fog top over the floor, as shares of the Fog top setting: lowest and highest lumps, and the gain of the most
// sheltered valley.
const float FOG_TOP_LOW=.55, FOG_TOP_HIGH=1.35, FOG_SHELTER_GAIN=1.15;
// The mip of the heightfield (3 km texels) that gives a valley's sides; the height of sides (km) at which a valley
// is fully sheltered; the run (km) its slope is read over, and how far up (share of the Fog top) wind pushes the fog
// on a wall that faces it.
const float FOG_WATER_MIP=4., FOG_TERRAIN_MIP=6., FOG_SHELTER_KM=.6, FOG_SLOPE_KM=3., FOG_UPSLOPE=.8;
// Wind (fogWeather.y) from which the fog starts to climb windward walls, and where it climbs fully.
const float FOG_UPSLOPE_FROM=.15, FOG_UPSLOPE_FULL=.4;
// The shore: ground counts as land, warmer than the water by day, from this height (km) above the water.
const float FOG_SHORE_KM=.04;
// Depth (km) of the soft top in calm air; its gain when the sun has burnt it ragged; its largest share of the Fog top.
const float FOG_SOFT_KM=.06, FOG_SOFT_BURNT_GAIN=2., FOG_SOFT_MAX_SHARE=.6;
// Density falls with height above the surface over this scale (km) to this share of its value at the surface.
const float FOG_DECAY_KM=.2, FOG_DECAY_FLOOR=.5;
// Noise scales (km): the lumps of the top, the billows that make it soft and uneven, the gaps.
const float FOG_BANK_KM=10.4, FOG_BILLOW_KM=2.35, FOG_GAP_KM=6.5;
// How far (share of the soft top's depth) a billow lifts or sinks the top.
const float FOG_BILLOW_LIFT=.7;
// Share of the plan the fog covers in still, mild weather; how much a strong wind draws its gaps out along itself.
const float FOG_COVER=.75, FOG_STREAK_STRETCH=.35;
// Share of the fog over land that a full sun burns off.
const float FOG_LAND_BURN=.8;
// Depth of the sea (km) from which its fog thins out and where it is thinnest, and the share of it that is gone there.
const vec2 FOG_OFFSHORE_KM=vec2(.02,.12);
const float FOG_OFFSHORE_THIN=.62;
// Fog drifts with the cloud wind at this share of its speed.
const float FOG_DRIFT=.3;
// Steam off the water: height (km) of its wisps, their noise scale (km), how fast they rise (km per radian of
// fogPhase), and their density.
const float FOG_STEAM_KM=.04, FOG_STEAM_WISP_KM=.18, FOG_STEAM_RISE=.02, FOG_STEAM_DENSITY=1.2;
// Depth of the fog's breathing: the share its density swings by.
const float FOG_BREATH=.12;
// The march: points that search a ray for fog, and how much (share of their spacing) each stretch they find is
// widened; steps through the fog (fewer while the camera moves), and the march's reach (km).
const int FOG_SCOUTS=6, FOG_STEPS=20, FOG_STEPS_MOTION=14;
const float FOG_SCOUT_PAD=.15;
// Share of a step's length that the fog's noise is filtered over.
const float FOG_STEP_FILTER=.24;
const float FOG_FAR=40.;
// The sun's path down through the fog to a point: the lowest sun slope it is taken at, its longest length (km),
// and the share of the point's own density the fog above it has on average.
const float FOG_SUN_SLANT_MIN=.12, FOG_SUN_PATH_MAX_KM=2., FOG_SELF_SHADE=.5;
// Trim of the fog's whole light.
const float FOG_LIGHT_SCALE=.92;
// Shadows in fog: the share of the beam that reaches fog in a ridge's shadow, and how far (of the distance to the ridge) its edge is smeared.
const float FOG_SHADOW_FLOOR=.12, FOG_SHADOW_SMEAR=.12;
// Least share of the beam that cloud shade leaves in fog: the shade of a cloud is soft, a dimming and not a cut.
const float FOG_CLOUD_SHADE=.45;
`;
