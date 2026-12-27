/** Called once per candidate plant, independently of screen resolution and ray count. */
export const BAKE_TREE_GRID = /* glsl */ `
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

/** The ground with its outcrops and gullies, as a ray meets it. */
float rootedHeight(vec2 xz,float ground){
  vec3 normal=bakedNormal(surfaceAt(xz));
  return ground+reliefUnderPlants(vec3(xz.x,ground,xz.y),ground,waterAt(xz),normal,0.);
}

/** Model and height, packed: the whole part selects the atlas tile, the fraction stores the height. Zero marks an empty cell. */
float packPlant(float tile,float height){return tile+height/TREE_HEIGHT_SCALE;}

vec4 treeIn(ivec2 cell){
  vec3 spot=treeSpot(cell);
  vec2 trunk=(vec2(cell)+spot.xy)*TREE_CELL;
  float ground=groundHeight(trunk,0.);
  vec4 surface=surfaceAt(trunk);
  float cover=forestDensity(trunk,ground,bakedNormal(surface).y);
  if(spot.z>=cover||!canRoot(trunk,ground))return vec4(0);
  vec2 tree=treeOf(cell,spot.z,standAt(trunk,ground,cover,surface.w));
  if(tree.y<=0.)return vec4(0);
  return vec4(trunk.x,rootedHeight(trunk,ground)-.0003,trunk.y,packPlant(tree.x,tree.y));
}

/** Ground at a low plant, and how steep it is there. */
struct Foothold{float ground;float root;float steepness;};
Foothold footholdAt(vec2 xz,float ground,float reach){
  Foothold f;
  f.ground=ground;
  f.root=rootedHeight(xz,f.ground);
  vec2 ex=xz+vec2(reach,0.),ez=xz+vec2(0.,reach);
  vec2 rise=vec2(rootedHeight(ex,groundHeight(ex,0.)),rootedHeight(ez,groundHeight(ez,0.)))-f.root;
  f.steepness=length(rise)/reach;
  return f;
}

/** Share of low plants that the brink of a coast leaves: soil there is thin, then gone. */
float behindBrink(vec2 xz,vec2 metres,float ragged){
  if(isOcean<.5)return 1.;
  Coast coast=coastAt(xz,plainGroundSample(xz,0.),0.);
  return mix(1.,smoothstep(metres.x,metres.y,coast.inland+ragged),sat(coast.share*3.));
}

vec4 shrubIn(ivec2 cell){
  vec3 r=hashCell(ivec3(cell,11),251u);
  vec2 at=(vec2(cell)+r.xy)*SHRUB_CELL;
  float upness=bakedNormal(surfaceAt(at)).y;
  float ground=groundHeight(at,0.);
  float woods=forestDensity(at,ground,upness);
  float cover=shrubDensity(at,ground,upness,woods);
  // Seedlings and bushes that bear shade stand under the trees.
  float understory=.20*smoothstep(.25,.7,woods)*sat(forest*1.4);
  if(r.z>=max(cover,understory))return vec4(0);
  Foothold hold=footholdAt(at,ground,.0012);
  vec4 patches=detailNoise(at,.052,.37,0.);
  if(hold.steepness>.95||hold.ground-waterAt(at)<.0004)return vec4(0);
  if(fract(r.z*91.7)>behindBrink(at,vec2(1.5,9.),(patches.g-.48)*22.))return vec4(0);

  vec3 traits=hashCell(ivec3(cell,13),263u);
  float exposed=max(seaExposure(hold.ground,at),smoothstep(treeLine-.1,treeLine+.1,hold.ground));
  // Most bushes are small. The big ones stand in the middle of a thicket and out of the wind.
  float inner=sat((cover-r.z)*2.6);
  float height=mix(.00065,TALLEST_SHRUB*.96,mix(traits.x*traits.x,sqrt(traits.x),inner)*mix(.62,1.,inner))*mix(1.,.74,exposed);
  float tile=traits.y<smoothstep(.36,.62,patches.b)*.85?TREE_TILE_HEATH:TREE_TILE_SHRUB;
  if(traits.z<.45*smoothstep(.06,.5,woods)){
    height=mix(.0008,.0026,traits.x);
    tile=traits.y<broadleafShare(hold.ground)?TREE_TILE_BROAD_B:TREE_TILE_SPRUCE_A;
  }
  return vec4(at.x,hold.root-.00006,at.y,packPlant(tile,height));
}

/** Share of the tufts that have grown to their full height. */
const float GROWN_TUFTS=.34;

vec4 tuftIn(ivec2 cell){
  vec3 r=hashCell(ivec3(cell,17),277u);
  vec2 at=(vec2(cell)+r.xy)*TUFT_CELL;
  float upness=bakedNormal(surfaceAt(at)).y;
  float ground=groundHeight(at,0.);
  float woods=forestDensity(at,ground,upness);
  float cover=tuftDensity(at,ground,upness,woods);
  if(r.z>=cover)return vec4(0);
  Foothold hold=footholdAt(at,ground,.0006);
  // On broken ground tufts hold only in the odd pocket.
  if(hold.steepness>.62+.5*fract(r.z*53.)||hold.ground-waterAt(at)<.0003)return vec4(0);
  vec4 patches=detailNoise(at,.043,.71,0.);
  if(fract(r.z*91.7)>behindBrink(at,TUFTS_BEHIND_BRINK,(patches.a-.48)*24.))return vec4(0);

  vec3 traits=hashCell(ivec3(cell,19),283u);
  float moist=smoothstep(.05,.5,drainageAt(at));
  float blossom=sat(flowers*.62)*smoothstep(.40,.62,patches.g)*(1.-.6*moist);
  float herbs=max(blossom,.72*smoothstep(.25,.7,woods));
  float seeding=smoothstep(.38,.62,patches.b)*.72;
  float tile=traits.x<herbs?TREE_TILE_HERB:traits.y<seeding?TREE_TILE_SEEDING:TREE_TILE_TUSSOCK;
  vec2 range=tile==TREE_TILE_HERB?vec2(.00020,.00052):tile==TREE_TILE_SEEDING?vec2(.00038,.00098):vec2(.00020,.00074);
  float vigour=mix(traits.z,smoothstep(.3,.65,patches.r-.3+.3*moist+(cover-r.z)*.4),.45);
  float stunt=mix(1.,.55,max(smoothstep(treeLine-.1,treeLine+.3,hold.ground),.8*smoothstep(.4,.8,aridity)));
  // Round each grown tuft stand smaller ones of its kind, so that they close to a sward.
  float grown=hashCell(ivec3(cell,29),307u).x;
  if(grown>GROWN_TUFTS){
    float share=(grown-GROWN_TUFTS)/(1.-GROWN_TUFTS);
    stunt*=mix(.40,.90,share*share);
  }
  return vec4(at.x,hold.root-.00002,at.y,packPlant(tile,mix(range.x,range.y,vigour)*stunt));
}

void main(){
  vec2 texel=floor(gl_FragCoord.xy);
  int kind=texel.y>=TUFT_ROW?2:texel.x<TREE_WINDOW?0:1;
  PlantGrid grid=plantGrid(kind,0.);
  frag=vec4(0);
  vec2 home=texel-grid.corner;
  if(max(home.x,home.y)>=grid.size)return;
  ivec2 cell=ivec2(grid.origin)+ivec2(home);
  frag=kind==0?treeIn(cell):kind==1?shrubIn(cell):tuftIn(cell);
}
`;
