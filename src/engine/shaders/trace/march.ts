/** The terrain march with its bisection, plant probe and normal. */
export const MARCH = /* glsl */ `
// ---------------------------------------------------------------- march
/**
 * Distance to the terrain along a ray, or -1. A detailed march includes the
 * relief and plants, and near hits probe the plants for shading (plants).
 * Volume crowns are gathered as the ray passes them (plants.view), and the
 * ray stops where they hide the rest. D3D inlines every call, so the scene is
 * sampled at one place only: the same loop marches, bisects a bracketed hit,
 * then probes the plants.
 */
float traceTerrain(vec3 ro,vec3 rd,float tMax,int maxSteps,bool detailed,out PlantProbe plants){
  plants=noPlants();
  float top=maxHeight+TREE_HEIGHT*1.6+.01;
  float t=0.;
  if(ro.y>top){
    if(rd.y>=0.)return -1.;
    t=(top-ro.y)/rd.y;
  }
  if(rd.y>0.)tMax=min(tMax,(top-ro.y)/rd.y);
  float previous=t;
  float lastGap=1e9;
  float lo=0.,hi=0.;
  int bisections=0;
  // Probe step after the hit at hi; -1 while marching.
  int probe=-1;
  for(int i=0;i<720+HIT_BISECTIONS+PLANT_PROBES;i++){
    bool probing=probe>=0;
    if(!probing&&bisections==0){
#ifndef FOLIAGE_VOLUME
      if(t>tMax)return -1.;
      // Out of steps: only accept a hit when actually grazing terrain, never in open air (e.g. upward water reflections).
      if(i>=maxSteps){
        if(lastGap>.004*t+.004)return -1.;
        if(!detailed||!amongPlantModels(t))return t;
        hi=t;probe=0;probing=true;
#else
      if(t>tMax){
        // Past the end with foliage seen: only its shade is left to find.
        if(!foliageSeen(plants.view))return -1.;
        hi=-1.;probe=beginProbe(plants,ro,rd,hi);probing=true;
      }else if(i>=maxSteps){
        if(lastGap>.004*t+.004){
          if(!foliageSeen(plants.view))return -1.;
          hi=-1.;probe=beginProbe(plants,ro,rd,hi);probing=true;
        }else if(!detailed||!amongPlantModels(t)&&!foliageSeen(plants.view)){
          return t;
        }else{
          hi=t;probe=beginProbe(plants,ro,rd,hi);probing=true;
        }
#endif
      }
    }
    if(probing){
      if(probe>=PLANT_PROBES||(isShadowStep(probe)&&sunDir.y<=0.))break;
      if(isNormalTap(probe)&&!plants.struck){probe++;continue;}
    }
    float s=bisections>0?.5*(lo+hi):probing?hi:t;
    vec3 p=probing?probePoint(plants,probe,ro+rd*hi):ro+rd*s;
    // Lift from the curved (0, -EARTH_RADIUS, 0) sphere back to ASL so terrain, plants, water, and globe share one surface.
    vec3 pFlat=vec3(p.x,p.y+earthDrop(length(p.xz)),p.z);
#ifndef FOLIAGE_VOLUME
    SceneGaps gaps=SceneGaps(pFlat.y-baseHeight(pFlat.xz),vec4(1e3,0,0,0));
#else
    SceneGaps gaps=SceneGaps(pFlat.y-baseHeight(pFlat.xz),noPlantSample(1e3));
#endif
    if(detailed){
      // The hit and its normal taps measure the plants exactly, as their surface
      // must be continuous; the march and the shadow trust the bounds when far.
      // Normal taps and shadow steps never inspect gaps.soil, so skip detailHeight there.
      bool shadowStep=probing&&isShadowStep(probe);
      float exactWithin=!probing?PLANT_BOUND_MARGIN:shadowStep?shadowExactWithin(plants):ALWAYS_EXACT;
      bool needSoil=!probing||probe==0;
      gaps=sceneGaps(pFlat,shadowStep?0.:s,exactWithin,needSoil);
    }
    if(probing){
      if(!addProbeSample(plants,probe,gaps))break;
      probe++;
      continue;
    }
    float gap=min(gaps.soil,plantSurface(gaps));
    if(bisections>0){
      if(gap<0.)hi=s;else lo=s;
      if(--bisections>0)continue;
#ifndef FOLIAGE_VOLUME
      if(!detailed||!amongPlantModels(hi))return hi;
      probe=0;
#else
      if(!detailed||!amongPlantModels(hi)&&!foliageSeen(plants.view))return hi;
      probe=beginProbe(plants,ro,rd,hi);
#endif
      continue;
    }
    if(gap<.00022*t+.00003){
      lo=previous;hi=t;
      // A bracket already one pixel wide needs only two more halvings on a plant.
      bisections=plantSurface(gaps)<gaps.soil&&hi-lo<.00008+2.*t*pixelAngle?2:HIT_BISECTIONS;
      continue;
    }
    // Beyond CANOPY_RANGE.y, if terrain clearance is steady (flat plain/valley, not a rising cliff), step faster safely.
    float soilRate=(t>CANOPY_RANGE.y&&gaps.soil>.012&&gaps.soil>=lastGap*.86)?.74:.42;
    previous=t;
    lastGap=gap;
    // The heightfield and the plant bounds allow long strides; inside the bounds,
#ifndef FOLIAGE_VOLUME
    // plants are true distances, crossed in safe steps down to a pixel.
#else
    // solid plants are true distances, crossed in safe steps down to a pixel,
    // and crowns are crossed in pixel steps that gather their foliage.
#endif
    float stride=.0004+t*.0016;
    // At grazing angles a long run just above the canopy can exhaust the march.
    // Once most of the budget is spent, widen the search step toward the horizon.
    float horizonStep=amongPlantModels(t)?smoothstep(.55,.95,float(i)/float(maxSteps))*max(0.,gaps.soil-.005)*.26:0.;
#ifndef FOLIAGE_VOLUME
    float plantStep=gaps.plant.x*(isPlantSurface(gaps.plant)?.78:.9);
    float near=max(plantStep,.00004+t*pixelAngle);
    t+=max(horizonStep,min(max(gaps.soil*soilRate,stride),near));
#else
    PlantSample near=gaps.plants;
    float pixel=.00003+t*pixelAngle;
    float crown=near.crownGap>0.?max(near.crownGap*.82,pixel):foliageStep(t,i);
    float solidStep=near.solid.x*(isPlantSurface(near.solid)?.78:.9);
    float reach=min(max(solidStep,pixel),crown);
    float ds=max(horizonStep,min(max(gaps.soil*soilRate,stride),reach));
    addFoliage(plants.view,near.foliage,t,ds,(ro+rd*t).xz);
    if(hideBehindFoliage(plants.view)){
      hi=-1.;probe=beginProbe(plants,ro,rd,hi);
      continue;
    }
    t+=ds;
#endif
  }
  if(probe<0)return t<tMax&&lastGap<=.004*t+.004?t:-1.;
  finishProbe(plants);
  return hi;
}

vec3 terrainNormal(vec2 xz,float t,vec3 nBase,float ground){
  if(detailFade(t)<=0.)return nBase;
  // Differences at the pixel footprint, but no finer than the smallest relief.
  float e=max(.00003,t*pixelAngle);
  float d0=detailHeight(xz,ground,nBase,t);
  float dx=detailHeight(xz+vec2(e,0),ground,nBase,t);
  float dz=detailHeight(xz+vec2(0,e),ground,nBase,t);
  vec3 g=nBase/nBase.y;
  return normalize(vec3(g.x-(dx-d0)/e,1.,g.z-(dz-d0)/e));
}
`;
