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
  vec3 color=skyRadiance(rd,dot(rd,sunDir),air);
  float tWater=waterDistance(ro,rd);
  int steps=quality==0?220:quality==1?360:560;
  PlantProbe plants;
  float tHit=traceTerrain(ro,rd,min(tWater,MAX_DIST),steps,true,plants);
  float hitRadius=0.;
  if(tHit>0.){
    vec3 hitPos=ro+rd*tHit;
    hitRadius=length(hitPos.xz);
    if(hitRadius>GLOBE_LOCAL_LIMIT_KM)tHit=-1.;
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
    float edgeBlend=smoothstep(GLOBE_LOCAL_BLEND_KM,GLOBE_LOCAL_LIMIT_KM,hitRadius);
    if(edgeBlend>.01){
      color=mix(color,shadeGlobeHit(hitPos,rd,tHit),edgeBlend);
    }
    tEnd=tHit;
  }else if(tWater<MAX_DIST&&length((ro+rd*tWater).xz)<=GLOBE_LOCAL_LIMIT_KM){
    // The lake or fjord sea sits under the same air as its shores, so it fades with them.
    color=shadeWater(ro+rd*tWater,rd,tWater,jitter);
    tEnd=tWater;
  }else{
    float tExit=localCylinderExit(ro,rd,GLOBE_LOCAL_LIMIT_KM);
    float tGlobe=intersectGlobe(ro,rd,tExit);
    if(tGlobe>0.){
      color=shadeGlobeHit(ro+rd*tGlobe,rd,tGlobe);
      tEnd=min(tGlobe,MAX_DIST);
    }else{
      open=1.;
      veil=1.-smoothstep(.0,.12,rd.y);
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
#ifdef FOLIAGE_VOLUME
  if(!hidden)
#endif
  cloud=traceClouds(ro,rd,tEnd,jitter,quality==0?2.4:quality==1?1.3:.75,pixelAngle,depth);
  color=veiledBySky(color,rd,cloud.a)+hazedVolume(cloud,ro,rd,depth,air);
  // Where cloud veils the sun, its light scatters in the cloud itself: a round glare that does not follow the cloud's
  // holes, so the sun reads as a disc behind thin cloud and not as a blob in the shape of the gap it shines through.
  // The thicker the cloud, the less of the beam gets through and the more it spreads: under a dense deck the sun is
  // a faint wide brightening, never a glowing orb.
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
  vec4 mist=traceFog(ro,rd,tEnd,air,fogDepthKm);
  color=color*mist.a+hazedVolume(mist,ro,rd,fogDepthKm,air);
  float clear=open*cloud.a*mist.a;
  return vec4(color,clear);
#else
  // The modelled trees are near, in front of the clouds, but they stand in the valley fog like everything else:
  // the fog in front of the crowns veils them too. One march, ended at the crowns where they are seen (what shows
  // through their gaps is then veiled only that far, a small share of the pixel).
  float fogEnd=foliageSeen(leaves)?min(tEnd,foliageDistance(leaves)):tEnd;
  vec4 mist=traceFog(ro,rd,fogEnd,air,fogDepthKm);
  vec3 behind=color*leaves.transmittance*mist.a;
  vec3 veiled=(foliage*mist.a+hazedVolume(mist,ro,rd,fogDepthKm,air));
  float clear=open*cloud.a*mist.a;
  return vec4(veiled+behind,clear*leaves.transmittance);
#endif
}

vec4 renderView(vec3 ro,vec3 rd,float jitter){
  if(cameraAltitudeKm>=65.)return renderOrbitalView(ro,rd);
  vec4 local=renderLocalView(ro,rd,jitter);
  float globeBlend=smoothstep(12.,65.,cameraAltitudeKm);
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
  // Narrow wide-angle rectilinear distortion at orbital altitudes so the Earth globe stays perfectly circular.
  float viewTan=mix(tanHalfFov,min(tanHalfFov,.34),smoothstep(400.,3500.,cameraAltitudeKm));
  pixelAngle=2.*viewTan/resolution.y;
  vec2 uv=(2.*(gl_FragCoord.xy+subpixel)-resolution)/resolution.y;
  vec3 rd=normalize(camForward+viewTan*(uv.x*camRight+uv.y*camUp));
  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+sequence);
  jitterGlobal=fract(jitter*7.31+.37);
  vec3 noise=hashCell(ivec3(gl_FragCoord.xy,int(sequence*4096.)),29u);
  // The cloud noise is read at a point shifted by this much, a different shift in every sample, so the
  // trilinear texels of the volume average out. Blue noise keeps neighbouring pixels from drawing alike.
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
