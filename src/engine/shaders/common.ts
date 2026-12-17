/** Precision, constants and integer hashing shared by every pass. */
export const COMMON = /* glsl */ `
precision highp float;
precision highp int;
precision highp sampler2D;
precision highp sampler3D;

const float PI=3.14159265359;
const float TAU=6.28318530718;

float sat(float x){return clamp(x,0.,1.);}
float remap(float x,float a,float b,float c,float d){return c+(x-a)*(d-c)/(b-a);}

uvec3 pcg3d(uvec3 v){
  v=v*1664525u+1013904223u;
  v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y;
  v^=v>>16u;
  v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y;
  return v;
}
vec3 hashCell(ivec3 cell,uint salt){
  return vec3(pcg3d(uvec3(cell)^uvec3(salt,salt*747796405u,salt*2891336453u)))*(1./4294967295.);
}
// GLSL ES leaves % undefined for negative operands, so wrap through floor.
ivec2 wrapCell(ivec2 cell,int period){return cell-period*ivec2(floor(vec2(cell)/float(period)));}
ivec3 wrapCell(ivec3 cell,int period){return cell-period*ivec3(floor(vec3(cell)/float(period)));}
`;

/**
 * Cubic B-spline filtering from four bilinear taps (needs linear filtering), at mip level `lod` when the texture has one.
 * Smooth (C2) between texels, so heightfields show no facets or creases.
 */
export const CUBIC_SAMPLE = /* glsl */ `
vec4 cubicSampleLod(sampler2D tex,vec2 uv,int lod){
  vec2 size=vec2(textureSize(tex,lod));
  float level=float(lod);
  vec2 st=uv*size-.5;
  vec2 i=floor(st),f=st-i;
  vec2 f2=f*f,f3=f2*f;
  vec2 w0=(1.-3.*f+3.*f2-f3)/6.,w1=(4.-6.*f2+3.*f3)/6.;
  vec2 w2=(1.+3.*f+3.*f2-3.*f3)/6.,w3=f3/6.;
  vec2 g0=w0+w1,g1=w2+w3;
  vec2 c0=(i-.5+w1/g0)/size,c1=(i+1.5+w3/g1)/size;
  return g0.y*(g0.x*textureLod(tex,c0,level)+g1.x*textureLod(tex,vec2(c1.x,c0.y),level))
    +g1.y*(g0.x*textureLod(tex,vec2(c0.x,c1.y),level)+g1.x*textureLod(tex,c1,level));
}
vec4 cubicSample(sampler2D tex,vec2 uv){return cubicSampleLod(tex,uv,0);}
`;

/** Tileable gradient noise with analytic derivatives (value, d/dx, d/dy). */
export const PERIODIC_NOISE = /* glsl */ `
vec2 latticeGradient(ivec2 cell,int period,uint salt){
  float angle=hashCell(ivec3(wrapCell(cell,period),17),salt).x*TAU;
  return vec2(cos(angle),sin(angle));
}
vec3 gradientNoise(vec2 x,int period,uint salt){
  vec2 i=floor(x),f=x-i;
  ivec2 c=ivec2(i);
  vec2 u=f*f*f*(f*(f*6.-15.)+10.);
  vec2 du=30.*f*f*(f*(f-2.)+1.);
  vec2 ga=latticeGradient(c,period,salt);
  vec2 gb=latticeGradient(c+ivec2(1,0),period,salt);
  vec2 gc=latticeGradient(c+ivec2(0,1),period,salt);
  vec2 gd=latticeGradient(c+ivec2(1,1),period,salt);
  float va=dot(ga,f),vb=dot(gb,f-vec2(1,0)),vc=dot(gc,f-vec2(0,1)),vd=dot(gd,f-vec2(1,1));
  float k=va-vb-vc+vd;
  return vec3(va+u.x*(vb-va)+u.y*(vc-va)+u.x*u.y*k,
    ga+u.x*(gb-ga)+u.y*(gc-ga)+u.x*u.y*(ga-gb-gc+gd)+du*(u.yx*k+vec2(vb,vc)-va));
}
`;

/**
 * RGBA8 accumulation, for GPUs that cannot draw into float textures. Light is stored as its fourth
 * root, so 256 steps cover 0 to 64 with an error of a few percent, and it is rounded at random
 * (not to the nearest step) so the running average keeps converging instead of stalling.
 */
export const ACCUMULATION_CODEC = /* glsl */ `
uniform float accumQuantized;
const float ACCUM_RANGE=64.;
vec3 packAccum(vec3 light,vec3 dither){return floor(pow(clamp(light/ACCUM_RANGE,0.,1.),vec3(.25))*255.+dither)/255.;}
vec3 unpackAccum(vec3 stored){vec3 square=stored*stored;return square*square*ACCUM_RANGE;}
vec3 accumulated(vec3 stored){return accumQuantized>0.?unpackAccum(stored):stored;}
`;
