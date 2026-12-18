/** Per-sample jitter state, the phase function and the noise lookups. */
export const NOISE = /* glsl */ `
float pixelAngle;
// Random per pixel and sample, so that stepped marches and trilinear creases
// average out across the accumulated samples: a [0,1) offset for the grass
// slices, a sub-voxel shift for cloud noise and a [0,1) light-march start.
float jitterGlobal;
vec3 voxelDither;
float lightJitter;

float hg(float mu,float g){float d=1.+g*g-2.*g*mu;return (1.-g*g)/(d*sqrt(d));}
float cloudStep(float t,float scale){return max(CLOUD_MIN_STEP,t*CLOUD_STEP_GROWTH)*scale;}

/**
 * Noise lattice coordinates (in tiles) for a ground point. One tileable volume is read at every scale, so a
 * plain xz/tile repeats exactly every tile along both axes. Each layer is turned by its own angle, so layers
 * do not share axes, and the plan is domain-warped by two sines at unrelated wavelengths (about 10 and 12 tiles)
 * whose amplitude is most of a tile: a copy one tile over is shifted half a tile, so no blob lines up with its
 * twin. The warp's Jacobian stays above .7, so the noise is stretched at most about half, never folded.
 * Phases depend on the layer only, so two reads of one tile and layer still agree.
 */
vec2 lattice(vec2 xz,float tileKm,float layer){
  float a=layer*8.17+.6;
  vec2 u=mat2(cos(a),sin(a),-sin(a),cos(a))*xz/tileKm;
  vec2 ph=vec2(layer*23.1+1.7,layer*37.3+4.1);
  return u+.85*vec2(sin(u.y*.61+ph.x),sin(u.x*.53+ph.y));
}
vec4 planarNoise(vec2 xz,float tileKm,float layer,float footprint){
  return textureLod(noiseTex,vec3(xz/tileKm,layer),log2(max(footprint*VOLUME_TEXELS/tileKm,1.)));
}
/** Planar noise for what is seen close up and repeats in view, turned and warped. Landmarks (woods, weather, lakes) keep planarNoise, so a shared scene keeps its layout. */
vec4 detailNoise(vec2 xz,float tileKm,float layer,float footprint){
  return textureLod(noiseTex,vec3(lattice(xz,tileKm,layer),layer),log2(max(footprint*VOLUME_TEXELS/tileKm,1.)));
}
/** Volume noise for rock, scree and snow: turned and warped like the planar layers, so cliffs show no lattice either. */
vec4 solidNoise(vec3 p,float tileKm,float footprint){
  float a=tileKm*173.+.9;
  vec3 q=vec3(cos(a)*p.x+sin(a)*p.z,p.y,-sin(a)*p.x+cos(a)*p.z)/tileKm;
  q+=.8*vec3(sin(q.y*.57+a),sin(q.z*.49+a*2.),sin(q.x*.67+a*3.));
  return textureLod(noiseTex,q,log2(max(footprint*VOLUME_TEXELS/tileKm,1.)));
}
vec4 volumeNoise(vec3 p,float tileKm,float footprint){
  return textureLod(noiseTex,p/tileKm,log2(max(footprint*VOLUME_TEXELS/tileKm,1.)));
}
/**
 * Volume noise shifted by up to a voxel, differently for every sample: the
 * accumulated average blurs the creases of trilinear filtering, which a flat
 * cloud base seen edge-on would otherwise show as fine ripples.
 */
vec4 ditheredNoise(vec3 p,float tileKm,float footprint){
  return volumeNoise(p+voxelDither*(tileKm/VOLUME_TEXELS),tileKm,footprint);
}
`;
