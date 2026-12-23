/** The shape of mountains: massifs with the ridges that lead to them, and the walls that rock breaks into. Needs WORLD_NOISE. */
export const MOUNTAIN_FORM = /* glsl */ `
uniform float massifs, cliffs, baseWaterLevelKm;

/** Cells per 48 km tile of the massifs and of the spurs that make their outline irregular. */
const int MASSIF_CELLS=5, SPUR_CELLS=11;
/** Height of a massif's shape that lies at the level of the global map. */
const float MASSIF_MID=.15;
/** How rare lakes are in the open valleys, and how strongly they keep out of the massifs. */
const vec2 LAKE_AVOIDS_MASSIF=vec2(.085,.36);
const int RIDGE_OCTAVES=7;
const float UNERODED_SHARE=.82;

struct Massif{
  float height; // 0 on the valley floor, about 1 on the highest summits
  float block;  // 0 in the open valley, 1 inside a massif
};

/**
 * A few massifs stand some 10 km apart with open valleys between them. Each octave of ridges is only as strong as the
 * ridge it grows from, so spurs lead up to the main crests and valley floors stay smooth, whatever the scale.
 */
Massif massifAt(ivec3 tile,vec3 p,vec3 ecef,int ridgeCells){
  vec3 bend=vec3(worldNoise(tile,p,7,501u),worldNoise(tile,p,7,503u),worldNoise(tile,p,7,509u))*.030
           +vec3(worldNoise(tile,p,23,521u),worldNoise(tile,p,23,523u),worldNoise(tile,p,23,541u))*.0075;
  vec3 q=p+bend-ecef*dot(bend,ecef);
  float seat=worldNoise(tile,q,MASSIF_CELLS,547u)+.40*worldNoise(tile,q,SPUR_CELLS,557u);
  float block=smoothstep(-.46,.46,seat);
  float sum=0.,norm=0.,amp=1.,parent=1.;
  int cells=ridgeCells;
  for(int i=0;i<RIDGE_OCTAVES;i++){
    // Ridges finer than the grid count with their mean, so that a coarse map is as high as a fine one.
    float crest=gridHolds(cells,regional>.5?3.:5.)?1.-abs(worldNoise(tile,q,cells,563u+uint(i)*31u)):.74;
    crest*=crest*parent;
    sum+=crest*amp;
    norm+=amp;
    parent=sat(crest*2.);
    amp*=.56;
    cells*=2;
  }
  float ridges=sum/max(norm,1e-4);
  // Summits rise well above the shoulders around them, so that a few of them rule the view.
  float body=block*(.12+1.34*ridges);
  // The map of the region has no erosion that would wear its crests down.
  if(regional>.5)body*=UNERODED_SHARE;
  return Massif(body*(.55+.68*body)+.06*ridges,block);
}

/** Cells per 48 km tile of the sandstone towers in a desert like Wadi Rum, and of the bays and gaps between them. */
const int JEBEL_CELLS=13,JEBEL_GAP_CELLS=29;
const float JEBEL_KM=.80;

/**
 * Height (km) of sandstone massifs that stand on a plain of sand. What is left of a worn plateau rises straight from
 * the sand, in groups of about the same height. Old joints split it into blocks with rounded heads.
 */
float jebelHeight(ivec3 tile,vec3 p){
  vec3 bend=vec3(worldNoise(tile,p,37,701u),worldNoise(tile,p,37,703u),worldNoise(tile,p,37,709u))*.0065;
  vec3 q=p+bend;
  float seat=worldNoise(tile,q,JEBEL_CELLS,719u)+.62*worldNoise(tile,q,JEBEL_GAP_CELLS,727u);
  float body=smoothstep(.12,.215,seat);
  if(body<=0.)return 0.;
  // Whole faces stay unbroken between sets of joints.
  float broken=smoothstep(-.25,.55,worldNoise(tile,p,23,757u));
  float joints=0.,depth=.8;
  int cells=43;
  for(int i=0;i<4;i++){
    if(!gridHolds(cells,3.))break;
    float gap=abs(worldNoise(tile,q,cells,733u+uint(i)*13u));
    joints+=depth*(1.-smoothstep(0.,.17,gap))*(i==0?1.:.2+broken);
    depth*=.6;
    cells=cells*2;
  }
  float level=.62+.42*worldNoise(tile,p,7,739u)+.38*smoothstep(.2,.95,seat);
  return JEBEL_KM*body*level*(1.-.34*min(joints,1.4));
}

/** Height (km) from one wall to the next above it. */
const float WALL_STEP_KM=1.02;
/** Share of that step that a wall takes, and how far (km) it pushes the ground below it down and above it up. */
const float WALL_SHARE=.19,WALL_PUSH_KM=.20;
/** Slope (rise over run) of eroded ground from which rock stands bare and can break into walls. */
const vec2 WALL_SLOPE=vec2(.16,.52);

struct WallSite{
  ivec3 tile;
  vec3 place;    // on that tile
  float rugged;  // 0 on flat ground, 1 on a mountain side
  float floorKm; // level of the valley, which keeps its shape
};

/** Bent profile of one step: ground under a wall eases into an apron, the wall is steep, a shoulder lies on top. */
float wallProfile(float f){
  float foot=.5-.5*WALL_SHARE,top=.5+.5*WALL_SHARE;
  if(f<foot)return -f/foot;
  if(f>top)return (1.-f)/(1.-top);
  return 2.*smoothstep(foot,top,f)-1.;
}

/**
 * Breaks a mountain side into walls. Hard beds stand as cliffs with an apron of scree at the foot and a shoulder on
 * top. The beds dip and swell along the range, some hardly show, and joints cut the walls into buttresses and
 * towers, so that no level line runs through the picture.
 */
float withWalls(float heightKm,WallSite site){
  float shown=cliffs*site.rugged*smoothstep(.12,.75,heightKm-site.floorKm);
  if(shown<=.001)return heightKm;
  float dip=worldNoise(site.tile,site.place,3,601u)*.42+worldNoise(site.tile,site.place,11,607u)*.24;
  // Joints come in sets: close together on one face, hardly any on the next. Even columns would look like a curtain.
  float jointed=smoothstep(-.45,.60,worldNoise(site.tile,site.place,19,641u));
  vec3 skew=vec3(worldNoise(site.tile,site.place,41,643u),worldNoise(site.tile,site.place,41,647u),worldNoise(site.tile,site.place,41,653u))*.0062;
  float joints=0.;
  float depth=.16;
  int cells=31;
  for(int i=0;i<4;i++){
    if(!gridHolds(cells,3.))break;
    joints+=(.30-abs(worldNoise(site.tile,site.place+skew,cells,613u+uint(i)*17u)))*depth*(i==0?1.:.25+1.1*jointed);
    depth*=.5;
    cells=cells*21/10;
  }
  float level=(heightKm+joints*shown-dip)/WALL_STEP_KM;
  float bed=floor(level);
  float strong=hashCell(ivec3(int(bed),3,11),seed+619u).x;
  float along=smoothstep(-.30,.45,worldNoise(site.tile,site.place,13,631u+uint(int(bed)&7)*7u));
  float push=WALL_PUSH_KM*shown*mix(.55,1.15,strong)*mix(.08,1.,along)*(regional>.5?.6:1.);
  return heightKm+wallProfile(level-bed)*push+joints*shown*.55;
}
`;
