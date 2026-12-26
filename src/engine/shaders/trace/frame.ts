import { BLOCK_SIZE } from "../refinement";
import { DRAFT_VIEW } from "./draftView";
import {
  LOCAL_CYLINDER_EXIT,
  PIXEL_NOISE,
  PIXEL_RAY,
  REFLECTION_SPREAD,
  REFLECTION_WEIGHTS,
  SPRAY_LIGHT,
  SUN_GLARE,
} from "./framePieces";

/** One view ray, blue noise and the program's entry point. */
export const FRAME = /* glsl */ `
// ---------------------------------------------------------------- frame
#ifndef PLANET_ONLY
${LOCAL_CYLINDER_EXIT}
/** Transmittance below which a pixel shows the clouds rather than what is behind them. */
const float CLOUD_SHOWS=.6;
#ifdef VIEW_DISTANCE
const float REFLECTED_CLOUD_STRIDE=2.2;
#endif
#endif
#ifdef VIEW_DISTANCE
/** Distance (km) of what the camera ray shows. */
float viewDistance=0.;
/** Shares (0 to 1) of water, of rain and of sunlit drops in what the camera ray shows: VR moves them and draws the bow. */
vec3 viewEffects=vec3(0);
const float ORBITAL_SKY_KM=4000.;
float planetDistance(vec3 ro,vec3 rd){
  vec2 sea=sphereHit(ro,rd,EARTH_CENTER,EARTH_RADIUS);
  return sea.x>0.&&sea.x<1e8?sea.x:ORBITAL_SKY_KM;
}
#endif

#ifdef PLANET_ONLY
vec4 renderView(vec3 ro,vec3 rd,float jitter){
#ifdef VIEW_DISTANCE
  viewDistance=planetDistance(ro,rd);
#endif
  return renderOrbitalView(ro,rd,jitter);
}
#else
#ifdef DRAFT
${DRAFT_VIEW}
#else

vec4 renderLocalView(vec3 ro,vec3 rd,float jitter,float cone,out Reflection ray,out float tEnd){
  bool secondary=cone>0.;
  ray=noReflection();
  vec3 air;
  vec3 color=skyRadiance(rd,pixelAngle,air);
  // When viewing strictly from above clouds that sit cleanly above every mountain peak, trace clouds first so
  // opaque cloud pixels skip terrain, water, globe, and valley-fog marching completely (one call site per heavy function).
  bool aboveAllClouds=pointAltitudeKm(ro)>max(cloudShellTop,maxHeight)+.4&&cloudShellBase>maxHeight+.15;
  tEnd=MAX_DIST;
  float tCloudEnd=1e9;
  float spray=0.;
  vec3 sprayPoint=vec3(0);
  float open=0.;
  float veil=1.;
  vec4 cloud=vec4(0,0,0,1);
  float cloudSunSeen=1.;
  bool fine=quality>=3&&waterDetail>.7;
  // Changing roughness must not switch the sky to a different lighting pass.
  float stepScale=quality==0?2.4:quality==1?1.65:quality==2?1.15:fine?.75:1.3;
#ifdef FOLIAGE_VOLUME
  bool hidden=false;
  FoliageView leaves;
  vec3 foliage=vec3(0);
#endif

  for(int stage=0;stage<2;stage++){
    bool runClouds=aboveAllClouds?(stage==0):(stage==1);
    if(runClouds){
#ifdef FOLIAGE_VOLUME
      if(!hidden)
#endif
      {
#ifdef VIEW_DISTANCE
        // Waves blur a reflected sky, so its clouds need fewer steps.
        if(secondary)stepScale*=REFLECTED_CLOUD_STRIDE;
#endif
        cloud=evaluateAllClouds(ro,rd,tCloudEnd,air,jitter,stepScale,max(cone,pixelAngle),cloudSunSeen);
      }
      if(aboveAllClouds&&cloud.a<=CLOUD_OPAQUE){
#ifdef VIEW_DISTANCE
        if(!secondary)viewDistance=cloudDistance;
#endif
        return vec4(cloud.rgb,0.);
      }
    }else{
      float tWater=secondary?1e9:waterDistance(ro,rd);
      float tExit=localCylinderExit(ro,rd,LOCAL_PATCH_LIMIT_KM);
      float tLocalMax=min(MAX_DIST,tExit>0.?tExit+.05:MAX_DIST);
      tLocalMax=min(tLocalMax,max(WAVE_LIMIT_KM,tWater+.002));
      int steps=quality==0?200:quality==1?260:quality==2?380:fine?560:360;
      PlantProbe plants;
      bool wet;

      float tHit=traceTerrain(ro,rd,tLocalMax,steps,cone,plants,wet,spray,sprayPoint);
      if(tHit>0.&&wet){tWater=tHit;tHit=-1.;}
      float hitRadius=0.;
      if(tHit>0.){
        vec3 hitPos=ro+rd*tHit;
        hitRadius=length(hitPos.xz);
        if(hitRadius>LOCAL_PATCH_LIMIT_KM)tHit=-1.;
      }
#ifdef FOLIAGE_VOLUME
      leaves=plants.view;
      foliage=foliageSeen(leaves)?foliageLight(ro,rd,plants,air):vec3(0);
      hidden=leaves.transmittance<=0.;
      if(hidden){
        color=vec3(0);
        tEnd=foliageDistance(leaves);
        tCloudEnd=tEnd;
        veil=0.;
      }else
#endif
      if(tHit>0.){
        vec3 hitPos=ro+rd*tHit;
        vec3 hitFlat=vec3(hitPos.x,hitPos.y+earthDrop(length(hitPos.xz)),hitPos.z);
        color=shadeTerrain(hitFlat,rd,tHit,true,plants,ray);
        float edgeBlend=smoothstep(LOCAL_PATCH_BLEND_KM,LOCAL_PATCH_LIMIT_KM,hitRadius);
        if(edgeBlend>.01){
          ray.weight*=1.-edgeBlend;
          color=mix(color,shadeLocalGlobeHit(hitPos,rd,tHit),edgeBlend);
        }
        tEnd=tHit;
        tCloudEnd=tHit;
      }else if(tWater<MAX_DIST&&length((ro+rd*tWater).xz)<=LOCAL_PATCH_LIMIT_KM){
        vec3 waterPos=ro+rd*tWater;
        float waterRadius=length(waterPos.xz);
        color=shadeWater(waterPos,rd,tWater,plants.shade,ray);
#ifdef VIEW_DISTANCE
        if(!secondary)viewEffects.x=1.;
#endif
        float edgeBlend=smoothstep(LOCAL_PATCH_BLEND_KM,LOCAL_PATCH_LIMIT_KM,waterRadius);
        if(edgeBlend>.01){
          vec3 uWater=normalize(waterPos-vec3(0.,-EARTH_RADIUS,0.));
          float orbitalShare=smoothstep(8.,32.,cameraAltitudeKm);
          vec3 ambient=mix(skyLight*.75+bounce*.35,skyLight*.26,orbitalShare);
          vec3 farColor=distantWater(uWater,rd,max(waterAt(waterPos.xz)-baseHeight(waterPos.xz),.02),1.,orbitalSunColor(),ambient,orbitalShare,1.-isOcean);
          ray.weight*=1.-edgeBlend;
          color=mix(color,farColor,edgeBlend);
        }
        tEnd=tWater;
        tCloudEnd=tWater;
      }else{
        float tGlobe=intersectGlobe(ro,rd,tExit);
        if(tGlobe>0.){
          color=shadeLocalGlobeHit(ro+rd*tGlobe,rd,tGlobe);
          tEnd=min(tGlobe,320.);
          tCloudEnd=tGlobe;
        }else{
          open=1.;
          veil=0.;
          tCloudEnd=1e9;
        }
      }
      if(veil>0.){
        AirLayer path=airBetween(ro,rd,tEnd,air);
        color=color*path.transmit+path.glow;
        ray.weight*=path.transmit;
#ifdef VIEW_DISTANCE
        if(!secondary)viewEffects.x*=path.transmit.g;
#endif
      }
    }
  }

  color=color*cloud.a+cloud.rgb;
  ray.weight*=cloud.a;
  if(open>0.&&!secondary)color+=solarDisc(rd,cloudSunSeen);
${SUN_GLARE}  vec4 rain=rainVolume(ro,rd,cloud.a<CLOUD_SHOWS?min(tEnd,cloudDistance):tEnd,max(cone,pixelAngle),jitter);
  color=color*rain.a+rain.rgb;
  ray.weight*=rain.a;
  open*=rain.a;
#ifdef VIEW_DISTANCE
  if(!secondary)viewEffects=vec3(viewEffects.x*cloud.a*rain.a,1.-rain.a,sunlitRain);
#endif
  if(spray>.001){
${SPRAY_LIGHT}    color=mix(color,lit,opacity);
    ray.weight*=1.-opacity;
#ifdef VIEW_DISTANCE
    if(!secondary)viewEffects*=1.-opacity;
#endif
  }
  // The fog lies on the ground, in front of the clouds when viewed from the valleys, and under opaque decks from above.
#ifdef VIEW_DISTANCE
  if(!secondary)viewDistance=cloud.a<CLOUD_SHOWS?min(tEnd,cloudDistance):tEnd;
#ifdef FOLIAGE_VOLUME
  if(!secondary&&leaves.transmittance<.5)viewDistance=min(tEnd,foliageDistance(leaves));
  if(!secondary)viewEffects*=leaves.transmittance;
#endif
#endif
  float fogDepthKm;
  float fogEnd=min(tEnd,MAX_DIST);
#ifdef FOLIAGE_VOLUME
  if(foliageSeen(leaves))fogEnd=min(fogEnd,foliageDistance(leaves));
  color=foliage+color*leaves.transmittance;
  ray.weight*=leaves.transmittance;
  open*=leaves.transmittance;
#endif
  vec4 mist=traceFog(ro,rd,fogEnd,air,fogDepthKm);
  color=color*mist.a+hazedVolume(mist,ro,rd,fogDepthKm,air);
  ray.weight*=mist.a;
#ifdef VIEW_DISTANCE
  if(!secondary)viewEffects*=mist.a;
#endif
  return vec4(color,open*cloudSunSeen*mist.a);
}

${REFLECTION_WEIGHTS}
// One reflection bounce shares the camera's terrain, crown, sky and
// atmosphere integrators. The direct solar lobe is integrated analytically.
vec4 renderView(vec3 ro,vec3 rd,float jitter){
  float globeBlend=orbitalBlend();
  vec4 local=vec4(0);
  vec3 origin=ro,direction=rd,weight=vec3(1);
  float cone=0.;
  if(globeBlend<1.)for(int bounceIndex=0;bounceIndex<2;bounceIndex++){
    Reflection ray;
    float t;
    vec4 lit=renderLocalView(origin,direction,jitter,cone,ray,t);
    local.rgb+=weight*lit.rgb;
    if(bounceIndex>0)break;
    local.a=lit.a;
    float traced=reflectionTraced(ray);
    if(traced<1.)local.rgb+=ray.weight*(1.-traced)*untracedReflection(ray.direction);
    ray.weight*=traced;
    if(max(ray.weight.r,max(ray.weight.g,ray.weight.b))<.001)break;
    origin=ro+rd*t+vec3(0.,max(.00008,pixelAngle*t*.28),0.);
    cone=ray.cone;
    weight=ray.weight;
    direction=ray.direction;
${REFLECTION_SPREAD}  }
#ifdef VIEW_DISTANCE
  if(globeBlend>=1.)viewDistance=planetDistance(ro,rd);
  viewEffects*=1.-globeBlend;
#endif
  if(globeBlend<=0.)return local;
  return mix(local,renderOrbitalView(ro,rd,jitter),globeBlend);
}
#endif
#endif

${PIXEL_NOISE}
uniform bool adaptive;
#ifdef PANORAMA
layout(location=1) out vec4 effects;
#endif
#ifdef SAMPLE_STATS
// Per pixel: x spread of the samples (perceptual), y their number, z distance (km) of what the last one shows.
// A still picture for VR has single samples, and keeps its effects (x, y and w) in their place.
uniform sampler2D statsTex;
layout(location=1) out vec4 stats;
const float ADAPTIVE_SAMPLES=12.;
/** Error of the average, as a share of its brightness, that no longer shows. */
const float SETTLED_ERROR=.006;

/** Whether the average here and close by is already within the error nobody sees. */
bool isSettled(ivec2 pixel){
  float sum=0.,peak=0.;
  ivec2 limit=textureSize(statsTex,0)-1;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec4 near=texelFetch(statsTex,clamp(pixel+2*ivec2(x,y),ivec2(0),limit),0);
    float variance=near.x/max(near.y,1.);
    sum+=variance;
    peak=max(peak,variance);
  }
  return sum/9.<SETTLED_ERROR*SETTLED_ERROR&&peak<9.*SETTLED_ERROR*SETTLED_ERROR;
}
#else
uniform sampler2D refinementTex;
#endif
void main(){
  ivec2 localPixel=ivec2(gl_FragCoord.xy);
  ivec2 pixel=ivec2(tileOrigin)+localPixel;
#ifdef SAMPLE_STATS
  vec4 known=blend>0.?texelFetch(statsTex,localPixel,0):vec4(0);
  if(adaptive&&known.y>=ADAPTIVE_SAMPLES&&isSettled(localPixel)){
    frag=texelFetch(history,localPixel,0);
    stats=known;
    return;
  }
#else
#ifndef PANORAMA
  if(adaptive&&texelFetch(refinementTex,localPixel/${BLOCK_SIZE},0).r<.5){
    frag=texelFetch(history,localPixel,0);
    return;
  }
#endif
#endif
${PIXEL_RAY}  vec4 result=renderView(eye,rd,jitter);
  result.rgb=min(result.rgb,vec3(64.));
#ifdef PANORAMA
  // How far (km) the light comes from, so that each eye can see it from its own place.
  frag=vec4(result.rgb,viewDistance);
  effects=vec4(viewEffects,1.);
#else
  vec4 previous=texelFetch(history,localPixel,0);
  previous.rgb=accumulated(previous.rgb);
#ifdef SAMPLE_STATS
  float count=known.y;
  vec4 average=mix(result,previous,count/(count+1.));
  vec4 deviation=(result-previous)/(vec4(.08,.08,.08,1.)+average);
  float surprise=max(max(abs(deviation.r),abs(deviation.g)),max(abs(deviation.b),abs(deviation.a)));
  float spread=(known.x+surprise*surprise/(count+1.))*count/(count+1.);
  stats=stillPicture?vec4(viewEffects.xy,viewDistance,viewEffects.z):vec4(spread,count+1.,viewDistance,0.);
#else
  vec4 average=mix(result,previous,blend);
#endif
  if(accumQuantized>0.){
    frag=vec4(packAccum(average.rgb,noise),floor(clamp(average.a,0.,1.)*255.+lightJitter)/255.);
  }else{
    frag=average;
  }
#endif
}
`;
