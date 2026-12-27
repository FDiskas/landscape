/** The probe that samples the plants at a terrain hit for shading. */
export const PLANT_PROBE = /* glsl */ `
// ---------------------------------------------------------------- plant probes
/**
 * The modelled plants a camera ray met, for shading: whether it ends on a
 * plant surface, that plant, its normal and the sun light left after the
 * plants. While probing, shade is the darkest soft-shadow ratio of solid
 * plants so far, sunReach how far (km) toward the sun the shadow march has
 * got, and leavesCrossed the metres of leaves that it went through. With volume crowns, also the foliage in front (view), the optical depth
 * of foliage the shadow march crossed (sunDepth) and where it started (sunFrom).
 */
#ifndef FOLIAGE_VOLUME
struct PlantProbe{bool struck;vec4 hit;vec3 normal;float shade;float sunReach;float leavesCrossed;};
#else
struct PlantProbe{bool struck;vec4 hit;vec3 normal;FoliageView view;float shade;float sunDepth;vec3 sunFrom;float sunReach;};
#endif

const int NORMAL_TAPS=4;
const int FIRST_SHADOW_STEP=1+NORMAL_TAPS;
/** Probe steps after a hit: the hit itself, the normal taps, then the shadow march. */
const int PLANT_PROBES=FIRST_SHADOW_STEP+MODEL_SHADOW_STEPS;

#ifndef FOLIAGE_VOLUME
PlantProbe noPlants(){return PlantProbe(false,vec4(1e3,0,0,0),vec3(0),1.,.0006,0.);}
#else
PlantProbe noPlants(){return PlantProbe(false,vec4(1e3,0,0,0),vec3(0),clearView(),1.,0.,vec3(0),.0006);}

/**
 * First probe step for a ray that ended at hi (km; negative without a hit).
 * The one shadow march starts from the foliage when that hides most of the
 * view behind it, else from the hit.
 */
int beginProbe(inout PlantProbe plants,vec3 ro,vec3 rd,float hi){
  bool fromFoliage=hi<0.||plants.view.transmittance<=.5;
  plants.sunFrom=ro+rd*(fromFoliage?foliageDistance(plants.view):hi);
  return hi<0.?FIRST_SHADOW_STEP:0;
}
#endif

/** Plants nearer than this (km) to the shadow march darken it, so within it they are measured exactly. */
float shadowExactWithin(PlantProbe probe){return max(PLANT_BOUND_MARGIN,probe.sunReach/MODEL_SHADOW_SHARPNESS);}

bool isNormalTap(int step){return step>=1&&step<=NORMAL_TAPS;}
bool isShadowStep(int step){return step>NORMAL_TAPS;}
/** Corners of a tetrahedron, for central differences in four taps. */
vec3 tetraCorner(int i){return vec3((i+3)>>1&1,i>>1&1,i&1)*2.-1.;}

/**
 * Where a probe step samples: the hit, a normal tap around it, or a point of
 * the shadow march, which starts a little way out so a surface facing the sun
 * does not shade itself.
 */
vec3 probePoint(PlantProbe probe,int step,vec3 hit){
  // Blades and stems are thinner than the spread that suits a bough.
  if(isNormalTap(step))return hit+tetraCorner(step-1)*max(probe.hit.y>=MAT_GRASS?.000004:.00003,footprintAt(hit)*.5);
#ifndef FOLIAGE_VOLUME
  if(isShadowStep(step))return hit+sunDir*probe.sunReach;
#else
  if(isShadowStep(step))return probe.sunFrom+sunDir*probe.sunReach;
#endif
  return hit;
}

/** Part of a full stride toward the sun, another one at each step and sample. Equal strides would draw their pattern on the rock. */
float shadowStride(int step){return .45+.55*fract(lightJitter+float(step)*.618);}

/** How far (km) toward the sun a probe looks for what stands in its light. By the sea the baked shadow knows no cliff or stack. */
float shadowReach(){return isOcean>.5?COAST_SHADOW_REACH:MODEL_SHADOW_REACH;}
/** Longest stride (km) of the shadow march. Past the plants near the hit it grows with the reach, as the soft edge of a shadow does. */
float longestShadowStride(float reach){return isOcean>.5?max(.005,.10*reach):.005;}

#ifndef FOLIAGE_VOLUME
/** Depth (m) into leaves over which they thicken from single shoots to a closed cluster. */
const float LEAF_EDGE=.16;
/** Light lost per metre of leaves. */
const float LEAF_EXTINCTION=2.4;
/** Metres of leaves past which no sun is left. */
const float LEAVES_OPAQUE=2.4;
/** Where (km) the shadow march of a plant starts, for grass and for the rest. */
const vec2 PLANT_SHADOW_START=vec2(.00003,.00014);

/** Whether light passes between the parts of this plant, as it does not through wood. */
bool isLeafy(float material){return material>0.&&!isWoodMaterial(material);}
#endif

/** Adds the gaps measured at a probe step; false once the shadow march is done. */
bool addProbeSample(inout PlantProbe probe,int step,SceneGaps gaps){
#ifdef FOLIAGE_VOLUME
  vec4 solid=gaps.plants.solid;
#endif
  if(step==0){
#ifndef FOLIAGE_VOLUME
    probe.hit=gaps.plant;
#else
    probe.hit=solid;
#endif
    probe.struck=plantSurface(gaps)<gaps.soil;
#ifndef FOLIAGE_VOLUME
    if(probe.struck)probe.sunReach=probe.hit.y>=MAT_GRASS?PLANT_SHADOW_START.x:PLANT_SHADOW_START.y;
#endif
  }else if(isNormalTap(step)){
#ifndef FOLIAGE_VOLUME
    probe.normal+=tetraCorner(step-1)*gaps.plant.x;
#else
    probe.normal+=tetraCorner(step-1)*solid.x;
#endif
  }else{
    // Bounds limit the stride. Only a sampled surface casts a shadow.
#ifndef FOLIAGE_VOLUME
    vec4 plant=gaps.plant;
    bool leafy=isLeafy(plant.y),grassy=plant.y>=MAT_GRASS;
    if(probe.shade<.01||probe.leavesCrossed>LEAVES_OPAQUE||probe.sunReach>shadowReach())return false;
    // Leaves thin the light by the way through them. A hard surface cuts it off, softly by its distance.
    float least=leafy?.00010+.07*probe.sunReach:.0003;
    float stride=clamp(plant.x,min(least,.0009),longestShadowStride(probe.sunReach))*shadowStride(step);
    if(leafy){
      float edge=grassy?.02:LEAF_EDGE;
      probe.leavesCrossed+=smoothstep(edge*.35,-edge,plant.x*1000.)*stride*1000.*(grassy?2.2:1.);
    }else if(isPlantSurface(plant))probe.shade=min(probe.shade,MODEL_SHADOW_SHARPNESS*plant.x/probe.sunReach);
    probe.sunReach+=stride;
#else
    bool measured=isPlantSurface(solid);
    if(measured)probe.shade=min(probe.shade,MODEL_SHADOW_SHARPNESS*solid.x/probe.sunReach);
    float crown=gaps.plants.crownGap>0.?gaps.plants.crownGap:FOLIAGE_SUN_STEP;
    float stride=clamp(min(solid.x,crown),.0003,longestShadowStride(probe.sunReach))*shadowStride(step);
    probe.sunDepth+=gaps.plants.foliage.x*stride;
    if(probe.shade<.01||probe.sunDepth>FOLIAGE_OPAQUE||probe.sunReach>shadowReach())return false;
    probe.sunReach+=stride;
#endif
  }
  return true;
}

#ifdef FOLIAGE_VOLUME
/** Sun light let through by foliage of this optical depth; light scattered on among the needles lifts the deep shade. */
float foliageTransmit(float depth){return exp(-depth)*.75+exp(-depth*.25)*.25;}

#endif
void finishProbe(inout PlantProbe probe){
  // Equal taps cancel out; normalize(0) is NaN, which prints as a white speck.
  if(probe.struck)probe.normal=dot(probe.normal,probe.normal)>0.?normalize(probe.normal):vec3(0,1,0);
#ifndef FOLIAGE_VOLUME
  probe.shade=sunDir.y>0.?smoothstep(0.,1.,sat(probe.shade))*exp(-probe.leavesCrossed*LEAF_EXTINCTION):1.;
#else
  probe.shade=sunDir.y>0.?smoothstep(0.,1.,sat(probe.shade))*foliageTransmit(probe.sunDepth):1.;
#endif
}
`;
