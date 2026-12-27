/** Cheap bounds on the plants, and the gaps a ray measures to the scene. */
export const PLANT_BOUNDS = /* glsl */ `
/** Plants closer than this (km) to their bounds are measured exactly. */
const float PLANT_BOUND_MARGIN=.0005;
const int HIT_BISECTIONS=12;
/** Longest clear way (m) that counts where the coast fades out. */
const float CLEAR_AT_EDGE=60.;
/** Shortest stride (km) of a ray low over the shore. */
const float COAST_LEAST_STRIDE_KM=.0005;

/** A margin (km) wider than any bound: the plants are always measured exactly. */
const float ALWAYS_EXACT=1e3;

/** Whether a point at distance t (km) from the eye can show modelled plants. */
bool amongPlantModels(float t){return (forest>0.||greenery>0.)&&t<CANOPY_RANGE.y;}
/** Most (km) that relief lifts the ground where only the heightfield was read. */
const float UNREAD_RELIEF=.005;

#ifndef FOLIAGE_VOLUME
/** Heights (km) above the soil and of the water, the longest stride that cannot jump a sheer face, and the plants. */
struct SceneGaps{float soil;float level;float stride;vec4 plant;};
#else
/** Heights (km) above the soil and of the water, the longest stride that cannot jump a sheer face, and the plants. */
struct SceneGaps{float soil;float level;float stride;PlantSample plants;};
#endif

/** Height (m) over the ground within which its exact height counts, also where a ray does not touch it: the soft edge of a shadow. */
float soilMargin=0.;

/** What a ray measures at a point t (km) along it. "blurred" is the distance at which the camera would see the ground as unsharp. */
SceneGaps sceneGaps(vec3 p,float t,float blurred,float exactWithin,bool needSoil){
  vec2 bed=textureLod(heightTex,p.xz/tileSize,0.).rg;
  // A distant bound needs one sample. Refine near a possible contact.
  float stride=1e3,lift=0.;
  if(needSoil&&p.y-max(bed.x,bed.y)<.085){
    if(t<CUBIC_RANGE.y)bed=plainGroundSample(p.xz,t);
    float beyond=abs(bed.x-bed.y)*1000.-COAST_BAND;
    // Outside the coast a stride may lead up to its edge, but not over it: a stack can stand close behind.
    if(isOcean>.5&&t<COAST_RANGE.y)stride=COAST_LEAST_STRIDE_KM+.0012*t+.001*LEAST_RUN*max(beyond,0.);
    if(isOcean>.5&&t<COAST_RANGE.y&&beyond<0.){
      rayOverSea=(p.y-bed.y)*1000.-soilMargin;
      Coast coast=coastAt(p.xz,bed,t*pixelAngle);
      rayOverSea=NO_RAY;
      lift=(bed.y+coast.ground*.001-bed.x)*coastFade(t);
      bed.x+=lift;
      // A face stands beside the ray, not below it. A stride as long as the gap straight down would step through it.
      stride+=.0009*min(coast.clear,CLEAR_AT_EDGE);
    }
    // Nothing stands higher than this, so a ray above it may stride on. Short steps there would use up the march.
    stride+=4.*max(0.,p.y-max(bed.x-lift,bed.y)-HIGHEST_COAST_FORM_KM);
  }
  float ground=bed.x;
#ifndef FOLIAGE_VOLUME
  SceneGaps gaps=SceneGaps(p.y-ground,bed.y,stride,vec4(1e3,0,0,0));
#else
  SceneGaps gaps=SceneGaps(p.y-ground,bed.y,stride,noPlantSample(1e3));
#endif
  // A tap beside a plant that the ray has struck. The soil was not read, so its height says nothing about the plant:
  // by the sea the ground lies tens of metres above the heightfield, and every tap would return the same clearance.
  bool atPlant=!needSoil&&exactWithin>=ALWAYS_EXACT;
  if(detailFade(t)<=0.||(bed.y-ground>.006&&!atPlant))return gaps;
  // High above the terrain neither outcrops nor crowns can reach this sample.
  // Leave clearance for uphill trees before skipping density and detail noise.
  if(needSoil&&gaps.soil>.11)return gaps;
  vec3 normal=bakedNormal(surfaceAt(p.xz));
  if(needSoil&&detailFade(blurred)>0.&&gaps.soil<reliefReach(normal,ground-bed.y,blurred)){
    // Finer gullies than these change no outline, only the shading.
    float relief=reliefUnderPlants(p,ground,bed.y,normal,blurred);
    gaps.soil-=relief*detailFade(blurred);
    if(gaps.soil<HIGHEST_STONE)gaps.soil-=walkersRelief(p.xz,ground,normal.y,blurred)*detailFade(blurred);
  }
  if(bed.y-ground>.003&&!atPlant)return gaps;
  float fromEye=distance(p,eye);
  if(!amongPlantModels(fromEye))return gaps;
  Plot plot=Plot(ground,normal,needSoil?gaps.soil:atPlant?0.:p.y-ground-UNREAD_RELIEF);
#ifndef FOLIAGE_VOLUME
  gaps.plant=vegetation(p,plot,exactWithin);
#else
  gaps.plants=vegetation(p,plot,exactWithin);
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
