/** The baked heightfield: samples, normals and detail fade. */
export const GROUND = /* glsl */ `
// ---------------------------------------------------------------- terrain
float baseHeight(vec2 xz){return textureLod(heightTex,xz/tileSize,0.).r;}
float waterAt(vec2 xz){return textureLod(heightTex,xz/tileSize,0.).g;}
float drainageAt(vec2 xz){return textureLod(flowTex,xz/tileSize,0.).a;}
vec4 surfaceAt(vec2 xz){return textureLod(surfaceTex,xz/tileSize,0.);}
vec3 bakedNormal(vec4 s){return vec3(s.x,sqrt(max(1.-dot(s.xy,s.xy),0.)),s.y);}
float detailFade(float t){return 1.-smoothstep(DETAIL_NEAR,DETAIL_FAR,t);}
float canopyFade(float t){
  float aerial=smoothstep(.0018,.0048,t*pixelAngle);
  return (1.-aerial)*(1.-smoothstep(CANOPY_RANGE.x,CANOPY_RANGE.y,t));
}

/** Bed (x) and surface elevation (y) of the heightfield alone: cubic near the camera, where bilinear texels show as facets. */
vec2 plainGroundSample(vec2 xz,float t){
  vec2 uv=xz/tileSize;
  if(t>=CUBIC_RANGE.y)return textureLod(heightTex,uv,0.).rg;
  vec2 filtered=cubicSample(heightTex,uv).rg;
  if(t<=CUBIC_RANGE.x)return filtered;
  return mix(filtered,textureLod(heightTex,uv,0.).rg,smoothstep(CUBIC_RANGE.x,CUBIC_RANGE.y,t));
}
/** How much of the coast's own form is drawn at this distance (km). */
float coastFade(float t){return 1.-smoothstep(COAST_RANGE.x,COAST_RANGE.y,t);}
/** Bed (x) and surface elevation (y), with cliffs, shore rocks and the shelf where the land meets the sea. */
vec2 groundSample(vec2 xz,float t){
  vec2 bed=plainGroundSample(xz,t);
  if(isOcean<.5||t>=COAST_RANGE.y||abs(bed.x-bed.y)*1000.>COAST_BAND)return bed;
  bed.x=mix(bed.x,bed.y+coastAt(xz,bed,t*pixelAngle).ground*.001,coastFade(t));
  return bed;
}
float groundHeight(vec2 xz,float t){return groundSample(xz,t).x;}

/** Normal of the filtered ground at the scale of the pixel footprint. */
vec3 groundNormal(vec2 xz,float t,float fp,vec3 baked){
  bool coastal=isOcean>.5&&t<COAST_RANGE.y&&abs(baseHeight(xz)-waterAt(xz))*1000.<COAST_BAND;
  if(t>=CUBIC_RANGE.y&&!coastal)return baked;
  float texel=tileSize/float(textureSize(heightTex,0).x);
  float e=coastal?max(LEAST_COAST_FORM_KM,fp*.8):max(texel*.5,fp);
  vec2 rise=vec2(0);
  for(int i=0;i<4;i++){
    vec2 way=i<2?vec2(1,0):vec2(0,1);
    if((i&1)==1)way=-way;
    rise+=way*groundHeight(xz+way*e,t);
  }
  vec3 filtered=normalize(vec3(-rise.x,2.*e,-rise.y));
  return normalize(mix(filtered,baked,coastal?0.:smoothstep(CUBIC_RANGE.x,CUBIC_RANGE.y,t)));
}
`;
