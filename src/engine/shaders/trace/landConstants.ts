import {
  CANOPY_LIMIT_KM,
  SHRUB_LIMIT_KM,
  SHRUB_GRID_SIZE,
  SHRUBS_PER_TREE_CELL,
  TALLEST_TREE_KM,
  TREE_CELL_KM,
  TREE_GRID_SIZE,
  TREE_HEIGHT_SCALE_KM,
  TUFT_GRID_SIZE,
  TUFT_LIMIT_KM,
  TUFTS_PER_TREE_CELL,
} from "../../treeGrid";
import {
  BROADLEAF_BOX_RADIUS,
  CONIFER_BOX_RADIUS,
  CYPRESS_LEE_SHIFT,
  TREE_ATLAS_TILES,
  TREE_SDF_RANGE,
  TREE_TILE,
  TREE_Y_MIN,
  TREE_Y_SPAN,
} from "../../treeAtlas";

/** Tuning constants of terrain detail, trees, shrubs, grass, rock and the lake bed. */
export const LAND_CONSTANTS = /* glsl */ `
const float MAX_DIST=110.;
const float LOCAL_PATCH_LIMIT_KM=45., LOCAL_PATCH_BLEND_KM=34.;
// The Earth is round: ground a distance d (km) away sits d*d/(2R) below the eye's horizontal plane,
// so far ranges sink behind the horizon instead of standing as a flat strip above it.
const float EARTH_RADIUS=6371.;
float earthDrop(float d){return d*d*(.5/EARTH_RADIUS);}
// Solve the same quadratic earth drop used by the heightfield, without
// subtracting two Earth radii when the camera is just above the surface.
float waterDistance(vec3 ro,vec3 rd){
  float a=dot(rd.xz,rd.xz)*(.5/EARTH_RADIUS);
  float b=rd.y+dot(ro.xz,rd.xz)/EARTH_RADIUS;
  float c=ro.y+earthDrop(length(ro.xz))-waterLevel;
  float det=b*b-4.*a*c;
  return b<0.&&det>=0.?2.*c/(-b+sqrt(det)):1e9;
}
const float DETAIL_NEAR=1.1, DETAIL_FAR=2.4;
// Fade 3D trees into filtered forest relief within the cached tree grid.
const vec2 CANOPY_RANGE=vec2(1.21,${CANOPY_LIMIT_KM});
// Cubic height filtering costs four taps, so it fades to bilinear over this range (km).
const vec2 CUBIC_RANGE=vec2(2.4,4.5);
const float TREE_CELL=${TREE_CELL_KM}, TREE_HEIGHT=.021, TALLEST_TREE=${TALLEST_TREE_KM};
const float TREE_HEIGHT_SCALE=${TREE_HEIGHT_SCALE_KM};
// No tree stands this close to the camera (km), so the view never starts inside a crown.
const float TREE_CLEARING=.008;
// Trees stand in groves some GROVE_KM across with open glades between: a tree's density is scaled by a factor between
// these two (glade, grove), and a tree at the tree line stays this share of its height.
const vec2 GROVE_DENSITY=vec2(.58,1.);
const float GROVE_KM=.21, TREELINE_STUNT=.55;
// Tile (km) of the noise that says which kind of tree rules a stand.
const float STAND_KM=1.7;
// Spacing (km) of the gaps that fallen trees leave in a closed canopy.
const float WINDTHROW_KM=.105;
// Wind in modelled trees: its direction (plan, the cloud drift's), how far a crown tip sways as a share of the tree's height, and the
// gust's wavelength along the wind (rad per km).
const vec2 WIND_DIRECTION=vec2(.915,.407);
const float WIND_SWAY=.014, GUST_RAD_PER_KM=12.;
// Share of spruce that stand dead and silver, as after bark beetle.
const float SNAG_SHARE=.03;
// Baked 3D tree archetype atlas layout (shared with treeAtlas.ts and bakeTree.ts).
const float TREE_ATLAS_TILES_F=${TREE_ATLAS_TILES}.;
const float TREE_SDF_RANGE_F=${TREE_SDF_RANGE};
const float TREE_Y_MIN_F=${TREE_Y_MIN};
const float TREE_Y_SPAN_F=${TREE_Y_SPAN};
const float CONIFER_BOX_R_F=${CONIFER_BOX_RADIUS};
const float BROADLEAF_BOX_R_F=${BROADLEAF_BOX_RADIUS};
const float LEE_SHIFT=${CYPRESS_LEE_SHIFT};
const float TREE_TILE_SPRUCE_A=${TREE_TILE.spruceA}.;
const float TREE_TILE_SPRUCE_B=${TREE_TILE.spruceB}.;
const float TREE_TILE_LARCH=${TREE_TILE.larch}.;
const float TREE_TILE_BROAD_A=${TREE_TILE.broadleafA}.;
const float TREE_TILE_BROAD_B=${TREE_TILE.broadleafB}.;
const float TREE_TILE_SNAG=${TREE_TILE.snag}.;
const float TREE_TILE_PINE=${TREE_TILE.pine}.;
const float TREE_TILE_CYPRESS=${TREE_TILE.cypress}.;
const float TREE_TILE_THICKET=${TREE_TILE.thicket}.;
const float TREE_TILE_SHRUB=${TREE_TILE.shrub}.;
const float TREE_TILE_HEATH=${TREE_TILE.heath}.;
const float TREE_TILE_TUSSOCK=${TREE_TILE.tussock}.;
const float TREE_TILE_SEEDING=${TREE_TILE.seedingGrass}.;
const float TREE_TILE_HERB=${TREE_TILE.herb}.;
// Share of the woods' density that stands at the water's edge, and the height (km) above the water by which it is full.
const float SHORE_DENSITY=.72, SHORE_WOODS_KM=.020;
// How much sparser (stand threshold) a wooded flank is on its steepest ground.
const float FLANK_SPARSE=.12;
// Trees, shrubs and tufts of grass stand in grids of their own, at most one plant per cell. Their windows share one texture
// and have the same centre: the shrubs lie beside the trees, the tufts above both.
const float TREE_WINDOW=${TREE_GRID_SIZE}.,SHRUB_WINDOW=${SHRUB_GRID_SIZE}.,TUFT_WINDOW=${TUFT_GRID_SIZE}.,TUFT_ROW=${Math.max(TREE_GRID_SIZE, SHRUB_GRID_SIZE)}.;
const float SHRUBS_PER_TREE_CELL=${SHRUBS_PER_TREE_CELL}.,TUFTS_PER_TREE_CELL=${TUFTS_PER_TREE_CELL}.;
const float SHRUB_CELL=TREE_CELL/SHRUBS_PER_TREE_CELL,TUFT_CELL=TREE_CELL/TUFTS_PER_TREE_CELL;
// Beyond these distances (km) shrubs and tufts are a tint of the ground.
const float SHRUB_RANGE=${SHRUB_LIMIT_KM},TUFT_RANGE=${TUFT_LIMIT_KM};
// No shrub and no tuft stands higher (km) than these.
const float TALLEST_SHRUB=.0027,TALLEST_TUFT=.00115;
const float MAT_NEEDLES=1., MAT_LEAVES=2., MAT_LARCH=3., MAT_BARK=4., MAT_DEADWOOD=5., MAT_SHRUB=6., MAT_BARK_BROAD=7., MAT_GRASS=8., MAT_HEAD=9.;
bool isWoodMaterial(float m){return m==MAT_BARK||m==MAT_BARK_BROAD||m==MAT_DEADWOOD;}
#ifndef FOLIAGE_VOLUME
const int MODEL_SHADOW_STEPS=40;
#else
const int MODEL_SHADOW_STEPS=24;
#endif
const float MODEL_SHADOW_REACH=.12, COAST_SHADOW_REACH=.34, MODEL_SHADOW_SHARPNESS=17.;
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
// Share of the sky's light that reaches the floor of dense woods.
const float FLOOR_SHADE=.82;
// Micro relief and boulders fade out beyond this distance (km).
const float MICRO_FAR=.45;
const float BOULDER_CELL=.007;
/** Slope of the bank (rise over run) that the shore bands are scaled to. */
const float SHORE_BANK=.12;
// Thickness of one rock bed (km).
const float STRATA_KM=.011;
const int BED_MIP=1;
const vec3 FLOWER_GOLD=vec3(.52,.40,.07), FLOWER_CLOVER=vec3(.34,.21,.24), FLOWER_WHITE=vec3(.58,.57,.50), FLOWER_BLUE=vec3(.16,.24,.42), FLOWER_POPPY=vec3(.50,.150,.030);
`;
