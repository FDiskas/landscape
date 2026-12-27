/** Which tree stands in a cell: shared by the grid that places the modelled trees and by the crowns of distant woods. */
export const TREE_STAND = /* glsl */ `
// ---------------------------------------------------------------- trees of a stand
/** Height (km) above the sea over which the salt wind loses its hold on what grows. */
const vec2 SALT_WIND_KM=vec2(.05,.17);
float seaExposure(float ground,vec2 xz){return isOcean*(1.-smoothstep(SALT_WIND_KM.x,SALT_WIND_KM.y,ground-waterAt(xz)));}

/** Greatest share of conifers in a broadleaf stand. */
const float MOST_SPIRES=.40;

/** What the trees of a place have in common. "density" is the share of cells with a tree, the others are shares from 0 to 1. */
struct Stand{float cover;float density;float broad;float slender;float larch;float pine;float high;float exposed;float maturity;float shelter;};

/** The stand at a place with this cover. "convex" is the baked curvature: hollows hold more trees than ribs. */
Stand standAt(vec2 xz,float ground,float cover,float convex){
  vec4 grove=detailNoise(xz,GROVE_KM,.33,0.);
  vec4 mix4=detailNoise(xz,.64,.87,0.);
  Stand s;
  s.cover=cover;
  // Open woods fall apart into groves. Where the cover is full, crown touches crown.
  float loose=mix(GROVE_DENSITY.x,GROVE_DENSITY.y,smoothstep(.26,.64,grove.g-convex*.16));
  s.density=cover*mix(loose,1.,.51+.49*smoothstep(.55,.92,cover));
  // Storms and old age fell a few trees at a time, also where the canopy is closed.
  s.density*=1.-.88*smoothstep(.60,.66,detailNoise(xz,WINDTHROW_KM,.59,0.).g*.8+mix4.r*.16);
  s.high=smoothstep(treeLine-.45,treeLine-.05,ground);
  // One kind rules a stand. How many of the others it lets in differs from stand to stand: some broadleaf woods are
  // full of dark spires, and others have none.
  float leafy=broadleafShare(ground)-.06+(detailNoise(xz,STAND_KM,.67,0.).g-.48)*3.+(mix4.g-.48)*1.5+(grove.a-.46)*.7;
  float spires=MOST_SPIRES*smoothstep(.38,.58,mix4.b*.6+grove.g*.4);
  s.broad=mix(sat(leafy),smoothstep(.34,.66,leafy),.80)*(1.-spires);
  // Birch and aspen stand together in their own groves, and oak and beech in theirs.
  s.slender=smoothstep(.40,.56,mix4.r*.25+mix4.a*.45+grove.b*.45-.06);
  s.larch=sat(mix(.12,.46,s.high)+(mix4.b-.46)*1.16);
  s.exposed=seaExposure(ground,xz);
  // Pines take the dry, sunny ground between the spruces, and the salt wind lets little but cypress and pine stand.
  s.pine=sat(.18+(mix4.a-.46)*2.2+convex*.3+.5*s.exposed);
  s.maturity=smoothstep(.30,.64,.55*grove.b+.45*mix4.a);
  s.shelter=seaWindShelter(xz);
  return s;
}

/** Where in a cell its tree stands (xy, 0..1) and how full the stand must be for it to grow (z). */
vec3 treeSpot(ivec2 cell){return hashCell(ivec3(cell,3),71u);}
/** Turn, width and shade of a tree. */
vec3 treeSeed(ivec2 cell){return hashCell(ivec3(cell,7),211u);}
/** Whether the thinning toward the far edge of the modelled trees has taken this one. The crowns of distant woods stand in for it. */
bool isThinned(ivec2 cell,int kind,float shown){return shown<1.&&hashCell(ivec3(cell,22+kind),367u).x>shown;}

/** Atlas tile and height (km) of the tree in a cell, or a height of 0 where none grows. */
vec2 treeOf(ivec2 cell,float spot,Stand s){
  float presence=sat((s.density-spot)*8.);
  if(presence<=0.)return vec2(0);
  vec3 traits=hashCell(ivec3(cell,5),173u);
  vec3 growth=hashCell(ivec3(cell,9),197u);
  float tile;
  if(traits.x<s.exposed*.86)tile=traits.y<.68?TREE_TILE_CYPRESS:traits.y<.84?TREE_TILE_PINE:TREE_TILE_THICKET;
  else if(traits.x<s.broad)tile=traits.y<.12+.38*(1.-s.cover)?TREE_TILE_THICKET:growth.y<mix(.12,.86,s.slender)?TREE_TILE_BROAD_B:TREE_TILE_BROAD_A;
  else if(traits.z<SNAG_SHARE)tile=TREE_TILE_SNAG;
  else if(growth.y<s.pine*(1.-s.high))tile=TREE_TILE_PINE;
  else if(traits.x<s.broad+(1.-s.broad)*s.larch)tile=TREE_TILE_LARCH;
  else tile=traits.y<.62?TREE_TILE_SPRUCE_A:TREE_TILE_SPRUCE_B;

  if(tile==TREE_TILE_CYPRESS)return vec2(tile,mix(.0042,.0112,growth.x*.6+s.maturity*.4)*mix(.8,1.,presence));
  if(tile==TREE_TILE_THICKET)return vec2(tile,mix(.0026,.0068,growth.x));
  float age=mix(.43,1.,smoothstep(0.,.72,presence));
  float vigour=mix(growth.x*growth.x,s.maturity,.55);
  // Here and there one of the old trees stands over the canopy.
  if(growth.z>.955)vigour=max(vigour,.92);
  // Young trees stand among the old ones, most of all where a gap has let the light in.
  if(growth.z<.24)vigour*=growth.z*2.4;
  float height=mix(.30*TREE_HEIGHT,TALLEST_TREE,vigour)*age*mix(.68,1.,smoothstep(.04,.77,s.cover))*mix(1.,TREELINE_STUNT,s.high);
  height*=mix(WIND_STUNT,1.,s.shelter);
  if(speciesOfTile(tile)==BROADLEAF)height*=.78;
  return vec2(tile,clamp(height,.0016,TALLEST_TREE));
}
`;
