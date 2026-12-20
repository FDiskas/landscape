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
    float slope=length(plot.normal.xz)/max(plot.normal.y,.2);
    float treeClearance=p.y-plot.ground-TALLEST_TREE*(1.08+.4*slope)-.003;
    if(treeClearance>0.){
      bound=min(bound,treeClearance);
    }else{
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
        if(clearedForCamera(trunk,traits))continue;
        vec3 foot=vec3(trunk.x,rootHeight(trunk),trunk.y);
        if(!drawnAsModel(foot,traits))continue;
        float height=treeHeight(r.x,presence,foot.y);
        float rise=p.y-foot.y;
        float species=treeSpecies(r.y,foot.y);
        // Conifers fit a cone, so rays skimming the spires stay outside their bounds.
        float girth=species==BROADLEAF?height*BROADLEAF_REACH+.0015:(height*(species==LARCH?.24:.21)+.0012)*sat(1.-rise/(height*1.06))+height*.07*sat(rise/height);
        bound=min(bound,max((radial-girth)*.95,rise-height*1.08-.001));
      }
    }
  }
  // Shrubs stand within SHRUB_REACH of the ground; skip completely on open flat farmland where shrubDensity is zero.
  if(fromEye<SHRUB_RANGE+SHRUB_CELL*2.&&p.y-plot.ground-SHRUB_REACH-.002<bound&&(plot.woods>0.||lowlandSuitability(plot.ground,plot.normal.y)<.98)){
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

SceneGaps sceneGaps(vec3 p,float t,float exactWithin,bool needSoil){
  float ground=needSoil?groundHeight(p.xz,t):baseHeight(p.xz);
#ifndef FOLIAGE_VOLUME
  SceneGaps gaps=SceneGaps(p.y-ground,vec4(1e3,0,0,0),1e3);
#else
  SceneGaps gaps=SceneGaps(p.y-ground,noPlantSample(1e3),1e3);
#endif
  if(detailFade(t)<=0.)return gaps;
  // High above the terrain neither outcrops nor crowns can reach this sample.
  // Leave clearance for uphill trees before skipping density and detail noise.
  if(needSoil&&gaps.soil>.11)return gaps;
  vec3 normal=bakedNormal(surfaceAt(p.xz));
  bool nearModels=amongPlantModels(t);
  float mWoods=nearModels?modelledWoods(p,ground,normal.y):0.;
  bool needCanopy=needSoil&&canopyFade(t)>0.&&gaps.soil<=.044;
  float cover=(!needCanopy&&(!nearModels||mWoods<=0.))?0.:forestDensity(p.xz,ground,normal.y);
  Plot plot=Plot(ground,normal,mWoods,cover);
  if(needSoil){
    float canopyCover=(exactWithin<1.&&gaps.soil>.044)?0.:plot.cover;
    gaps.soil-=detailHeight(p.xz,ground,plot.normal,canopyCover,t);
  }
  if(!nearModels)return gaps;
  // Hit and normal-tap probes always measure exact plants (ALWAYS_EXACT), so skip the unused plantBounds pass
  // while keeping strictly one call site each for plantBounds and vegetation.
  gaps.bound=exactWithin>=ALWAYS_EXACT?0.:plantBounds(p,plot);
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
