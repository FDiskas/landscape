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

// Two oblique cuts through the volume have no common planar period.
// The long cut displaces the short one. Each has its own footprint.
vec4 irregularNoise(vec3 p,float footprint){
  float lod=log2(max(footprint*VOLUME_TEXELS,1.));
  vec3 q=CLOUD_ROT3*p;
  vec4 a=textureLod(noiseTex,q,max(0.,lod-.19));
  vec3 v=vec3(.707107*(q.x-q.z),.577350*(q.x+q.y+q.z),.408248*(q.x-2.*q.y+q.z));
  vec4 b=textureLod(noiseTex,v*1.847+.061*(a.gba-.48),lod+.88);
  vec4 mean=vec4(.795,.48,.48,.48);
  return clamp(mean+.84*(a-mean)+.53*(b-mean),0.,1.);
}

vec4 detailNoise(vec2 xz,float tileKm,float layer,float footprint){
  float a=layer*8.17+.6;
  vec2 u=mat2(cos(a),sin(a),-sin(a),cos(a))*xz/tileKm;
  return irregularNoise(vec3(u,layer*4.77),footprint/tileKm);
}
vec4 solidNoise(vec3 p,float tileKm,float footprint){
  float a=tileKm*173.+.9;
  vec3 q=vec3(cos(a)*p.x+sin(a)*p.z,p.y,-sin(a)*p.x+cos(a)*p.z)/tileKm;
  return irregularNoise(q,footprint/tileKm);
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
