/**
 * Gradient noise fixed to the Earth, in 3D ECEF coordinates. Relief made from it stays in place when the baked patch
 * moves. Needs COMMON before it.
 */
export const WORLD_NOISE = /* glsl */ `
uniform vec3 earthEast, earthUp, earthNorth;
uniform vec3 worldTileCell, worldTileFrac;
uniform vec2 texSize;
uniform uint seed;
uniform float tileSize, noiseTileSize;
// 1 bakes the wide map of the region around the view, 0 the patch in which the camera flies.
uniform float regional;

const float EARTH_RADIUS_KM=6371.;
/** Brings gradient noise to about -1..1. */
const float NOISE_GAIN=1.65;

vec3 earthDirAt(vec2 relKm){
  float r2=dot(relKm,relKm);
  float upKm=sqrt(max(EARTH_RADIUS_KM*EARTH_RADIUS_KM-r2,1.));
  return (relKm.x*earthEast+upKm*earthUp+relKm.y*earthNorth)/EARTH_RADIUS_KM;
}

vec3 worldDeltaTile(vec2 relKm){
  float r2=dot(relKm,relKm);
  float radialDrop=-r2/(EARTH_RADIUS_KM+sqrt(max(EARTH_RADIUS_KM*EARTH_RADIUS_KM-r2,1.)));
  return (relKm.x*earthEast+relKm.y*earthNorth+radialDrop*earthUp)/noiseTileSize;
}

vec2 relKmOf(vec2 uv){
  return (regional>.5?uv-.5:fract(uv+.5)-.5)*tileSize;
}

vec3 latticeGrad3(ivec3 c,uint salt){
  vec3 h=hashCell(c,salt)*2.-1.;
  return h*inversesqrt(max(dot(h,h),1e-4));
}

/** World-fixed 3D gradient noise with analytic 3D derivatives (value, dx, dy, dz). */
vec4 gradientNoise3D(ivec3 c,vec3 f,uint salt){
  vec3 u=f*f*f*(f*(f*6.-15.)+10.);
  vec3 du=30.*f*f*(f*(f-2.)+1.);
  vec3 g000=latticeGrad3(c+ivec3(0,0,0),salt);
  vec3 g100=latticeGrad3(c+ivec3(1,0,0),salt);
  vec3 g010=latticeGrad3(c+ivec3(0,1,0),salt);
  vec3 g110=latticeGrad3(c+ivec3(1,1,0),salt);
  vec3 g001=latticeGrad3(c+ivec3(0,0,1),salt);
  vec3 g101=latticeGrad3(c+ivec3(1,0,1),salt);
  vec3 g011=latticeGrad3(c+ivec3(0,1,1),salt);
  vec3 g111=latticeGrad3(c+ivec3(1,1,1),salt);
  float v000=dot(g000,f-vec3(0,0,0));
  float v100=dot(g100,f-vec3(1,0,0));
  float v010=dot(g010,f-vec3(0,1,0));
  float v110=dot(g110,f-vec3(1,1,0));
  float v001=dot(g001,f-vec3(0,0,1));
  float v101=dot(g101,f-vec3(1,0,1));
  float v011=dot(g011,f-vec3(0,1,1));
  float v111=dot(g111,f-vec3(1,1,1));
  float k0=v000;
  float k1=v100-v000;
  float k2=v010-v000;
  float k3=v001-v000;
  float k4=v000-v100-v010+v110;
  float k5=v000-v010-v001+v011;
  float k6=v000-v001-v100+v101;
  float k7=-v000+v100+v010-v110+v001-v101-v011+v111;
  float val=k0+k1*u.x+k2*u.y+k3*u.z+k4*u.x*u.y+k5*u.y*u.z+k6*u.z*u.x+k7*u.x*u.y*u.z;
  vec3 gLerp=g000+(g100-g000)*u.x+(g010-g000)*u.y+(g001-g000)*u.z
    +(g000-g100-g010+g110)*u.x*u.y+(g000-g010-g001+g011)*u.y*u.z
    +(g000-g001-g100+g101)*u.z*u.x+(-g000+g100+g010-g110+g001-g101-g011+g111)*u.x*u.y*u.z;
  vec3 grad=gLerp+du*vec3(
    k1+k4*u.y+k6*u.z+k7*u.y*u.z,
    k2+k5*u.z+k4*u.x+k7*u.z*u.x,
    k3+k6*u.x+k5*u.y+k7*u.x*u.y
  );
  return vec4(val,grad);
}

vec4 sampleGrad3(ivec3 baseTile,vec3 fracTile,int cells,vec3 shift,uint salt){
  vec3 p=fracTile*float(cells)+shift;
  ivec3 c=baseTile*cells+ivec3(floor(p));
  return gradientNoise3D(c,fract(p),salt);
}

/** Value of the noise with the given cells per tile, about -1..1. */
float worldNoise(ivec3 tile,vec3 p,int cells,uint salt){
  return sampleGrad3(tile,p,cells,vec3(salt%17u,salt%29u,salt%23u),seed+salt).x*NOISE_GAIN;
}

/** Whether a grid with this many texels per edge can hold noise with the given cells per tile. */
bool gridHolds(int cells,float texelsPerCell){
  return float(cells)*(tileSize/noiseTileSize)*texelsPerCell<=texSize.x;
}
`;
