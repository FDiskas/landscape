/**
 * Shared spherical Earth coordinates, climate aridity, and unified planetary-to-local synoptic weather field.
 * Uses C-infinity analytic spherical Rossby waves for smooth hemisphere-correct cyclonic swirl (zero texel
 * step artifacts), combined with real Earth DEM geography and world-fixed local weather anchoring.
 */
export const WEATHER = /* glsl */ `
// ---------------------------------------------------------------- weather
const vec3 EARTH_CENTER=vec3(0.,-EARTH_RADIUS,0.);

/** Cancellation-free ray-sphere intersection, accurate at R = 6371 km even near ground level. */
vec2 sphereHit(vec3 ro,vec3 rd,vec3 center,float radius){
  vec3 oc=ro-center;
  float b=dot(oc,rd);
  vec3 closest=oc-rd*b;
  float dist=length(closest);
  if(dist>=radius)return vec2(1e9,-1e9);
  float s=sqrt(max((radius-dist)*(radius+dist),0.));
  return vec2(-b-s,-b+s);
}

vec3 localDirToEcef(vec3 uLocal){
  return uLocal.x*earthEast+uLocal.y*earthUp+uLocal.z*earthNorth;
}

vec2 ecefToEarthUv(vec3 ecef){
  float lat=asin(clamp(ecef.y,-1.,1.));
  float lon=atan(ecef.z,ecef.x);
  return vec2(lon/TAU+.5,.5-lat/PI);
}

/** Continuous, pole-safe orthonormal tangent basis on the unit sphere (no discontinuity near poles). */
void sphereTangents(vec3 n,out vec3 t1,out vec3 t2){
  float s=n.z>=0.?1.:-1.;
  float a=-1./(s+n.z);
  float b=n.x*n.y*a;
  t1=vec3(1.+s*n.x*n.x*a,s*b,-s*n.x);
  t2=vec3(b,s+n.y*n.y*a,-n.y);
}

/** Cancellation-free spherical altitude (km ASL) for any local-space point p, from ground to deep orbit. */
float pointAltitudeKm(vec3 p){
  float r=length(p-EARTH_CENTER);
  return (dot(p,p)+2.*EARTH_RADIUS*p.y)/(r+EARTH_RADIUS);
}

vec3 pointEcef(vec3 p){
  return localDirToEcef(normalize(p-EARTH_CENTER));
}

/** 3D spherical fractal noise in ECEF space (seamless across poles and antimeridian). */
float sphereNoise(vec3 ecef,float freq){
  vec3 p=ecef*freq;
  float n1=textureLod(noiseTex,p,0.).r;
  float n2=textureLod(noiseTex,p*2.3+vec3(.31,.17,.53),0.).g;
  return n1*.65+n2*.35;
}

float globeLonDelta(float lon,float center){
  return mod(lon-center+540.,360.)-180.;
}

float globeLatBand(float lat,float lo,float hi,float f){
  return smoothstep(lo-f,lo+f,lat)*(1.-smoothstep(hi-f,hi+f,lat));
}

float globeGeoRegion(float lat,float lon,float minLat,float maxLat,float minLon,float maxLon,float f){
  float cLon=.5*(minLon+maxLon);
  float hLon=.5*(maxLon-minLon);
  float lonMask=1.-smoothstep(hLon-f,hLon+f,abs(globeLonDelta(lon,cLon)));
  return globeLatBand(lat,minLat,maxLat,f)*lonMask;
}

/** Unified climate aridity matching src/engine/earthBiome.ts (dateline-safe, altitude-aware, riparian-aware). */
float globeAridity(vec3 ecef,float latDeg,float lonDeg,float elevKm,float inlandWater){
  float namib=globeGeoRegion(latDeg,lonDeg,-30.,-16.,11.,25.,3.5);
  float swUs=globeGeoRegion(latDeg,lonDeg,26.,40.5,-119.,-104.,3.5);
  float sahara=globeGeoRegion(latDeg,lonDeg,14.,33.,-18.,60.,4.5);
  float cAsia=globeGeoRegion(latDeg,lonDeg,36.,46.,54.,106.,4.);
  float outback=globeGeoRegion(latDeg,lonDeg,-31.,-18.,114.,144.,4.);
  float atacama=globeGeoRegion(latDeg,lonDeg,-29.,-15.,-73.,-66.,2.5);
  float regionalDry=max(max(namib,swUs),max(max(sahara,cAsia),max(outback,atacama)));
  float riverSig=smoothstep(.18,.55,inlandWater)*(1.-smoothstep(.76,.92,inlandWater));
  float riparian=riverSig*(1.-smoothstep(.15,.8,max(elevKm,0.)));
  float dryNoise=.84+.32*sphereNoise(ecef,3.2);
  float baseArid=sat(regionalDry*dryNoise*(1.-smoothstep(3.2,5.2,elevKm))*(1.-riparian*.72));
  return baseArid*(1.-max(0.,greenerySetting-1.)*.65);
}

/** Rotate an ECEF unit vector around the Earth's polar axis (+Y) by angle radians. */
vec3 spinY(vec3 v,float angle){
  float c=cos(angle),s=sin(angle);
  return vec3(v.x*c-v.z*s,v.y,v.x*s+v.z*c);
}

/** Remaps noiseTex.g (worleyFbm centered near 0.48) cleanly into a balanced 0..1 field. */
float normWorley(float g){return sat((g-.22)/.50);}

/**
 * C-infinity analytic Rossby wave pressure potential (-1..+1) and its exact tangent gradient on the unit sphere.
 * Zero texture taps and zero trilinear derivative discontinuities; negative values are cyclonic lows, positive are highs.
 */
float rossbyPressure(vec3 ecef,out vec3 gradTan){
  vec3 k1=vec3(2.8,3.2,2.2),k2=vec3(-3.6,2.5,4.1),k3=vec3(5.2,-4.0,2.7),k4=vec3(-2.3,-5.6,-4.4);
  vec3 ph=cloudSeed*TAU;
  float a1=dot(ecef,k1)+ph.x;
  float a2=dot(ecef,k2)+ph.y+1.3;
  float a3=dot(ecef,k3)+ph.z+2.7;
  float a4=dot(ecef,k4)+ph.x*1.7+.9;
  float p=.38*sin(a1)+.28*sin(a2)+.20*sin(a3)+.14*sin(a4);
  vec3 g=.38*cos(a1)*k1+.28*cos(a2)*k2+.20*cos(a3)*k3+.14*cos(a4)*k4;
  gradTan=g-ecef*dot(g,ecef);
  return p;
}

/**
 * Local-to-planetary weather state at an ECEF direction:
 * - lowCover, midCover, highCover: per-layer cloudiness (0..1)
 * - convect: active convective storm/tower energy (0..1)
 * - front: frontal band organization (0..1)
 * - scud: ragged low sub-cloud fractus near storm cores (0..1)
 * - layerBias: stratiform sheet (1) vs broken cellular cumulus (0)
 * - darkness: storm-core optical depth and dark base intensity (0..1)
 * - swirlOffset: gentle synoptic ECEF tangent offset (keeps local puffs isotropic while curving planetary cyclones)
 */
struct WeatherState{
  float lowCover;
  float midCover;
  float highCover;
  float convect;
  float front;
  float scud;
  float layerBias;
  float darkness;
  vec3 swirlOffset;
};

/** Evaluates synoptic weather systems, latitude belts, marine stratocumulus, fronts, and local anchor at ecef. */
WeatherState sampleWeather(vec3 ecef){
  WeatherState w;
  w.lowCover=0.;w.midCover=0.;w.highCover=0.;
  w.convect=0.;w.front=0.;w.scud=0.;
  w.layerBias=cloudLayer;w.darkness=cloudDark;
  w.swirlOffset=vec3(0);
  if(cloudGlobalCover<=.005)return w;

  float sinLat=clamp(ecef.y,-1.,1.);
  float latRad=asin(sinLat);
  float latDeg=latRad*(180./PI);
  float absLat=abs(latDeg);
  float lonRad=atan(ecef.z,ecef.x);
  float lonDeg=lonRad*(180./PI);
  vec2 demUv=vec2(lonRad/TAU+.5,.5-latRad/PI);
  vec2 demHere=textureLod(earthDemTex,demUv,0.).rg;
  float isSea=1.-smoothstep(-.02,.05,demHere.x);

  // Latitude climate belts: cloudy ITCZ, clearer subtropical highs, active mid-latitude storm tracks.
  float itcz=exp(-pow((latDeg-3.5*sin(lonRad*2.+.4))/8.5,2.));
  float stormTrack=exp(-pow((absLat-50.)/16.,2.));
  float coriolis=sign(sinLat)*smoothstep(3.,20.,absLat);

  // Marine stratocumulus off continental west coasts in subtropical eastern-boundary currents.
  float marineSc=0.;
  float subBand=smoothstep(8.,15.,absLat)*(1.-smoothstep(34.,42.,absLat));
  if(isSea>.05&&subBand>.01){
    float eEast1=textureLod(earthDemTex,vec2(fract(demUv.x+.018),demUv.y),0.).r;
    float eEast2=textureLod(earthDemTex,vec2(fract(demUv.x+.042),demUv.y),0.).r;
    float eWest=textureLod(earthDemTex,vec2(fract(demUv.x-.025),demUv.y),0.).r;
    float landEast=smoothstep(.01,.20,max(eEast1,eEast2));
    float openWest=1.-smoothstep(.01,.18,eWest);
    marineSc=isSea*subBand*landEast*openWest;
  }

  float subtropDry=exp(-pow((absLat-26.)/9.0,2.))*(1.-marineSc);
  float arid=globeAridity(ecef,latDeg,lonDeg,demHere.x,demHere.y)*(1.-isSea);

  // Zonal drift: westward trade winds in tropics, eastward westerlies in mid-latitudes.
  float zonalSpeed=mix(-.45,1.,smoothstep(18.,38.,absLat));
  vec3 drifted=spinY(ecef,-cloudTime*.000018*zonalSpeed);

  // Smooth C-infinity Rossby cyclones and hemisphere-correct geostrophic swirl (CCW in NH, CW in SH around lows).
  vec3 gradP;
  float pWave=rossbyPressure(drifted,gradP);
  float gradMag=length(gradP);
  // Cross(gradP, drifted) is CCW around low-pressure minima viewed from above; coriolis flips SH to CW.
  vec3 geoFlow=coriolis*cross(gradP,drifted);
  float cyclonic=smoothstep(.25,-.55,pWave)*(.35+.65*stormTrack);
  float swirlAmp=(.044+.082*stormTrack)*(1.-.55*itcz);
  vec3 macroSwirl=-geoFlow*swirlAmp-gradP*(.018*cyclonic);
  vec3 qEcef=normalize(drifted+macroSwirl);

  // World-fixed local weather anchor at the chosen place (zero crawl/boil when moving the camera).
  vec3 anchor=weatherAnchor;
  float distToAnchorKm=length(ecef-anchor)*EARTH_RADIUS;
  float localEnv=exp(-distToAnchorKm*distToAnchorKm/(2.*96.*96.));
  float orbitRelax=1.-smoothstep(24.,150.,cameraAltitudeKm)*.94;
  float localWeight=localEnv*orbitRelax;

  // Coherent mesoscale storm system for Storm light: sweeping frontal deck + towering storm cores + clear post-frontal rifts.
  float stormSystem=0.;
  float stormDrySlot=0.;
  float stormFrontBand=0.;
  float stormCores=0.;
  if(cloudStorm>.01&&distToAnchorKm<560.){
    float seedAng=cloudSeed.x*TAU;
    vec3 aT1,aT2;
    sphereTangents(anchor,aT1,aT2);
    vec3 vortexDir=normalize(cos(seedAng)*aT1+sin(seedAng)*aT2);
    vec3 vortexCenter=normalize(anchor+vortexDir*(98./EARTH_RADIUS));
    vec3 relV=ecef-vortexCenter;
    vec3 relTan=relV-vortexCenter*dot(relV,vortexCenter);
    float rKm=length(relTan)*EARTH_RADIUS;
    float hemiSign=abs(coriolis)>.05?sign(coriolis):1.;
    vec3 anchorRel=anchor-vortexCenter;
    vec3 anchorTan=normalize(anchorRel-vortexCenter*dot(anchorRel,vortexCenter));
    vec3 anchorPerp=normalize(cross(anchorTan,vortexCenter));
    float ang=atan(dot(relTan,anchorPerp),dot(relTan,anchorTan));
    float spiralPhase=ang*hemiSign-(rKm-98.)*.019;
    // Broad sweeping curved frontal deck near anchor + distant secondary front 180..360 km out + clear dry slot channel!
    float commaArm=smoothstep(-.28,.52,cos(spiralPhase))*exp(-pow((rKm-96.)/92.,2.));
    float outerBand=smoothstep(-.05,.68,cos(spiralPhase*2.+.85))*smoothstep(115.,195.,rKm)*exp(-rKm/480.)*.90;
    stormDrySlot=smoothstep(.16,.78,cos(spiralPhase+2.52))*smoothstep(26.,82.,distToAnchorKm)*exp(-distToAnchorKm/260.);
    stormFrontBand=sat(commaArm*.96+outerBand);
    // Distinct separated convective storm cells along the frontal crest so tall Cb domes burst above the broken deck.
    float cellWave=sin(ang*4.4+rKm*.072+cloudSeed.y*6.)*.5+.5;
    stormCores=sat(smoothstep(.24,.76,stormFrontBand)*smoothstep(.34,.82,cellWave));
    stormSystem=sat(stormFrontBand*(1.-.84*stormDrySlot));
  }

  // Normalized 0..1 multi-scale synoptic & mesoscale weather fields on the swirled sphere.
  float sysA=normWorley(textureLod(noiseTex,qEcef*2.2+cloudSeed*.23,0.).g);
  float sysB=normWorley(textureLod(noiseTex,CLOUD_ROT3*(qEcef*6.2+vec3(.41,.17,.63))+cloudSeed*.37,0.).g);
  float sysC=normWorley(textureLod(noiseTex,qEcef*16.+vec3(.13,.73,.29)-cloudSeed*.19,0.).g);
  // Coherent 30..90 km cloud banks and decks (not tiny isolated dots!) with ragged clear channels between them.
  float bankMask=smoothstep(.20,.78,sysA*.35+sysB*.45+sysC*.20);

  // Cohesive swirling mid-latitude cyclones & sweeping curved fronts separated by crisp clear high-pressure ridges.
  float frontRibbon=smoothstep(1.05,2.55,gradMag)*smoothstep(.18,.70,sysA*.60+sysB*.40)*(.48+.52*stormTrack);
  float lowPress=smoothstep(.38,-.50,pWave);
  float distantSystems=smoothstep(.44,.80,sysA*.50+sysB*.50)*(.38+.62*stormTrack)*.76;
  float cycloneBands=sat(lowPress*.78*smoothstep(.18,.72,sysA*.65+sysB*.35)+frontRibbon*.92+distantSystems);

  // Climate belts: bright ITCZ convection, cohesive silky marine Sc off west coasts, clear deserts & subtropical highs.
  float itczClouds=itcz*smoothstep(.20,.70,sysA*.50+sysB*.50)*.94;
  float marineDeck=marineSc*smoothstep(.22,.72,sysA*.55+sysB*.45)*.82;
  float stormBeltClouds=cycloneBands*(.54+.46*stormTrack);
  float drySuppress=(1.-.82*subtropDry)*(1.-.90*arid);
  float globalScale=smoothstep(0.,.18,cloudGlobalCover)*mix(.58,1.32,cloudGlobalCover);
  float planetBase=sat(max(max(itczClouds,marineDeck),stormBeltClouds*drySuppress)*globalScale);

  // Local weather anchored to the Clouds slider: coherent banks & decks with dramatic breaks unless full overcast.
  float fullOvercast=smoothstep(.95,1.,cloudGlobalCover);
  float localTarget=sat(cloudGlobalCover*mix(.20,1.32,bankMask));
  if(cloudStorm>.01){
    // Storm preset builds sweeping frontal decks, towering convective cores, and clear dry-slot channels!
    float stormLocal=sat(cloudGlobalCover*(.26+1.04*stormSystem)*(.46+.74*bankMask)*(1.-.82*stormDrySlot)+.36*frontRibbon);
    localTarget=mix(localTarget,stormLocal,cloudStorm*(1.-fullOvercast));
  }
  localTarget=mix(localTarget,1.,max(fullOvercast,cloudSolid));

  float weatherCover=mix(planetBase,localTarget,localWeight);
  weatherCover=mix(weatherCover,1.,max(fullOvercast*localWeight,cloudSolid*(.35+.65*localWeight)));

  // Active convective towers: storm cores, ITCZ, and cold fronts (localized so tall domes punch above surrounding decks).
  float frontLine=sat(frontRibbon+stormFrontBand*cloudStorm*localWeight);
  float convRaw=sat(
    stormCores*cloudStorm*localWeight*1.28
    +(cloudTower*.48+cloudAnvil*.50)*localWeight*smoothstep(.38,.80,sysB*.5+sysC*.5)
    +itcz*.85*smoothstep(.34,.74,sysB)
    +frontRibbon*.58*smoothstep(.38,.76,sysC)
  );
  convRaw*=(1.-.85*marineSc)*(1.-.72*arid*(1.-localWeight*.5));

  float lowC=sat(max(weatherCover,marineDeck*globalScale));

  // Mid layer (Ac/As): silky translucent frontal shields & flanking altocumulus bands with wide clear windows.
  float midNoise=smoothstep(.26,.74,sysA*.45+sysB*.55);
  float midAuto=sat((.56*frontLine+.52*stormFrontBand*cloudStorm+.32*planetBase)*midNoise*globalScale);
  float midFromPreset=max(cloudMid.x,cloudMid.y);
  float midC=mix(midAuto,max(midAuto,midFromPreset*smoothstep(.24,.74,sysB*.55+sysC*.45)*.86),localWeight);

  // High layer (Ci/Cc/Cs): delicate sweeping upper-jet wisps and storm outflow streaks with clear sky between filaments.
  float highNoise=smoothstep(.22,.74,sysA*.55+sysC*.45);
  float outflow=sat(stormSystem*cloudStorm*1.12+itcz*.82+frontLine*.78)*highNoise;
  float highFromPreset=max(cloudIce.x,max(cloudIce.y,cloudIce.z));
  float highAuto=sat((.74*outflow+.46*highNoise*globalScale)*smoothstep(.04,.22,cloudGlobalCover));
  float highC=mix(highAuto,max(highAuto,highFromPreset*(.48+.78*highNoise)),localWeight);

  // Manual Cloud type override: cleanly isolate the chosen genus at every altitude.
  if(cloudManual>.5){
    float pat=smoothstep(.20,.80,sysA*.45+sysB*.35+sysC*.20);
    float manualMod=mix(.26+1.15*pat,1.,max(fullOvercast,cloudSolid));
    lowC=cloudCoverage>.001?sat(cloudCoverage*manualMod):0.;
    midC=midFromPreset>.001?sat(midFromPreset*manualMod):0.;
    highC=highFromPreset>.001?sat(highFromPreset*manualMod):0.;
    convRaw=cloudAnvil>.5?sat(smoothstep(.30,.78,sysB*.55+sysC*.45)):cloudTower*smoothstep(.28,.78,sysB);
  }

  // Stratiform sheet vs cellular cumulus: sweeping frontal & marine banks stay cohesive while storm cores tower vertically!
  float frontalDeck=sat(marineSc*.88+frontLine*.56+stormSystem*cloudStorm*.46+.22*isSea);
  float localLayer=sat(mix(max(cloudLayer,frontalDeck*.62),frontalDeck,1.-localWeight*.65));
  localLayer=mix(localLayer,.08,smoothstep(.46,.84,convRaw)*(1.-cloudSolid));
  localLayer=mix(localLayer,1.,cloudSolid);

  // Ragged low scud forms beneath active storm cores and moist fronts.
  float scudField=sat((stormCores*cloudStorm*.95+frontLine*.50)*smoothstep(.20,.70,lowC))*(1.-cloudSolid)*(1.-cloudManual);

  w.lowCover=lowC;
  w.midCover=midC;
  w.highCover=highC;
  w.convect=convRaw;
  w.front=frontLine;
  w.scud=scudField;
  w.layerBias=localLayer;
  w.darkness=sat(max(cloudDark*localWeight*.88,convRaw*.82+frontLine*.42));
  w.swirlOffset=macroSwirl*mix(.10,.88,smoothstep(18.,130.,cameraAltitudeKm));
  return w;
}
`;
