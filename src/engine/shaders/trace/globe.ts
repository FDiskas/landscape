import { ORBITAL_SKIP_BAKE_KM } from "../../bakeLayout";
import { ORBITAL_ATMOSPHERE } from "./orbitalAtmosphere";
import { ORBITAL_CLOUDS } from "./orbitalClouds";

/** Real-Earth spherical globe, unified distant water/biomes, and orbital atmosphere. */
export const GLOBE = /* glsl */ `
${ORBITAL_ATMOSPHERE}
${ORBITAL_CLOUDS}
// ---------------------------------------------------------------- globe
const float GLOBE_ATMO_KM=110.;
const float GLOBE_MAX_PEAK_KM=10.5;
const float GLOBE_DECLINATION_DEG=20.;
const float ORBITAL_BLEND_START_KM=12.,ORBITAL_VIEW_KM=22.;

float orbitalBlend(){return smoothstep(ORBITAL_BLEND_START_KM,ORBITAL_VIEW_KM,cameraAltitudeKm);}

// Preserve the local relief visible through cloud gaps until the terrain bake ends.
float localReliefShare(vec2 xz){
  if(cameraAltitudeKm<=ORBITAL_BLEND_START_KM||cameraAltitudeKm>=${ORBITAL_SKIP_BAKE_KM}.)return 0.;
  float local=1.-smoothstep(LOCAL_PATCH_BLEND_KM,LOCAL_PATCH_LIMIT_KM,length(xz));
  return orbitalBlend()*local*(1.-smoothstep(20.,${ORBITAL_SKIP_BAKE_KM}.,cameraAltitudeKm));
}

vec3 spaceStars(vec3 rd,float aSun){
  float daylight=smoothstep(-.18,-.025,sunDir.y)*(1.-stars);
  float visibility=mix(1.,.04*smoothstep(55.,350.,cameraAltitudeKm),daylight);
  if(visibility<=0.)return vec3(0);
  return sampleStarMap(rd,pixelAngle)*1.45*visibility*exp(-2.8*exp(-16.*aSun));
}

/** Smooth Catmull-Rom sample of the global DEM so continents and islands never show blocky bilinear facets. */
vec2 cubicGlobalDem(vec2 uv){
  vec2 size=vec2(textureSize(earthDemTex,0));
  vec2 p=uv*size-.5;
  vec2 i=floor(p);
  vec2 f=p-i;
  vec2 f2=f*f,f3=f2*f;
  vec4 wx=vec4(-.5*f3.x+f2.x-.5*f.x,1.5*f3.x-2.5*f2.x+1.,-1.5*f3.x+2.*f2.x+.5*f.x,.5*f3.x-.5*f2.x);
  vec4 wy=vec4(-.5*f3.y+f2.y-.5*f.y,1.5*f3.y-2.5*f2.y+1.,-1.5*f3.y+2.*f2.y+.5*f.y,.5*f3.y-.5*f2.y);
  vec2 sum=vec2(0);
  for(int y=-1;y<=2;y++){
    float ty=clamp((i.y+float(y)+.5)/size.y,.5/size.y,1.-.5/size.y);
    vec2 row=vec2(0);
    for(int x=-1;x<=2;x++){
      float tx=fract((i.x+float(x)+.5)/size.x);
      row+=textureLod(earthDemTex,vec2(tx,ty),0.).rg*wx[x+1];
    }
    sum+=row*wy[y+1];
  }
  return vec2(sum.x,sat(sum.y));
}

vec2 sampleGlobalDem(vec3 ecef){
  vec2 uv=ecefToEarthUv(ecef);
  // Use cubic filtering whenever DEM texels are resolved; bilinear suffices from far space.
  if(cameraAltitudeKm>5000.)return textureLod(earthDemTex,uv,0.).rg;
  return cubicGlobalDem(uv);
}

/** Global elevation (km) at an ECEF direction: matches BAKE_TERRAIN's rim relief below 80 km so distant horizons show jagged peaks. */
float globeElevationKm(vec3 ecef,out float inlandWater){
  vec2 dem=sampleGlobalDem(ecef);
  inlandWater=dem.y;
  float elev=dem.x;
  float land=smoothstep(-.05,.12,elev);
  float mount=smoothstep(.18,1.8,elev);
  float r1=1.-abs(sphereNoise(ecef,26.)*2.-1.);
  float highFreqFade=1.-smoothstep(180.,600.,cameraAltitudeKm);
  float r2=highFreqFade>.01?1.-abs(sphereNoise(ecef,68.)*2.-1.):.5;
  float ridges=mix(r1*r1,r1*r1*.62+r2*r2*.38,highFreqFade);
  float peakAmp=mix(.95,.32,smoothstep(80.,400.,cameraAltitudeKm));
  float detail=(ridges-.34)*mix(.04,peakAmp,mount);
  return elev+detail*reliefScale*land*(1.-smoothstep(.45,.82,inlandWater));
}

/** Higher-frequency ridge elevation used only for normal shading (3 taps per pixel instead of inside the raymarch). */
float globeShadedElevationKm(vec3 ecef){
  float inlandWater;
  float elev=globeElevationKm(ecef,inlandWater);
  float midFade=1.-smoothstep(100.,350.,cameraAltitudeKm);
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
  return elev;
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

/**
 * Shared distant/orbital water shading: responds to Ripples, Water colour/absorption, and local sky
 * reflections so the 15-21 km handover from shadeWater has no hard seam or mirror mismatch.
 */
vec3 shadeGlobeWater(vec3 uLocal,vec3 rd,float depthKm,float cloudVis,vec3 sunLit,vec3 ambient,float orbitalShare){
  vec3 shallowTint=mix(waterScatter*2.4,vec3(.018,.092,.148),orbitalShare);
  vec3 midOcean=mix(waterScatter*1.1,vec3(.007,.040,.112),orbitalShare);
  vec3 abyss=mix(waterScatter*.65,vec3(.003,.017,.062),orbitalShare);
  vec3 bodyAlbedo=mix(shallowTint,midOcean,smoothstep(0.,.18,depthKm));
  bodyAlbedo=mix(bodyAlbedo,abyss,smoothstep(.18,3.2,depthKm));

  float ndl=max(dot(uLocal,sunDir),0.);
  float facing=max(dot(-rd,uLocal),0.);
  float sigma=.005+.055*ripples;
  float theta=acos(min(facing,1.)),lean2=1.2*sigma;
  float fresnel=.25*schlickWater(cos(max(theta-lean2,0.)))+.5*schlickWater(facing)+.25*schlickWater(cos(min(theta+lean2,1.5707)));

  // Sky reflection matches shadeWater near ground and transitions smoothly to space skylight in orbit.
  vec3 reflDir=reflect(rd,uLocal);
  reflDir=normalize(vec3(reflDir.x,abs(reflDir.y)+.004,reflDir.z));
  vec3 dummyAir;
  vec3 localSkyRefl=skyRadiance(reflDir,max(pixelAngle,.004),dummyAir)+solarDisc(reflDir,cloudVis);
  vec3 spaceSkyRefl=skyLight*(.24+.35*smoothstep(-.12,.22,dot(uLocal,sunDir)));
  vec3 reflected=mix(localSkyRefl,spaceSkyRefl,orbitalShare);

  vec3 body=bodyAlbedo*(sunLit*ndl*cloudVis+ambient);
  vec3 color=mix(body,reflected,fresnel*mix(1.,.55,orbitalShare));

  // Ripples-aware GGX sun glint (narrow mirror at ripples=0, broad shimmering track at ripples=1).
  if(ndl>0.){
    vec3 hv=normalize(sunDir-rd);
    float alpha=sqrt(.018*.018+2.2*sigma*sigma+.014*ripples);
    float hn=max(dot(uLocal,hv),0.);
    float a2=alpha*alpha;
    float denom=hn*hn*(a2-1.)+1.;
    float ggx=a2/(PI*denom*denom+1e-5);
    float specGain=mix(.45,.28,orbitalShare);
    color+=sunLit*cloudVis*ggx*fresnel*ndl*specGain;
  }
  return color;
}

/** Shades a hit on the real Earth sphere (oceans, continents, lakes, rivers, mountains, glaciers, clouds). */
vec3 shadeGlobeHit(vec3 p,vec3 rd,float tHit,float cloudVis){
  vec3 center=vec3(0.,-EARTH_RADIUS,0.);
  vec3 v=p-center;
  vec3 uLocal=normalize(v);
  vec3 ecef=localDirToEcef(uLocal);
  float inlandWater;
  float elevKm=globeElevationKm(ecef,inlandWater);
  float latDeg=asin(clamp(ecef.y,-1.,1.))*(180./PI);
  float lonDeg=atan(ecef.z,ecef.x)*(180./PI);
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

  // Treat below-sea-level mapped lakes or open ocean cleanly using global seaLevel.
  bool isSea=elevKm<=seaLevel&&inlandWater<.45;
  vec3 surfaceColor;
  if(isSea){
    surfaceColor=shadeGlobeWater(uLocal,rd,max(seaLevel-elevKm,.001),cloudVis,sunLit,ambient,orbitalShare);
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
    // Greenery slider controls vegetation across its full 0..2 range (0 = bare soil/rock, 1 = natural, 2 = lush).
    float vegAmount=sat(greenerySetting)*mix(1.,1.25,sat(greenerySetting-1.));
    vec3 bareSoil=vec3(.14,.12,.085)*(.82+.36*micro);
    veg=mix(bareSoil,veg*mix(1.,1.22,sat(greenerySetting-1.)),sat(vegAmount));
    vec3 desert=mix(vec3(.44,.29,.16),vec3(.29,.19,.10),micro);
    vec3 landAlbedo=mix(veg,desert,arid);

    // Mountain bare rock at steep slopes and high elevations.
    vec3 rockCol=vec3(.20,.19,.17)*rockTint*(.8+.4*micro);
    float slopeRock=1.-smoothstep(.70,.92,dot(n,uLocal));
    float rockShare=sat(max(smoothstep(1.2,2.6,elevKm),slopeRock*.9));
    landAlbedo=mix(landAlbedo,rockCol,rockShare);

    // Seasonal snow & permanent glaciers matching local snowLine near ground and planetary snow bands in orbit.
    float localSummer=tanh(latDeg/22.)*(GLOBE_DECLINATION_DEG/23.44);
    float maritimeWarm=globeGeoRegion(latDeg,lonDeg,45.,70.,-12.,24.,5.)*.55;
    float seasonShift=localSummer*.55*smoothstep(12.,55.,absLat);
    float extraSnow=max(0.,snowSetting-1.);
    float latSnowKm=mix(5.0,.32,pow(smoothstep(0.,78.,absLat),1.45))+seasonShift+maritimeWarm+arid*2.1-(snowSetting-1.)*1.1-extraSnow*arid*2.5;
    float effectiveSnowKm=mix(snowLine,latSnowKm,orbitalShare*(1.-relief));
    float greenland=globeGeoRegion(latDeg,lonDeg,60.,83.,-72.,-16.,3.)*smoothstep(.4,1.1,elevKm);
    float antarctica=1.-smoothstep(-70.,-64.,latDeg);
    float iceSheet=max(greenland,antarctica);
    float snowMask=max(smoothstep(effectiveSnowKm-.35,effectiveSnowKm+.45,elevKm),iceSheet)*sat(snowSetting);
    vec3 snowCol=mix(vec3(.82,.87,.94),vec3(.72,.83,.96),iceSheet);
    landAlbedo=mix(landAlbedo,snowCol,snowMask);

    float skyOcc=.65+.35*sat(dot(n,uLocal));
    vec3 groundShade=landAlbedo*(sunLit*ndl*cloudVis+ambient*skyOcc);
    // Mapped lakes use the shared water shader; rivers appear softly as damp valleys in orbit.
    float lakeMask=smoothstep(.72,.92,inlandWater);
    float riverMask=smoothstep(.42,.72,inlandWater)*(1.-lakeMask)*smoothstep(30.,350.,cameraAltitudeKm);
    if(lakeMask>.01||riverMask>.01){
      vec3 waterShade=shadeGlobeWater(uLocal,rd,.06,cloudVis,sunLit,ambient,orbitalShare);
      surfaceColor=mix(groundShade,waterShade,sat(lakeMask+riverMask*.25));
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
  if(local==1.)return max(baseHeight(p.xz),seaLevel);
  float water;
  float e=globeElevationKm(localDirToEcef((p-EARTH_CENTER)/radius),water);
  float height=water>=.45?e:max(e,seaLevel);
  if(local>0.)height=mix(height,max(baseHeight(p.xz),seaLevel),local);
  return height;
}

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
  int steps=nearHorizon?60:40;
  float dt=nearHorizon?max(.22,(tEnd-tStart)*.001):(tEnd-tStart)/float(steps);
  // From above, the first few kilometres are almost always clear air.
  // Keep the fine spacing for the local relief and grazing mountain rays.
  if(cameraAltitudeKm>=${ORBITAL_SKIP_BAKE_KM}.&&sea.x>tStart&&sea.x<1e8){
    float slope=abs(dot(rd,normalize(ro+rd*sea.x-center)));
    if(slope>.12)dt=max(dt,(tEnd-tStart)/12.);
  }
  for(int i=0;i<=60;i++){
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
    t=min(tEnd,t+dt);
    if(nearHorizon)dt*=1.085;
  }
  return sea.x>tMin&&sea.x<1e8?sea.x:-1.;
}

vec4 renderOrbitalView(vec3 ro,vec3 rd){
  vec2 air=sphereHit(ro,rd,EARTH_CENTER,EARTH_RADIUS+GLOBE_ATMO_KM);
  float tGlobe=air.y>0.?intersectGlobe(ro,rd,0.):-1.;
  bool hitsPlanet=tGlobe>0.;
  float tEnd=hitsPlanet?tGlobe:air.y;
  CloudColumn clouds=orbitalClouds(ro,rd,tEnd);
  vec3 background=vec3(0);
  if(hitsPlanet){
    if(clouds.transmit>CLOUD_OPAQUE){
      vec3 p=ro+rd*tGlobe;
      background=shadeGlobeHit(p,rd,tGlobe,orbitalCloudShadow(p,tGlobe*pixelAngle));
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
