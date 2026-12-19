/** Tuning constants of terrain detail, trees, shrubs, grass, rock and the lake bed. */
export const LAND_CONSTANTS = /* glsl */ `
const float MAX_DIST=110.;
const float LOCAL_PATCH_LIMIT_KM=45., LOCAL_PATCH_BLEND_KM=34.;
// The Earth is round: ground a distance d (km) away sits d*d/(2R) below the eye's horizontal plane,
// so far ranges sink behind the horizon instead of standing as a flat strip above it.
const float EARTH_RADIUS=6371.;
float earthDrop(float d){return d*d*(.5/EARTH_RADIUS);}
/** Exact cancellation-free distance to the curved water sphere (R + waterLevel), or 1e9 when missed. */
float waterDistance(vec3 ro,vec3 rd){
  vec3 oc=ro-vec3(0.,-EARTH_RADIUS,0.);
  float r=EARTH_RADIUS+waterLevel;
  float b=dot(oc,rd);
  vec3 closest=oc-rd*b;
  float dist=length(closest);
  if(dist>=r)return 1e9;
  float s=sqrt(max((r-dist)*(r+dist),0.));
  float t=-b-s;
  return t>0.?t:1e9;
}
const float DETAIL_NEAR=1.1, DETAIL_FAR=2.4;
// Heightfield tree crowns hand off cleanly to crown-bumped distantWoods over this range (km),
// keeping rock ledges/outcrops at full DETAIL_FAR while cutting distant 3x3 canopy march cost by ~65%.
const vec2 CANOPY_RANGE=vec2(.65,1.15);
// Cubic height filtering costs four taps, so it fades to bilinear over this range (km).
const vec2 CUBIC_RANGE=vec2(2.4,4.5);
const float TREE_CELL=.0105, TREE_HEIGHT=.021, TALLEST_TREE=TREE_HEIGHT*1.42;
// Trees nearer than this (km) are solid models with a trunk and branch tiers; further out,
// a crown height over the ground. Each tree switches at its own distance, so there is no seam.
const vec2 TREE_MODEL_RANGE=vec2(.24,.38);
// No tree stands this close to the camera (km), so the view never starts inside a crown.
const float TREE_CLEARING=.012;
// Trees stand in groves some GROVE_KM across with open glades between: a tree's density is scaled by a factor between
// these two (glade, grove), and a tree at the tree line stays this share of its height.
const vec2 GROVE_DENSITY=vec2(.4,1.);
const float GROVE_KM=.055, TREELINE_STUNT=.55;
// Wind in modelled trees: its direction (plan, the cloud drift's), how far a crown tip sways as a share of the tree's height, and the
// gust's wavelength along the wind (rad per km).
const vec2 WIND_DIRECTION=vec2(.915,.407);
const float WIND_SWAY=.03, GUST_RAD_PER_KM=12.;
// How far a crown reaches sideways from its trunk, as a share of the tree's height (leaning trunk and crown noise included).
const float BROADLEAF_REACH=.72, CONIFER_REACH=.36;
// A broadleaf crown is this much fuller on its heavy side than on average; its limbs climb at this slope (rise over run of unit direction y).
const float BROADLEAF_LOPSIDE=.16, LIMB_CLIMB=.75;
// Share of spruce that stand dead and silver, as after bark beetle.
const float SNAG_SHARE=.03;
// Spruce branch tips sink this far (m) per metre of reach; larch branches lift.
const float SPRUCE_DROOP=.42, LARCH_DROOP=-.12;
// A conifer whorl is a star of branches: the sharpness of each branch's angular lobe, and how far the whorl reaches between two branches as a share of a branch's reach.
const float BRANCH_SHARPNESS=1.7, BRANCH_GAP=.16;
// Where the tip of a crown is thin, sky shows through holes in it: noise level above which foliage is missing, and the depth (m) of foliage the holes cut through.
const float SKY_HOLE_LEVEL=.56, SKY_HOLE_DEPTH=.7;
// Share of the woods' density that stands at the water's edge, and the height (km) above the water by which it is full.
const float SHORE_DENSITY=.45, SHORE_WOODS_KM=.045;
// How much sparser (stand threshold) a wooded flank is on its steepest ground.
const float FLANK_SPARSE=.12;
// Shrubs: at most one per cell (km); modelled within SHRUB_RANGE, a tint of the ground beyond.
const float SHRUB_CELL=.0045, SHRUB_SIZE=.0016, SHRUB_RANGE=.2;
// A shrub reaches this many times its size sideways (lobes and lumps) and SHRUB_REACH (km) up.
const float SHRUB_SPAN=2.4, SHRUB_REACH=.0035;
/** Size (km) of a shrub from its random: many small bushes and a few big ones. */
float shrubSize(float r){return SHRUB_SIZE*(.35+1.1*r*r);}
const float MAT_NEEDLES=1., MAT_LEAVES=2., MAT_LARCH=3., MAT_BARK=4., MAT_DEADWOOD=5., MAT_SHRUB=6.;
// A conifer's trunk ends in a point at this share of the tree's height.
const float CONIFER_TRUNK_TOP=.85;
#ifndef FOLIAGE_VOLUME
const int MODEL_SHADOW_STEPS=10;
#else
const int MODEL_SHADOW_STEPS=24;
#endif
const float MODEL_SHADOW_REACH=.06, MODEL_SHADOW_SHARPNESS=10.;
#ifdef FOLIAGE_VOLUME
// Foliage of modelled trees is a volume, like cloud. Extinction per metre: spruce, larch, broadleaf.
const vec3 FOLIAGE_EXTINCTION=vec3(15.,3.5,6.);
// Least width (m) of a crown's soft rim; further out it widens to a pixel.
const float FOLIAGE_RIM=.2;
// Size (km) of the noise tile for clumps of needles and leaves.
const float FOLIAGE_CLUMP_KM=.0014;
// Share of the extinction that shades foliage from its nearest surface inward.
const float FOLIAGE_SELF_SHADE=.35;
// Least step (km) through a crown, and the stride of the sun march inside one.
const float FOLIAGE_STEP=.0004, FOLIAGE_SUN_STEP=.0008;
// A ray stops once this little of the view behind the foliage shows through.
const float FOLIAGE_HIDDEN=.04;
// Optical depth toward the sun past which a point gets no sun through the foliage.
const float FOLIAGE_OPAQUE=10.;
#endif
const float LEAF_CLUMP_KM=.0075;
const int CANOPY_SHADOW_STEPS=4;
const float CANOPY_SHADOW_STEP=.0048, CANOPY_SHADOW_SOFTNESS=.0024;
const float FLOWER_TILE_KM=.045;
// Share of the grass blades that is lost to the shade of woods at full cover.
// How deep (m) the widest part of a trunk's flare lies below its foot.
const float TRUNK_FLARE_DEPTH=2.5;
const float FLOOR_BLADE_LOSS=.85;
// Share of the sky's light that reaches the floor of dense woods.
const float FLOOR_SHADE=.82;
// Micro relief and boulders fade out beyond this distance (km).
const float MICRO_FAR=.45;
const float BOULDER_CELL=.007;
/** Slope of the bank (rise over run) that the shore bands are scaled to. */
const float SHORE_BANK=.12;
// Grass blades resolve inside GRASS_NEAR (km); the blade layer is marched in GRASS_STEPS slices.
const float GRASS_NEAR=.12, BLADE_TILE_KM=.0011;
const int GRASS_STEPS=12;
// Thickness of one rock bed (km).
const float STRATA_KM=.011;
const int BED_MIP=1;
const vec3 FLOWER_GOLD=vec3(.52,.40,.07), FLOWER_CLOVER=vec3(.34,.21,.24), FLOWER_WHITE=vec3(.58,.57,.50), FLOWER_BLUE=vec3(.16,.24,.42);
`;
