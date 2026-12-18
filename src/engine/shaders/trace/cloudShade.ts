/** Overcast skylight and the shade the clouds cast on the ground. */
export const CLOUD_SHADE = /* glsl */ `
/**
 * Skylight on a surface. Cloud over the sun only takes the beam away, so the ambient light stays as it
 * is; but under a sky that is cloud nearly everywhere the whole overcast dome is the light, brighter
 * than the clear sky's zenith-weighted skylight, softer and less coloured. That keeps the ground in the
 * same air as the cloud above it. Never more than twice the clear skylight, so shade stays shade.
 */
vec3 overcastSky(float cover){
  float veil=max(max(.25*(1.-cover),.9*smoothstep(.5,.85,cloudCoverage)),.9*cloudMid.y);
  vec3 lit=mix(skyLight,skyLight*.3+horizon*1.35,veil);
  float lumLit=dot(lit,vec3(.2126,.7152,.0722)),lumSky=dot(skyLight,vec3(.2126,.7152,.0722));
  lit*=min(1.,2.*lumSky/max(lumLit,1e-4));
  return mix(lit,vec3(dot(lit,vec3(.2126,.7152,.0722))),.7*veil)*(1.-cloudAmbientCut);
}

/**
 * A shadow that comes from the terrain or the trees, as the sun makes it. Under a thick sheet of cloud the light
 * comes from the whole sky, so the shadows lose their edge: they fade to no shadow, and the dimmer beam is
 * all that is left of the sun.
 */
float sunShadow(float shadow){return mix(shadow,1.,cloudSunDiffusion);}

/**
 * Density the sun's beam meets at a point: the coarse body, its edges bitten by the billows. A lobe's rim then
 * casts a ragged shadow, so ground and fog are dappled instead of lit through smooth blobs.
 */
float cloudShadowDensity(vec3 p){
  vec3 q=cloudSpace(p);
  vec2 body=cloudBody(q,CLOUD_SHADOW_FOOTPRINT_KM);
  if(body.x<=0.)return 0.;
  vec4 b=ditheredNoise(q+vec3(0,-body.y*.3+cloudEvolve*2.5,0),CLOUD_BILLOW_KM*cloudSize(),CLOUD_SHADOW_FOOTPRINT_KM);
  float billow=b.g*.625+b.b*.25+b.a*.125;
  float edge=1.-smoothstep(0.,.6,body.x);
  float eroded=body.x-CLOUD_EDGE_ERODE*edge*sat((.62-billow)*2.5)*(1.-.4*cloudLayer);
  return sat(remap(eroded,.18,.9,0.,1.));
}

/**
 * Share of the sun's beam the clouds let through to a point (1 = unshaded): the veils of the dome, then the low layer. Most cloud is low and flat-topped, so one sample at the middle of the
 * layer finds only the tall towers and the rest of the sky casts no shadow; the beam is sampled at four heights
 * through the layer instead, which also softens the edge of each shadow the way the slant path does.
 */
float cloudShadow(vec3 p){
  if(sunDir.y<=.01)return 1.;
  // Veils in the dome: a sun the cirrostratus only dims still casts sharp shadows, one behind altostratus hardly any.
  float veils=exp(-sunVeilDepth());
  if(cloudCoverage<=.001)return veils;
  float thick=cloudTop-cloudBase;
  float d=0.;
  for(int i=0;i<4;i++){
    float y=cloudBase+thick*(i==0?.07:i==1?.2:i==2?.42:.75);
    float t=(y-p.y)/sunDir.y;
    if(t>0.)d+=cloudShadowDensity(p+sunDir*t);
  }
  return veils*mix(.08,1.,exp(-d*2.4*cloudDensity));
}
`;
