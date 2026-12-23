import { BLOCK_SIZE } from "../refinement";
import { DRAFT_VIEW } from "./draftView";

/** One view ray, blue noise and the program's entry point. */
export const FRAME = /* glsl */ `
// ---------------------------------------------------------------- frame
#ifndef PLANET_ONLY
/** Distance along ray (ro, rd) to leave the circular local patch cylinder of radius R. */
float localCylinderExit(vec3 ro,vec3 rd,float radius){
  vec2 p=ro.xz;
  vec2 d=rd.xz;
  float a=dot(d,d);
  if(a<1e-6)return 0.;
  float b=dot(p,d);
  float c=dot(p,p)-radius*radius;
  if(c>=0.)return 0.;
  return (-b+sqrt(max(b*b-a*c,0.)))/a;
}

/** Transmittance below which a pixel shows the clouds rather than what is behind them. */
const float CLOUD_SHOWS=.6;
#ifdef VIEW_DISTANCE
const float REFLECTED_CLOUD_STRIDE=2.2;
#endif
#endif
#ifdef VIEW_DISTANCE
/** Distance (km) of what the camera ray shows. */
float viewDistance=0.;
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
      }
    }
  }

  color=color*cloud.a+cloud.rgb;
  ray.weight*=cloud.a;
  if(open>0.&&!secondary)color+=solarDisc(rd,cloudSunSeen);
  if(open>0.&&sunDir.y>-.02){
    float aSun=max(0.,1.-dot(rd,sunDir));
    float tau=-log(max(cloud.a,.001));
    float spread=1.+.7*tau;
    float glare=exp(-aSun*7000./(spread*spread))+.22*exp(-aSun*650./(spread*spread));
    color+=sunColor*glare*(1.-cloud.a)*exp(-.7*tau)*.9*smoothstep(-.02,.03,sunDir.y);
  }
  vec4 rain=rainVolume(ro,rd,cloud.a<CLOUD_SHOWS?min(tEnd,cloudDistance):tEnd,max(cone,pixelAngle),jitter);
  color=color*rain.a+rain.rgb;
  ray.weight*=rain.a;
  open*=rain.a;
  if(spray>.001){
    vec3 q=sprayPoint-vec3(swell.x,.19,swell.y)*cloudTime*windSpeed*.00049;
    float fp=pixelAngle*distance(sprayPoint,ro);
    vec3 axis=vec3(dot(q.xz,swell.xy)*.26,q.y,dot(q.xz,vec2(-swell.y,swell.x)));
    float sheet=solidNoise(axis,.018,fp).b;
    float fine=solidNoise(axis,.0033,fp/waterDetail).a;
    float sprayNoise=solidNoise(axis,.0017,fp/waterDetail).b;
    float droplets=smoothstep(.33,.64,sheet*.39+fine*.32+sprayNoise*.29);
    float cover=cloudShadow(sprayPoint);
    float forward=pow(sat(dot(rd,sunDir)),9.);
    float density=smoothstep(.16,.88,spray);
    float sunlit=smoothstep(.18,.95,sheet*.48+fine*.14+.51*forward);
    vec3 lit=overcastSky(cover)*(1.77-.92*density)+sunColor*(.029+1.26*forward*sunlit)*(.47+.53*cover)*sunRise()*vec3(1.,.88,.7);
    float glitter=smoothstep(.39,.75,sprayNoise*.68+fine*.32);
    lit*=.82+.28*droplets+.14*glitter;
    float opacity=sat(spray*(.74+.34*droplets));
    color=mix(color,lit,opacity);
    ray.weight*=1.-opacity;
  }
  // The fog lies on the ground, in front of the clouds when viewed from the valleys, and under opaque decks from above.
#ifdef VIEW_DISTANCE
  if(!secondary)viewDistance=cloud.a<CLOUD_SHOWS?min(tEnd,cloudDistance):tEnd;
#ifdef FOLIAGE_VOLUME
  if(!secondary&&leaves.transmittance<.5)viewDistance=min(tEnd,foliageDistance(leaves));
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
  return vec4(color,open*cloudSunSeen*mist.a);
}

/** Weight up to which a moving view does not follow a reflection, off a smooth surface and off a rough one, which shows no shapes. */
const vec2 FAINT_REFLECTION=vec2(.035,.12);

/**
 * Share of a reflection that deserves a ray. That ray costs as much as the camera's own, so a moving view gives a
 * faint reflection the light of the sky instead. A picture in full quality follows them all.
 */
float reflectionTraced(Reflection ray){
  if(quality>=3)return 1.;
  float faint=mix(FAINT_REFLECTION.x,FAINT_REFLECTION.y,smoothstep(.06,.16,ray.cone));
  return smoothstep(faint,2.*faint,max(ray.weight.r,max(ray.weight.g,ray.weight.b)));
}

/** What a faint reflection shows without a ray: the sky, and less of it the further the ray points down. */
vec3 untracedReflection(vec3 direction){return overcastSky(1.)*smoothstep(-.25,.45,direction.y);}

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
    // A rough surface sees a cone of directions. Stratify its solid
    // angle over the paused samples so sky gaps do not sparkle.
    float phi=TAU*fract(voxelDither.y+.5);
    float spread=cone*sqrt(-log(max(.001,.5+voxelDither.z)));
    vec3 side=normalize(cross(direction,abs(direction.y)<.9?vec3(0,1,0):vec3(1,0,0)));
    vec3 tangent=cross(direction,side);
    direction=normalize(direction+spread*(cos(phi)*side+sin(phi)*tangent));
    // The part of a near-horizontal lobe facing back into the water
    // sees another facet. Fold it above the mean plane at the horizon.
    if(ray.direction.y>=0.)direction.y=abs(direction.y);
  }
#ifdef VIEW_DISTANCE
  if(globeBlend>=1.)viewDistance=planetDistance(ro,rd);
#endif
  if(globeBlend<=0.)return local;
  return mix(local,renderOrbitalView(ro,rd,jitter),globeBlend);
}
#endif
#endif

/**
 * A pixel's blue-noise threshold in [0,1): neighbours get unrelated values with no clumps, so the error of a
 * jittered read shows as fine grain instead of blotches. The 128 px table repeats, but each tile is mirrored,
 * transposed and shifted by its own hash, so no tile pattern shows. "shift" picks an independent copy for a
 * different decision at the same pixel.
 */
float blueNoise(ivec2 pixel,ivec2 shift){
  ivec2 p=pixel+shift;
  vec3 r=hashCell(ivec3(p>>7,5),41u);
  ivec2 q=p&127;
  if(r.x>.5)q.x=127-q.x;
  if(r.y>.5)q.y=127-q.y;
  if(r.z>.5)q=q.yx;
  q=(q+ivec2(fract(r.xy*7.13)*128.))&127;
  return (texelFetch(blueNoiseTex,q,0).r*255.+.5)/256.;
}

uniform bool adaptive;
#ifdef SAMPLE_STATS
// Per pixel: x spread of the samples (perceptual), y their number, z distance (km) of what the last one shows.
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
  // Keep camera FOV consistent with cameraBasis, sun shafts, CropFrame, and wallpaper export at every altitude.
  pixelAngle=2.*tanHalfFov/fullResolution.y;
  vec2 uv=(2.*(tileOrigin+gl_FragCoord.xy+subpixel)-fullResolution)/fullResolution.y;
  vec3 rd=normalize(camForward+tanHalfFov*(uv.x*camRight+uv.y*camUp));
  float jitter=fract(blueNoise(pixel,ivec2(0))+sequence);
  jitterGlobal=fract(jitter*7.31+.37);
  vec3 noise=hashCell(ivec3(pixel,int(sequence*4096.)),29u);
  voxelDither=fract(vec3(blueNoise(pixel,ivec2(91,17)),blueNoise(pixel,ivec2(29,103)),blueNoise(pixel,ivec2(61,47)))+blueSequence)-.5;
  lightJitter=fract(noise.x*13.7+noise.y);
  vec4 result=renderView(eye,rd,jitter);
  result.rgb=min(result.rgb,vec3(64.));
#ifdef PANORAMA
  // How far (km) the light comes from, so that each eye can see it from its own place.
  frag=vec4(result.rgb,viewDistance);
#else
  vec4 previous=texelFetch(history,localPixel,0);
  previous.rgb=accumulated(previous.rgb);
#ifdef SAMPLE_STATS
  float count=known.y;
  vec4 average=mix(result,previous,count/(count+1.));
  vec4 deviation=(result-previous)/(vec4(.08,.08,.08,1.)+average);
  float surprise=max(max(abs(deviation.r),abs(deviation.g)),max(abs(deviation.b),abs(deviation.a)));
  float spread=(known.x+surprise*surprise/(count+1.))*count/(count+1.);
  stats=vec4(spread,count+1.,viewDistance,0.);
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
