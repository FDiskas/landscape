/** The plants near a point: the nearest tree and shrub, the crowns they add, and the vegetation lookup. */
export const PLANT_FIELD = /* glsl */ `
vec4 nearestTree(vec3 p,float exactWithin){
  vec4 best=vec4(1e3,0.,0.,0.);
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
  float density=extinction*(1.-smoothstep(-rim,rim,parts.x))*mix(.42,1.18,parts.w);
  if(density<=0.)return;
  plants.foliage.x+=density;
  // Pre-baked crown internal AO + local rim depth shade the interior cleanly without neon rims.
  float aoShade=pow(sat(1.-.72*parts.y),1.3);
  float exposure=exp(-max(-parts.x,0.)*extinction*FOLIAGE_SELF_SHADE)*aoShade*mix(.68,1.08,parts.w);
  if(density*2.>=plants.foliage.x)plants.foliage.yzw=vec3(material,exposure,tone);
}

void addTrees(vec3 p,float exactWithin,inout PlantSample plants){
#endif
  ivec2 origin=ivec2(floor(p.xz/TREE_CELL));
  float fromEye=distance(p,eye);
  float fp=fromEye*pixelAngle;
  float scale=canopyFade(fromEye);
  if(scale<.06){
#ifndef FOLIAGE_VOLUME
    return best;
#else
    return;
#endif
  }
  vec4 sharedSpray=vec4(.5);
  bool hasSpray=false;
#ifdef FOLIAGE_VOLUME
  float rim=clamp(fp*1000.,FOLIAGE_RIM,.45);
#endif
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    ivec2 cell=origin+ivec2(x,y);
    vec4 stem=treeAt(cell);
    if(stem.w==0.)continue;
    // Thin the population across the transition. Shrinking every tree
    // left a ring of tiny dark marks between the forest and its texture.
    if(scale<1.&&hashCell(ivec3(cell,22),367u).x>scale)continue;
    float hKm=fract(stem.w)*TREE_HEIGHT_SCALE;
    float tile=floor(stem.w);
    float species=speciesOfTile(tile);
    bool isSnag=tile==TREE_TILE_SNAG;
#ifndef FOLIAGE_VOLUME
    float limitKm=best.x;
#else
    float limitKm=max(plants.solid.x,plants.crownGap+rim*.001);
#endif
    float rise=p.y-stem.y;
    float vertical=rise-hKm*1.06;
    if(vertical>=limitKm)continue;
    float radius=hKm*(species==BROADLEAF?BROADLEAF_REACH:.30-.20*sat(rise/hKm));
    float radial=distance(p.xz,stem.xz)-min(MAX_TREE_RADIUS,radius+.0004);
    float bound=max(radial,vertical);
    if(bound>=limitKm||clearedForCamera(stem.xyz,hKm))continue;
    // Keep bounds and exact distances in one traversal. Material zero can only shorten a step.
    if(bound>exactWithin){
#ifndef FOLIAGE_VOLUME
      best=vec4(bound,0.,0.,0.);
#else
      if(bound<plants.solid.x)plants.solid=vec4(bound,0.,0.,0.);
      plants.crownGap=min(plants.crownGap,bound);
#endif
      continue;
    }
    vec3 seed=hashCell(ivec3(cell,7),211u);
    Plant tree=Plant((p-stem.xyz)*1000.,hKm*1000.,seed,p);
    tree.local.xz-=trunkSway(tree);
#ifndef FOLIAGE_VOLUME
    float bestDistM=best.x*1000.;
#else
    float bestDistM=1e3;
#endif
    vec4 parts=sampleTreeArchetype(tree,tile,bestDistM,sharedSpray,hasSpray,fp);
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
    float foot=rootHeight(centre)+plot.lift;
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
vec4 vegetation(vec3 p,Plot plot,float exactWithin){
  vec4 best=nearestTree(p,exactWithin);
  if(plot.shrubs)best=nearestShrub(p,plot,best);
  return best;
}
#else
PlantSample vegetation(vec3 p,Plot plot,float exactWithin){
  PlantSample plants=noPlantSample(1e3);
  addTrees(p,exactWithin,plants);
  if(plants.foliage.x>0.){
    vec4 clumps=solidNoise(p,FOLIAGE_CLUMP_KM,footprintAt(p));
    plants.foliage.x*=.55+.9*smoothstep(.3,.7,clumps.g);
    plants.foliage.z*=.5+clumps.b;
  }
  if(plot.shrubs)plants.solid=nearestShrub(p,plot,plants.solid);
  return plants;
}
#endif
`;
