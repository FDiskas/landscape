/** Overcast skylight and unified multi-layer shadows cast by clouds onto terrain, water, and fog. */
export const CLOUD_SHADE = /* glsl */ `
/**
 * Skylight on a surface: under thick overcast decks the sky desaturates and dims realistically
 * (never brightening the terrain above clear sky).
 */
vec3 overcastSky(float cover){
  float overcast=max(cloudSunDiffusion,smoothstep(.55,.95,cloudGlobalCover)*cloudAmbientCut*1.4);
  float veil=sat(max(.22*(1.-cover),overcast*.85));
  vec3 lit=mix(skyLight,skyLight*.55+horizon*.55,veil);
  float lumLit=dot(lit,vec3(.2126,.7152,.0722)),lumSky=dot(skyLight,vec3(.2126,.7152,.0722));
  lit*=min(1.,1.15*lumSky/max(lumLit,1e-4));
  return mix(lit,vec3(dot(lit,vec3(.2126,.7152,.0722))),.68*veil)*(1.-cloudAmbientCut);
}

/**
 * Direct sun shadow from terrain or trees. Under diffusing sheets (As, St, Ns), shadows lose their crisp edge.
 */
float sunShadow(float shadow){return mix(shadow,1.,cloudSunDiffusion);}

/**
 * Density the sun's beam meets at a point inside the low/vertical cloud volume: uses the exact same
 * cloudBody as primary rays so every cloud casts a matching shadow directly onto terrain and water.
 */
float cloudShadowDensity(vec3 p,float altKm,float fp,OrbitalWeather ow){
  vec3 ecefHere=pointEcef(p);
  LowBodySample body=cloudBody(p,ecefHere,altKm,fp,ow);
  if(body.density<=0.)return 0.;
  float billowKeep=1.-smoothstep(CLOUD_BILLOW_FADE_NEAR,CLOUD_BILLOW_FADE_FAR,fp);
  float eroded=body.density;
  if(billowKeep>.02&&body.rough>.12){
    float scl=body.detailScale;
    vec3 bCoord=CLOUD_ROT3*sphereCloudCoord(normalize(ecefHere+ow.swirlOffset),altKm-body.h*.24+cloudEvolve*2.4,CLOUD_BILLOW_KM*scl);
    vec4 b=textureLod(noiseTex,bCoord,log2(max(fp*VOLUME_TEXELS/(CLOUD_BILLOW_KM*scl),1.)));
    float billow=b.g*.625+b.b*.25+b.a*.125;
    float edge=1.-smoothstep(0.,.6,body.density);
    eroded-=CLOUD_EDGE_ERODE*edge*sat((.62-billow)*2.4)*body.rough*billowKeep;
  }
  return sat(remap(eroded,.12,.88,0.,1.))*body.extScale;
}

/**
 * Share of the sun's beam the three cloud bands let through to world point p (1 = sunlit, ~0.06 = deep storm shade).
 */
float cloudShadow(vec3 p){
  if(cloudGlobalCover<=.004)return 1.;
  vec3 u=normalize(p-EARTH_CENTER);
  float sunElev=mix(sunDir.y,dot(u,sunDir),smoothstep(18.,80.,cameraAltitudeKm));
  if(sunElev<=.01)return 1.;

  float vis=highLayerShadow(p)*midLayerShadow(p);
  if(cloudTop<=cloudBase+.01)return vis;
  float pAlt=pointAltitudeKm(p);
  if(pAlt>=cloudTop)return vis;

  float thick=max(cloudTop-cloudBase,.25);
  float tRef=max(cloudBase+thick*.35-pAlt,0.)/max(sunElev,.14);
  OrbitalWeather ow=sampleOrbitalWeather(pointEcef(p+sunDir*tRef));

  float fp=max(CLOUD_SHADOW_FOOTPRINT_KM,cameraAltitudeKm*.012);
  bool fastOrbit=cameraAltitudeKm>25.;
  float d=0.;
  for(int i=0;i<2;i++){
    float frac=i==0?.24:.64;
    float targetAlt=cloudBase+thick*frac;
    float t=(targetAlt-pAlt)/max(sunElev,.12);
    if(t>0.)d+=cloudShadowDensity(p+sunDir*t,targetAlt,fp,ow);
  }
  return vis*mix(fastOrbit?.28:.06,1.,exp(-d*3.4));
}
`;
