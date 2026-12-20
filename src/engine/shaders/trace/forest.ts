/** Forest stands and the per-tree traits: species, height, reach and crown colour. */
export const FOREST = /* glsl */ `
/**
 * Forest stands: woods are planted, burnt and felled in blocks, so each block has one species mix and age.
 * Returns a colour factor per block some 100 m across: dark old conifer, yellow-olive larch and birch, or the
 * common green, so woods read as a patchwork and not as one green. Averages near 1, so woods keep their brightness.
 */
vec3 standTint(vec2 xz){
  vec4 n=detailNoise(xz,.38,.45,0.);
  float warm=smoothstep(.54,.76,n.g);
  float cool=(1.-smoothstep(.26,.44,n.b))*(1.-warm);
  vec3 tint=mix(vec3(1.),vec3(1.32,1.22,.74),warm*.65);
  return tint*mix(vec3(1.),vec3(.88,.94,.96),cool*.55)*mix(1.,.94,warm);
}

/**
 * Share of ground under forest. Slack (km) loosens every edge, so that a
 * point can tell whether any tree within reach of it might stand.
 */
float forestCover(vec2 xz,float ground,float upness,float slack){
  if(forest<=0.)return 0.;
  float above=smoothstep(waterLevel+.004,waterLevel+.018,ground+slack);
  float under=1.-smoothstep(treeLine-.14,treeLine,ground-slack);
  if(above*under<=0.)return 0.;
  float steepness=upness+slack*8.;
  float level=smoothstep(.78,.92,steepness);
  // Multi-scale rotated & warped woodland blocks with natural bays, peninsulas and internal glades (zero sin/cos overhead).
  vec2 w=landWorldKm(xz);
  vec2 wr=mat2(.838,-.545,.545,.838)*w;
  vec4 macroW=planarNoise(wr,2.6,.27,0.);
  vec4 midW=planarNoise(wr+(macroW.rg-.5)*.45,.58,.61,0.);
  float glade=smoothstep(.64,.86,midW.b)*.20;
  float woodsField=macroW.g*.56+midW.r*.28+midW.g*.16-glade;
  float foothill=valleyForest*(1.-smoothstep(.26,.85,ground-waterLevel));
  float threshold=.80-min(forest,1.45)*(.20+.18*foothill)-slack*6.;
  // Coherent irregular woodland blocks with feathered ecotone edges and clearings (never dark strips or lone lollipops).
  float broad=smoothstep(threshold-.07,threshold+.11,woodsField)*level;
  // The flanks of a valley or fjord carry woods on slopes of 25 to 50 degrees, in stands a few hundred metres across,
  // however the broad patches fall; only the lowest few hundred metres above the water, where soil and moisture
  // gather. Higher up the face is rock and scree.
  float flank=smoothstep(.68,.76,steepness)*(1.-smoothstep(.88,.95,steepness))*(1.-smoothstep(.12,.34,ground-slack-waterLevel));
  if(flank>0.){
    float stands=detailNoise(w,.9,.35,0.).g*.65+detailNoise(w,.3,.52,0.).b*.35;
    // The steeper the face, the sparser the stand: on 40 degrees and more only a few trees hold on.
    float standEdge=.64-forest*(.2+.11*foothill)-slack*8.+FLANK_SPARSE*(1.-smoothstep(.72,.84,steepness));
    broad=max(broad,flank*smoothstep(standEdge-.07,standEdge+.09,stands));
  }
  // Lowland hedgerows, roadside avenues, and riparian tree lines reuse macroW/midW with zero extra noise fetches.
  if(broad<.85){
    float corridor=corridorTreeCover(xz,w,macroW,midW,ground,upness,slack)*sat(forest*1.05);
    broad=max(broad,corridor);
  }
  // Along the water's edge the soil is wet and the shore is exposed: the trees there stand wide apart.
  float shore=mix(SHORE_DENSITY,1.,smoothstep(.012,SHORE_WOODS_KM,ground+slack-waterLevel));
  return broad*above*under*shore;
}
float forestDensity(vec2 xz,float ground,float upness){return forestCover(xz,ground,upness,0.);}

/** Forest cover loosened to the reach of a crown, where trees are modelled (near the eye); 0 farther out. */
float modelledWoods(vec3 p,float ground,float upness){
  return distance(p,eye)<TREE_MODEL_RANGE.y+TREE_CELL*2.?forestCover(p.xz,ground,upness,.012):0.;
}

/** Scale of tree density at a ground point: groves of close trees with glades between, fuller in hollows than on ribs. */
float groveFactor(vec2 xz){
  float noise=planarNoise(xz,GROVE_KM,.33,0.).g;
  float convexity=surfaceAt(xz).w;
  return mix(GROVE_DENSITY.x,GROVE_DENSITY.y,smoothstep(.3,.7,noise-convexity*.12));
}

/** Height (km) of a tree from its random, edge presence and elevation: younger saplings at edges, varied canopy heights inside. */
float treeHeight(float random,float presence,float ground){
  float age=mix(.36,1.,smoothstep(0.,.78,presence));
  return TREE_HEIGHT*(.50+.92*random)*age*mix(1.,TREELINE_STUNT,smoothstep(treeLine-.3,treeLine-.02,ground));
}

vec3 treeHash(vec2 cell){return hashCell(ivec3(ivec2(cell)+ivec2(1<<20),3),71u);}
vec2 trunkPosition(vec2 cell,vec3 r){return (cell+.1+.8*r.xy)*TREE_CELL;}

/** Randoms of a tree beyond its size: model switch (x), clearing (y), dead snag and crown shape (z). */
vec3 treeTraits(vec2 cell){return hashCell(ivec3(ivec2(cell)+ivec2(1<<20),5),173u);}

bool clearedForCamera(vec2 trunk,vec3 traits){return distance(trunk,eye.xz)<TREE_CLEARING*(.6+.8*traits.y);}

/** Whether a tree standing at foot is drawn as a 3D model rather than as crown height. */
bool drawnAsModel(vec3 foot,vec3 traits){
  return traits.x>=smoothstep(TREE_MODEL_RANGE.x,TREE_MODEL_RANGE.y,distance(foot,eye));
}

const float SPRUCE=0., BROADLEAF=1., LARCH=2.;

/** Spruce reaches the shore in high alpine basins. Lowland water favours broadleaf trees. */
float broadleafShare(float ground){
  float alpine=valleyForest*smoothstep(.45,1.15,ground);
  return mix(.74,.08,alpine)*(1.-smoothstep(waterLevel+.08,waterLevel+.55,ground));
}

/**
 * Farthest (km) a tree's crown can reach from its trunk, from its height random: broadleaf lobes spread wide, conifer
 * crowns stay narrow, and a trunk leans. The species is read at the lowest ground a foot can stand on near the point.
 */
float crownReach(vec3 r,float ground){
  float height=TREE_HEIGHT*(.6+.8*r.x);
  bool broadleaf=r.y<broadleafShare(ground-.015);
  return height*(broadleaf?BROADLEAF_REACH:CONIFER_REACH)+.002;
}

/** Species from a per-tree random: broadleaf low down, larch among the spruce and commonest toward the tree line. */
float treeSpecies(float pick,float ground){
  float broadleaf=broadleafShare(ground);
  if(pick<broadleaf)return BROADLEAF;
  float larch=.25+.3*smoothstep(treeLine-.45,treeLine-.05,ground);
  return pick<broadleaf+(1.-broadleaf)*larch?LARCH:SPRUCE;
}

bool deadSnag(float species,vec3 traits){return species==SPRUCE&&traits.z<SNAG_SHARE;}

/** Foliage colour of a species as heightfield crowns and distant woods draw it: varied spruce/pine, larch/birch, and olive-green broadleaf. */
vec3 foliageColour(float species,float tone){
  if(species==LARCH){
    float autumn=1.-smoothstep(.38,.88,greenery);
    return mix(vec3(.058,.082,.030),vec3(.24,.155,.036),autumn)*(.8+.4*tone);
  }
  if(species==BROADLEAF){
    vec3 oak=vec3(.044,.066,.028);
    vec3 birch=vec3(.068,.086,.035);
    return mix(oak,birch,smoothstep(.2,.85,tone))*(.82+.36*tone);
  }
  return mix(vec3(.024,.040,.024),vec3(.036,.050,.026),tone)*(.82+.36*tone);
}

/**
 * Albedo of a modelled crown. The tree's own random (tone) sets its hue as well as its brightness, so no two
 * trees match, and larch turns gold tree by tree as greenery falls. Tips is the share of fresh growth at the
 * surface (0 deep among the branches, 1 on the outer tufts): lighter and yellower than the old, shaded needles.
 */
vec3 crownColour(float species,float tone,float tips){
  float hue=smoothstep(.1,.9,tone);
  vec3 old,fresh;
  if(species==LARCH){
    float turned=sat((1.-smoothstep(.38,.88,greenery))*(.75+.6*hue));
    old=mix(vec3(.042,.062,.026),vec3(.17,.108,.028),turned);
    fresh=mix(vec3(.080,.104,.034),vec3(.26,.182,.040),turned);
  }else if(species==BROADLEAF){
    old=mix(vec3(.040,.058,.029),vec3(.058,.072,.028),hue);
    fresh=mix(vec3(.072,.094,.034),vec3(.092,.106,.040),hue);
  }else{
    old=mix(vec3(.022,.036,.028),vec3(.032,.042,.024),hue);
    fresh=vec3(.054,.074,.030);
  }
  return mix(old,fresh,tips)*(.85+.3*tone);
}

/**
 * Crown height above ground (x), species (y) and a per-tree random (z) of the
 * tallest crown drawn as height. Site is the ground point under the sample.
 */
vec3 treeCanopy(vec3 site,float density){
  if(density<.28||distance(site,eye)<TREE_MODEL_RANGE.x-TREE_CELL*2.)return vec3(0);
  float standMask=smoothstep(.28,.58,density);
  density*=groveFactor(site.xz);
  vec2 i=floor(site.xz/TREE_CELL);
  vec3 top=vec3(0);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec2 cell=i+vec2(x,y);
    vec3 r=treeHash(cell);
    // Density is sampled at the shading point, not the trunk: a hard cut would
    // slice crowns along its contours, so trees shrink smoothly instead.
    float presence=sat((density-r.z)*6.);
    if(presence<=0.)continue;
    vec2 trunk=trunkPosition(cell,r);
    vec2 d=trunk-site.xz;
    float d2=dot(d,d);
    if(d2>=.00028)continue;
    float height=treeHeight(r.x,presence,site.y);
    float species=treeSpecies(r.y,site.y);
    float leafy=species==BROADLEAF?1.:0.;
    // Wider, lower-aspect heightfield domes read as rounded leafy canopies rather than steep vertical haystacks.
    float radius=height*(species==BROADLEAF?.55:species==LARCH?.28:.24);
    if(d2>=radius*radius)continue;
    float q=sqrt(d2)/radius;
    vec3 traits=treeTraits(cell);
    if(deadSnag(species,traits)||clearedForCamera(trunk,traits)||drawnAsModel(vec3(trunk.x,site.y,trunk.y),traits))continue;
    // Conifer outline: branch tips reach out unevenly around the trunk, with gaps between whorls.
    float ang=atan(d.y,d.x);
    float tips=sin(ang*7.+r.x*40.+q*14.)*q*.28;
    float whorls=(.5+.5*sin(q*36.+r.y*9.+tips*8.))*q*.12;
    float conifer=max(pow(1.-q,1.22)*(1.+tips)-whorls,0.)*.89;
    // Broadleaf outline: broad rounded multi-lobed crown profile (no steep vertical skirt or flat top).
    float bLobes=.92+.14*sin(ang*3.+r.x*31.)+.09*sin(ang*5.+r.y*23.);
    float qb=sat(q/bLobes);
    float dome=pow(max(1.-qb*qb,0.),.78)*mix(.56,.78,r.x);
    float crown=height*mix(conifer,dome,leafy)*standMask;
    if(crown>top.x)top=vec3(crown,species,r.z);
  }
  return top;
}
`;
