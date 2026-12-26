import { CUBE_FACES } from "../vr/cubeFaces";
import { PATCH_CELLS, PATCHES_PER_SIDE } from "../vr/depthMesh";
import { LEAST_POWER, TRUE_SCALE_M } from "../vr/depthScale";
import { COMMON } from "./common";
import { GRADE } from "./finish";
import { VR_EFFECTS } from "./vrEffects";

const glslVectors = (axis: "forward" | "right" | "up") =>
  CUBE_FACES.map((face) => `vec3(${face[axis].map((value) => value.toFixed(1)).join(",")})`).join(",");

const FACE_AXES = /* glsl */ `
const vec3 FACE_FORWARD[6]=vec3[6](${glslVectors("forward")});
const vec3 FACE_RIGHT[6]=vec3[6](${glslVectors("right")});
const vec3 FACE_UP[6]=vec3[6](${glslVectors("up")});
`;

/** Light, distance (km) and effects of a tile that the page's camera shader traced, as `STORE_TILE` reads them. */
export const PACK_TILE = /* glsl */ `
${COMMON}
uniform sampler2D lightTex, tileStatsTex;
layout(location=0) out vec4 frag;
layout(location=1) out vec4 effects;
void main(){
  ivec2 texel=ivec2(gl_FragCoord.xy);
  vec4 stats=texelFetch(tileStatsTex,texel,0);
  frag=vec4(texelFetch(lightTex,texel,0).rgb,stats.z);
  effects=vec4(stats.xyw,1.);
}
`;

/**
 * Moves a finished tile into the panorama. A small format keeps too few bits for a smooth sky, so noise hides the
 * steps: as large as a step of `noiseBits` below the leading one.
 */
export const STORE_TILE = /* glsl */ `
${COMMON}
// Light, and in the fourth number the distance (km) that it comes from.
uniform sampler2D tileTex, tileEffectsTex;
uniform vec2 tileOrigin;
uniform vec3 noiseBits;
layout(location=0) out vec4 frag;
layout(location=1) out float distanceKm;
layout(location=2) out vec4 effects;
void main(){
  ivec2 texel=ivec2(gl_FragCoord.xy)-ivec2(tileOrigin);
  vec4 traced=texelFetch(tileTex,texel,0);
  vec3 light=max(traced.rgb,0.);
  vec3 stepSize=exp2(floor(log2(max(light,vec3(1e-4))))-noiseBits);
  vec3 noise=hashCell(ivec3(gl_FragCoord.xy,7),503u).xyz-.5;
  frag=vec4(max(light+noise*stepSize,0.),1);
  distanceKm=traced.a;
  effects=texelFetch(tileEffectsTex,texel,0);
}
`;

/** Depth in VR has a near plane (m) and no far plane: the sky lies thousands of kilometres away. */
export const NEAR_PLANE = /* glsl */ `
const float NEAR_PLANE_M=.05;
`;

/** Where something at a true distance (km) is drawn: the formula of `drawnMetres` in `vr/depthScale.ts`. */
export const DRAWN_DISTANCE = /* glsl */ `
uniform float depthStrength;
float drawnDistance(float trueKm){
  const float TRUE_SCALE_KM=${TRUE_SCALE_M / 1000};
  if(depthStrength<=0.||trueKm<=TRUE_SCALE_KM)return trueKm;
  float power=max(1.-depthStrength,${LEAST_POWER});
  return TRUE_SCALE_KM*(1.+(pow(trueKm/TRUE_SCALE_KM,power)-1.)/power);
}
`;

/** Places the panorama's points at the distances they are drawn at, so each eye sees them from where it is. */
const MESH_PLACEMENT = /* glsl */ `
precision highp float;
precision highp int;
precision highp samplerCube;
/** Face, column and row of a patch. */
layout(location=0) in vec3 meshPatch;
/** Mipmap level that the lower left, lower right, upper left and upper right corner of the patch may show. */
layout(location=1) in vec4 cornerLods;
uniform samplerCube distanceTex;
uniform mat4 clipFromScene;
uniform float distanceLod;
out vec3 position;

${FACE_AXES}
${NEAR_PLANE}
${DRAWN_DISTANCE}
const float CELLS_PER_HALF_FACE=${(PATCHES_PER_SIDE * PATCH_CELLS) / 2}.;
const float NEAREST_KM=.0002;
/** Beyond this both eyes see the same. */
const float FARTHEST_KM=1000.;

float distanceAt(vec3 direction){return textureLod(distanceTex,direction,distanceLod).r;}

/**
 * The nearest thing close to a direction. An outline then moves as one piece with what it belongs to, and the
 * stretch falls on what is behind it. It depends on the direction alone, so faces meet without a gap.
 */
float nearestAround(vec3 direction){
  float reach=.5/CELLS_PER_HALF_FACE*exp2(distanceLod);
  float nearest=distanceAt(direction);
  for(int axis=0;axis<3;axis++){
    vec3 aside=vec3(0);
    aside[axis]=reach;
    nearest=min(nearest,min(distanceAt(direction+aside),distanceAt(direction-aside)));
  }
  return clamp(nearest,NEAREST_KM,FARTHEST_KM);
}

/** Sets the corner's place; returns its direction and, as the fourth number, the sharpest level it may show. */
vec4 placeCorner(){
  ivec2 corner=ivec2(gl_VertexID%${PATCH_CELLS + 1},gl_VertexID/${PATCH_CELLS + 1});
  vec2 inPatch=vec2(corner)/${PATCH_CELLS}.;
  float lod=mix(mix(cornerLods.x,cornerLods.y,inPatch.x),mix(cornerLods.z,cornerLods.w,inPatch.x),inPatch.y);
  vec2 at=(meshPatch.yz*${PATCH_CELLS}.+vec2(corner))/CELLS_PER_HALF_FACE-1.;
  int face=int(meshPatch.x);
  vec3 direction=FACE_FORWARD[face]+at.x*FACE_RIGHT[face]+at.y*FACE_UP[face];
  position=normalize(direction)*drawnDistance(nearestAround(direction));
  gl_Position=clipFromScene*vec4(position,1.);
  gl_Position.z=gl_Position.w-2.*NEAR_PLANE_M;
  return vec4(direction,lod);
}
`;

/** Blurred light for bloom and local contrast, at a corner of the mesh or at a pixel. */
const WIDE_GLOW = /* glsl */ `
vec3 midGlowAt(vec3 direction,float sharpest){return textureLod(panoramaTex,direction,max(sharpest,glowLod+2.)).rgb;}
vec3 wideGlowAt(vec3 direction,float sharpest){
  return textureLod(panoramaTex,direction,max(sharpest,glowLod+4.)).rgb*.24
        +textureLod(panoramaTex,direction,max(sharpest,glowLod+6.)).rgb*.18;
}
`;

export const LIVE_MESH_VERTEX = /* glsl */ `
${MESH_PLACEMENT}
uniform samplerCube panoramaTex;
uniform float glowLod;
out float sharpestLod;
out vec3 midGlow, wideGlow;
${WIDE_GLOW}
void main(){
  vec4 corner=placeCorner();
  sharpestLod=corner.w;
  midGlow=midGlowAt(corner.xyz,sharpestLod);
  wideGlow=wideGlowAt(corner.xyz,sharpestLod);
}
`;

export const BAKED_MESH_VERTEX = /* glsl */ `
${MESH_PLACEMENT}
void main(){placeCorner();}
`;

/** A stored picture has its final colours already, so only its rainbow must be brought to them. */
export const BAKED_MESH_FRAGMENT = /* glsl */ `
${COMMON}
${GRADE}
${VR_EFFECTS}
uniform samplerCube panoramaTex;
in vec3 position;
out vec4 frag;
/** About the light that gave a final colour of this brightness: the grade backwards, without its finer steps. */
float lightBehind(float shown){
  float y=pow(shown,2.2);
  float a=1.-.983729*y,b=.0245786-.432951*y,c=-.238081*y-.000090537;
  float toned=(-b+sqrt(max(b*b-4.*a*c,0.)))/(2.*a);
  float slope=6.*toned-1.38;
  float exposed=(slope+sqrt(slope*slope+17.52*toned))/8.76;
  return exposed/(exp2(exposure)*1.81);
}
vec3 withLight(vec3 shown,vec3 added){
  vec3 before=vec3(lightBehind(dot(shown,vec3(.2126,.7152,.0722))));
  return shown+graded(before+added)-graded(before);
}
void main(){
  vec3 ray=normalize(position);
  vec3 effects=textureLod(effectsTex,ray,distanceLod).rgb;
  float threads=threadsAt(ray,effects);
  Motion motion=motionAt(ray,effects,threads);
  vec3 color=textureLod(panoramaTex,ray+motion.shift,0.).rgb*motion.light;
  if(effects.b>LEAST_EFFECT){
    vec3 bow=bowLight(position,effects.b,threads);
    if(bow.g+bow.r+bow.b>LEAST_EFFECT)color=withLight(color,bow);
  }
  frag=vec4(color,1);
}
`;

/** Light to final colours: the same grade as the lens pass, without what belongs to a flat screen. */
const FINISH_LIGHT = /* glsl */ `
${GRADE}
vec3 finished(vec3 hdr,vec3 nearGlow,vec3 midGlow,vec3 wideGlow){
  hdr=localContrast(hdr,mix(nearGlow,midGlow,.46));
  hdr=withBloom(hdr,nearGlow*.3+midGlow*.28+wideGlow);
  float dither=hashCell(ivec3(gl_FragCoord.xy,3),503u).x-.5;
  return graded(hdr)+dither/255.;
}
`;

/**
 * Looks the light up along the line from the panorama's centre to the surface point, so the picture stays exact
 * however coarse the mesh is.
 */
export const LIVE_MESH_FRAGMENT = /* glsl */ `
${COMMON}
${VR_EFFECTS}
uniform samplerCube panoramaTex;
uniform float glowLod;
in vec3 position;
in vec3 midGlow, wideGlow;
in float sharpestLod;
out vec4 frag;
${FINISH_LIGHT}
void main(){
  vec3 ray=normalize(position);
  vec3 effects=textureLod(effectsTex,ray,distanceLod).rgb;
  float threads=threadsAt(ray,effects);
  Motion motion=motionAt(ray,effects,threads);
  vec3 hdr=textureLod(panoramaTex,ray+motion.shift,sharpestLod).rgb*motion.light;
  if(effects.b>LEAST_EFFECT)hdr+=bowLight(position,effects.b,threads);
  vec3 nearGlow=textureLod(panoramaTex,position,max(sharpestLod,glowLod)).rgb;
  frag=vec4(finished(hdr,nearGlow,midGlow,wideGlow),1);
}
`;

/** One face of a panorama in its final colours, to be stored. */
export const FINISH_FACE = /* glsl */ `
${COMMON}
precision highp samplerCube;
uniform samplerCube panoramaTex;
uniform float glowLod;
uniform vec2 faceResolution;
uniform int face;
out vec4 frag;
${FACE_AXES}
${WIDE_GLOW}
${FINISH_LIGHT}
void main(){
  vec2 at=gl_FragCoord.xy/faceResolution*2.-1.;
  vec3 direction=FACE_FORWARD[face]+at.x*FACE_RIGHT[face]+at.y*FACE_UP[face];
  vec3 hdr=textureLod(panoramaTex,direction,0.).rgb;
  vec3 nearGlow=textureLod(panoramaTex,direction,max(0.,glowLod)).rgb;
  frag=vec4(finished(hdr,nearGlow,midGlowAt(direction,0.),wideGlowAt(direction,0.)),1);
}
`;

/** A flat sign that floats in the room, turned to the person. */
export const SIGN_VERTEX = /* glsl */ `
precision highp float;
precision highp int;
uniform mat4 clipFromRoom;
uniform vec3 signCentre, signRight, signUp;
out vec2 uv;
void main(){
  uv=vec2(gl_VertexID&1,gl_VertexID>>1);
  vec2 at=uv*2.-1.;
  gl_Position=clipFromRoom*vec4(signCentre+at.x*signRight+at.y*signUp,1.);
}
`;

export const SIGN_FRAGMENT = /* glsl */ `
precision highp float;
precision highp sampler2D;
uniform sampler2D signTex;
in vec2 uv;
out vec4 frag;
void main(){frag=texture(signTex,vec2(uv.x,1.-uv.y));}
`;
