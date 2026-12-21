/** Overcast skylight and unified multi-layer shadows cast by clouds onto terrain, water, and fog. */
export const CLOUD_SHADE = /* glsl */ `
/**
 * Diffuse skylight desaturates and dims under a thick deck.
 */
vec3 overcastSky(float cover){
  float overcast=max(cloudSunDiffusion,smoothstep(.55,.95,cloudGlobalCover)*cloudAmbientCut*1.4);
  float veil=sat(max(.22*(1.-cover),overcast*.85));
  vec3 lit=mix(skyLight,skyLight*.55+horizon*.55,veil);
  float lumLit=dot(lit,vec3(.2126,.7152,.0722)),lumSky=dot(skyLight,vec3(.2126,.7152,.0722));
  lit*=min(1.,1.15*lumSky/max(lumLit,1e-4));
  vec3 ambient=mix(lit,vec3(dot(lit,vec3(.2126,.7152,.0722))),.68*veil)*(1.-cloudAmbientCut);
  // A shaded patch under broken cloud still sees the lit sides of
  // nearby clouds. The diffuse contribution falls off under a full deck.
  float edges=(1.-cover)*(1.-smoothstep(.56,.94,cloudGlobalCover));
  return ambient+sunColor*(.13*edges*max(0.,sunDir.y));
}

/**
 * Direct sun shadow from terrain or trees. Cloud transmission is applied separately.
 */
float sunShadow(float shadow){return shadow*sunRise();}

/**
 * Density the sun's beam meets at a point inside the low/vertical cloud volume: uses the exact same
 * cloudBody as primary rays so every cloud casts a matching shadow directly onto terrain and water.
 */
float cloudShadowDensity(vec3 p,float altKm,float fp){
  vec3 ecefHere=pointEcef(p);
  LowBodySample body=cloudBody(p,ecefHere,altKm,fp);
  // Integrate the resolved body at the footprint of the weather map.
  return sat(remap(body.density,.12,.88,0.,1.))*body.extScale;
}

/**
 * Share of the sun's beam the three cloud bands let through to world point p (1 = sunlit, ~0.025 = deep storm shade).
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
  d*=remaining/float(samples);
  float column=d*3.1/max(.27,slope);
  return vis*mix(.025,1.,exp(-column));
}
`;

/** Red stores direct sun transmission. Green stores the rain reaching the surface. */
export const BAKE_CLOUD_SHADOW = /* glsl */ `
float rainColumn(vec2 xz,float floorKm){
  if(max(cloudNs.x,cloudCb.x)<=.004)return 0.;
  float peak=0.;
  for(int i=0;i<4;i++){
    vec4 layer=i<2?cloudNs:cloudCb;
    if(layer.x<=.004)continue;
    float height=layer.y+layer.z*(i%2==0?.18:.36);
    if(height<=floorKm)continue;
    vec2 above=xz-rainDrift()*(height-floorKm);
    vec3 p=vec3(above.x,height-earthDrop(length(above)),above.y);
    LowBodySample body=cloudBody(p,pointEcef(p),height,CLOUD_SHADOW_FOOTPRINT_KM);
    peak=max(peak,body.precipitation);
  }
  return smoothstep(.13,.96,peak)*(1.-.6*aridity);
}

void main(){
  vec2 xz=(gl_FragCoord.xy/resolution-.5)*tileSize;
  float floorKm=max(baseHeight(xz),waterAt(xz));
  float y=floorKm-earthDrop(length(xz));
  float transmission=cloudTransmittance(vec3(xz.x,y,xz.y),32);
  frag=vec4(transmission,rainColumn(xz,floorKm),0.,1.);
}
`;
