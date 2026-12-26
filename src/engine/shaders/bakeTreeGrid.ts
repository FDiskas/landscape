/** Called once per candidate tree, independently of screen resolution and ray count. */
export const BAKE_TREE_GRID = /* glsl */ `
float treeTile(vec3 traits,float broad,float larch){
  if(traits.x<broad)return traits.y<.46?TREE_TILE_BROAD_A:TREE_TILE_BROAD_B;
  if(traits.z<SNAG_SHARE)return TREE_TILE_SNAG;
  if(traits.x<broad+(1.-broad)*larch)return TREE_TILE_LARCH;
  return traits.y<.62?TREE_TILE_SPRUCE_A:TREE_TILE_SPRUCE_B;
}

/** Distance (km) round a trunk within which the ground must be firm, and the steepest rise per km there. */
const float ROOT_SPREAD=.005;
const float STEEPEST_ROOTS=.80;
/** Least height (km) of that ground above the water. */
const float DRY_ROOTS=.0005;

/** Whether a tree can stand here: no water at its roots, no cliff under, above or right beside it. */
bool canRoot(vec2 trunk,float ground){
  for(int i=0;i<8;i++){
    float turn=float(i)*TAU/8.;
    vec2 at=trunk+ROOT_SPREAD*vec2(cos(turn),sin(turn));
    float level=groundHeight(at,0.);
    if(level-waterAt(at)<DRY_ROOTS||abs(level-ground)>ROOT_SPREAD*STEEPEST_ROOTS)return false;
  }
  return ground-waterAt(trunk)>=DRY_ROOTS;
}

void main(){
  frag=vec4(0.);
  ivec2 cell=ivec2(treeOrigin)+ivec2(gl_FragCoord.xy);
  vec3 jitter=hashCell(ivec3(cell,3),71u);
  vec2 trunk=(vec2(cell)+jitter.xy)*TREE_CELL;
  float ground=groundHeight(trunk,0.);
  vec4 surface=surfaceAt(trunk);
  float cover=forestDensity(trunk,ground,bakedNormal(surface).y);
  if(jitter.z>=cover||!canRoot(trunk,ground))return;

  // A shared stand age and species mix, with independent variation within each grove.
  vec4 grove=detailNoise(trunk,GROVE_KM,.33,0.);
  float density=mix(GROVE_DENSITY.x,GROVE_DENSITY.y,smoothstep(.26,.64,grove.g-surface.w*.16));
  float presence=sat((cover*mix(density,1.,.51)-jitter.z)*8.);
  if(presence<=0.)return;
  vec3 traits=hashCell(ivec3(cell,5),173u);
  vec4 stand=detailNoise(trunk,.64,.87,0.);
  float broad=sat(broadleafShare(ground)+(stand.g-.48)*1.32+(grove.a-.46)*.52);
  float high=smoothstep(treeLine-.45,treeLine-.05,ground);
  float larch=sat(mix(.12,.46,high)+(stand.b-.46)*1.16);
  float tile=treeTile(traits,broad,larch);
  float age=mix(.43,1.,smoothstep(0.,.72,presence));
  float maturity=smoothstep(.30,.64,.55*grove.b+.45*stand.a);
  float vigour=mix(hashCell(ivec3(cell,9),197u).x,maturity,.44);
  float height=mix(.39*TREE_HEIGHT,TALLEST_TREE,vigour)*age*mix(.68,1.,smoothstep(.04,.77,cover))*mix(1.,TREELINE_STUNT,high);
  if(speciesOfTile(tile)==BROADLEAF)height*=.78;
  height*=mix(WIND_STUNT,1.,seaWindShelter(trunk));
  // Integral part selects the atlas tile, fractional part stores height. Zero marks an empty cell.
  frag=vec4(trunk.x,ground-.00055,trunk.y,tile+height/TREE_HEIGHT_SCALE);
}
`;
