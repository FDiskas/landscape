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
float cloudShadowDensity(vec3 p,float altKm,float fp){
  vec3 ecefHere=pointEcef(p);
  LowBodySample body=cloudBody(p,ecefHere,altKm,fp);
  // The shadow footprint exceeds the billow fade distance. Only the
  // filtered body contributes at this scale.
  return sat(remap(body.density,.12,.88,0.,1.))*body.extScale;
}

/**
 * Share of the sun's beam the three cloud bands let through to world point p (1 = sunlit, ~0.06 = deep storm shade).
 */
float cloudTransmittance(vec3 p,int samples){
  if(cloudGlobalCover<=.004)return 1.;
  vec3 u=normalize(p-EARTH_CENTER);
  float sunElev=mix(sunDir.y,dot(u,sunDir),smoothstep(18.,80.,cameraAltitudeKm));
  if(sunElev<=.01)return 1.;

  float vis=highLayerShadow(p)*midLayerShadow(p);
  if(cloudTop<=cloudBase+.01)return vis;
  float pAlt=pointAltitudeKm(p);
  if(pAlt>=cloudTop)return vis;

  float thick=max(cloudTop-cloudBase,.25);
  float startAlt=max(pAlt,cloudBase);
  float remaining=max(cloudTop-startAlt,0.);
  float slope=max(sunElev,.01);
  float fp=max(CLOUD_SHADOW_FOOTPRINT_KM,cameraAltitudeKm*.012);
  float d=0.;
  // Integrate the remaining column continuously as a slope enters the cloud.
  for(int i=0;i<samples;i++){
    float targetAlt=startAlt+remaining*(float(i)+.5)/float(samples);
    float delta=max(targetAlt-pAlt,0.);
    float t=2.*delta/(slope+sqrt(slope*slope+2.*delta/EARTH_RADIUS));
    d+=cloudShadowDensity(p+sunDir*t,targetAlt,fp);
  }
  d*=remaining/thick*(2./float(samples));
  return vis*mix(.06,1.,exp(-d*3.4));
}
`;

/** Project weather onto the actual heightfield, including raised water levels. */
export const BAKE_CLOUD_SHADOW = /* glsl */ `
void main(){
  vec2 xz=(gl_FragCoord.xy/resolution-.5)*tileSize;
  float y=max(baseHeight(xz),waterAt(xz))-earthDrop(length(xz));
  float transmission=cloudTransmittance(vec3(xz.x,y,xz.y),16);
  frag=vec4(transmission,0.,0.,1.);
}
`;

export const LOCAL_CLOUD_SHADOW = /* glsl */ `
uniform sampler2D cloudShadowTex;
float cloudShadow(vec3 p){
  if(cloudGlobalCover<=.004||sunDir.y<=.01)return 1.;
  return textureLod(cloudShadowTex,p.xz/tileSize+.5,0.).r;
}

// A sunlit bank of broken clouds is a broad secondary source, sharing
// the direction of the sun but illuminating the shaded sides of crowns.
float canopySun(vec3 p){
  float cover=cloudShadow(p);
  float broken=4.*cloudGlobalCover*(1.-cloudGlobalCover)*(1.-cloudSunDiffusion);
  float scatter=broken*isOcean*(1.-smoothstep(20.,36.,windSpeed))*smoothstep(.05,.4,sunDir.y);
  return mix(cover,1.,.52*scatter);
}
`;
