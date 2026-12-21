import { BLOCK_SIZE } from "../refinement";

/** One view ray, blue noise and the program's entry point. */
export const FRAME = /* glsl */ `
// ---------------------------------------------------------------- frame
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

vec4 renderLocalView(vec3 ro,vec3 rd,float jitter){
  vec3 air;
  vec3 color=skyRadiance(rd,pixelAngle,air);
  // When viewing strictly from above clouds that sit cleanly above every mountain peak, trace clouds first so
  // opaque cloud pixels skip terrain, water, globe, and valley-fog marching completely (one call site per heavy function).
  bool aboveAllClouds=pointAltitudeKm(ro)>max(cloudTop,maxHeight)+.4&&cloudBase>maxHeight+.15&&cloudGlobalCover>.005;
  float gale=squallStrength();
  if(gale>.001)air=mix(air,squallLight(rd,pixelAngle),gale);
  float tEnd=MAX_DIST;
  float tCloudEnd=1e9;
  float spray=0.;
  vec3 sprayPoint=vec3(0);
  float open=0.;
  float veil=1.;
  vec4 cloud=vec4(0,0,0,1);
  float cloudSunSeen=1.;
  bool fine=quality!=0&&waterDetail>.7;
  float stepScale=quality==0?2.4:fine?.75:1.3;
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
        cloud=evaluateAllClouds(ro,rd,tCloudEnd,air,jitter,stepScale,pixelAngle,cloudSunSeen);
      }
      if(aboveAllClouds&&cloud.a<=CLOUD_OPAQUE){
        return vec4(cloud.rgb,0.);
      }
    }else{
      float tWater=waterDistance(ro,rd);
      float tExit=localCylinderExit(ro,rd,LOCAL_PATCH_LIMIT_KM);
      float tLocalMax=min(MAX_DIST,tExit>0.?tExit+.05:MAX_DIST);
      tLocalMax=min(tLocalMax,max(WAVE_LIMIT_KM,tWater+.002));
      int steps=quality==0?220:fine?560:360;
      PlantProbe plants;
      bool wet;

      float tHit=traceTerrain(ro,rd,tLocalMax,steps,plants,wet,spray,sprayPoint);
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
        color=shadeTerrain(hitFlat,rd,tHit,true,plants);
        float edgeBlend=smoothstep(LOCAL_PATCH_BLEND_KM,LOCAL_PATCH_LIMIT_KM,hitRadius);
        if(edgeBlend>.01){
          color=mix(color,shadeLocalGlobeHit(hitPos,rd,tHit),edgeBlend);
        }
        tEnd=tHit;
        tCloudEnd=tHit;
      }else if(tWater<MAX_DIST&&length((ro+rd*tWater).xz)<=LOCAL_PATCH_LIMIT_KM){
        vec3 waterPos=ro+rd*tWater;
        float waterRadius=length(waterPos.xz);
        color=shadeWater(waterPos,rd,tWater,jitter);
        float edgeBlend=smoothstep(LOCAL_PATCH_BLEND_KM,LOCAL_PATCH_LIMIT_KM,waterRadius);
        if(edgeBlend>.01){
          vec3 uWater=normalize(waterPos-vec3(0.,-EARTH_RADIUS,0.));
          float orbitalShare=smoothstep(8.,32.,cameraAltitudeKm);
          vec3 ambient=mix(skyLight*.75+bounce*.35,skyLight*.26,orbitalShare);
          vec3 farColor=distantWater(uWater,rd,max(waterAt(waterPos.xz)-baseHeight(waterPos.xz),.02),1.,orbitalSunColor(),ambient,orbitalShare,1.-isOcean);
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
      if(veil>0.)color=mix(color,aerialPerspective(color,ro,rd,tEnd,air),veil);
    }
  }

  color=color*cloud.a+cloud.rgb;
  if(open>0.)color+=solarDisc(rd,cloudSunSeen);
  if(open>0.&&sunDir.y>-.02){
    float aSun=max(0.,1.-dot(rd,sunDir));
    float tau=-log(max(cloud.a,.001));
    float spread=1.+.7*tau;
    float glare=exp(-aSun*7000./(spread*spread))+.22*exp(-aSun*650./(spread*spread));
    color+=sunColor*glare*(1.-cloud.a)*exp(-.7*tau)*.9*smoothstep(-.02,.03,sunDir.y);
  }
  if(gale>.001&&open>0.){
    float rainPath=1.-.56*smoothstep(.05,.43,rd.y);
    color=mix(color,air,gale*rainPath);
  }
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
    vec3 lit=overcastSky(cover)*(1.77-.92*density)+sunColor*(.043+1.38*forward*sunlit)*vec3(1.,.88,.7);
    float glitter=smoothstep(.39,.75,sprayNoise*.68+fine*.32);
    lit*=.82+.28*droplets+.14*glitter;
    color=mix(color,lit,sat(spray*(.87+.16*droplets)));
  }
  // The fog lies on the ground, in front of the clouds when viewed from the valleys, and under opaque decks from above.
  float fogDepthKm;
#ifndef FOLIAGE_VOLUME
  vec4 mist=traceFog(ro,rd,min(tEnd,MAX_DIST),air,fogDepthKm);
  color=color*mist.a+hazedVolume(mist,ro,rd,fogDepthKm,air);
  float clear=open*cloudSunSeen*mist.a;
  return vec4(color,clear);
#else
  float fogEnd=foliageSeen(leaves)?min(min(tEnd,MAX_DIST),foliageDistance(leaves)):min(tEnd,MAX_DIST);
  vec4 mist=traceFog(ro,rd,fogEnd,air,fogDepthKm);
  vec3 behind=color*leaves.transmittance*mist.a;
  vec3 veiled=(foliage*mist.a+hazedVolume(mist,ro,rd,fogDepthKm,air));
  float clear=open*cloudSunSeen*mist.a;
  return vec4(veiled+behind,clear*leaves.transmittance);
#endif
}

vec4 renderView(vec3 ro,vec3 rd,float jitter){
  float globeBlend=orbitalBlend();
  vec4 local=vec4(0);
  if(globeBlend<1.)local=renderLocalView(ro,rd,jitter);
  if(globeBlend<=0.)return local;
  return mix(local,renderOrbitalView(ro,rd),globeBlend);
}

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

uniform sampler2D refinementTex;
uniform bool adaptive;
void main(){
  ivec2 pixel=ivec2(gl_FragCoord.xy);
  if(adaptive&&texelFetch(refinementTex,pixel/${BLOCK_SIZE},0).r<.5){
    frag=texelFetch(history,pixel,0);
    return;
  }
  // Keep camera FOV consistent with cameraBasis, sun shafts, CropFrame, and wallpaper export at every altitude.
  pixelAngle=2.*tanHalfFov/resolution.y;
  vec2 uv=(2.*(gl_FragCoord.xy+subpixel)-resolution)/resolution.y;
  vec3 rd=normalize(camForward+tanHalfFov*(uv.x*camRight+uv.y*camUp));
  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+sequence);
  jitterGlobal=fract(jitter*7.31+.37);
  vec3 noise=hashCell(ivec3(gl_FragCoord.xy,int(sequence*4096.)),29u);
  voxelDither=fract(vec3(blueNoise(pixel,ivec2(91,17)),blueNoise(pixel,ivec2(29,103)),blueNoise(pixel,ivec2(61,47)))+blueSequence)-.5;
  lightJitter=fract(noise.x*13.7+noise.y);
  vec4 result=renderView(eye,rd,jitter);
  result.rgb=min(result.rgb,vec3(64.));
  vec4 previous=texelFetch(history,pixel,0);
  previous.rgb=accumulated(previous.rgb);
  vec4 average=mix(result,previous,blend);
  if(accumQuantized>0.){
    frag=vec4(packAccum(average.rgb,noise),floor(clamp(average.a,0.,1.)*255.+lightJitter)/255.);
  }else{
    frag=average;
  }
}
`;
