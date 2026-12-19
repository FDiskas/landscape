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
  vec3 color=skyRadiance(rd,dot(rd,sunDir),pixelAngle,air);
  float tWater=waterDistance(ro,rd);
  int steps=quality==0?220:quality==1?360:560;
  PlantProbe plants;
  float tHit=traceTerrain(ro,rd,min(tWater,MAX_DIST),steps,true,plants);
  float hitRadius=0.;
  if(tHit>0.){
    vec3 hitPos=ro+rd*tHit;
    hitRadius=length(hitPos.xz);
    if(hitRadius>LOCAL_PATCH_LIMIT_KM)tHit=-1.;
  }
#ifdef FOLIAGE_VOLUME
  FoliageView leaves=plants.view;
  vec3 foliage=foliageSeen(leaves)?foliageLight(ro,rd,plants,air):vec3(0);
  // Fully hidden behind foliage: nothing behind it is shaded, but the fog in front of it still is.
  bool hidden=leaves.transmittance<=0.;
#endif
  float tEnd=MAX_DIST;
  float open=0.;
  // How much of the air between the eye and what is seen veils it: all of it for ground and water,
  // and for the sky only near the horizon, where the view crosses the whole depth of the haze.
  float veil=1.;
  vec4 clinging=vec4(0,0,0,1);
#ifdef FOLIAGE_VOLUME
  if(hidden){
    color=vec3(0);
    tEnd=foliageDistance(leaves);
    veil=0.;
  }else
#endif
  if(tHit>0.){
    vec3 hitPos=ro+rd*tHit;
    color=shadeTerrain(hitPos,rd,tHit,true,plants);
    clinging=slopeMist(hitPos,rd,tHit,air);
    color=color*clinging.a+clinging.rgb;
    float edgeBlend=smoothstep(LOCAL_PATCH_BLEND_KM,LOCAL_PATCH_LIMIT_KM,hitRadius);
    if(edgeBlend>.01){
      color=mix(color,shadeGlobeHit(hitPos,rd,tHit),edgeBlend);
    }
    tEnd=tHit;
  }else if(tWater<MAX_DIST&&length((ro+rd*tWater).xz)<=LOCAL_PATCH_LIMIT_KM){
    // The lake or sea sits under the same air as its shores and blends smoothly into distant globe water at the patch edge.
    vec3 waterPos=ro+rd*tWater;
    float waterRadius=length(waterPos.xz);
    color=shadeWater(waterPos,rd,tWater,jitter);
    float edgeBlend=smoothstep(LOCAL_PATCH_BLEND_KM,LOCAL_PATCH_LIMIT_KM,waterRadius);
    if(edgeBlend>.01){
      vec3 uWater=normalize(waterPos-vec3(0.,-EARTH_RADIUS,0.));
      float orbitalShare=smoothstep(8.,32.,cameraAltitudeKm);
      vec3 ambient=mix(skyLight*.75+bounce*.35,skyLight*.26,orbitalShare);
      vec3 distantWater=shadeGlobeWater(uWater,rd,max(waterLevel-baseHeight(waterPos.xz),.02),1.,orbitalSunColor(),ambient,orbitalShare);
      color=mix(color,distantWater,edgeBlend);
    }
    tEnd=tWater;
  }else{
    float tExit=localCylinderExit(ro,rd,LOCAL_PATCH_LIMIT_KM);
    float tGlobe=intersectGlobe(ro,rd,tExit);
    if(tGlobe>0.){
      color=shadeGlobeHit(ro+rd*tGlobe,rd,tGlobe);
      // Let distant continents and seas fade naturally into the horizon air instead of stopping at a short cutoff.
      tEnd=min(tGlobe,320.);
    }else{
      open=1.;
      // Open sky radiance already integrates the horizon atmosphere; avoid re-hazing it into a visible band.
      veil=0.;
    }
  }
#ifdef FOLIAGE_VOLUME
  foliage=foliage*clinging.a+clinging.rgb*(1.-leaves.transmittance);
#endif
  // One call site for the air, so that the sky's horizon is the colour of the water's far haze.
  if(veil>0.)color=mix(color,aerialPerspective(color,ro,rd,tEnd,air),veil);
  float depth;
  vec4 cloud=vec4(0,0,0,1);
  depth=tEnd;
  // Fade local volumetric clouds out smoothly as orbital clouds take over (no overlapping double cloud decks).
  float localCloudShare=1.-smoothstep(10.,26.,cameraAltitudeKm);
#ifdef FOLIAGE_VOLUME
  if(!hidden&&localCloudShare>.01)
#else
  if(localCloudShare>.01)
#endif
  {
    cloud=traceClouds(ro,rd,min(tEnd,MAX_DIST),jitter,quality==0?2.4:quality==1?1.3:.75,pixelAngle,depth);
    cloud=mix(vec4(0,0,0,1),cloud,localCloudShare);
  }
  color=veiledBySky(color,rd,cloud.a)+hazedVolume(cloud,ro,rd,depth,air);
  if(open>0.&&sunDir.y>-.02){
    float aSun=max(0.,1.-dot(rd,sunDir));
    float tau=-log(max(cloud.a,.001));
    float spread=1.+.7*tau;
    float glare=exp(-aSun*7000./(spread*spread))+.22*exp(-aSun*650./(spread*spread));
    color+=sunColor*glare*(1.-cloud.a)*exp(-.7*tau)*.9*smoothstep(-.02,.03,sunDir.y);
  }
  // The fog lies low, in front of the clouds.
  float fogDepthKm;
#ifndef FOLIAGE_VOLUME
  vec4 mist=traceFog(ro,rd,min(tEnd,MAX_DIST),air,fogDepthKm);
  color=color*mist.a+hazedVolume(mist,ro,rd,fogDepthKm,air);
  float clear=open*cloud.a*mist.a;
  return vec4(color,clear);
#else
  float fogEnd=foliageSeen(leaves)?min(min(tEnd,MAX_DIST),foliageDistance(leaves)):min(tEnd,MAX_DIST);
  vec4 mist=traceFog(ro,rd,fogEnd,air,fogDepthKm);
  vec3 behind=color*leaves.transmittance*mist.a;
  vec3 veiled=(foliage*mist.a+hazedVolume(mist,ro,rd,fogDepthKm,air));
  float clear=open*cloud.a*mist.a;
  return vec4(veiled+behind,clear*leaves.transmittance);
#endif
}

vec4 renderView(vec3 ro,vec3 rd,float jitter){
  if(cameraAltitudeKm>=28.)return renderOrbitalView(ro,rd);
  vec4 local=renderLocalView(ro,rd,jitter);
  float globeBlend=smoothstep(8.,28.,cameraAltitudeKm);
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

void main(){
  // Keep camera FOV consistent with cameraBasis, sun shafts, CropFrame, and wallpaper export at every altitude.
  pixelAngle=2.*tanHalfFov/resolution.y;
  vec2 uv=(2.*(gl_FragCoord.xy+subpixel)-resolution)/resolution.y;
  vec3 rd=normalize(camForward+tanHalfFov*(uv.x*camRight+uv.y*camUp));
  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+sequence);
  jitterGlobal=fract(jitter*7.31+.37);
  vec3 noise=hashCell(ivec3(gl_FragCoord.xy,int(sequence*4096.)),29u);
  ivec2 pixel=ivec2(gl_FragCoord.xy);
  voxelDither=fract(vec3(blueNoise(pixel,ivec2(91,17)),blueNoise(pixel,ivec2(29,103)),blueNoise(pixel,ivec2(61,47)))+blueSequence)-.5;
  lightJitter=fract(noise.x*13.7+noise.y);
  vec4 result=renderView(eye,rd,jitter);
  result.rgb=min(result.rgb,vec3(64.));
  vec4 previous=texelFetch(history,ivec2(gl_FragCoord.xy),0);
  previous.rgb=accumulated(previous.rgb);
  vec4 average=mix(result,previous,blend);
  if(accumQuantized>0.){
    frag=vec4(packAccum(average.rgb,noise),floor(clamp(average.a,0.,1.)*255.+lightJitter)/255.);
  }else{
    frag=average;
  }
}
`;
