/** Forest stands and the per-tree traits: species, height, reach and crown colour. */
export const FOREST = /* glsl */ `
/**
 * Forest stands: woods are planted, burnt and felled in blocks, so each block has one species mix and age.
 * Returns a colour factor per block some 100 m across: dark old conifer, yellow-olive larch and birch, or the
 * common green, so woods read as a patchwork and not as one green. Averages near 1, so woods keep their brightness.
 */
vec3 standTint(vec2 xz){
  vec4 n=detailNoise(xz,.42,.45,0.);
  float yellow=smoothstep(.58,.74,n.g);
  float dark=smoothstep(.45,.3,n.b)*(1.-yellow);
  vec3 tint=mix(vec3(1.),vec3(1.65,1.5,.62),yellow*.75);
  return tint*mix(1.,.7,dark)*mix(1.,.9,yellow);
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
  float patches=planarNoise(xz,4.2,.27,0.).g*.75+planarNoise(xz,1.1,.61,0.).r*.25;
  float threshold=1.-forest*.42-slack*8.;
  float broad=smoothstep(threshold-.06,threshold+.06,patches)*level;
  // The flanks of a valley or fjord carry woods on slopes of 25 to 50 degrees, in stands a few hundred metres across,
  // however the broad patches fall; only the lowest few hundred metres above the water, where soil and moisture
  // gather. Higher up the face is rock and scree.
  float flank=smoothstep(.68,.76,steepness)*(1.-smoothstep(.88,.95,steepness))*(1.-smoothstep(.12,.34,ground-slack-waterLevel));
  if(flank>0.){
    float stands=planarNoise(xz,.9,.35,0.).g*.65+planarNoise(xz,.3,.52,0.).b*.35;
    // The steeper the face, the sparser the stand: on 40 degrees and more only a few trees hold on.
    float standEdge=.64-forest*.2-slack*8.+FLANK_SPARSE*(1.-smoothstep(.72,.84,steepness));
    broad=max(broad,flank*smoothstep(standEdge-.05,standEdge+.05,stands));
  }
  // Along the water's edge the soil is wet and the shore is exposed: the trees there stand wide apart.
  float shore=mix(SHORE_DENSITY,1.,smoothstep(.012,SHORE_WOODS_KM,ground+slack-waterLevel));
  // Real rivers and elevated lakes stay clear of trees.
  float dryChannel=1.-smoothstep(.24,.5,inlandWaterAt(xz));
  return broad*above*under*shore*dryChannel;
}
float forestDensity(vec2 xz,float ground,float upness){return forestCover(xz,ground,upness,0.);}

/** Forest cover loosened to the reach of a crown, where trees are modelled (near the eye); 0 farther out. */
float modelledWoods(vec3 p,float ground,float upness){
  return distance(p,eye)<TREE_MODEL_RANGE.y+TREE_CELL*2.?forestCover(p.xz,ground,upness,.012):0.;
}

/** Scale of tree density at a ground point: groves of close trees with glades between, fuller in hollows than on ribs. */
float groveFactor(vec2 xz){
  float noise=detailNoise(xz,GROVE_KM,.33,0.).g;
  float convexity=surfaceAt(xz).w;
  return mix(GROVE_DENSITY.x,GROVE_DENSITY.y,smoothstep(.3,.7,noise-convexity*.12));
}

/** Height (km) of a tree from its random, the share of it present and the ground it stands on: stunted toward the tree line. */
float treeHeight(float random,float presence,float ground){
  return TREE_HEIGHT*(.6+.8*random)*sqrt(presence)*mix(1.,TREELINE_STUNT,smoothstep(treeLine-.3,treeLine-.02,ground));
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

/** Broadleaf share of the woods: valley floors are deciduous, slopes are conifer. */
float broadleafShare(float ground){
  return .4*(1.-smoothstep(waterLevel+.04,waterLevel+.3,ground));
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

/** Foliage colour of a species as the heightfield crowns and the distant woods draw it: dark spruce, fresh or (with little greenery) golden larch, brighter broadleaf. */
vec3 foliageColour(float species,float tone){
  if(species==LARCH){
    float autumn=1.-smoothstep(.4,.85,greenery);
    return mix(vec3(.05,.08,.022),vec3(.26,.16,.025),autumn)*(.8+.4*tone);
  }
  if(species==BROADLEAF)return vec3(.03,.05,.017)*(.8+.4*tone);
  return vec3(.012,.021,.014)*(.75+.5*tone);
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
    float turned=sat((1.-smoothstep(.4,.85,greenery))*(.75+.6*hue));
    old=mix(vec3(.035,.055,.02),vec3(.17,.105,.02),turned);
    fresh=mix(vec3(.075,.1,.028),vec3(.28,.19,.034),turned);
  }else if(species==BROADLEAF){
    old=mix(vec3(.034,.05,.026),vec3(.05,.062,.02),hue);
    fresh=vec3(.068,.09,.026);
  }else{
    old=mix(vec3(.016,.028,.026),vec3(.026,.032,.02),hue);
    fresh=vec3(.05,.07,.024);
  }
  return mix(old,fresh,tips)*(.85+.3*tone);
}

/**
 * Crown height above ground (x), species (y) and a per-tree random (z) of the
 * tallest crown drawn as height. Site is the ground point under the sample.
 */
vec3 treeCanopy(vec3 site,float density){
  if(density<.02)return vec3(0);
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
    float height=treeHeight(r.x,presence,site.y);
    float species=treeSpecies(r.y,site.y);
    float leafy=species==BROADLEAF?1.:0.;
    float radius=height*(species==BROADLEAF?.46:species==LARCH?.25:.21);
    float q=length(d)/radius;
    if(q>=1.)continue;
    vec3 traits=treeTraits(cell);
    if(deadSnag(species,traits)||clearedForCamera(trunk,traits)||drawnAsModel(vec3(trunk.x,site.y,trunk.y),traits))continue;
    // Conifer outline: branch tips reach out unevenly around the trunk, with gaps between whorls.
    float tips=sin(atan(d.y,d.x)*7.+r.x*40.)*q*.16;
    float whorls=(.5+.5*sin(q*26.+r.y*9.))*q*.06;
    float conifer=max(pow(1.-q,1.05)*(1.+tips)-whorls,0.);
    float dome=(1.-q*q*sqrt(q))*mix(.7,.85,r.x);
    float crown=height*mix(conifer,dome,leafy);
    if(crown>top.x)top=vec3(crown,species,r.z);
  }
  return top;
}
`;
