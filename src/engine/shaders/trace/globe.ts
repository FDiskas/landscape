/** Real-Earth spherical globe, unified distant water/biomes, planetary clouds, and orbital atmosphere. */
export const GLOBE = /* glsl */ `
// ---------------------------------------------------------------- globe
const float GLOBE_ATMO_KM=110.;
const float GLOBE_MAX_PEAK_KM=10.5;
const float GLOBE_DECLINATION_DEG=20.;

/** Smooth sun color transition from atmospheric lighting preset to clean orbital sunlight while preserving night/dusk moods. */
vec3 orbitalSunColor(){
  float spaceBlend=smoothstep(18.,95.,cameraAltitudeKm);
  float sunLuma=dot(sunColor,vec3(.2126,.7152,.0722));
  vec3 spaceWhite=vec3(3.1,2.95,2.75)*clamp(sunLuma/2.1,.18,1.15);
  return mix(sunColor,spaceWhite,spaceBlend);
}

vec3 spaceStars(vec3 rd){
  vec3 g=rd*420.;
  vec3 h=hashCell(ivec3(floor(g))+ivec3(1<<16),97u);
  vec3 d=fract(g)-(.25+.5*h.zxy);
  float core=exp(-dot(d,d)*90.);
  return vec3(.86,.92,1.)*step(.982,h.x)*core*pow(h.y,4.5)*5.5;
}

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

/** 3D spherical fractal noise in ECEF space (seamless across poles and antimeridian). */
float sphereNoise(vec3 ecef,float freq){
  vec3 p=ecef*freq;
  float n1=textureLod(noiseTex,p,0.).r;
  float n2=textureLod(noiseTex,p*2.3+vec3(.31,.17,.53),0.).g;
  return n1*.65+n2*.35;
}

/** Global elevation (km) at an ECEF direction: DEM drives macro form; fine relief scales with settings.relief. */
float globeElevationKm(vec3 ecef,out float inlandWater){
  vec2 dem=sampleGlobalDem(ecef);
  inlandWater=dem.y;
  float elev=dem.x;
  float land=smoothstep(-.05,.12,elev);
  float mount=smoothstep(.35,2.6,elev);
  float ridged=1.-abs(sphereNoise(ecef,7.5)*2.-1.);
  float detail=(ridged*ridged-.36)*mix(.03,.32,mount);
  return elev+detail*reliefScale*land*(1.-smoothstep(.45,.82,inlandWater));
}

/** Higher-frequency ridge elevation used only for normal shading (3 taps per pixel instead of inside the 40-step march). */
float globeShadedElevationKm(vec3 ecef){
  float inlandWater;
  float elev=globeElevationKm(ecef,inlandWater);
  float midFade=1.-smoothstep(100.,350.,cameraAltitudeKm);
  float land=smoothstep(-.05,.12,elev)*(1.-smoothstep(.45,.82,inlandWater));
  if(midFade>.01&&land>.01){
    float mount=smoothstep(.35,2.6,elev);
    float medRidge=1.-abs(sphereNoise(ecef,240.)*2.-1.);
    float extra=(medRidge*medRidge-.34)*mix(.03,.24,mount)*midFade;
    float nearFade=1.-smoothstep(25.,90.,cameraAltitudeKm);
    if(nearFade>.01){
      float subRidge=1.-abs(sphereNoise(ecef,780.)*2.-1.);
      extra+=(subRidge*subRidge-.34)*mix(.018,.12,mount)*nearFade;
    }
    elev+=extra*reliefScale*land;
  }
  return elev;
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

/** Planetary cloud density (0..1) driven by the same Clouds slider (0 = clear sky, never forced). */
float globeCloudDensity(vec3 ecef){
  float lowMid=max(cloudCoverage,max(cloudMid.x*.45,cloudMid.y*.72));
  float ice=max(cloudIce.x,max(cloudIce.y,cloudIce.z))*.18;
  float totalCover=sat(lowMid+ice);
  if(totalCover<=.005)return 0.;
  float lat=asin(clamp(ecef.y,-1.,1.));
  float drift=cloudShift.x*.0008;
  float twist=sin(lat*3.2)*.42+drift;
  float ct=cos(twist),st=sin(twist);
  vec3 swirl=vec3(ecef.x*ct-ecef.z*st,ecef.y,ecef.x*st+ecef.z*ct);
  float warp=sphereNoise(swirl,2.3)-.5;
  vec3 q=swirl+vec3(warp*.28,warp*.14,-warp*.24);
  float macro=textureLod(noiseTex,q*1.6,0.).r;
  float detail=textureLod(noiseTex,q*5.2+vec3(.23,.41,.17),0.).g;
  float wisps=textureLod(noiseTex,q*9.5+vec3(.61,.13,.37),0.).b;
  float field=macro*.54+detail*.28+wisps*.18;
  float stormBelts=.90+.18*exp(-pow(lat/.18,2.))+.16*exp(-pow((abs(lat)-.88)/.28,2.));
  float edge=mix(.84,.54,totalCover)/stormBelts;
  return smoothstep(edge-.06,edge+.13,field)*sat(totalCover*1.2)*.76;
}

/** Continuous, pole-safe orthonormal tangent basis on the unit sphere (no discontinuity near ±64° or ±90°). */
void sphereTangents(vec3 n,out vec3 t1,out vec3 t2){
  float s=n.z>=0.?1.:-1.;
  float a=-1./(s+n.z);
  float b=n.x*n.y*a;
  t1=vec3(1.+s*n.x*n.x*a,s*b,-s*n.x);
  t2=vec3(b,s+n.y*n.y*a,-n.y);
}

/** Normal of the real Earth terrain sphere at an ECEF point (pole-safe, cubic-filtered). */
vec3 globeTerrainNormal(vec3 ecef,float footprintKm){
  float eps=clamp(footprintKm*1.4,.35,20.)/EARTH_RADIUS;
  vec3 t1,t2;
  sphereTangents(ecef,t1,t2);
  float h0=globeShadedElevationKm(ecef);
  float h1=globeShadedElevationKm(normalize(ecef+t1*eps));
  float h2=globeShadedElevationKm(normalize(ecef+t2*eps));
  float reliefBoost=mix(1.35,3.2,smoothstep(40.,2500.,cameraAltitudeKm))*clamp(reliefScale,.4,1.8);
  float stepKm=eps*EARTH_RADIUS;
  vec3 ecefNormal=normalize(ecef-(t1*(h1-h0)+t2*(h2-h0))*(reliefBoost/stepKm));
  return normalize(vec3(dot(ecefNormal,earthEast),dot(ecefNormal,earthUp),dot(ecefNormal,earthNorth)));
}

/** Thin glowing spherical Rayleigh + Mie atmosphere along [t0, t1], scaled by Haze slider. */
void globeAtmosphere(vec3 ro,vec3 rd,float t0,float t1,bool hitsPlanet,out vec3 scatter,out vec3 transmit){
  vec3 center=vec3(0.,-EARTH_RADIUS,0.);
  const int STEPS=12;
  float ds=(t1-t0)/float(STEPS);
  vec3 rayleighSum=vec3(0);
  float mieSum=0.;
  float optR=0.,optM=0.;
  float hazeScale=clamp(.35+haze*.65,.2,2.8);
  const vec3 BETA_R=vec3(.0021,.0052,.0142);
  float betaM=.0011*hazeScale;
  const float H_R=8.4;
  const float H_M=2.0;
  for(int i=0;i<STEPS;i++){
    float t=t0+(float(i)+.5)*ds;
    vec3 p=ro+rd*t;
    vec3 v=p-center;
    float h=max(length(v)-EARTH_RADIUS,0.);
    float dR=exp(-h/H_R)*ds;
    float dM=exp(-h/H_M)*ds;
    optR+=dR;
    optM+=dM;
    vec3 upDir=normalize(v);
    float muSun=dot(upDir,sunDir);
    float sunHeight=length(v-sunDir*min(dot(v,sunDir),0.))-EARTH_RADIUS;
    float lit=smoothstep(-28.,65.,sunHeight);
    float airMass=1./(max(muSun,.06)+.15*pow(max(93.885-acos(clamp(muSun,-1.,1.))*(180./PI),1.),-1.253));
    airMass=min(airMass,26.);
    vec3 sunAtten=exp(-(BETA_R*H_R+betaM*H_M)*airMass*exp(-h/H_R))*lit;
    vec3 viewAtten=exp(-(BETA_R*optR+betaM*optM));
    rayleighSum+=viewAtten*sunAtten*dR;
    mieSum+=dot(viewAtten*sunAtten,vec3(.333))*dM;
  }
  float mu=dot(rd,sunDir);
  float phaseR=.75*(1.+mu*mu);
  float phaseM=hg(mu,.78);
  float boost=hitsPlanet?.48:1.55;
  scatter=(rayleighSum*BETA_R*phaseR+vec3(mieSum*betaM*phaseM))*orbitalSunColor()*boost;
  transmit=exp(-(BETA_R*optR+betaM*optM));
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
  vec3 localSkyRefl=skyRadiance(reflDir,dot(reflDir,sunDir),dummyAir);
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
vec3 shadeGlobeHit(vec3 p,vec3 rd,float tHit){
  vec3 center=vec3(0.,-EARTH_RADIUS,0.);
  vec3 v=p-center;
  vec3 uLocal=normalize(v);
  vec3 ecef=localDirToEcef(uLocal);
  float inlandWater;
  float elevKm=globeElevationKm(ecef,inlandWater);
  float latDeg=asin(clamp(ecef.y,-1.,1.))*(180./PI);
  float lonDeg=atan(ecef.z,ecef.x)*(180./PI);
  float absLat=abs(latDeg);
  float orbitalShare=smoothstep(8.,32.,cameraAltitudeKm);

  float ndlSphere=dot(uLocal,sunDir);
  float daylight=smoothstep(-.12,.18,ndlSphere);
  float twilight=exp(-pow((ndlSphere-.01)/.14,2.));
  vec3 baseSun=orbitalSunColor();
  vec3 sunLit=mix(baseSun,baseSun*vec3(1.22,.54,.24),twilight*.6*orbitalShare);
  vec3 localAmbient=skyLight*.75+bounce*.35;
  vec3 orbitalAmbient=mix(vec3(.004,.008,.018),skyLight*.26,daylight);
  vec3 ambient=mix(localAmbient,orbitalAmbient,orbitalShare);

  // Orbital clouds and local volumetric clouds hand off their ground shadows together across the patch edge.
  float orbitalCloudFade=smoothstep(10.,28.,cameraAltitudeKm);
  float localCloudFade=1.-smoothstep(10.,26.,cameraAltitudeKm);
  float cloudUnder=orbitalCloudFade>.01?globeCloudDensity(normalize(ecef+localDirToEcef(sunDir)*.0022))*orbitalCloudFade:0.;
  float cloudVis=1.-cloudUnder*.58;
  if(localCloudFade>.01&&tHit<MAX_DIST){
    cloudVis*=mix(1.,cloudShadow(p),localCloudFade*(1.-smoothstep(MAX_DIST*.55,MAX_DIST,tHit)));
  }

  // Treat below-sea-level mapped lakes or open ocean cleanly using global seaLevel.
  bool isSea=elevKm<=seaLevel&&inlandWater<.45;
  vec3 surfaceColor;
  if(isSea){
    surfaceColor=shadeGlobeWater(uLocal,rd,max(seaLevel-elevKm,.001),cloudVis,sunLit,ambient,orbitalShare);
  }else{
    float footprintKm=tHit*pixelAngle;
    vec3 n=globeTerrainNormal(ecef,footprintKm);
    float ndl=max(dot(n,sunDir),0.);
    float arid=globeAridity(ecef,latDeg,lonDeg,elevKm,inlandWater);
    float micro=sphereNoise(ecef,18.);
    float nearGlobe=1.-smoothstep(45.,180.,cameraAltitudeKm);
    if(nearGlobe>.01){
      float detailTex=sphereNoise(ecef,220.)*.6+sphereNoise(ecef,720.)*.4;
      micro=mix(micro,detailTex,nearGlobe*.72);
    }
    float lushLat=1.-smoothstep(46.,70.,absLat);
    vec3 rainforest=vec3(.024,.082,.026);
    vec3 temperate=vec3(.052,.108,.036);
    vec3 boreal=vec3(.036,.068,.034);
    vec3 veg=mix(boreal,mix(temperate,rainforest,1.-smoothstep(8.,26.,absLat)),lushLat);
    veg*=.72+.56*micro;
    // Greenery slider controls vegetation across its full 0..2 range (0 = bare soil/rock, 1 = natural, 2 = lush).
    float vegAmount=sat(greenerySetting)*mix(1.,1.25,sat(greenerySetting-1.));
    vec3 bareSoil=vec3(.14,.12,.085)*(.82+.36*micro);
    veg=mix(bareSoil,veg*mix(1.,1.22,sat(greenerySetting-1.)),sat(vegAmount));
    vec3 desert=mix(vec3(.44,.29,.16),vec3(.29,.19,.10),micro);
    vec3 landAlbedo=mix(veg,desert,arid);

    // Mountain bare rock at steep slopes and high elevations.
    vec3 rockCol=vec3(.20,.19,.17)*rockTint*(.8+.4*micro);
    float slopeRock=1.-smoothstep(.76,.94,dot(n,uLocal));
    float rockShare=sat(max(smoothstep(1.3,3.0,elevKm),slopeRock*.85));
    landAlbedo=mix(landAlbedo,rockCol,rockShare);

    // Seasonal snow & permanent glaciers matching earthBiome.ts (Southern Hemisphere winter when declination > 0).
    float localSummer=tanh(latDeg/22.)*(GLOBE_DECLINATION_DEG/23.44);
    float maritimeWarm=globeGeoRegion(latDeg,lonDeg,45.,70.,-12.,24.,5.)*.55;
    float seasonShift=localSummer*.55*smoothstep(12.,55.,absLat);
    float extraSnow=max(0.,snowSetting-1.);
    float latSnowKm=mix(5.0,.32,pow(smoothstep(0.,78.,absLat),1.45))+seasonShift+maritimeWarm+arid*2.1-(snowSetting-1.)*1.1-extraSnow*arid*2.5;
    float greenland=globeGeoRegion(latDeg,lonDeg,60.,83.,-72.,-16.,3.)*smoothstep(.4,1.1,elevKm);
    float antarctica=smoothstep(-64.,-70.,latDeg);
    float iceSheet=max(greenland,antarctica);
    float snowMask=max(smoothstep(latSnowKm-.35,latSnowKm+.45,elevKm),iceSheet)*sat(snowSetting);
    vec3 snowCol=mix(vec3(.82,.87,.94),vec3(.72,.83,.96),iceSheet);
    landAlbedo=mix(landAlbedo,snowCol,snowMask);

    vec3 groundShade=landAlbedo*(sunLit*ndl*cloudVis+ambient);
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

  float cloudAlpha=orbitalCloudFade>.01?globeCloudDensity(ecef)*orbitalCloudFade:0.;
  if(cloudAlpha>.01){
    float cloudNdl=max(ndlSphere,0.);
    vec3 cloudLit=vec3(.90,.92,.95)*(sunLit*cloudNdl*.88+ambient*1.4);
    surfaceColor=mix(surfaceColor,cloudLit,cloudAlpha);
  }
  return surfaceColor;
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
  const int STEPS=40;
  float dt=(tEnd-tStart)/float(STEPS);
  for(int i=0;i<=STEPS;i++){
    vec3 p=ro+rd*t;
    vec3 v=p-center;
    float r=length(v);
    float w;
    float e=globeElevationKm(localDirToEcef(v/r),w);
    float h=w>=.45?e:max(e,seaLevel);
    if(r-EARTH_RADIUS<=h){
      float lo=prevT,hi=t;
      for(int b=0;b<5;b++){
        float mid=.5*(lo+hi);
        vec3 pm=ro+rd*mid;
        vec3 vm=pm-center;
        float rm=length(vm);
        float wm;
        float em=globeElevationKm(localDirToEcef(vm/rm),wm);
        float hm=wm>=.45?em:max(em,seaLevel);
        if(rm-EARTH_RADIUS<=hm)hi=mid;else lo=mid;
      }
      return hi;
    }
    prevT=t;
    t+=dt;
  }
  return sea.x>tMin&&sea.x<1e8?sea.x:-1.;
}

/** Full orbital / space rendering of the spherical Earth, starry sky, sun, and glowing atmosphere limb. */
vec4 renderOrbitalView(vec3 ro,vec3 rd){
  vec3 center=vec3(0.,-EARTH_RADIUS,0.);
  float muSun=dot(rd,sunDir);
  float aSun=max(0.,1.-muSun);
  float disk=smoothstep(.99992,.99998,muSun);
  vec3 baseSun=orbitalSunColor();
  vec3 spaceColor=spaceStars(rd)+baseSun*(.18*exp(-120.*aSun)+1.5*exp(-2200.*aSun)+35.*disk);
  vec2 atmoHit=sphereHit(ro,rd,center,EARTH_RADIUS+GLOBE_ATMO_KM);
  if(atmoHit.y<=0.)return vec4(spaceColor,1.);

  float tStart=max(0.,atmoHit.x);
  float tGlobe=intersectGlobe(ro,rd,0.);
  bool hitsPlanet=tGlobe>0.;
  float tAtmoEnd=hitsPlanet?min(tGlobe,atmoHit.y):atmoHit.y;
  vec3 atmoScatter,atmoTransmit;
  globeAtmosphere(ro,rd,tStart,tAtmoEnd,hitsPlanet,atmoScatter,atmoTransmit);

  if(hitsPlanet){
    vec3 surface=shadeGlobeHit(ro+rd*tGlobe,rd,tGlobe);
    return vec4(surface*atmoTransmit+atmoScatter,0.);
  }
  return vec4(spaceColor*atmoTransmit+atmoScatter,1.);
}
`;
