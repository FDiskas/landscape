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
 * Adds a crown (parts in metres, as conifer() gives them) to the sample. Its
 * rim fades over a pixel at least, so that a crown far away blurs instead of
 * flickering, as a cloud edge does.
 */
void addCrown(inout PlantSample plants,vec3 parts,float material,float tone,float rim){
  float trunk=parts.z*.001;
  if(trunk<plants.solid.x)plants.solid=vec4(trunk,MAT_BARK,0,tone);
  plants.crownGap=min(plants.crownGap,max(parts.x-rim,0.)*.001);
  float extinction=foliageExtinction(material);
  float density=extinction*smoothstep(rim,-rim,parts.x);
  if(density<=0.)return;
  plants.foliage.x+=density;
  // Light reaches into the foliage from its nearest surface, and less of it toward the trunk.
  float exposure=exp(-max(-parts.x,0.)*extinction*FOLIAGE_SELF_SHADE)*(1.-.6*parts.y);
  if(density*2.>=plants.foliage.x)plants.foliage.yzw=vec3(material,exposure,tone);
}

void addTrees(vec3 p,Plot plot,inout PlantSample plants){
#endif
  vec2 i=floor(p.xz/TREE_CELL);
#ifdef FOLIAGE_VOLUME
  float rim=max(FOLIAGE_RIM,footprintAt(p)*1000.);
#endif
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec2 cell=i+vec2(x,y);
    vec3 r=treeHash(cell);
    // plot.woods is the loosened forest cover ceiling and groveFactor <= 1, so r.z >= plot.woods guarantees presence == 0.
    if(r.z>=plot.woods)continue;
    vec2 trunk=trunkPosition(cell,r);
#ifndef FOLIAGE_VOLUME
    if(distance(p.xz,trunk)-crownReach(r,plot.ground)>=best.x)continue;
#else
    if(distance(p.xz,trunk)-crownReach(r,plot.ground)-rim*.001>=min(plants.solid.x,plants.crownGap))continue;
#endif
    vec3 traits=treeTraits(cell);
    vec3 foot=vec3(trunk.x,rootHeight(trunk),trunk.y);
    if(clearedForCamera(trunk,traits)||!drawnAsModel(foot,traits))continue;
    float presence=sat((forestDensity(trunk,foot.y,plot.normal.y)*groveFactor(trunk)-r.z)*6.);
    if(presence<=0.)continue;
    vec3 seed=hashCell(ivec3(ivec2(cell)+ivec2(1<<20),7),211u);
    Plant tree=Plant((p-foot)*1000.,treeHeight(r.x,presence,foot.y)*1000.,seed,p);
    tree.local.xz-=trunkSway(tree);
    float species=treeSpecies(r.y,foot.y);
#ifndef FOLIAGE_VOLUME
    vec4 hit;
    if(species==BROADLEAF)hit=broadleaf(tree);
    else if(deadSnag(species,traits))hit=snag(tree);
#else
    if(deadSnag(species,traits)){
      vec4 dead=snag(tree);
      dead.x*=.001;
      if(dead.x<plants.solid.x)plants.solid=dead;
      continue;
    }
    vec3 parts;
    if(species==BROADLEAF)parts=broadleaf(tree);
#endif
    else{
      // GLSL ES has no ?: for structs.
      ConiferForm form=spruceForm(tree);
      if(species==LARCH)form=larchForm(tree);
#ifndef FOLIAGE_VOLUME
      hit=conifer(tree,form,species==LARCH?MAT_LARCH:MAT_NEEDLES);
#else
      parts=conifer(tree,form);
#endif
    }
#ifndef FOLIAGE_VOLUME
    hit.x*=.001;
    if(hit.x<best.x)best=hit;
#else
    float material=species==BROADLEAF?MAT_LEAVES:species==LARCH?MAT_LARCH:MAT_NEEDLES;
    addCrown(plants,parts,material,seed.y,rim);
#endif
  }
#ifndef FOLIAGE_VOLUME
  return best;
#endif /* ! FOLIAGE_VOLUME */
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
  if(plot.woods>0.)addTrees(p,plot,plants);
  if(plants.foliage.x>0.){
    // Clumps of needles and leaves with sky between them; further out they blur to their mean.
    vec4 clumps=volumeNoise(p,FOLIAGE_CLUMP_KM,fromEye*pixelAngle);
    plants.foliage.x*=.55+.9*smoothstep(.3,.7,clumps.g);
    plants.foliage.z*=.5+clumps.b;
  }
  if(above<SHRUB_REACH&&fromEye<SHRUB_RANGE+SHRUB_CELL*2.&&(plot.woods>0.||lowlandSuitability(plot.ground,plot.normal.y)<.98))plants.solid=nearestShrub(p,plot,plants.solid);
  return plants;
#endif
}
`;
