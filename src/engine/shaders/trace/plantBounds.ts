/** Cheap bounds on the plants, and the gaps a ray measures to the scene. */
export const PLANT_BOUNDS = /* glsl */ `
/**
 * Distance (km) to upright cylinders that hold every modelled tree and shrub
 * near the point: a cheap lower bound of the distance to the plants. Sizes
 * use densities loosened to the point, so the cylinders are never too small.
 */
float plantBounds(vec3 p,Plot plot){
  float bound=1e3;
  float fromEye=distance(p,eye);
  if(plot.woods>0.){
    vec2 i=floor(p.xz/TREE_CELL);
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
      vec2 cell=i+vec2(x,y);
      vec3 r=treeHash(cell);
      float presence=sat((plot.woods*GROVE_DENSITY.y-r.z)*6.);
      if(presence<=0.)continue;
      vec2 trunk=trunkPosition(cell,r);
      float radial=distance(p.xz,trunk);
      // A tree this far beyond the nearest bound so far cannot lower it.
      if((radial-MAX_BOUND_GIRTH)*.95>=bound)continue;
      vec3 traits=treeTraits(cell);
      vec3 foot=vec3(trunk.x,rootHeight(trunk),trunk.y);
      if(clearedForCamera(trunk,traits)||!drawnAsModel(foot,traits))continue;
      float height=treeHeight(r.x,presence,foot.y);
      float rise=p.y-foot.y;
      float species=treeSpecies(r.y,foot.y);
      // Conifers fit a cone, so rays skimming the spires stay outside their bounds.
      float girth=species==BROADLEAF?height*BROADLEAF_REACH+.0015:(height*(species==LARCH?.24:.21)+.0012)*sat(1.-rise/(height*1.06))+height*.07*sat(rise/height);
      bound=min(bound,max((radial-girth)*.95,rise-height*1.08-.001));
    }
  }
  // Shrubs stand within SHRUB_REACH of the ground, so high above it they cannot lower a bound already found.
  if(fromEye<SHRUB_RANGE+SHRUB_CELL*2.&&p.y-plot.ground-SHRUB_REACH-.002<bound){
    // The density is looked up once, and only for a cell near enough to matter.
    float density=-1.;
    vec2 i=floor(p.xz/SHRUB_CELL);
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
      vec2 cell=i+vec2(x,y);
      vec3 r=hashCell(ivec3(ivec2(cell)+ivec2(1<<20),11),251u);
      vec2 centre=(cell+.15+.7*r.xy)*SHRUB_CELL;
      float size=shrubSize(r.x);
      float sideways=distance(p.xz,centre)-size*SHRUB_SPAN;
      if(sideways>=bound)continue;
      if(density<0.)density=shrubDensity(p.xz,plot.ground,plot.normal.y,plot.cover)+.15;
      if(r.z>=density)continue;
      bound=min(bound,max(sideways,p.y-rootHeight(centre)-size*1.4));
    }
  }
  return bound;
}

/** Plants closer than this (km) to their bounds are measured exactly. */
const float PLANT_BOUND_MARGIN=.0005;
const int HIT_BISECTIONS=6;

/** A margin (km) wider than any bound: the plants are always measured exactly. */
const float ALWAYS_EXACT=1e3;

/** Whether a point at distance t (km) from the eye can show modelled plants. */
bool amongPlantModels(float t){return t<=TREE_MODEL_RANGE.y+TREE_CELL*3.;}

#ifndef FOLIAGE_VOLUME
/**
 * Gaps (km) from a point: above the ground with its relief and far crowns
 * (soil), to the nearest modelled plant (plant: distance, material, depth in
 * its crown, tone; exact within exactWithin of the plant bounds, else 1e3)
 * and to those bounds (bound).
 */
struct SceneGaps{float soil;vec4 plant;float bound;};
#else
struct SceneGaps{float soil;PlantSample plants;float bound;};
#endif

SceneGaps sceneGaps(vec3 p,float t,float exactWithin){
  float ground=groundHeight(p.xz,t);
#ifndef FOLIAGE_VOLUME
  SceneGaps gaps=SceneGaps(p.y-ground,vec4(1e3,0,0,0),1e3);
#else
  SceneGaps gaps=SceneGaps(p.y-ground,noPlantSample(1e3),1e3);
#endif
  if(detailFade(t)<=0.)return gaps;
  vec3 normal=bakedNormal(surfaceAt(p.xz));
  Plot plot=Plot(ground,normal,modelledWoods(p,ground,normal.y),forestDensity(p.xz,ground,normal.y));
  gaps.soil-=detailHeight(p.xz,ground,plot.normal,plot.cover,t);
  if(!amongPlantModels(t))return gaps;
  gaps.bound=plantBounds(p,plot);
#ifndef FOLIAGE_VOLUME
  if(gaps.bound<=exactWithin)gaps.plant=vegetation(p,plot);
#else
  if(gaps.bound<=exactWithin)gaps.plants=vegetation(p,plot);
#endif
  return gaps;
}

/**
 * Whether a solid plant gap measures a real plant (it has a material). Above
 * the crowns, vegetation() returns only the clearance to the tallest tree: a
 * lower bound for stepping, never a surface to hit or to cast shade.
 */
#ifndef FOLIAGE_VOLUME
bool isPlantSurface(vec4 plant){return plant.y>0.;}
#else
bool isPlantSurface(vec4 solid){return solid.y>0.;}
#endif

/** Gap (km) to a plant surface that a ray can hit; 1e3 where only a bound is known. */
#ifndef FOLIAGE_VOLUME
float plantSurface(SceneGaps gaps){return isPlantSurface(gaps.plant)?gaps.plant.x:1e3;}
#else
float plantSurface(SceneGaps gaps){return isPlantSurface(gaps.plants.solid)?gaps.plants.solid.x:1e3;}
`;
