import { CUBE_FACES } from "../vr/cubeFaces";
import { PATCH_CELLS, PATCHES_PER_SIDE } from "../vr/depthMesh";
import { COMMON } from "./common";
import { GRADE } from "./finish";

const glslVectors = (axis: "forward" | "right" | "up") =>
  CUBE_FACES.map((face) => `vec3(${face[axis].map((value) => value.toFixed(1)).join(",")})`).join(",");

/** Adds freshly traced rows to the tile's average; the GPU blends them. */
export const MERGE_TILE = /* glsl */ `
precision highp float;
precision highp sampler2D;
uniform sampler2D tileColorTex;
out vec4 frag;
void main(){frag=texelFetch(tileColorTex,ivec2(gl_FragCoord.xy),0);}
`;

/**
 * Moves a finished tile into the panorama. Its small format keeps 6 bits of red and green and 5 of blue below the
 * leading one, too few for a smooth sky, so noise as large as one step hides the steps.
 */
export const STORE_TILE = /* glsl */ `
${COMMON}
uniform sampler2D tileColorTex, tileDistanceTex;
uniform vec2 tileOrigin;
layout(location=0) out vec4 frag;
layout(location=1) out float distanceKm;
void main(){
  ivec2 texel=ivec2(gl_FragCoord.xy)-ivec2(tileOrigin);
  vec3 light=max(texelFetch(tileColorTex,texel,0).rgb,0.);
  vec3 stepSize=exp2(floor(log2(max(light,vec3(1e-4))))-vec3(6,6,5));
  vec3 noise=hashCell(ivec3(gl_FragCoord.xy,7),503u).xyz-.5;
  frag=vec4(max(light+noise*stepSize,0.),1);
  distanceKm=texelFetch(tileDistanceTex,texel,0).r;
}
`;

/** Places the panorama's points at their real distances, so each eye sees them from where it is. */
export const DEPTH_MESH_VERTEX = /* glsl */ `
precision highp float;
precision highp int;
precision highp samplerCube;
/** Face, column and row of a patch. */
layout(location=0) in vec3 meshPatch;
uniform samplerCube panoramaTex, distanceTex;
uniform mat4 clipFromScene;
uniform float glowLod;
out vec3 position;
out vec3 midGlow, wideGlow;

const vec3 FACE_FORWARD[6]=vec3[6](${glslVectors("forward")});
const vec3 FACE_RIGHT[6]=vec3[6](${glslVectors("right")});
const vec3 FACE_UP[6]=vec3[6](${glslVectors("up")});
const float CELLS_PER_HALF_FACE=${(PATCHES_PER_SIDE * PATCH_CELLS) / 2}.;
const float NEAREST_KM=.0002;
/** Beyond this both eyes see the same. */
const float FARTHEST_KM=1000.;
const float NEAR_PLANE_M=.05;

float distanceAt(vec3 direction){return textureLod(distanceTex,direction,0.).r;}

/**
 * The nearest thing close to a direction. An outline then moves as one piece with what it belongs to, and the
 * stretch falls on what is behind it. It depends on the direction alone, so faces meet without a gap.
 */
float nearestAround(vec3 direction){
  const float REACH=.5/CELLS_PER_HALF_FACE;
  float nearest=distanceAt(direction);
  for(int axis=0;axis<3;axis++){
    vec3 aside=vec3(0);
    aside[axis]=REACH;
    nearest=min(nearest,min(distanceAt(direction+aside),distanceAt(direction-aside)));
  }
  return clamp(nearest,NEAREST_KM,FARTHEST_KM);
}

void main(){
  ivec2 corner=ivec2(gl_VertexID%${PATCH_CELLS + 1},gl_VertexID/${PATCH_CELLS + 1});
  vec2 at=(meshPatch.yz*${PATCH_CELLS}.+vec2(corner))/CELLS_PER_HALF_FACE-1.;
  int face=int(meshPatch.x);
  vec3 direction=FACE_FORWARD[face]+at.x*FACE_RIGHT[face]+at.y*FACE_UP[face];
  position=normalize(direction)*nearestAround(direction);
  gl_Position=clipFromScene*vec4(position,1.);
  // No far plane: the sky lies thousands of kilometres away.
  gl_Position.z=gl_Position.w-2.*NEAR_PLANE_M;
  midGlow=textureLod(panoramaTex,direction,max(0.,glowLod+2.)).rgb;
  wideGlow=textureLod(panoramaTex,direction,max(0.,glowLod+4.)).rgb*.24
          +textureLod(panoramaTex,direction,max(0.,glowLod+6.)).rgb*.18;
}
`;

/**
 * Looks the light up along the line from the panorama's centre to the surface point, so the picture stays exact
 * however coarse the mesh is. Same grade as the lens pass, without what belongs to a flat screen: light shafts,
 * vignette and grain.
 */
export const DEPTH_MESH_FRAGMENT = /* glsl */ `
${COMMON}
precision highp samplerCube;
uniform samplerCube panoramaTex;
uniform float glowLod;
in vec3 position;
in vec3 midGlow, wideGlow;
out vec4 frag;
${GRADE}
void main(){
  vec3 hdr=textureLod(panoramaTex,position,0.).rgb;
  vec3 nearGlow=textureLod(panoramaTex,position,max(0.,glowLod)).rgb;
  hdr=localContrast(hdr,mix(nearGlow,midGlow,.46));
  hdr=withBloom(hdr,nearGlow*.3+midGlow*.28+wideGlow);
  float dither=hashCell(ivec3(gl_FragCoord.xy,3),503u).x-.5;
  frag=vec4(graded(hdr)+dither/255.,1);
}
`;
