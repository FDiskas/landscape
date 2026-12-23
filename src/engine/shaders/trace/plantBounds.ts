/** Cheap bounds on the plants, and the gaps a ray measures to the scene. */
export const PLANT_BOUNDS = /* glsl */ `
/** Plants closer than this (km) to their bounds are measured exactly. */
const float PLANT_BOUND_MARGIN=.0005;
const int HIT_BISECTIONS=12;

/** A margin (km) wider than any bound: the plants are always measured exactly. */
const float ALWAYS_EXACT=1e3;

/** Whether a point at distance t (km) from the eye can show modelled plants. */
bool amongPlantModels(float t){return forest>0.&&t<CANOPY_RANGE.y;}

#ifndef FOLIAGE_VOLUME
struct SceneGaps{float soil;float level;vec4 plant;};
#else
struct SceneGaps{float soil;float level;PlantSample plants;};
#endif

/** What a ray measures at a point t (km) along it. "blurred" is the distance at which the camera would see the ground as unsharp. */
SceneGaps sceneGaps(vec3 p,float t,float blurred,float exactWithin,bool needSoil){
  vec2 bed=textureLod(heightTex,p.xz/tileSize,0.).rg;
  // A distant bound needs one sample. Refine near a possible contact.
  if(needSoil&&t<CUBIC_RANGE.y&&p.y-max(bed.x,bed.y)<.085)bed=groundSample(p.xz,t);
  float ground=bed.x;
#ifndef FOLIAGE_VOLUME
  SceneGaps gaps=SceneGaps(p.y-ground,bed.y,vec4(1e3,0,0,0));
#else
  SceneGaps gaps=SceneGaps(p.y-ground,bed.y,noPlantSample(1e3));
#endif
  if(detailFade(t)<=0.||bed.y-ground>.006)return gaps;
  // High above the terrain neither outcrops nor crowns can reach this sample.
  // Leave clearance for uphill trees before skipping density and detail noise.
  if(needSoil&&gaps.soil>.11)return gaps;
  vec3 normal=bakedNormal(surfaceAt(p.xz));
  if(needSoil&&detailFade(blurred)>0.&&gaps.soil<reliefReach(normal,ground-bed.y,blurred)){
    float fp=blurred*pixelAngle;
    // Finer gullies than these change no outline, only the shading.
    float relief=outcropRelief(p.xz,ground,normal.y,blurred)
      +gulliesAt(p.xz,normal,ground-bed.y,fp,3,gulliesLeft(p,normal.y,fp)).height;
    gaps.soil-=relief*detailFade(blurred);
    if(gaps.soil<HIGHEST_STONE)gaps.soil-=walkersRelief(p.xz,ground,normal.y,blurred)*detailFade(blurred);
  }
  if(bed.y-ground>.003)return gaps;
  float fromEye=distance(p,eye);
  if(!amongPlantModels(fromEye))return gaps;
  // Trees uphill of this point reach higher. Above them only a conservative step is needed.
  float slope=length(normal.xz)/max(normal.y,.2);
  float clearance=p.y-ground-TALLEST_TREE*1.08-MAX_TREE_RADIUS*slope-.003;
  bool shrubs=fromEye<SHRUB_RANGE+SHRUB_CELL*2.&&p.y-ground<SHRUB_REACH;
  if(!shrubs&&clearance<=.003){
    // All four weights in the level-one read are positive at cell centres.
    // The four 2×2 blocks contain every possible crown in the 3×3 query.
    vec2 gridUV=(floor(p.xz/TREE_CELL)-treeOrigin+.5)/vec2(textureSize(treeGridTex,0));
    if(textureLod(treeGridTex,gridUV,1.).w==0.)return gaps;
  }
  float cover=shrubs?forestDensity(p.xz,ground,normal.y):0.;
  shrubs=shrubs&&(cover>0.||lowlandSuitability(ground,normal.y)<.98);
  Plot plot=Plot(ground,normal,shrubs,cover);
#ifndef FOLIAGE_VOLUME
  gaps.plant=clearance>.003?vec4(clearance,0,0,0):vegetation(p,plot,exactWithin);
#else
  if(clearance>.003)gaps.plants=noPlantSample(clearance);
  else gaps.plants=vegetation(p,plot,exactWithin);
#endif
  return gaps;
}

/**
 * Whether a solid plant gap measures a real plant (it has a material). Above
 * the crowns, vegetation() returns only the clearance to the tallest tree: a
 * lower bound for stepping, never a surface to hit or to cast shade.
 */
bool isPlantSurface(vec4 plant){return plant.y>0.;}

/** Gap (km) to a plant surface that a ray can hit; 1e3 where only a bound is known. */
#ifndef FOLIAGE_VOLUME
float plantSurface(SceneGaps gaps){return isPlantSurface(gaps.plant)?gaps.plant.x:1e3;}
#else
float plantSurface(SceneGaps gaps){return isPlantSurface(gaps.plants.solid)?gaps.plants.solid.x:1e3;}
`;
