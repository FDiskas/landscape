/** Overcast skylight and the unified multi-layer shade that clouds cast on terrain, water, and fog. */
export const CLOUD_SHADE = /* glsl */ `
/**
 * Skylight on a surface. Cloud over the sun only takes the beam away, so the ambient light stays as it
 * is; under heavy cloud cover the overcast dome lifts and desaturates ambient fill gently without blowing out shade.
 */
vec3 overcastSky(float cover){
  float veil=max(max(.25*(1.-cover),.85*smoothstep(.5,.9,cloudCoverage)),.9*cloudMid.y);
  vec3 lit=mix(skyLight,skyLight*.3+horizon*1.35,veil);
  float lumLit=dot(lit,vec3(.2126,.7152,.0722)),lumSky=dot(skyLight,vec3(.2126,.7152,.0722));
  lit*=min(1.,2.*lumSky/max(lumLit,1e-4));
  return mix(lit,vec3(dot(lit,vec3(.2126,.7152,.0722))),.7*veil)*(1.-cloudAmbientCut);
}

/**
 * A shadow that comes from the terrain or the trees, as the sun makes it. Under a thick sheet of cloud the light
 * comes from the whole sky, so the shadows lose their edge.
 */
float sunShadow(float shadow){return mix(shadow,1.,cloudSunDiffusion);}

/**
 * Density the sun's beam meets at a point inside the low cloud layer: the unified cloud body,
 * bitten by billows near the camera and smooth at planetary distances.
 */
float cloudShadowDensity(vec3 p,float altKm,float fp,WeatherState w){
  vec3 ecefHere=pointEcef(p);
  vec3 unusedWarp;
  vec2 body=cloudBody(p,ecefHere,altKm,fp,w,unusedWarp);
  if(body.x<=0.)return 0.;
  float billowKeep=1.-smoothstep(CLOUD_BILLOW_FADE_NEAR,CLOUD_BILLOW_FADE_FAR,fp);
  float eroded=body.x;
  if(billowKeep>.02){
    vec3 bCoord=CLOUD_ROT3*sphereCloudCoord(swirledEcefAt(ecefHere,w),altKm-body.y*.3+cloudEvolve*2.5,CLOUD_BILLOW_KM*cloudSize());
    vec4 b=textureLod(noiseTex,bCoord,log2(max(fp*VOLUME_TEXELS/(CLOUD_BILLOW_KM*cloudSize()),1.)));
    float billow=b.g*.625+b.b*.25+b.a*.125;
    float edge=1.-smoothstep(0.,.6,body.x);
    eroded-=CLOUD_EDGE_ERODE*edge*sat((.62-billow)*2.5)*(1.-.4*w.layerBias)*billowKeep;
  }
  return sat(remap(eroded,.18,.9,0.,1.));
}

/**
 * Share of the sun's beam the three cloud layers let through to any world point p (1 = unshaded):
 * evaluates WeatherState once and reuses it across high, mid, and low shadow taps.
 */
float cloudShadow(vec3 p){
  if(cloudGlobalCover<=.005)return 1.;
  vec3 u=normalize(p-EARTH_CENTER);
  float sunElev=mix(sunDir.y,dot(u,sunDir),smoothstep(18.,80.,cameraAltitudeKm));
  if(sunElev<=.01)return 1.;

  float pAlt=pointAltitudeKm(p);
  float thick=max(cloudTop-cloudBase,.25);
  float tRef=max(cloudBase+thick*.35-pAlt,0.)/max(sunElev,.14);
  WeatherState w=sampleWeather(pointEcef(p+sunDir*tRef));

  float vis=highLayerShadow(p,w)*midLayerShadow(p,w);
  if(cloudManual>.5&&cloudCoverage<=.001)return vis;
  if(pAlt>=cloudTop||w.lowCover<=.01)return vis;

  float fp=max(CLOUD_SHADOW_FOOTPRINT_KM,cameraAltitudeKm*.012);
  bool fastOrbit=cameraAltitudeKm>25.;
  int taps=fastOrbit?2:3;
  float d=0.;
  for(int i=0;i<3;i++){
    if(i>=taps)break;
    float frac=fastOrbit?(i==0?.18:.58):(i==0?.10:i==1?.36:.72);
    float targetAlt=cloudBase+thick*frac;
    float t=(targetAlt-pAlt)/max(sunElev,.12);
    if(t>0.)d+=cloudShadowDensity(p+sunDir*t,targetAlt,fp,w);
  }
  float scale=fastOrbit?2.6:2.6;
  return vis*mix(fastOrbit?.32:.10,1.,exp(-d*scale*cloudDensity));
}
`;
