import { BLOCK_SIZE } from "../refinement";
import {
  LOCAL_CYLINDER_EXIT,
  PIXEL_NOISE,
  PIXEL_RAY,
  REFLECTION_SPREAD,
  REFLECTION_WEIGHTS,
  SAMPLE_AVERAGE,
  SAMPLE_STATISTICS,
  SUN_GLARE,
} from "./framePieces";

/**
 * The passes that draw what `renderView` draws in one shader. In the order of drawing: what the ray hits on the
 * baked land, the light of ground and of water there, the planet beyond, the air with its clouds, and the ray that a
 * surface mirrors. All but the last run again for that ray, before the picture puts the results together.
 */
export const SPLIT_PASSES = ["hit", "ground", "water", "globe", "air", "mirror", "picture"] as const;
export type SplitPass = (typeof SPLIT_PASSES)[number];

/**
 * What the passes hand to each other per pixel, packed into whole numbers so that distances keep all their digits.
 * For WebGL each pass writes a single texture: for more than one, Direct3D compiles the shader again at the first draw
 * and stops the page meanwhile.
 */
const PIXEL_STORE = /* glsl */ `
precision highp usampler2D;
uniform usampler2D hitTex, landTex, globeTex, airTex, mirrorTex, mirrorAirTex;
uniform bool adaptive, isMirrorPass;
// Where in the picture the lower left pixel of these textures lies: they may cover only the part being drawn.
uniform vec2 layerOrigin;

const float MOST_LIGHT=60000.;
uvec2 packLight(vec4 v){v=min(v,vec4(MOST_LIGHT));return uvec2(packHalf2x16(v.xy),packHalf2x16(v.zw));}
vec4 unpackLight(uvec2 v){return vec4(unpackHalf2x16(v.x),unpackHalf2x16(v.y));}

/** A light in 32 bits: nine for each colour and five for the exponent that they share. */
uint packSmallLight(vec3 v){
  v=clamp(v,vec3(0),vec3(MOST_LIGHT));
  float exponent=clamp(ceil(log2(max(max(v.r,v.g),max(v.b,.00005)))),-15.,16.);
  uvec3 c=uvec3(v*exp2(-exponent)*511.+.5);
  return c.r|c.g<<9|c.b<<18|uint(exponent+15.)<<27;
}
vec3 unpackSmallLight(uint v){
  return vec3(v&511u,v>>9&511u,v>>18&511u)/511.*exp2(float(v>>27)-15.);
}
/** A number from 0 to 1 as a whole one from 0 to most, and back. */
uint packShare(float v,float most){return uint(sat(v)*most+.5);}
float unpackShare(uint v,uint most){return float(v&most)/float(most);}

/** A unit vector as a point on an unfolded octahedron. */
vec2 foldDirection(vec3 n){
  n/=abs(n.x)+abs(n.y)+abs(n.z);
  vec2 folded=(1.-abs(n.zx))*vec2(n.x>=0.?1.:-1.,n.z>=0.?1.:-1.);
  return n.y>=0.?n.xz:folded;
}
uint packDirection(vec3 n){return packSnorm2x16(foldDirection(n));}
vec3 unfoldDirection(vec2 e){
  vec3 n=vec3(e.x,1.-abs(e.x)-abs(e.y),e.y);
  if(n.y<0.)n.xz=(1.-abs(n.zx))*vec2(n.x>=0.?1.:-1.,n.z>=0.?1.:-1.);
  return normalize(n);
}
vec3 unpackDirection(uint stored){return unfoldDirection(unpackSnorm2x16(stored));}

/** Where a ray meets the baked land: the distance of the ground, or the negative one of water, or 0 for neither. */
struct LandHit{float distance;PlantProbe plants;vec3 spray;float sprayOpacity;};
const uint MATERIALS=15u,STRUCK=16u;
/** A plant that the ray ends on hands over its normal and depth in the crown; one nearby only how near it is. */
uvec4 packHit(LandHit hit){
  PlantProbe plants=hit.plants;
  uint plant=packHalf2x16(vec2(min(plants.hit.x,1e3),0.));
  if(plants.struck){
    vec2 normal=foldDirection(plants.normal)*.5+.5;
    plant=packShare(normal.x,4095.)|packShare(normal.y,4095.)<<12|packShare(plants.hit.z,255.)<<24;
  }
  uint rest=uint(plants.hit.y+.5)|(plants.struck?STRUCK:0u)|packShare(plants.shade,255.)<<5|packShare(hit.sprayOpacity,255.)<<13|packShare(plants.hit.w,2047.)<<21;
  return uvec4(floatBitsToUint(hit.distance),plant,packSmallLight(hit.spray),rest);
}
float hitDistanceAt(ivec2 pixel){return uintBitsToFloat(texelFetch(hitTex,pixel,0).x);}
vec4 sprayAt(ivec2 pixel){
  uvec4 stored=texelFetch(hitTex,pixel,0);
  return vec4(unpackSmallLight(stored.z),unpackShare(stored.w>>13,255u));
}
PlantProbe plantsAt(ivec2 pixel){
  uvec4 stored=texelFetch(hitTex,pixel,0);
  float material=float(stored.w&MATERIALS);
  float shade=unpackShare(stored.w>>5,255u);
  float tone=unpackShare(stored.w>>21,2047u);
  if((stored.w&STRUCK)==0u)return PlantProbe(false,vec4(unpackHalf2x16(stored.y).x,material,0.,tone),vec3(0,1,0),shade,0.,0.);
  vec3 normal=unfoldDirection(vec2(unpackShare(stored.y,4095u),unpackShare(stored.y>>12,4095u))*2.-1.);
  return PlantProbe(true,vec4(0.,material,unpackShare(stored.y>>24,255u),tone),normal,shade,0.,0.);
}

/** Light of the land and what it mirrors. Land mirrors all colours alike, so one number holds the weight. */
uvec4 packLand(vec3 color,Reflection ray){
  return uvec4(packLight(vec4(color,ray.cone)),packHalf2x16(vec2(ray.weight.g,0.)),packDirection(ray.direction));
}
vec3 landColorAt(ivec2 pixel){return unpackLight(texelFetch(landTex,pixel,0).xy).rgb;}
Reflection landRayAt(ivec2 pixel){
  uvec4 stored=texelFetch(landTex,pixel,0);
  return Reflection(unpackDirection(stored.w),vec3(unpackHalf2x16(stored.z).x),unpackHalf2x16(stored.y).y);
}
/** The ray that a pixel's surface mirrors, and where on the camera ray it starts. */
struct Mirror{float distance;Reflection ray;};
Mirror mirrorAt(ivec2 pixel){
  uvec4 stored=texelFetch(mirrorTex,pixel,0);
  vec4 weight=unpackLight(stored.zw);
  return Mirror(uintBitsToFloat(stored.x),Reflection(unpackDirection(stored.y),weight.rgb,weight.a));
}
const float LEAST_MIRRORED=.001;
bool isMirrored(vec3 weight){return max(weight.r,max(weight.g,weight.b))>=LEAST_MIRRORED;}

#ifdef SAMPLE_STATS
${SAMPLE_STATISTICS}/** Whether the average of this pixel has settled, so that this sample leaves it alone. */
bool isSettled(ivec2 pixel){
  return adaptive&&blend>0.&&texelFetch(statsTex,pixel,0).y>=ADAPTIVE_SAMPLES&&isAverageSettled(pixel);
}
#else
uniform sampler2D refinementTex;
bool isSettled(ivec2 pixel){return adaptive&&texelFetch(refinementTex,pixel/${BLOCK_SIZE},0).r<.5;}
#endif
`;

/** Finds the ray of this pass: the camera's, or the mirrored one. Leaves the pixel where there is none. */
const beginPass = (leave: string) => /* glsl */ `
  ivec2 localPixel=ivec2(gl_FragCoord.xy);
  ivec2 pixel=ivec2(tileOrigin)+localPixel;
  ${leave}
  if(isSettled(localPixel+ivec2(layerOrigin)))return;
${PIXEL_RAY}
  vec3 ro=eye;
  float cone=0.;
  if(isMirrorPass){
    Mirror mirror=mirrorAt(localPixel);
    if(!isMirrored(mirror.ray.weight*reflectionTraced(mirror.ray)))return;
    ro=eye+rd*mirror.distance+vec3(0.,max(.00008,pixelAngle*mirror.distance*.28),0.);
    rd=mirror.ray.direction;
    cone=mirror.ray.cone;
  }
  bool secondary=cone>0.;
`;

const HIT = /* glsl */ `
layout(location=0) out uvec4 hitOut;

void main(){
  ${beginPass("hitOut=uvec4(0);")}
  bool fine=quality>=3&&waterDetail>.7;
  float tWater=secondary?1e9:waterDistance(ro,rd);
  float tExit=localCylinderExit(ro,rd,LOCAL_PATCH_LIMIT_KM);
  float tLocalMax=min(MAX_DIST,tExit>0.?tExit+.05:MAX_DIST);
  tLocalMax=min(tLocalMax,max(WAVE_LIMIT_KM,tWater+.002));
  int steps=marchSteps(fine);
  PlantProbe plants;
  bool wet;
  float tHit=traceTerrain(ro,rd,tLocalMax,steps,cone,plants,wet);
  if(tHit>0.&&wet){tWater=tHit;tHit=-1.;}
  if(length((ro+rd*tHit).xz)>LOCAL_PATCH_LIMIT_KM)tHit=-1.;
  bool onWater=tHit<=0.&&tWater<MAX_DIST&&length((ro+rd*tWater).xz)<=LOCAL_PATCH_LIMIT_KM;

  LandHit hit=LandHit(tHit>0.?tHit:onWater?-tWater:0.,plants,vec3(0),0.);
  vec4 spray=secondary?vec4(0,0,0,1):seaSpray(ro,rd,hit.distance==0.?MAX_DIST:abs(hit.distance),jitter);
  if(spray.a<1.)hit=LandHit(hit.distance,plants,spray.rgb/(1.-spray.a),1.-spray.a);
  hitOut=packHit(hit);
}
`;

const GROUND_LIGHT = /* glsl */ `
layout(location=0) out uvec4 landOut;

void main(){
  ${beginPass("landOut=uvec4(0);")}
  float t=hitDistanceAt(localPixel);
  if(t<=0.)return;
  vec3 p=ro+rd*t;
  float radius=length(p.xz);
  Reflection ray;
  vec3 color=shadeTerrain(vec3(p.x,p.y+earthDrop(radius),p.z),rd,t,true,plantsAt(localPixel),ray);
  ray.weight*=1.-smoothstep(LOCAL_PATCH_BLEND_KM,LOCAL_PATCH_LIMIT_KM,radius);
  landOut=packLand(color,ray);
}
`;

/** Draws over the ground pass, only where there is water. */
const WATER_LIGHT = /* glsl */ `
layout(location=0) out uvec4 landOut;

void main(){
  if(hitDistanceAt(ivec2(gl_FragCoord.xy))>=0.)discard;
  ${beginPass("landOut=uvec4(0);")}
  float t=-hitDistanceAt(localPixel);
  vec3 p=ro+rd*t;
  Reflection ray;
  vec3 color=shadeWater(p,rd,t,plantsAt(localPixel).shade,ray);
  float edgeBlend=smoothstep(LOCAL_PATCH_BLEND_KM,LOCAL_PATCH_LIMIT_KM,length(p.xz));
  if(edgeBlend>.01){
    float orbitalShare=smoothstep(8.,32.,cameraAltitudeKm);
    vec3 ambient=mix(skyLight*.75+bounce*.35,skyLight*.26,orbitalShare);
    vec3 farColor=distantWater(normalize(p-EARTH_CENTER),rd,max(waterAt(p.xz)-baseHeight(p.xz),.02),1.,orbitalSunColor(),ambient,orbitalShare,1.-isOcean);
    ray.weight*=1.-edgeBlend;
    color=mix(color,farColor,edgeBlend);
  }
  landOut=packLand(color,ray);
}
`;

const GLOBE_BEYOND = /* glsl */ `
/** Light of the surface and its distance, which is negative on the planet beyond the baked land, and 0 for open sky. */
layout(location=0) out uvec4 globeOut;

void main(){
  ${beginPass("globeOut=uvec4(0);")}
  float onLand=hitDistanceAt(localPixel);
  vec3 color=landColorAt(localPixel);
  float t=abs(onLand);
  float share=1.;
  if(t==0.){
    t=intersectGlobe(ro,rd,localCylinderExit(ro,rd,LOCAL_PATCH_LIMIT_KM));
    if(t<=0.)return;
  }else{
    share=onLand>0.?smoothstep(LOCAL_PATCH_BLEND_KM,LOCAL_PATCH_LIMIT_KM,length((ro+rd*t).xz)):0.;
  }
  if(share>.01)color=mix(color,shadeLocalGlobeHit(ro+rd*t,rd,t),share);
  globeOut=uvec4(packLight(vec4(color,0.)),floatBitsToUint(onLand==0.?-t:t),0u);
}
`;

const AIR = /* glsl */ `
/** Light, with the share of open sky, and how much of a surface's reflection reaches the eye. */
layout(location=0) out uvec4 airOut;
/** A far part of the planet has at most the air of this distance (km) in front of it. */
const float MOST_AIR_KM=320.;
#ifdef VIEW_DISTANCE
/** What the ray shows, in the order of a pixel's statistics: shares of water and rain, distance (km), sunlit drops. */
layout(location=1) out vec4 viewOut;
#endif

void main(){
  ${beginPass(`airOut=uvec4(0);
#ifdef VIEW_DISTANCE
  viewOut=vec4(0);
#endif`)}
  uvec4 surface=texelFetch(globeTex,localPixel,0);
  vec4 spray=sprayAt(localPixel);
  float reached=uintBitsToFloat(surface.z);
  float open=reached==0.?1.:0.;
  float tCloudEnd=open>0.?1e9:abs(reached);
  float tEnd=open>0.?MAX_DIST:reached<0.?min(-reached,MOST_AIR_KM):reached;

  vec3 air;
  vec3 color=skyRadiance(rd,pixelAngle,air);
  vec3 through=vec3(1);
  if(open==0.){
    AirLayer path=airBetween(ro,rd,tEnd,air);
    color=unpackLight(surface.xy).rgb*path.transmit+path.glow;
    through=path.transmit;
  }

  bool fine=quality>=3&&waterDetail>.7;
  float stepScale=quality==0?2.4:quality==1?1.65:quality==2?1.15:fine?.75:1.3;
  float cloudSunSeen=1.;
#ifdef VIEW_DISTANCE
  if(secondary)stepScale*=REFLECTED_CLOUD_STRIDE;
#endif
  vec4 cloud=evaluateAllClouds(ro,rd,tCloudEnd,air,jitter,stepScale,max(cone,pixelAngle),cloudSunSeen);
  bool aboveAllClouds=pointAltitudeKm(ro)>max(cloudShellTop,maxHeight)+.4&&cloudShellBase>maxHeight+.15;
  if(aboveAllClouds&&cloud.a<=CLOUD_OPAQUE){
    airOut=uvec4(packLight(vec4(cloud.rgb,0.)),0u,0u);
#ifdef VIEW_DISTANCE
    viewOut=vec4(0.,0.,cloudDistance,0.);
#endif
    return;
  }
#ifdef VIEW_DISTANCE
  float water=hitDistanceAt(localPixel)<0.?through.g*cloud.a:0.;
#endif
  color=color*cloud.a+cloud.rgb;
  through*=cloud.a;
  if(open>0.&&!secondary)color+=solarDisc(rd,cloudSunSeen);
${SUN_GLARE}
  vec4 rain=rainVolume(ro,rd,cloud.a<CLOUD_SHOWS?min(tEnd,cloudDistance):tEnd,max(cone,pixelAngle),jitter);
  color=color*rain.a+rain.rgb;
  color=mix(color,spray.rgb,spray.a);
  through*=rain.a*(1.-spray.a);
  open*=rain.a;
  float fogDepthKm;
  vec4 mist=traceFog(ro,rd,min(tEnd,MAX_DIST),air,fogDepthKm);
  if(mist.a<1.)color=color*mist.a+hazedVolume(mist,ro,rd,fogDepthKm,air);
  through*=mist.a;
  airOut=uvec4(packLight(vec4(color,open*cloudSunSeen*mist.a)),packLight(vec4(through,0.)));
#ifdef VIEW_DISTANCE
  vec3 effects=vec3(water*rain.a,1.-rain.a,sunlitRain)*(1.-spray.a)*mist.a;
  viewOut=vec4(effects.xy,cloud.a<CLOUD_SHOWS?min(tEnd,cloudDistance):tEnd,effects.z);
#endif
}
`;

const MIRROR = /* glsl */ `
layout(location=0) out uvec4 mirrorOut;

void main(){
  ${beginPass("mirrorOut=uvec4(0);")}
  float onLand=hitDistanceAt(localPixel);
  Reflection ray=landRayAt(localPixel);
  ray.weight*=unpackLight(texelFetch(airTex,localPixel,0).zw).rgb;
  if(onLand==0.||!isMirrored(ray.weight))return;
  cone=ray.cone;
  vec3 direction=ray.direction;
${REFLECTION_SPREAD}
  mirrorOut=uvec4(floatBitsToUint(abs(onLand)),packDirection(direction),packLight(vec4(ray.weight,cone)));
}
`;

const PICTURE = /* glsl */ `
/** The planet as its own shader has drawn it, for views between the land and space. */
uniform sampler2D planetTex;
layout(location=0) out vec4 frag;
#ifdef SAMPLE_STATS
uniform sampler2D viewTex;
layout(location=1) out vec4 stats;
#endif

vec4 landView(ivec2 layerPixel){
  vec4 view=unpackLight(texelFetch(airTex,layerPixel,0).xy);
  Reflection ray=mirrorAt(layerPixel).ray;
  if(!isMirrored(ray.weight))return view;
  float traced=reflectionTraced(ray);
  view.rgb+=ray.weight*(1.-traced)*untracedReflection(ray.direction);
  view.rgb+=ray.weight*traced*unpackLight(texelFetch(mirrorAirTex,layerPixel,0).xy).rgb;
  return view;
}

void main(){
  ivec2 localPixel=ivec2(gl_FragCoord.xy);
  ivec2 layerPixel=localPixel-ivec2(layerOrigin);
  vec4 previous=texelFetch(history,localPixel,0);
  if(isSettled(localPixel)){
    frag=previous;
#ifdef SAMPLE_STATS
    stats=texelFetch(statsTex,localPixel,0);
#endif
    return;
  }
  float globeBlend=orbitalBlend();
  vec4 result=globeBlend<1.?landView(layerPixel):vec4(0);
  if(globeBlend>0.)result=mix(result,texelFetch(planetTex,layerPixel,0),globeBlend);
  result.rgb=min(result.rgb,vec3(64.));
#ifdef SAMPLE_STATS
  vec4 known=blend>0.?texelFetch(statsTex,localPixel,0):vec4(0);
${SAMPLE_AVERAGE}  frag=average;
  vec4 view=texelFetch(viewTex,layerPixel,0)*vec2(1.-globeBlend,1).xxyx;
  stats=stillPicture?view:vec4(spread,count+1.,view.z,0.);
  if(movingPicture)stats=vec4(0,0,view.z,0);
  if(movingPicture&&isOcean>.5&&view.x>0.){
    vec2 uv=(2.*(tileOrigin+gl_FragCoord.xy+subpixel)-fullResolution)/fullResolution.y;
    vec3 rd=normalize(camForward+tanHalfFov*(uv.x*camRight+uv.y*camUp));
    stats.xyw=seaVelocity((eye+rd*view.z).xz).xzy;
  }
#else
  frag=mix(result,previous,blend);
#endif
}
`;

const PASSES: Readonly<Record<SplitPass, string>> = {
  hit: HIT,
  ground: GROUND_LIGHT,
  water: WATER_LIGHT,
  globe: GLOBE_BEYOND,
  air: AIR,
  mirror: MIRROR,
  picture: PICTURE,
};

/** The entry point of one pass, with what it shares with the others. */
export const splitFrame = (pass: SplitPass): string => /* glsl */ `
// ---------------------------------------------------------------- split frame
${LOCAL_CYLINDER_EXIT}
/** Transmittance below which a pixel shows the clouds rather than what is behind them. */
const float CLOUD_SHOWS=.6;
#ifdef VIEW_DISTANCE
/** Waves blur a reflected sky, so its clouds need fewer steps. */
const float REFLECTED_CLOUD_STRIDE=2.2;
#endif
${REFLECTION_WEIGHTS}
${PIXEL_NOISE}
${PIXEL_STORE}
${PASSES[pass]}`;
