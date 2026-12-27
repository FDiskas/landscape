import { ORBITAL_SKIP_BAKE_KM } from "../../bakeLayout";
import { REGION_FADE_KM, REGION_KM } from "../../regionRelief";
import { ORBITAL_ATMOSPHERE } from "./orbitalAtmosphere";

/** Altitudes (km) between which the view of the baked land gives way to the one of the planet. */
export const ORBITAL_BLEND_KM = { start: 12, end: 22 } as const;

/** Real-Earth spherical globe, unified distant water/biomes, and orbital atmosphere. */
export const GLOBE = /* glsl */ `
${ORBITAL_ATMOSPHERE}
// ---------------------------------------------------------------- globe
const float GLOBE_ATMO_KM=110.;
const float GLOBE_MAX_PEAK_KM=10.5;
// Altitudes between which the region map gives way to the global one.
const vec2 REGION_FADE_KM=vec2(${REGION_FADE_KM.full}.,${REGION_FADE_KM.gone}.);
// Where that map ends, as a share of its edge: a wide belt, so that no rim shows.
const vec2 REGION_RIM=vec2(.26,.49);
const float REGION_KM=${REGION_KM.toFixed(1)};
/** Tiles per Earth radius of the spurs and ribs that the region map is too coarse to hold. */
const vec2 REGION_SPURS=vec2(1130.,2670.);
const int REGION_SHADOW_TAPS=6;
const float ORBITAL_BLEND_START_KM=${ORBITAL_BLEND_KM.start}.,ORBITAL_VIEW_KM=${ORBITAL_BLEND_KM.end}.;

float orbitalBlend(){return max(smoothstep(ORBITAL_BLEND_START_KM,ORBITAL_VIEW_KM,cameraAltitudeKm),1.-patchShare);}

// Preserve the local relief visible through cloud gaps until the terrain bake ends.
float localReliefShare(vec2 xz){
  if(cameraAltitudeKm<=ORBITAL_BLEND_START_KM||cameraAltitudeKm>=${ORBITAL_SKIP_BAKE_KM}.)return 0.;
  float local=1.-smoothstep(LOCAL_PATCH_BLEND_KM,LOCAL_PATCH_LIMIT_KM,length(xz));
  return patchShare*orbitalBlend()*local*(1.-smoothstep(20.,${ORBITAL_SKIP_BAKE_KM}.,cameraAltitudeKm));
}

vec3 spaceStars(vec3 rd,float aSun){
  float daylight=smoothstep(-.18,-.025,sunDir.y)*(1.-stars);
  float visibility=mix(1.,.04*smoothstep(55.,350.,cameraAltitudeKm),daylight);
  if(visibility<=0.)return vec3(0);
  return sampleStarMap(rd,pixelAngle)*1.45*visibility*exp(-2.8*exp(-16.*aSun));
}

vec2 sampleGlobalDem(vec3 ecef){
  vec2 uv=ecefToEarthUv(ecef);
  // Use cubic filtering whenever DEM texels are resolved; bilinear suffices from far space.
  return cameraAltitudeKm>5000.?earthMap(uv):cubicEarthMap(uv);
}

/** The land of the region around the view: height (km), water level (km), and how far it replaces the global map here. */
vec3 regionRelief(vec3 ecef){
  float share=regionReady*(1.-smoothstep(REGION_FADE_KM.x,REGION_FADE_KM.y,cameraAltitudeKm));
  if(share<=0.||dot(ecef,regionUp)<.9)return vec3(0);
  vec2 place=vec2(dot(ecef,regionEast),dot(ecef,regionNorth))*(EARTH_RADIUS/REGION_KM);
  share*=1.-smoothstep(REGION_RIM.x,REGION_RIM.y,length(place));
  if(share<=0.)return vec3(0);
  vec2 size=vec2(textureSize(earthDemTex,0));
  vec2 texel=clamp((place+.5)*regionTexels,.5,regionTexels-.5)+vec2(0.,size.x*.5);
  vec2 land=textureLod(earthDemTex,texel/size,0.).rg;
  return vec3(land.x,land.y+seaLevel,share);
}

/** Land at an ECEF direction. */
struct GlobeLand{
  float height;      // km
  float water;       // level of the water that would cover it, km
  float inland;      // mapped rivers and lakes, 0..1
  float region;      // share taken from the region map
};

/** Ridges that stand in for the relief that the global map is too coarse to hold. */
float globeRidgesKm(vec3 ecef,float elev){
  float mount=smoothstep(.18,1.8,elev);
  float r1=1.-abs(sphereNoise(ecef,26.)*2.-1.);
  float highFreqFade=1.-smoothstep(180.,600.,cameraAltitudeKm);
  float r2=highFreqFade>.01?1.-abs(sphereNoise(ecef,68.)*2.-1.):.5;
  float ridges=mix(r1*r1,r1*r1*.62+r2*r2*.38,highFreqFade);
  float peakAmp=mix(.95,.32,smoothstep(80.,400.,cameraAltitudeKm));
  return (ridges-.34)*mix(.04,peakAmp,mount)*reliefScale*smoothstep(-.05,.12,elev);
}

GlobeLand globeLand(vec3 ecef){
  vec3 region=regionRelief(ecef);
  if(region.z>=1.)return GlobeLand(region.x,region.y,earthMap(ecefToEarthUv(ecef)).y,1.);
  vec2 dem=sampleGlobalDem(ecef);
  float far=dem.x+globeRidgesKm(ecef,dem.x)*(1.-smoothstep(.45,.82,dem.y));
  return GlobeLand(mix(far,region.x,region.z),mix(seaLevel,region.y,region.z),dem.y,region.z);
}

/** Higher-frequency ridge elevation used only for normal shading (3 taps per pixel instead of inside the raymarch). */
float globeShadedElevationKm(vec3 ecef){
  GlobeLand ground=globeLand(ecef);
  float elev=ground.height;
  float inlandWater=ground.inland;
  float midFade=(1.-smoothstep(100.,350.,cameraAltitudeKm))*(1.-ground.region);
  float land=smoothstep(-.05,.12,elev)*(1.-smoothstep(.45,.82,inlandWater));
  if(midFade>.01&&land>.01){
    float mount=smoothstep(.18,1.8,elev);
    float medRidge=1.-abs(sphereNoise(ecef,180.)*2.-1.);
    float extra=(medRidge*medRidge-.34)*mix(.025,.24,mount)*midFade;
    float nearFade=1.-smoothstep(25.,90.,cameraAltitudeKm);
    if(nearFade>.01){
      float subRidge=1.-abs(sphereNoise(ecef,480.)*2.-1.);
      extra+=(subRidge*subRidge-.34)*mix(.015,.12,mount)*nearFade;
    }
    elev+=extra*reliefScale*land;
  }
  if(ground.region>.01&&land>.01){
    // The region map ends at 219 m a texel. Spurs and gullies below that show only in the light on a slope.
    float footprint=.22/EARTH_RADIUS;
    float spurs=1.-abs(irregularNoise(ecef*REGION_SPURS.x,footprint*REGION_SPURS.x).g-.48)*4.;
    float ribs=1.-abs(irregularNoise(ecef.zxy*REGION_SPURS.y,footprint*REGION_SPURS.y).b-.48)*4.;
    float rugged=smoothstep(.06,.7,elev-ground.water);
    elev+=(spurs*.085+ribs*.045)*rugged*ground.region*reliefScale*land;
  }
  return elev;
}

/** How much sun reaches a point of the region map past the peaks that stand between them. */
float regionSunlight(vec3 p){
  if(sunDir.y<=0.)return 1.;
  float seen=1.,reach=.7;
  for(int i=0;i<REGION_SHADOW_TAPS;i++){
    vec3 q=p+sunDir*reach;
    float r=length(q-EARTH_CENTER);
    vec3 region=regionRelief(localDirToEcef((q-EARTH_CENTER)/r));
    if(region.z>.5)seen=min(seen,smoothstep(-.05,.05,(r-EARTH_RADIUS-region.x)/reach));
    reach*=2.15;
  }
  return seen;
}

/** Normal of the real Earth terrain sphere at an ECEF point (pole-safe, cubic-filtered). */
vec3 globeTerrainNormal(vec3 ecef,float footprintKm){
  float eps=clamp(footprintKm*1.4,.22,20.)/EARTH_RADIUS;
  vec3 t1,t2;
  sphereTangents(ecef,t1,t2);
  float h0=globeShadedElevationKm(ecef);
  float h1=globeShadedElevationKm(normalize(ecef+t1*eps));
  float h2=globeShadedElevationKm(normalize(ecef+t2*eps));
  float reliefBoost=mix(1.,2.8,smoothstep(45.,2500.,cameraAltitudeKm));
  float stepKm=eps*EARTH_RADIUS;
  vec3 ecefNormal=normalize(ecef-(t1*(h1-h0)+t2*(h2-h0))*(reliefBoost/stepKm));
  return normalize(vec3(dot(ecefNormal,earthEast),dot(ecefNormal,earthUp),dot(ecefNormal,earthNorth)));
}

/** Shades a hit on the real Earth sphere (oceans, continents, lakes, rivers, mountains, glaciers, clouds). */
vec3 shadeGlobeHit(vec3 p,vec3 rd,float tHit,float cloudVis){
  vec3 center=vec3(0.,-EARTH_RADIUS,0.);
  vec3 v=p-center;
  vec3 uLocal=normalize(v);
  vec3 ecef=localDirToEcef(uLocal);
  GlobeLand ground=globeLand(ecef);
  float inlandWater=ground.inland;
  float elevKm=ground.height;
  vec2 latLonDeg=ecefToLatLon(ecef)*(180./PI);
  float latDeg=latLonDeg.x,lonDeg=latLonDeg.y;
  float absLat=abs(latDeg);
  float orbitalShare=mix(smoothstep(8.,32.,cameraAltitudeKm),1.,orbitalBlend());

  float ndlSphere=dot(uLocal,sunDir);
  float daylight=smoothstep(-.12,.18,ndlSphere);
  vec3 direct=incidentSun()*sunTransmission(max(elevKm,0.),ndlSphere);
  vec3 sunLit=mix(sunColor,direct,orbitalBlend());
  vec3 localAmbient=skyLight*.75+bounce*.35;
  vec3 orbitalAmbient=mix(vec3(.004,.008,.018),skyLight*.26,daylight);
  vec3 ambient=mix(localAmbient,orbitalAmbient,orbitalShare);

  float relief=localReliefShare(p.xz);
  if(relief>0.){
    elevKm=mix(elevKm,baseHeight(p.xz),relief);
    cloudVis*=mix(1.,textureLod(shadowTex,p.xz/tileSize,0.).r,relief);
  }

  float level=ground.water;
  float fresh=smoothstep(.002,.02,level-seaLevel);
  if(relief>0.){
    level=mix(level,waterAt(p.xz),relief);
    fresh=mix(fresh,max(1.-isOcean,textureLod(flowTex,p.xz/tileSize,0.).b),relief);
  }
  bool isSea=elevKm<=level&&(inlandWater<.45||max(relief,ground.region)>.5);
  vec3 surfaceColor;
  if(isSea){
    surfaceColor=distantWater(uLocal,rd,max(level-elevKm,.001),cloudVis,sunLit,ambient,orbitalShare,fresh);
  }else{
    float footprintKm=tHit*pixelAngle;
    vec3 n=globeTerrainNormal(ecef,footprintKm);
    if(relief>0.)n=normalize(mix(n,bakedNormal(surfaceAt(p.xz)),relief));
    float ndl=max(dot(n,sunDir),0.);
    float arid=globeAridity(ecef,latDeg,lonDeg,elevKm,inlandWater);
    float micro=sphereNoise(ecef,18.);
    float nearGlobe=1.-smoothstep(45.,180.,cameraAltitudeKm);
    if(nearGlobe>.01){
      float detailTex=sphereNoise(ecef,220.)*.6+sphereNoise(ecef,720.)*.4;
      micro=mix(micro,detailTex,nearGlobe*.72);
    }
    float lushLat=1.-smoothstep(46.,70.,absLat);
    vec3 rainforest=vec3(.028,.072,.028);
    // Temperate lowlands read as a muted countryside mosaic of olive pasture, golden fields and woodlots, matching local terrain.
    float fieldMacro=sphereNoise(ecef,95.);
    float woodPatch=smoothstep(.54,.72,sphereNoise(ecef,145.));
    vec3 cropPlain=mix(vec3(.068,.082,.042),vec3(.132,.118,.066),smoothstep(.36,.74,fieldMacro));
    vec3 temperate=mix(cropPlain,vec3(.042,.058,.030),woodPatch*.55*sat(forest));
    vec3 boreal=vec3(.036,.060,.034);
    vec3 veg=mix(boreal,mix(temperate,rainforest,1.-smoothstep(8.,26.,absLat)),lushLat);
    veg*=.78+.44*micro;
    if(nearGlobe>.01){
      // Close to the ground the mosaic splits into the turf, crops and woods that the local patch will show.
      float parcels=sphereNoise(ecef,2100.)*.4+sphereNoise(ecef,5200.)*.6;
      float farmed=1.-smoothstep(treeLine*.42,treeLine*.82,elevKm-level);
      vec3 turf=mix(vec3(.024,.050,.018),vec3(.050,.082,.028),smoothstep(.50,.68,parcels));
      turf=mix(turf,vec3(.130,.126,.056),smoothstep(.67,.75,parcels)*farmed);
      veg=mix(veg,turf,nearGlobe*.85*smoothstep(8.,26.,absLat));
    }
    // Greenery slider controls vegetation across its full 0..2 range (0 = bare soil/rock, 1 = natural, 2 = lush).
    float vegAmount=sat(greenerySetting)*mix(1.,1.25,sat(greenerySetting-1.));
    vec3 bareSoil=vec3(.14,.12,.085)*(.82+.36*micro);
    veg=mix(bareSoil,veg*mix(1.,1.22,sat(greenerySetting-1.)),sat(vegAmount));
    vec3 desert=mix(vec3(.44,.29,.16),vec3(.29,.19,.10),micro);
    vec3 landAlbedo=mix(veg,desert,arid);

    // Mountain bare rock at steep slopes and high elevations.
    vec3 rockCol=vec3(.20,.19,.17)*rockTint*(.8+.4*micro);
    vec2 rockSlope=mix(vec2(.70,.92),vec2(.66,.86),nearGlobe);
    vec2 rockElevation=mix(vec2(1.2,2.6),treeLine+vec2(-.05,.75),nearGlobe);
    float slopeRock=1.-smoothstep(rockSlope.x,rockSlope.y,dot(n,uLocal));
    float rockShare=sat(max(smoothstep(rockElevation.x,rockElevation.y,elevKm),slopeRock*.9));
    landAlbedo=mix(landAlbedo,rockCol,rockShare);

    // Seasonal snow & permanent glaciers matching local snowLine near ground and planetary snow bands in orbit.
    float localSummer=tanh(latDeg/22.)*(declinationDeg/23.44);
    float regionalWarm=globeGeoRegion(latDeg,lonDeg,45.,70.,-12.,24.,5.)*.55+globeGeoRegion(latDeg,lonDeg,42.,54.,-120.5,-108.,2.5)*.8;
    float seasonShift=localSummer*.55*smoothstep(12.,55.,absLat);
    float extraSnow=max(0.,snowSetting-1.);
    float latSnowKm=mix(5.0,.32,pow(smoothstep(0.,78.,absLat),1.45))+seasonShift+regionalWarm+arid*2.1-(snowSetting-1.)*1.1-extraSnow*arid*2.5;
    float effectiveSnowKm=mix(snowLine,latSnowKm,orbitalShare*(1.-relief));
    float greenland=globeGeoRegion(latDeg,lonDeg,60.,83.,-72.,-16.,3.)*smoothstep(.4,1.1,elevKm);
    float antarctica=1.-smoothstep(-70.,-64.,latDeg);
    float iceSheet=max(greenland,antarctica);
    float level=dot(n,uLocal);
    // Close to the ground the snow obeys the slope as it does in the patch: walls stay bare, and the line is as sharp.
    float held=mix(1.,smoothstep(.66,.84,level),nearGlobe);
    vec2 snowBand=mix(vec2(-.35,.45),vec2(-.10,.30),nearGlobe);
    float snowMask=max(smoothstep(effectiveSnowKm+snowBand.x,effectiveSnowKm+snowBand.y,elevKm)*held,iceSheet)*sat(snowSetting);
    vec3 snowCol=mix(vec3(.82,.87,.94),vec3(.72,.83,.96),iceSheet);
    landAlbedo=mix(landAlbedo,snowCol,snowMask);

    float skyOcc=.65+.35*sat(dot(n,uLocal));
    if(ground.region>.5&&nearGlobe>.01)cloudVis*=mix(1.,regionSunlight(p),nearGlobe);
    vec3 groundShade=landAlbedo*(sunLit*ndl*cloudVis+ambient*skyOcc);
    // Sub-pixel channels contribute by area, fading into the mapped coverage.
    float lakeMask=smoothstep(.72,.92,inlandWater)*(1.-ground.region);
    float riverMask=smoothstep(.42,.72,inlandWater)*(1.-lakeMask)*smoothstep(30.,350.,cameraAltitudeKm);
    float mapped=sat(lakeMask+riverMask*.25*sqrt(dischargeScale));
    float path=.06;
    if(relief>0.){
      vec4 shelf=textureLod(coastTex,vec3(p.xz/tileSize,1.),0.);
      mapped=mix(mapped,shelf.z*smoothstep(.03,.16,footprintKm),relief);
      path=mix(path,shelf.w*.001,relief);
    }
    if(mapped>.001){
      vec3 waterShade=distantWater(uLocal,rd,path,cloudVis,sunLit,ambient,orbitalShare,1.);
      surfaceColor=mix(groundShade,waterShade,mapped);
    }else{
      surfaceColor=groundShade;
    }
  }

  return surfaceColor;
}

vec3 shadeLocalGlobeHit(vec3 p,vec3 rd,float tHit){
  return shadeGlobeHit(p,rd,tHit,cloudTransmittance(p,4));
}

float globeSurfaceHeight(vec3 p,float radius){
  float local=localReliefShare(p.xz);
  if(local==1.)return max(baseHeight(p.xz),waterAt(p.xz));
  GlobeLand ground=globeLand(localDirToEcef((p-EARTH_CENTER)/radius));
  float height=ground.region<.5&&ground.inland>=.45?ground.height:max(ground.height,ground.water);
  if(local>0.)height=mix(height,max(baseHeight(p.xz),waterAt(p.xz)),local);
  return height;
}

/** Most steps of a ray that skims the ground toward the horizon. */
const int GLOBE_STEPS=300;

/** Intersects the real Earth sphere (with mountain relief steps) and returns hit distance or -1. */
float intersectGlobe(vec3 ro,vec3 rd,float tMin){
  vec3 center=vec3(0.,-EARTH_RADIUS,0.);
  vec2 outer=sphereHit(ro,rd,center,EARTH_RADIUS+GLOBE_MAX_PEAK_KM);
  if(outer.y<=tMin)return -1.;
  vec2 sea=sphereHit(ro,rd,center,EARTH_RADIUS+seaLevel);
  float tStart=max(tMin,outer.x);
  float tEnd=sea.x>tStart&&sea.x<1e8?sea.x:outer.y;
  if(cameraAltitudeKm>2500.&&sea.x>tMin&&sea.x<1e8)return sea.x;
  float t=tStart;
  float prevT=t;
  bool nearHorizon=cameraAltitudeKm<120.;
  int steps=nearHorizon?GLOBE_STEPS:40;
  float dt=nearHorizon?max(.22,(tEnd-tStart)*.001):(tEnd-tStart)/float(steps);
  // From above, the first few kilometres are almost always clear air.
  // Keep the fine spacing for the local relief and grazing mountain rays.
  if(cameraAltitudeKm>=${ORBITAL_SKIP_BAKE_KM}.&&sea.x>tStart&&sea.x<1e8){
    float slope=abs(dot(rd,normalize(ro+rd*sea.x-center)));
    if(slope>.12)dt=max(dt,(tEnd-tStart)/12.);
  }
  for(int i=0;i<=GLOBE_STEPS;i++){
    if(i>steps)break;
    vec3 p=ro+rd*t;
    vec3 v=p-center;
    float r=length(v);
    float h=globeSurfaceHeight(p,r);
    if(r-EARTH_RADIUS<=h){
      float lo=prevT,hi=t;
      for(int b=0;b<6;b++){
        float mid=.5*(lo+hi);
        vec3 pm=ro+rd*mid;
        vec3 vm=pm-center;
        float rm=length(vm);
        float hm=globeSurfaceHeight(pm,rm);
        if(rm-EARTH_RADIUS<=hm)hi=mid;else lo=mid;
      }
      return hi;
    }
    if(t>=tEnd)break;
    prevT=t;
    // Near a range, step by the height above it. The long strides of the open air would cut slices out of its crests.
    float stride=dt;
    if(nearHorizon&&i<steps*5/6)stride=min(dt,max((r-EARTH_RADIUS-h)*.66,.05+t*max(.0018,pixelAngle*1.6)));
    t=min(tEnd,t+stride);
    if(nearHorizon)dt*=1.085;
  }
  return sea.x>tMin&&sea.x<1e8?sea.x:-1.;
}

/** Clouds in high views: length of the steps, and the light and steps of their shadows on the ground. */
const float ORBITAL_CLOUD_STRIDE=1.5,ORBITAL_SHADE_FLOOR=.12;
const int ORBITAL_SHADOW_STEPS=7;

vec4 renderOrbitalView(vec3 ro,vec3 rd,float jitter){
  vec2 air=sphereHit(ro,rd,EARTH_CENTER,EARTH_RADIUS+GLOBE_ATMO_KM);
  float tGlobe=air.y>0.?intersectGlobe(ro,rd,0.):-1.;
  bool hitsPlanet=tGlobe>0.;
  float tEnd=hitsPlanet?tGlobe:air.y;
  float sunSeen;
  CloudColumn clouds=gatherClouds(ro,rd,tEnd,jitter,ORBITAL_CLOUD_STRIDE,pixelAngle,sunSeen);
  vec3 background=vec3(0);
  if(hitsPlanet){
    if(clouds.transmit>CLOUD_OPAQUE){
      vec3 p=ro+rd*tGlobe;
      background=shadeGlobeHit(p,rd,tGlobe,max(ORBITAL_SHADE_FLOOR,cloudTransmittance(p,ORBITAL_SHADOW_STEPS)));
    }
  }else{
    float aSun=max(0.,1.-dot(rd,sunDir));
    float glare=.014*exp(-34.*aSun)+.000052/(.000020+aSun);
    background=spaceStars(rd,aSun)+solarDisc(rd,1.)+incidentSun()*glare;
  }
  if(air.y<=0.)return vec4(background,0.);
  vec3 color=globeAtmosphere(ro,rd,max(0.,air.x),tEnd,clouds,background);
  return vec4(color,0.);
}
`;
