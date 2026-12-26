/** Fog: cloud that lies on the ground. */
export const FOG = /* glsl */ `
// ---------------------------------------------------------------- fog
/*
 * Fog is a cloud touching the surface. Cold, damp air fills the low ground up to an inversion: over water it starts
 * at the water surface, on land at the ground, and its top lies about Fog top above the water, or above the valley
 * floor where no water lies below. Slopes and peaks rise out of it. The weather shapes it (fogWeather): the sun burns
 * it from the top and off the land first, wind breaks it into streaks and pushes it up the walls it blows against,
 * cold air raises steam off the water, and a calm clear night pools it in every hollow.
 */

/** Height (km) of a point above sea level on the curved Earth; the march works in the camera's flat frame. */
float fogAltitude(vec3 p){return p.y+earthDrop(length(p.xz));}

/** Floor (km) that the cold air pools on: the water, or the valley floor; on a calm clear night each hollow's floor. */
float fogBase(vec2 xz){
  vec2 floors=textureLod(valleyFloorTex,xz/tileSize,0.).rg;
  // The water is mapped in square cells that end on dry land. Read coarsely, or the fog would show their edges.
  float water=textureLod(heightTex,xz/tileSize,FOG_WATER_MIP).g;
  return max(water,mix(floors.x,floors.y,fogWeather.w));
}

/**
 * Depth (km) of the soft top, over which density fades to nothing: fixed, so that Fog top moves the top without
 * changing the density under it; deeper and more ragged where the sun burns it, and never most of a thin layer.
 */
float fogSoftTop(){return min(FOG_SOFT_KM*mix(1.,FOG_SOFT_BURNT_GAIN,fogWeather.x),fogHeight*FOG_SOFT_MAX_SHARE);}

/** Highest the fog top can rise over its floor (km), set once per ray by traceFog from fogReachInWeather. */
float fogReach;

/** The highest lump in the most sheltered valley, on a windward wall, with a billow on top. */
float fogReachInWeather(){
  float rise=FOG_TOP_HIGH*FOG_SHELTER_GAIN+fogWeather.y*(1.-.5*fogWeather.x)*FOG_UPSLOPE;
  return fogHeight*rise+FOG_BILLOW_LIFT*fogSoftTop();
}

/** Highest the fog can reach over a plan point (km): where a ray stays above it, it meets no fog. */
float fogCeiling(vec2 xz){return max(fogBase(xz)+fogReach,waterAt(xz)+FOG_STEAM_KM*3.);}

/** Contrast about the middle of a noise value: the noise's narrow bell gives too little swing for tops and gaps. */
float fogContrast(float n){return sat((n-.5)*2.4+.5);}

/** The fog over one plan point. */
struct FogColumn{
  float ground;
  float top;
  float land;
  float shelter;
  float lumps;
};

/** A plan point drifted with the wind, for the fog's noise. */
vec2 fogDrift(vec2 xz){return xz+cloudShift*FOG_DRIFT;}

/**
 * The fog over a plan point above its floor (base, km): the surface under it (ground or water, km), the fog top
 * (km), how much it is land and not water or shore (0..1), how sheltered it is (0..1), and the plan noise of the top.
 * The top is uneven: lumps, thicker in sheltered valleys, lower where the sun and the wind work on it, and higher on
 * walls that face the wind.
 */
FogColumn fogColumn(vec2 xz,float base,float footprint){
  FogColumn c;
  vec2 uv=xz/tileSize,q=fogDrift(xz);
  float burn=fogWeather.x,wind=fogWeather.y;
  c.ground=max(baseHeight(xz),waterAt(xz));
  c.land=smoothstep(0.,FOG_SHORE_KM,c.ground-waterAt(xz));
  // The valley's sides, a few km wide: how high they stand tells the shelter, and their slope the upslope flow.
  float sides=textureLod(heightTex,uv,FOG_TERRAIN_MIP).r;
  c.shelter=smoothstep(0.,FOG_SHELTER_KM,sides-base);
  // Keep the banks at kilometre scale even on long, grazing rays.
  vec4 bank=detailNoise(q,FOG_BANK_KM,.63,footprint);
  c.lumps=smoothstep(.22,.74,bank.g*.72+bank.b*.28);
  float rise=mix(FOG_TOP_LOW,FOG_TOP_HIGH,c.lumps)*mix(.8,FOG_SHELTER_GAIN,c.shelter);
  rise*=1.-burn*(.2+.3*c.land);
  rise*=1.-.25*wind*(1.-c.shelter);
  // Light air barely lifts the fog: the slope is read only from a breeze up, and its effect fades in from there.
  float upslope=wind*(1.-.5*burn)*smoothstep(FOG_UPSLOPE_FROM,FOG_UPSLOPE_FULL,wind);
  if(upslope>0.){
    float e=FOG_SLOPE_KM/tileSize;
    vec2 grade=vec2(textureLod(heightTex,uv+vec2(e,0.),FOG_TERRAIN_MIP).r-sides,textureLod(heightTex,uv+vec2(0.,e),FOG_TERRAIN_MIP).r-sides)/FOG_SLOPE_KM;
    rise+=upslope*FOG_UPSLOPE*smoothstep(0.,.35,dot(grade,fogWind));
  }
  c.top=base+fogHeight*rise;
  return c;
}

/**
 * Fog at a point: density (x, 1 = the densest the Fog setting gives), height in the fog (y: 0 at the surface,
 * 1 at the top) and the depth of fog above the point (z, km), which the sun crosses to reach it.
 * Density is a smooth function of the height above the surface and below an uneven, billowing top:
 * no veils at fixed heights, no flat ceiling, so no bands or straight cut lines on slopes.
 */
vec3 fogDensity(vec3 p,float footprint){
  float y=fogAltitude(p);
  float base=fogBase(p.xz);
  bool steaming=fogWeather.z>0.&&y<waterAt(p.xz)+FOG_STEAM_KM*3.;
  if(y>base+fogReach&&!steaming)return vec3(0);
  vec2 q=fogDrift(p.xz);
  FogColumn c=fogColumn(p.xz,base,footprint);
  float above=max(y-c.ground,0.);
  float soft=fogSoftTop();
  float below=c.top-y;
  float d=0.;
  if(below>-soft){
    // Thin folds follow the inversion. Shear them downwind with altitude
    // so the wisps do not stack in vertical columns.
    vec2 flow=q+fogWind*(y*2.7+c.lumps*.21);
    vec4 billow=solidNoise(vec3(flow.x,y*5.,flow.y),FOG_BILLOW_KM,footprint);
    float folds=fogContrast(billow.g*.58+billow.b*.22+c.lumps*.20);
    below+=(folds*2.-1.)*soft*FOG_BILLOW_LIFT;
    d=smoothstep(0.,soft,below);
    // Densest near the surface and thinner above it, on a fixed scale: Fog top moves the top, not the density.
    d*=mix(FOG_DECAY_FLOOR,1.,exp(-above/FOG_DECAY_KM));
    d*=mix(.26,1.28,smoothstep(.22,.80,folds));
  }
  if(d>0.){
    float wind=fogWeather.y;
    // Gaps: still nights close the fog up and sheltered valleys keep it; wind tears it into streaks along itself,
    // and the sun opens it over the land first.
    vec2 across=vec2(-fogWind.y,fogWind.x);
    vec2 streak=vec2(dot(q,fogWind)*mix(1.,FOG_STREAK_STRETCH,wind),dot(q,across));
    float field=fogContrast(detailNoise(streak,FOG_GAP_KM,.27,footprint).g*.62+c.lumps*.38);
    float cover=FOG_COVER+.3*fogWeather.w+.15*c.shelter-.45*wind-.35*fogWeather.x*c.land;
    d*=smoothstep(-.13,.37,field-(1.-cover));
    d*=1.-FOG_LAND_BURN*fogWeather.x*c.land;
  }
  // Out on deep water the bank breaks up, so that the line of the horizon still shows through it.
  float offshore=isOcean*(1.-c.land)*smoothstep(FOG_OFFSHORE_KM.x,FOG_OFFSHORE_KM.y,waterAt(p.xz)-baseHeight(p.xz));
  d*=1.-FOG_OFFSHORE_THIN*offshore;
  // Steam: where cold air lies over warmer water, wisps rise off the surface in thin columns.
  if(steaming&&c.land<1.){
    float rise=y-waterAt(p.xz);
    vec4 wisp=solidNoise(vec3(q.x,(rise-fogPhase*FOG_STEAM_RISE)*.35,q.y),FOG_STEAM_WISP_KM,footprint);
    d+=fogWeather.z*(1.-c.land)*exp(-max(rise,0.)/FOG_STEAM_KM)*smoothstep(.45,.75,wisp.g)*FOG_STEAM_DENSITY;
  }
  // Turbulent runs feed a shallow, wind-sheared layer of droplets.
  // As it lifts away from the channel it mixes with the valley fog.
  if(currentRapids>.01&&above<.076&&below>-soft){
    vec3 stream=textureLod(flowTex,(p.xz-fogWind*above*.52)/tileSize,0.).xyz;
    float churn=currentRapids*stream.z*smoothstep(1.7,6.1,length(stream.xy));
    if(churn>.01){
      vec2 trail=q-fogWind*above*.91;
      vec4 eddy=solidNoise(vec3(trail,y*2.1-.002*cloudTime),.47,footprint);
      float curl=solidNoise(vec3(trail+.057*(eddy.ba-.48),y*1.6-.005*cloudTime),.13,footprint).g;
      float mist=smoothstep(.34,.66,eddy.g+.27*(eddy.b-.48)+.42*(curl-.48));
      d+=churn*mist*exp(-above*58.)*smoothstep(-soft,soft,below)*3.3;
    }
  }
  // Breathing: patches swell and thin in turn over tens of seconds, each at its own phase.
  d*=1.+FOG_BREATH*sin(fogPhase+c.lumps*6.2832);
  return vec3(d,sat(above/max(c.top-c.ground,soft)),max(c.top-y,0.));
}

/**
 * Share of the sun that reaches a point of the fog (its height above sea level in y): ridges shade it, which cuts shafts and shadows into the banks.
 * A ridge's shadow in fog is a soft glow-and-dim, never a wedge: the edge widens with the distance to the ridge,
 * is smeared sideways by a different jitter for every sample, and the shade is never black, since the fog around
 * it scatters light in.
 */
float fogSunlight(vec3 p){
  float up=sunRise();
  if(up<=0.)return 0.;
  float vis=1.;
  for(int i=0;i<3;i++){
    float reach=i==0?.2:i==1?.7:2.1;
    vec3 smear=vec3(fract(lightJitter*7.31+float(i)*.382)-.5,0.,fract(lightJitter*3.77+float(i)*.618)-.5)*reach*FOG_SHADOW_SMEAR;
    vec3 q=p+sunDir*reach+smear;
    vis*=smoothstep(-.04*reach,.1*reach,q.y-baseHeight(q.xz));
  }
  vis*=farRidgeVisibility(p);
  return mix(FOG_SHADOW_FLOOR,1.,vis)*up;
}

/**
 * Sky colour at the horizon toward a ray: warm around the sun, as the sky is. Fog is lit by the air around it,
 * so a ray that looks down at the water must not take the colour of the dark ground below the horizon.
 */
vec3 fogHorizonAir(vec3 rd){
  vec3 along=normalize(vec3(rd.x,0.,rd.z)+vec3(1e-4,0.,0.));
  float a=max(0.,1.-dot(along,sunDir));
  return horizon+sunColor*halo*(.028*exp(-4.9*a)+.152*exp(-30.*a));
}

/**
 * Light of the fog: the beam scattered all round and strongly forward, so that fog
 * glows toward the sun, over pale skylight that is bluer in shade. Its top sees more sky than its floor.
 */
vec3 fogLight(vec3 rd,vec3 air,float sunVis,float u){
  float mu=dot(rd,sunDir);
  vec3 beam=sunColor*sunVis*(.068+.074*hg(mu,.61)+.036*hg(mu,-.25));
  vec3 grey=vec3(dot(air,vec3(.2126,.7152,.0722)));
  vec3 ambient=mix(grey,air,.34)*.56+skyLight*.34+bounce*.14;
  vec3 scattered=mix(beam,vec3(dot(beam,vec3(.21,.72,.07))),.21);
  return (scattered+ambient*(.55+.45*u))*FOG_LIGHT_SCALE;
}

/** Extinction (per km) at density 1: the Fog setting is how thick the fog is, which is how far one sees in it. */
float fogExtinction(){
  // Give the low end room for visible mist without changing dense fog.
  float mist=fog+1.6*sqrt(fog)*max(0.,1.-fog)/(1.+fog*6.);
  return FOG_EXTINCTION*mist*(FOG_LINEAR_SHARE+(1.-FOG_LINEAR_SHARE)*mist);
}

/**
 * Fog in front of the eye up to tEnd: light (premultiplied) and transmittance, and its mean depth (km).
 * Scouts first find the stretches of the ray that lie under the fog ceiling (the crossings are interpolated
 * between them), and the steps go into those stretches only, so thin fog far away still gets its samples.
 * The scouts move with every sample, so a thin layer that falls between them in one sample is found in the next.
 * Steps grow with the square of the distance into the fog, so near wisps keep their shape and far banks are met.
 */
vec4 traceFog(vec3 ro,vec3 rd,float tEnd,vec3 air,out float depth){
  depth=tEnd;
  if(fog<=0.)return vec4(0,0,0,1);
  fogReach=fogReachInWeather();
  float tMax=min(tEnd,FOG_FAR);
  float scoutShift=fract(lightJitter*5.17+.61);
  float spanStart[FOG_SCOUTS+1],spanLength[FOG_SCOUTS+1];
  float inside=0.,tBefore=0.,gapBefore=0.;
  for(int i=0;i<=FOG_SCOUTS+1;i++){
    float u=i==0?0.:i>FOG_SCOUTS?1.:(float(i-1)+scoutShift)/float(FOG_SCOUTS);
    float t=tMax*u*u;
    vec3 p=ro+rd*t;
    float gap=fogAltitude(p)-fogCeiling(p.xz);
    if(i>0){
      // The part of this span under the ceiling, widened a little: the ceiling is not straight between scouts.
      float lo=tBefore,hi=t;
      bool clear=gap>=0.&&gapBefore>=0.;
      if(!clear&&(gapBefore<0.)!=(gap<0.)){
        float crossing=mix(tBefore,t,gapBefore/(gapBefore-gap));
        if(gapBefore<0.)hi=crossing;else lo=crossing;
      }
      float pad=(t-tBefore)*FOG_SCOUT_PAD;
      lo=max(tBefore,lo-pad);hi=clear?lo:min(t,hi+pad);
      spanStart[i-1]=lo;spanLength[i-1]=hi-lo;
      inside+=hi-lo;
    }
    tBefore=t;gapBefore=gap;
  }
  if(inside<=0.)return vec4(0,0,0,1);
  float start=fract(voxelDither.y+.5-blueSequence.y+sequence);
  float extinction=fogExtinction();
  float transmittance=1.,weight=0.,weightedT=0.;
  vec3 gathered=vec3(0);
  vec3 fogAir=mix(air,fogHorizonAir(rd),.7);
  int span=0;
  float spanEnd=spanLength[0];
  // Fewer steps while the camera moves: the picture is rough anyway, and the fog is a costly layer.
  int steps=quality==0?FOG_STEPS_MOTION:FOG_STEPS;
  for(int i=0;i<FOG_STEPS;i++){
    if(i>=steps)break;
    float u=(float(i)+start)/float(steps);
    // Distance into the fog stretches, then the span it falls in and the distance along the ray.
    float s=inside*u*u;
    while(s>spanEnd&&span<FOG_SCOUTS){span++;spanEnd+=spanLength[span];}
    float t=spanStart[span]+spanLength[span]-(spanEnd-s);
    float ds=inside*2.*u/float(steps);
    vec3 p=ro+rd*t;
    // One sample stands for the whole step, so detail finer than the step is filtered out, not sampled.
    vec3 fogHere=fogDensity(p,max(t*pixelAngle,ds*FOG_STEP_FILTER));
    float d=fogHere.x;
    if(d<=.001)continue;
    float sigma=d*extinction;
    float stepT=exp(-sigma*ds);
    float absorbed=transmittance*(1.-stepT);
    float beam=0.;
    if(d>.02){
      float cloudShade=mix(FOG_CLOUD_SHADE,1.,cloudBeam(p));
      // The sun reaches the point through the fog above it: the fog is bright at its top and dim deep down.
      float sunPath=min(fogHere.z/max(sunDir.y,FOG_SUN_SLANT_MIN),FOG_SUN_PATH_MAX_KM);
      beam=fogSunlight(vec3(p.x,fogAltitude(p),p.z))*exp(-sunPath*sigma*FOG_SELF_SHADE)*cloudShade;
    }
    gathered+=fogLight(rd,fogAir,beam,fogHere.y)*absorbed;
    weight+=absorbed;weightedT+=absorbed*t;
    transmittance*=stepT;
    if(transmittance<.01)break;
  }
  if(weight>0.)depth=weightedT/weight;
  return vec4(gathered,transmittance);
}
`;
