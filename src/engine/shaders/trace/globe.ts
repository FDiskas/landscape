/** Real-Earth spherical globe, planetary clouds, and orbital atmosphere. */
export const GLOBE = /* glsl */ `
// ---------------------------------------------------------------- globe
const float GLOBE_ATMO_KM=150.;
const float GLOBE_CLOUD_KM=14.;
const float GLOBE_MAX_PEAK_KM=11.;
const float GLOBE_LOCAL_LIMIT_KM=21.5;

vec3 spaceSunColor(){
  return mix(sunColor,vec3(3.1,2.95,2.75),smoothstep(25.,180.,cameraAltitudeKm));
}

vec3 spaceStars(vec3 rd){
  vec3 g=rd*420.;
  vec3 h=hashCell(ivec3(floor(g))+ivec3(1<<16),97u);
  vec3 d=fract(g)-(.25+.5*h.zxy);
  float core=exp(-dot(d,d)*90.);
  return vec3(.86,.92,1.)*step(.982,h.x)*core*pow(h.y,4.5)*5.5;
}

vec2 sphereHit(vec3 ro,vec3 rd,vec3 center,float radius){
  vec3 oc=ro-center;
  float b=dot(oc,rd);
  float c=dot(oc,oc)-radius*radius;
  float d=b*b-c;
  if(d<0.)return vec2(1e9,-1e9);
  float s=sqrt(d);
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

vec2 sampleGlobalDem(vec3 ecef){
  return textureLod(earthDemTex,ecefToEarthUv(ecef),0.).rg;
}

/** 3D spherical fractal noise in ECEF space (seamless across poles and antimeridian). */
float sphereNoise(vec3 ecef,float freq){
  vec3 p=ecef*freq;
  float n1=textureLod(noiseTex,p,0.).r;
  float n2=textureLod(noiseTex,p*2.3+vec3(.31,.17,.53),0.).g;
  return n1*.65+n2*.35;
}

/** Global elevation (km) at an ECEF direction, combining real DEM with fine spherical relief. */
float globeElevationKm(vec3 ecef,out float inlandWater){
  vec2 dem=sampleGlobalDem(ecef);
  inlandWater=dem.y;
  float elev=dem.x;
  float land=smoothstep(-.05,.12,elev);
  float mount=smoothstep(.25,2.5,elev);
  float ridged=1.-abs(sphereNoise(ecef,7.5)*2.-1.);
  float detail=(ridged*ridged-.32)*mix(.08,.75,mount)*land*(1.-smoothstep(.2,.6,inlandWater));
  return elev+detail;
}

/** Smooth climate aridity mask (0 = humid, 1 = arid desert belts like Sahara, Arabia, Gobi, Outback). */
float earthAridity(vec3 ecef,float elevKm){
  float latDeg=asin(clamp(ecef.y,-1.,1.))*(180./PI);
  float lonDeg=atan(ecef.z,ecef.x)*(180./PI);
  // Subtropical desert belt around 15..34 deg latitude, weighted by real arid longitudes.
  float northBelt=exp(-pow((latDeg-23.)/11.,2.));
  float southBelt=exp(-pow((latDeg+25.)/9.,2.));
  float saharaArabia=northBelt*smoothstep(-22.,-8.,lonDeg)*(1.-smoothstep(58.,76.,lonDeg));
  float centralAsia=exp(-pow((latDeg-41.)/7.,2.))*smoothstep(52.,66.,lonDeg)*(1.-smoothstep(104.,116.,lonDeg));
  float swAmerica=exp(-pow((latDeg-31.)/8.,2.))*smoothstep(-120.,-112.,lonDeg)*(1.-smoothstep(-101.,-95.,lonDeg));
  float australia=southBelt*smoothstep(113.,122.,lonDeg)*(1.-smoothstep(144.,152.,lonDeg));
  float namibAtacama=southBelt*(smoothstep(12.,16.,lonDeg)*(1.-smoothstep(24.,29.,lonDeg))
    +smoothstep(-74.,-70.,lonDeg)*(1.-smoothstep(-66.,-62.,lonDeg)));
  float dryNoise=sphereNoise(ecef,3.2);
  float raw=max(max(saharaArabia,centralAsia),max(swAmerica,max(australia,namibAtacama)));
  return sat(raw*(.75+.45*dryNoise)*(1.-smoothstep(1.8,3.6,elevKm)));
}

/** Planetary cloud density (0..1) on the spherical cloud shell: wispy weather systems leaving continents clear. */
float globeCloudDensity(vec3 ecef){
  if(cloudCoverage<=.01)return 0.;
  float lat=asin(clamp(ecef.y,-1.,1.));
  float drift=cloudShift.x*.0008;
  float twist=sin(lat*3.)*.38+drift;
  float ct=cos(twist),st=sin(twist);
  vec3 swirl=vec3(ecef.x*ct-ecef.z*st,ecef.y,ecef.x*st+ecef.z*ct);
  float warp=sphereNoise(swirl,2.1)-.5;
  vec3 q=swirl+vec3(warp*.26,warp*.12,-warp*.22);
  float macro=textureLod(noiseTex,q*1.5,0.).r;
  float detail=textureLod(noiseTex,q*4.8+vec3(.23,.41,.17),0.).g;
  float cyclone=textureLod(noiseTex,q*2.7+vec3(.61,.13,.37),0.).b;
  float field=macro*.52+detail*.28+cyclone*.2;
  float bands=mix(.92,1.08,exp(-pow(lat/.2,2.))+.55*exp(-pow((abs(lat)-.85)/.3,2.)));
  float edge=mix(.84,.54,sat(cloudCoverage))/bands;
  return smoothstep(edge-.06,edge+.16,field)*sat(cloudCoverage*1.15)*.72;
}

/** Normal of the real Earth terrain sphere at an ECEF point. */
vec3 globeTerrainNormal(vec3 uLocal,vec3 ecef,float footprintKm){
  float eps=clamp(footprintKm*.45,1.2,18.)/EARTH_RADIUS;
  vec3 t1=normalize(abs(ecef.y)<.9?cross(vec3(0,1,0),ecef):cross(vec3(1,0,0),ecef));
  vec3 t2=cross(ecef,t1);
  float w0,w1,w2;
  float h0=globeElevationKm(ecef,w0);
  float h1=globeElevationKm(normalize(ecef+t1*eps),w1);
  float h2=globeElevationKm(normalize(ecef+t2*eps),w2);
  // Subtle vertical relief boost when viewed from high orbit so real ranges read crisply.
  float reliefBoost=mix(1.,4.5,smoothstep(60.,3000.,cameraAltitudeKm));
  float stepKm=eps*EARTH_RADIUS;
  vec3 ecefNormal=normalize(ecef-(t1*(h1-h0)+t2*(h2-h0))*(reliefBoost/stepKm));
  return normalize(vec3(dot(ecefNormal,earthEast),dot(ecefNormal,earthUp),dot(ecefNormal,earthNorth)));
}

/** Spherical Rayleigh + Mie atmospheric glow along a ray segment [t0, t1]. */
void globeAtmosphere(vec3 ro,vec3 rd,float t0,float t1,bool hitsPlanet,out vec3 scatter,out vec3 transmit){
  vec3 center=vec3(0.,-EARTH_RADIUS,0.);
  const int STEPS=8;
  float ds=(t1-t0)/float(STEPS);
  vec3 rayleighSum=vec3(0);
  float mieSum=0.;
  float optR=0.,optM=0.;
  const vec3 BETA_R=vec3(.0016,.0042,.0115);
  const float BETA_M=.0009;
  const float H_R=9.0;
  const float H_M=2.2;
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
    float lit=smoothstep(-35.,75.,sunHeight);
    float airMass=1./(max(muSun,.08)+.15*pow(max(93.885-acos(clamp(muSun,-1.,1.))*(180./PI),1.),-1.253));
    airMass=min(airMass,22.);
    vec3 sunAtten=exp(-(BETA_R*H_R+BETA_M*H_M)*airMass*exp(-h/H_R))*lit;
    vec3 viewAtten=exp(-(BETA_R*optR+BETA_M*optM));
    rayleighSum+=viewAtten*sunAtten*dR;
    mieSum+=dot(viewAtten*sunAtten,vec3(.333))*dM;
  }
  float mu=dot(rd,sunDir);
  float phaseR=.75*(1.+mu*mu);
  float phaseM=hg(mu,.76);
  float boost=hitsPlanet?.52:1.25;
  scatter=(rayleighSum*BETA_R*phaseR+vec3(mieSum*BETA_M*phaseM))*spaceSunColor()*boost;
  transmit=exp(-(BETA_R*optR+BETA_M*optM));
}

/** Shades a hit on the real Earth sphere (oceans, continents, rivers, lakes, mountains, clouds). */
vec3 shadeGlobeHit(vec3 p,vec3 rd,float tHit){
  vec3 center=vec3(0.,-EARTH_RADIUS,0.);
  vec3 v=p-center;
  vec3 uLocal=normalize(v);
  vec3 ecef=localDirToEcef(uLocal);
  float inlandWater;
  float elevKm=globeElevationKm(ecef,inlandWater);
  float absLat=abs(asin(clamp(ecef.y,-1.,1.))*(180./PI));
  float sea=waterLevel;
  float ndlSphere=dot(uLocal,sunDir);
  float daylight=smoothstep(-.12,.18,ndlSphere);
  float twilight=exp(-pow((ndlSphere-.01)/.14,2.));
  vec3 baseSun=spaceSunColor();
  vec3 sunLit=mix(baseSun,baseSun*vec3(1.25,.52,.22),twilight*.65);
  vec3 ambient=mix(vec3(.004,.008,.018),skyLight*.22,daylight);

  // Subtle planetary cloud shadow on ground and ocean.
  float cloudUnder=globeCloudDensity(normalize(ecef+localDirToEcef(sunDir)*.0022));
  float cloudVis=1.-cloudUnder*.58;

  vec3 surfaceColor;
  if(elevKm<=sea){
    // Real ocean bathymetry shading + solar specular glint.
    float depthKm=sea-elevKm;
    vec3 shallow=vec3(.022,.19,.28);
    vec3 midOcean=vec3(.008,.055,.17);
    vec3 abyss=vec3(.004,.022,.09);
    vec3 oceanAlbedo=mix(shallow,midOcean,smoothstep(0.,.55,depthKm));
    oceanAlbedo=mix(oceanAlbedo,abyss,smoothstep(.55,4.2,depthKm));
    vec3 n=uLocal;
    float ndl=max(dot(n,sunDir),0.);
    vec3 hv=normalize(sunDir-rd);
    float spec=pow(max(dot(n,hv),0.),110.)*smoothstep(-.02,.15,ndl);
    float fresnel=.02+.22*pow(1.-max(dot(-rd,n),0.),4.);
    surfaceColor=oceanAlbedo*(sunLit*ndl*cloudVis+ambient)
      +sunLit*spec*cloudVis*.45
      +skyLight*fresnel*daylight*.18;
  }else{
    float footprintKm=tHit*pixelAngle;
    vec3 n=globeTerrainNormal(uLocal,ecef,footprintKm);
    float ndl=max(dot(n,sunDir),0.);
    float aridity=earthAridity(ecef,elevKm);
    float micro=sphereNoise(ecef,18.);
    float lushLat=1.-smoothstep(42.,68.,absLat);
    vec3 rainforest=vec3(.028,.095,.030);
    vec3 temperate=vec3(.062,.125,.042);
    vec3 boreal=vec3(.042,.075,.040);
    vec3 veg=mix(boreal,mix(temperate,rainforest,1.-smoothstep(8.,26.,absLat)),lushLat);
    veg=mix(vec3(.11,.10,.065),veg,sat(greenery*.85));
    vec3 desert=mix(vec3(.44,.32,.18),vec3(.30,.21,.12),micro);
    vec3 landAlbedo=mix(veg,desert,aridity);
    // Mountain rock at higher elevations, tinted by active landscape preset.
    vec3 rockCol=vec3(.22,.20,.18)*rockTint*(.8+.4*micro);
    float rockShare=smoothstep(1.0,2.8,elevKm);
    landAlbedo=mix(landAlbedo,rockCol,rockShare);
    // Real climatic snow line + polar ice sheets (Antarctica, Greenland, high ranges).
    float latSnowKm=mix(4.9,.15,pow(smoothstep(0.,75.,absLat),1.35));
    float iceSheet=smoothstep(67.,77.,absLat);
    float snowMask=max(smoothstep(latSnowKm-.6,latSnowKm+.5,elevKm),iceSheet)*sat(snow);
    landAlbedo=mix(landAlbedo,vec3(.82,.87,.94),snowMask);

    // Real Natural Earth lakes and rivers on continents.
    float waterCover=smoothstep(.20,.58,inlandWater);
    if(waterCover>.01){
      vec3 lakeCol=vec3(.012,.068,.18);
      vec3 hv=normalize(sunDir-rd);
      float spec=pow(max(dot(uLocal,hv),0.),80.)*max(ndlSphere,0.);
      vec3 waterShade=lakeCol*(sunLit*max(ndlSphere,0.)*cloudVis+ambient)+sunLit*spec*cloudVis*.4;
      vec3 groundShade=landAlbedo*(sunLit*ndl*cloudVis+ambient);
      surfaceColor=mix(groundShade,waterShade,waterCover);
    }else{
      surfaceColor=landAlbedo*(sunLit*ndl*cloudVis+ambient);
    }
  }

  // Planetary cloud shell floating above the surface.
  float cloudAlpha=globeCloudDensity(ecef);
  if(cloudAlpha>.01){
    float cloudNdl=max(ndlSphere,0.);
    vec3 cloudLit=vec3(.82,.85,.90)*(sunLit*cloudNdl*.72+ambient*1.4);
    surfaceColor=mix(surfaceColor,cloudLit,cloudAlpha);
  }
  return surfaceColor;
}

/** Intersects the real Earth sphere (with mountain relief steps) and returns hit distance or -1. */
float intersectGlobe(vec3 ro,vec3 rd,float tMin){
  vec3 center=vec3(0.,-EARTH_RADIUS,0.);
  vec2 outer=sphereHit(ro,rd,center,EARTH_RADIUS+GLOBE_MAX_PEAK_KM);
  if(outer.y<=tMin)return -1.;
  vec2 sea=sphereHit(ro,rd,center,EARTH_RADIUS+waterLevel);
  float tStart=max(tMin,outer.x);
  float tEnd=sea.x>tStart&&sea.x<1e8?sea.x:outer.y;
  // When very far in space, mountain relief is sub-pixel; single sphere hit is exact and instant.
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
    float h=max(globeElevationKm(localDirToEcef(v/r),w),waterLevel);
    if(r-EARTH_RADIUS<=h){
      float lo=prevT,hi=t;
      for(int b=0;b<5;b++){
        float mid=.5*(lo+hi);
        vec3 pm=ro+rd*mid;
        vec3 vm=pm-center;
        float rm=length(vm);
        float wm;
        float hm=max(globeElevationKm(localDirToEcef(vm/rm),wm),waterLevel);
        if(rm-EARTH_RADIUS<=hm)hi=mid;else lo=mid;
      }
      return hi;
    }
    prevT=t;
    t+=dt;
  }
  return sea.x>tMin&&sea.x<1e8?sea.x:-1.;
}

/** Full orbital / space rendering of the spherical Earth, starry sky, sun, and atmosphere. */
vec4 renderOrbitalView(vec3 ro,vec3 rd){
  vec3 center=vec3(0.,-EARTH_RADIUS,0.);
  float muSun=dot(rd,sunDir);
  float aSun=max(0.,1.-muSun);
  float disk=smoothstep(.99992,.99998,muSun);
  vec3 baseSun=spaceSunColor();
  // Deep space background with omnidirectional stars and sun disc.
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
