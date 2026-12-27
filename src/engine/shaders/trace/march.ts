/** The terrain march with its bisection, plant probe and normal. */
export const MARCH = /* glsl */ `
// ---------------------------------------------------------------- march
// Integrate spindrift in the plane of travel. Larger drops follow
// the jet down, while fine spray blows clear of the rolling face.
void integrateSpray(vec3 p,float height,vec4 section,float range,float t,float stepKm,
                    inout float surface,inout float spray,inout vec3 sprayPoint){
  float radius=section.z*range;
  if(radius<.1)return;
  vec2 arc=vec2(section.y,height-section.w*range)/radius;
  if(arc.x< -1.1||arc.x>3.1||arc.y< -.98||arc.y>2.85)return;
  // Wind shears a thin fan off the tangent of the crest. Larger drops
  // follow the curved lip and fall into the first trough.
  float age=sat((arc.x+.62)/3.72);
  float flight=1.06+age*(2.34-3.53*age);
  float spread=.20+.58*age;
  float fan=exp(-abs(arc.y-flight)/spread)*smoothstep(.0,.14,age)*(1.-smoothstep(.22,1.,age));
  float sheet=exp(-abs(length(arc)-1.12)*8.)*smoothstep(-.75,.28,arc.x)*smoothstep(-.98,.12,arc.y);
  float mist=(1.18*fan+.59*sheet)*smoothstep(.16,1.06,radius)*sat(windSpeed*.041);
  mist*=smoothstep(.08,.84,arc.y)*(1.-smoothstep(1.89,2.77,arc.y));
  if(mist<.001)return;
  vec3 q=p-vec3(swell.x,.14,swell.y)*cloudTime*windSpeed*.00036;
  vec3 axis=vec3(dot(q.xz,swell.xy)*.21,q.y,dot(q.xz,vec2(-swell.y,swell.x)));
  float fp=max(t*pixelAngle,.00007);
  vec4 wind=solidNoise(axis,.021,fp);
  float billow=solidNoise(axis+.0014*wind.gba,.0048,fp).b;
  float torn=smoothstep(.22,.71,.46*wind.g+.54*billow);
  float tau=mist*(.068+.86*torn)*min(1.1,stepKm*1000./radius);
  float opacity=(1.-spray)*(1.-exp(-tau));
  spray+=opacity;
  sprayPoint=mix(sprayPoint,p,opacity/max(spray,.00001));
  surface=min(surface,.00028+.00068*age);
}

/**
 * Distance to the terrain along a ray, or -1. A reflected ray has a cone, over which rough water blurs what it shows.
 * A detailed march includes the relief and plants, and near hits probe the plants for shading (plants).
 * Volume crowns are gathered as the ray passes them (plants.view), and the
 * ray stops where they hide the rest. D3D inlines every call, so the scene is
 * sampled at one place only: the same loop marches, bisects a bracketed hit,
 * then probes the plants.
 */
/** Most steps of any march, before the bisection and the plant probes. */
const int MARCH_LIMIT=1100;
/** Steps that a march may take. By the sea a ray passes sheer faces in short strides and needs more, or far hills are lost. */
int marchSteps(bool fine){
  int steps=quality==0?200:quality==1?260:quality==2?380:fine?560:360;
  return isOcean>.5?min(steps*2,MARCH_LIMIT):steps;
}

float traceTerrain(vec3 ro,vec3 rd,float tMax,int maxSteps,float cone,out PlantProbe plants,out bool wet,out float spray,out vec3 sprayPoint){
  bool secondary=cone>0.;
  // A ray off wet rock starts among the relief that it would lose, so only water blurs what it mirrors.
  bool mirrored=secondary&&waterAt(ro.xz)>baseHeight(ro.xz);
  float blurAtStart=mirrored?distance(ro,eye):0.;
  float blurGrowth=mirrored?max(1.,cone/pixelAngle):1.;
  plants=noPlants();
  wet=false;spray=0.;sprayPoint=vec3(0);
  float top=maxHeight+TREE_HEIGHT*1.6+.03;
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
  // Whether water lies at hi. Beside a sheer face the last sample may hang in the air, nearer to the sea than to the rock below.
  bool struckWater=false;
  // Probe step after the hit at hi; -1 while marching.
  int probe=-1;
  for(int i=0;i<MARCH_LIMIT+HIT_BISECTIONS+PLANT_PROBES;i++){
    bool probing=probe>=0;
    if(!probing&&bisections==0){
#ifndef FOLIAGE_VOLUME
      if(t>tMax)return -1.;
      // Out of steps: only accept a hit when actually grazing terrain, never in open air (e.g. upward water reflections).
      if(i>=maxSteps){
        if(wet||lastGap>.004*t+.004)return -1.;
        if(!amongPlantModels(t))return t;
        hi=t;probe=0;probing=true;
#else
      if(t>tMax){
        // Past the end with foliage seen: only its shade is left to find.
        if(!foliageSeen(plants.view))return -1.;
        hi=-1.;probe=beginProbe(plants,ro,rd,hi);probing=true;
      }else if(i>=maxSteps){
        if(wet||lastGap>.004*t+.004){
          if(!foliageSeen(plants.view))return -1.;
          hi=-1.;probe=beginProbe(plants,ro,rd,hi);probing=true;
        }else if(!amongPlantModels(t)&&!foliageSeen(plants.view)){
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
    bool shadowStep=probing&&isShadowStep(probe);
    float exactWithin=!probing?PLANT_BOUND_MARGIN:shadowStep?shadowExactWithin(plants):ALWAYS_EXACT;
    if(!probing&&s>WAVE_LIMIT_KM&&maxHeight<=waterLevel)return -1.;
    // The baked shadow misses boulders and the ledges between height samples.
    // Check their silhouettes at the same detail level as the visible surface.
    bool localShadow=shadowStep&&quality!=0&&s>0.&&plants.sunReach<(isOcean>.5?COAST_SHADOW_REACH:.048);
    float steepness=1.,shadowEdge=0.;
    if(localShadow){
      // The gap is measured straight down. On a cliff it grows faster than the true distance, and so do its errors:
      // unscaled, they printed a wall in raking light with stripes.
      steepness=1./max(bakedNormal(surfaceAt(p.xz)).y,.12);
      // Near its rock a shadow is sharp. Far out the steps are long, and only a soft edge hides them.
      float softness=isOcean>.5?mix(.009,.024,smoothstep(.02,.12,plants.sunReach)):.011;
      shadowEdge=(.00005+plants.sunReach*softness)*steepness;
    }
    soilMargin=shadowEdge*1000.;
    SceneGaps gaps=sceneGaps(pFlat,s,blurAtStart+s*blurGrowth,exactWithin,!probing||probe==0||localShadow);
    if(probing){
      if(localShadow){
        float bias=(.00009+.36*s*pixelAngle)*steepness;
        plants.shade=min(plants.shade,smoothstep(-shadowEdge,shadowEdge,gaps.soil+bias));
      }
      if(!addProbeSample(plants,probe,gaps))break;
      probe++;
      continue;
    }
    float gap=min(gaps.soil,plantSurface(gaps));
    float surface=secondary?1e9:pFlat.y-gaps.level;
    bool displaced=cameraAltitudeKm<.48&&s<WAVE_LIMIT_KM&&surface<.055&&surface<gaps.soil+.002;
    if(displaced){
      vec4 section=breakerAt(p.xz);
      float range=waveRange(p.xz);
      float lip;
      surface=.001*surfaceGap(section,surface*1000.,range,lip);
      // The leading sheet is thinner than a trough. Shorten only steps
      // close enough to jump over the lip or the air pocket beneath it.
      if(section.z>.08&&abs(section.y)<section.z*2.35&&surface>0.
         &&abs((pFlat.y-gaps.level)*1000.-section.w*range)<section.z*2.1)
        surface=min(surface*.52,section.z*.000135);
      if(section.z>.09&&range>.01&&bisections==0){
        float height=(pFlat.y-gaps.level)*1000.;
        integrateSpray(p,height,section,range,s,s-previous,surface,spray,sprayPoint);
      }
    }
    wet=surface<gap;
    gap=min(surface,gap);
    if(bisections>0){
      if(gap<0.){hi=s;struckWater=wet;}else lo=s;
      wet=struckWater;
      if(--bisections>0)continue;
      if(wet){
        // Banks and trees cast across the channel. Skip plant normal taps.
        if(hi>=DETAIL_FAR||sunDir.y<=0.||maxHeight<=waterLevel)return hi;
        probe=FIRST_SHADOW_STEP;
#ifdef FOLIAGE_VOLUME
        plants.sunFrom=ro+rd*hi;
#endif
        continue;
      }
#ifndef FOLIAGE_VOLUME
      if(hi>=DETAIL_FAR)return hi;
      probe=0;
#else
      if(hi>=DETAIL_FAR&&!foliageSeen(plants.view))return hi;
      probe=beginProbe(plants,ro,rd,hi);
#endif
      continue;
    }
    // Blades and twigs are thinner than the reach that is close enough for soil. Struck from there, they would swell to clubs.
    bool strikesPlant=plantSurface(gaps)<t*pixelAngle*.22+.000001;
    if(strikesPlant||(wet?gap:gaps.soil)<(wet?.000012+.00002*t:.00022*t+.00003)){
      lo=previous;hi=t;struckWater=wet;
      // A bracket already one pixel wide needs only two more halvings on a plant.
      bool narrow=hi-lo<.00008+2.*t*pixelAngle;
      // Halve until the hit is well within a pixel. A coarser one lies inside a cliff, which then shades itself in stripes.
      int needed=int(ceil(log2((hi-lo)/(.00001+.25*t*pixelAngle))));
      bisections=narrow&&!displaced&&quality==0?2:clamp(needed,3,HIT_BISECTIONS);
      continue;
    }
    // Clearance falling slowly indicates a long unobstructed reach.
    float soilRate=gaps.soil>.012&&gaps.soil>=lastGap*.78?.78:.42;
    previous=t;
    lastGap=gap;
    // Careful strides past sheer faces must not use up the march, or the sky shows where a far hill should stand.
    float hurry=1.+30.*smoothstep(.5,.95,float(i)/float(maxSteps));
    gaps.soil=min(gaps.soil,gaps.stride*hurry/soilRate);
    // The heightfield and the plant bounds allow long strides; inside the bounds,
#ifndef FOLIAGE_VOLUME
    // plants are true distances, crossed in safe steps down to a pixel.
#else
    // solid plants are true distances, crossed in safe steps down to a pixel,
    // and crowns are crossed in pixel steps that gather their foliage.
#endif
    float stride=.0004+t*.0016;
    // Beside a sheer face steps are short, and differ between samples: equal ones miss a thin edge along whole rows.
    if(gaps.stride<stride){
      stride=max(gaps.stride,.0002+t*.0005)*hurry*mix(.6,1.,jitterGlobal);
      gaps.soil=min(gaps.soil,stride/soilRate);
    }
    if(wet){
      // Long unobstructed reaches over open water need no bed sampling
      // between the last resolved crest and the analytic horizon.
      float pixelStep=displaced&&t<.22&&waterDetail>.7?.000025+t*pixelAngle*.52:.00013+t*.0014;
      float waterStep=max(surface*(displaced?.48:1.04),pixelStep);
      if(!displaced&&gaps.soil>surface+.003)
        waterStep=max(waterStep,min(surface*1.04/max(.18,-rd.y),gaps.soil*.82));
      if(!displaced&&gaps.soil>.02&&abs(gaps.level-waterLevel)<.00001)
        waterStep=max(waterStep,min(gaps.soil*.55,max(.002,(surface-.052)/max(.001,-rd.y))));

      if(!displaced&&abs(gaps.level-waterLevel)<.00001&&rd.y<-.01)
        waterStep=max(waterStep,min(surface/(-rd.y)*1.01,gaps.soil*.71));
      if(s<WAVE_LIMIT_KM&&cameraAltitudeKm<.48){
        // The outer cascade has 3 m cells. Stay below a cell per step
        // near its crests without taking centimetre steps to the horizon.
        float cell=smoothstep(.29,.44,s);
        waterStep=clamp(waterStep,cell*.0018,max(.002+cell*.003,surface*.56));
      }
      // Over level rivers a grazing ray can see the opposite bank
      // hundreds of metres away. Advance up to the nearest bed or wave.
      if(swell.w+chop.w<.14&&surface>.0003&&gaps.level>waterLevel+.0001){
        float toPlane=(surface-.0003)/max(.04,-rd.y);
        waterStep=max(waterStep,min(toPlane,min(.013,gaps.soil*.66)));
      }
      if(s>WAVE_LIMIT_KM&&gaps.soil>.06)waterStep=max(waterStep,gaps.soil*.42);
      gaps.soil=min(gaps.soil,waterStep/soilRate);
      stride=min(stride,waterStep);
    }
    // At grazing angles a long run just above the canopy can exhaust the march.
    // Once most of the budget is spent, widen the search step toward the horizon.
    // High over a valley the gap allows a stride that jumps clean over the crest of a steep ridge, and cuts slices out of
    // it. Until the budget runs low, no stride is longer than a crest is thick.
    float crest=(.08+.010*t)*(quality==0?2.:1.);
    if(!wet&&float(i)<.7*float(maxSteps))gaps.soil=min(gaps.soil,crest/soilRate);
    float horizonStep=amongPlantModels(t)?smoothstep(.55,.95,float(i)/float(maxSteps))*max(0.,gaps.soil-.005)*.26:0.;
#ifndef FOLIAGE_VOLUME
    float plantStep=gaps.plant.x*(isPlantSurface(gaps.plant)?.78:.9);
    float near=max(plantStep,(isPlantSurface(gaps.plant)?.000006:.00004)+t*pixelAngle*.8);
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
