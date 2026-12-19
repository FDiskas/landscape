/**
 * Shared spherical Earth coordinates, climate aridity, and orbital synoptic weather modulation.
 * Near the ground the unified 10-layer cloud uniforms drive exact local coverage and altitudes with zero
 * redundant DEM fetches; in high flight and orbit this blends in planetary latitude belts, ITCZ,
 * subtropical marine stratocumulus, and analytic C-infinity Rossby cyclones.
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
 * Planetary weather envelope used smoothly above 24 km altitude (high flight -> orbital globe view).
 * Near ground (orbitMix == 0) it returns neutral 1.0 cover multiplier and zero swirl so the 10 editable
 * cloud layers behave with exact predictability and zero redundant DEM lookups.
 */
struct OrbitalWeather{
  float coverMod;
  vec3 swirlOffset;
};

OrbitalWeather sampleOrbitalWeather(vec3 ecef){
  OrbitalWeather ow;
  ow.coverMod=1.;
  ow.swirlOffset=vec3(0);
  float orbitMix=smoothstep(24.,120.,cameraAltitudeKm);
  if(orbitMix<=.005)return ow;

  float sinLat=clamp(ecef.y,-1.,1.);
  float latRad=asin(sinLat);
  float latDeg=latRad*(180./PI);
  float absLat=abs(latDeg);
  float lonRad=atan(ecef.z,ecef.x);
  float lonDeg=lonRad*(180./PI);
  vec2 demUv=vec2(lonRad/TAU+.5,.5-latRad/PI);
  vec2 demHere=textureLod(earthDemTex,demUv,0.).rg;
  float isSea=1.-smoothstep(-.02,.05,demHere.x);

  float itcz=exp(-pow((latDeg-3.5*sin(lonRad*2.+.4))/8.5,2.));
  float stormTrack=exp(-pow((absLat-50.)/16.,2.));
  float coriolis=sign(sinLat)*smoothstep(3.,20.,absLat);

  float subtropDry=exp(-pow((absLat-26.)/9.0,2.));
  float arid=globeAridity(ecef,latDeg,lonDeg,demHere.x,demHere.y)*(1.-isSea);

  float zonalSpeed=mix(-.45,1.,smoothstep(18.,38.,absLat));
  vec3 drifted=spinY(ecef,-cloudTime*.000018*zonalSpeed);
  vec3 gradP;
  float pWave=rossbyPressure(drifted,gradP);
  float gradMag=length(gradP);
  vec3 geoFlow=coriolis*cross(gradP,drifted);
  float cyclonic=smoothstep(.25,-.55,pWave)*(.35+.65*stormTrack);
  float swirlAmp=(.042+.078*stormTrack)*(1.-.55*itcz);
  vec3 macroSwirl=-geoFlow*swirlAmp-gradP*(.016*cyclonic);
  vec3 qEcef=normalize(drifted+macroSwirl);

  float sysA=normWorley(textureLod(noiseTex,qEcef*2.4+cloudSeed*.23,0.).g);
  float sysB=normWorley(textureLod(noiseTex,CLOUD_ROT3*(qEcef*6.4+vec3(.41,.17,.63))+cloudSeed*.37,0.).g);
  float frontRibbon=smoothstep(1.0,2.5,gradMag)*smoothstep(.18,.72,sysA*.6+sysB*.4)*(.48+.52*stormTrack);
  float lowPress=smoothstep(.35,-.52,pWave)*smoothstep(.20,.74,sysA*.62+sysB*.38);
  float cycloneBands=sat(lowPress*.85+frontRibbon*.95);
  float itczBands=itcz*smoothstep(.22,.72,sysA*.5+sysB*.5)*.95;
  float drySuppress=(1.-.78*subtropDry)*(1.-.88*arid);
  float planetField=sat(max(itczBands,cycloneBands*(.56+.44*stormTrack)*drySuppress));

  ow.coverMod=mix(1.,planetField*1.45,orbitMix);
  ow.swirlOffset=macroSwirl*orbitMix*.85;
  return ow;
}
`;
