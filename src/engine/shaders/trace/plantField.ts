/** The plants near a point: the nearest tree and shrub, the crowns they add, and the vegetation lookup. */
export const PLANT_FIELD = /* glsl */ `
vec4 nearestTree(vec3 p,Plot plot,vec4 best){
#else
/**
 * The modelled plants at a point. Solid: the nearest trunk, snag or shrub
 * (distance km, material, depth in its crown, tone). Foliage: a volume like
 * cloud (extinction per km summed over the crowns there, then the material,
 * exposure and tone of the densest; exposure is how open the needles there
 * are to light, low deep in a clump or near the trunk). CrownGap: distance
 * (km) to the nearest crown's soft rim, 0 inside it.
 */
struct PlantSample{vec4 solid;vec4 foliage;float crownGap;};

/** No plant nearer than gap (km). */
PlantSample noPlantSample(float gap){return PlantSample(vec4(gap,0,0,0),vec4(0),gap);}

/** Extinction (per km) of a crown's foliage: dense spruce needles, airy larch, leaves between. */
float foliageExtinction(float material){
  float perMetre=material==MAT_LARCH?FOLIAGE_EXTINCTION.y:material==MAT_LEAVES?FOLIAGE_EXTINCTION.z:FOLIAGE_EXTINCTION.x;
  return perMetre*1000.;
}
float foliageSpecies(float material){return material==MAT_LARCH?LARCH:material==MAT_LEAVES?BROADLEAF:SPRUCE;}

/**
 * Adds a crown (parts from sampleTreeArchetype: foliageSdfM, crownAo, woodSdfM, densityMask) to the sample.
 * Its rim fades over a pixel at least, so that a crown far away blurs instead of flickering, as a cloud edge does.
 */
void addCrown(inout PlantSample plants,vec4 parts,float material,float barkMat,float tone,float rim){
  float trunk=parts.z*.001;
  if(trunk<plants.solid.x)plants.solid=vec4(trunk,barkMat,parts.y*.65,tone);
  plants.crownGap=min(plants.crownGap,max(parts.x-rim,0.)*.001);
  float extinction=foliageExtinction(material);
  float density=extinction*smoothstep(rim,-rim,parts.x)*mix(.42,1.18,parts.w);
  if(density<=0.)return;
  plants.foliage.x+=density;
  // Pre-baked crown internal AO + local rim depth shade the interior cleanly without neon rims.
  float aoShade=pow(sat(1.-.72*parts.y),1.3);
  float exposure=exp(-max(-parts.x,0.)*extinction*FOLIAGE_SELF_SHADE)*aoShade*mix(.68,1.08,parts.w);
  if(density*2.>=plants.foliage.x)plants.foliage.yzw=vec3(material,exposure,tone);
}

void addTrees(vec3 p,Plot plot,inout PlantSample plants){
#endif
  vec2 i=floor(p.xz/TREE_CELL);
  float fp=footprintAt(p);
  vec4 sharedSpray=vec4(.5);
  bool hasSpray=false;
#ifdef FOLIAGE_VOLUME
  float rim=max(FOLIAGE_RIM,fp*1000.);
#endif
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec2 cell=i+vec2(x,y);
    vec3 r=treeHash(cell);
    // plot.woods is the loosened forest cover ceiling and groveFactor <= 1, so r.z >= plot.woods guarantees presence == 0.
    if(r.z>=plot.woods)continue;
    vec2 trunk=trunkPosition(cell,r);
#ifndef FOLIAGE_VOLUME
    float limitKm=best.x;
    if(distance(p.xz,trunk)-crownReach(r,plot.ground)>=limitKm)continue;
#else
    float limitKm=min(plants.solid.x,plants.crownGap);
    if(distance(p.xz,trunk)-crownReach(r,plot.ground)-rim*.001>=limitKm)continue;
#endif
    vec3 traits=treeTraits(cell);
    vec3 foot=vec3(trunk.x,rootHeight(trunk),trunk.y);
    // Cheap vertical cull against this tree's upper height bound skips forestDensity/groveFactor for shorter trees below the ray.
    float maxTreeH=TREE_HEIGHT*(.50+.92*r.x);
    if(p.y-foot.y-maxTreeH*1.06>=limitKm)continue;
    if(clearedForCamera(trunk,traits)||!drawnAsModel(foot,traits))continue;
    // Deep inside full forest stands (away from shore & treeline), plot.cover is already saturated at ~1,
    // avoiding 4-tap forestDensity re-evaluation for every cell in the 3x3 neighborhood.
    bool fullStand=plot.cover>=.98&&foot.y>waterLevel+SHORE_WOODS_KM&&foot.y<treeLine-.15;
    float coverAtTrunk=fullStand?1.:forestDensity(trunk,foot.y,plot.normal.y);
    float presence=(coverAtTrunk*GROVE_DENSITY.x-r.z>=.17)?1.:sat((coverAtTrunk*groveFactor(trunk)-r.z)*6.);
    if(presence<=0.)continue;
    float hKm=treeHeight(r.x,presence,foot.y);
    if(p.y-foot.y-hKm*1.06>=limitKm)continue;
    vec3 seed=hashCell(ivec3(ivec2(cell)+ivec2(1<<20),7),211u);
    Plant tree=Plant((p-foot)*1000.,hKm*1000.,seed,p);
    tree.local.xz-=trunkSway(tree);
    float species=treeSpecies(r.y,foot.y);
    bool isSnag=deadSnag(species,traits);
#ifndef FOLIAGE_VOLUME
    float bestDistM=best.x*1000.;
#else
    float bestDistM=1e3;
#endif
    vec4 parts=sampleTreeArchetype(tree,species,traits,isSnag,bestDistM,sharedSpray,hasSpray,fp);
    if(parts.y<0.){
      float boundKm=parts.x*.001;
#ifndef FOLIAGE_VOLUME
      if(boundKm<best.x)best=vec4(boundKm,0.,0.,0.);
#else
      plants.crownGap=min(plants.crownGap,max(parts.x-rim,0.)*.001);
      if(boundKm<plants.solid.x)plants.solid=vec4(boundKm,0.,0.,0.);
#endif
      continue;
    }
    float barkMat=isSnag?MAT_DEADWOOD:(species==BROADLEAF?MAT_BARK_BROAD:MAT_BARK);
    float foliageMat=species==BROADLEAF?MAT_LEAVES:(species==LARCH?MAT_LARCH:MAT_NEEDLES);
#ifndef FOLIAGE_VOLUME
    vec4 hit=parts.x<parts.z
      ?vec4(parts.x,foliageMat,parts.y,seed.y)
      :vec4(parts.z,barkMat,parts.y*.65,seed.y);
    hit.x*=.001;
    if(hit.x<best.x)best=hit;
#else
    if(isSnag){
      float deadDist=parts.z*.001;
      if(deadDist<plants.solid.x)plants.solid=vec4(deadDist,MAT_DEADWOOD,0.,seed.y);
      continue;
    }
    addCrown(plants,parts,foliageMat,barkMat,seed.y,rim);
#endif
  }
#ifndef FOLIAGE_VOLUME
  return best;
#endif
}

vec4 nearestShrub(vec3 p,Plot plot,vec4 best){
  vec2 i=floor(p.xz/SHRUB_CELL);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec2 cell=i+vec2(x,y);
    vec3 r=hashCell(ivec3(ivec2(cell)+ivec2(1<<20),11),251u);
    vec2 centre=(cell+.15+.7*r.xy)*SHRUB_CELL;
    if(distance(p.xz,centre)-shrubSize(r.x)*SHRUB_SPAN>=best.x)continue;
    if(fract(r.z*31.7)<shrubsAsTint(distance(centre,eye.xz)))continue;
    float foot=rootHeight(centre);
    if(r.z>=shrubDensity(centre,foot,plot.normal.y,plot.cover))continue;
    vec3 seed=hashCell(ivec3(ivec2(cell)+ivec2(1<<20),13),263u);
    Plant bush=Plant((p-vec3(centre.x,foot,centre.y))*1000.,shrubSize(r.x)*1000.,seed,p);
    vec4 hit=shrub(bush);
    hit.x*=.001;
    if(hit.x<best.x)best=hit;
  }
  return best;
}

#ifndef FOLIAGE_VOLUME
/** Nearest modelled tree or shrub: distance (km), material, depth inside its crown (0 at the rim) and tone. */
vec4 vegetation(vec3 p,Plot plot){
#else
/** The modelled trees and shrubs at a point; above the crowns, only the clearance to them. */
PlantSample vegetation(vec3 p,Plot plot){
#endif
  float above=p.y-plot.ground;
  // Trees uphill stand higher than the ground under the point.
  float slope=length(plot.normal.xz)/plot.normal.y;
  float clearance=above-TALLEST_TREE-TALLEST_TREE*.4*slope-.002;
#ifndef FOLIAGE_VOLUME
  if(clearance>0.)return vec4(clearance,0,0,0);
  vec4 best=vec4(1e3,0,0,0);
#else
  if(clearance>0.)return noPlantSample(clearance);
  PlantSample plants=noPlantSample(1e3);
#endif
  float fromEye=distance(p,eye);
#ifndef FOLIAGE_VOLUME
  if(plot.woods>0.)best=nearestTree(p,plot,best);
  if(above<SHRUB_REACH&&fromEye<SHRUB_RANGE+SHRUB_CELL*2.&&(plot.woods>0.||lowlandSuitability(plot.ground,plot.normal.y)<.98))best=nearestShrub(p,plot,best);
  return best;
#else
  if(plot.woods>0.){
    addTrees(p,plot,plants);
    if(plants.foliage.x>0.){
      // Clumps of needles and leaves with sky between them; further out they blur to their mean.
      vec4 clumps=volumeNoise(p,FOLIAGE_CLUMP_KM,fromEye*pixelAngle);
      plants.foliage.x*=.55+.9*smoothstep(.3,.7,clumps.g);
      plants.foliage.z*=.5+clumps.b;
    }
  }
  if(above<SHRUB_REACH&&fromEye<SHRUB_RANGE+SHRUB_CELL*2.&&(plot.woods>0.||lowlandSuitability(plot.ground,plot.normal.y)<.98))plants.solid=nearestShrub(p,plot,plants.solid);
  return plants;
#endif
}
`;
