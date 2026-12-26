import { COMMON } from "./common";
import { BOLT, LIGHTNING_COLOR } from "./lightning";
import { NEAR_PLANE } from "./vr";

/** The distances (km) that the picture keeps, by direction from the scene's camera. */
const PICTURE_DISTANCES = /* glsl */ `
precision highp samplerCube;
uniform samplerCube distanceTex;
`;

/** The bolt counts as this much nearer than it is, or the coarse distances of the picture would cut into it. */
const NEARER = /* glsl */ `
const float NEARER=.9;
`;

/** How much of the sky where the bolt starts is cloud. */
const CLOUD_OVER_BOLT = /* glsl */ `
${PICTURE_DISTANCES}
uniform float distanceLod;
uniform vec3 boltTop;
/** Pictures keep a greater distance than this where the sky is clear. */
const float CLEAR_SKY_KM=105.;
float cloudAt(vec3 direction){return step(textureLod(distanceTex,direction,distanceLod).r,CLEAR_SKY_KM);}
float cloudOverBolt(){
  const float ASIDE=.08;
  vec3 middle=normalize(boltTop);
  vec3 across=normalize(vec3(middle.z,0.,-middle.x))*ASIDE;
  vec3 above=vec3(0,ASIDE,0);
  float cloud=cloudAt(middle)+cloudAt(middle+across)+cloudAt(middle-across)+cloudAt(middle+above)+cloudAt(middle-above);
  return smoothstep(.2,.8,cloud/5.);
}
`;

/** An upright plane in the scene that holds the whole bolt and faces the scene's camera. */
export const VR_BOLT_VERTEX = /* glsl */ `
precision highp float;
precision highp int;
${CLOUD_OVER_BOLT}
${NEAR_PLANE}
${NEARER}
uniform mat4 clipFromScene;
uniform vec3 boltFoot;
/** Reach of the branches to each side, in lengths of the bolt. */
const float HALF_WIDTH=.8;
/** Share of the way down, and how many lengths of the bolt to the side. */
out vec2 place;
/** The same place in km from the scene's camera. */
out vec3 point;
flat out float cloudy;
void main(){
  place=vec2(gl_VertexID&1,(float(gl_VertexID>>1)*2.-1.)*HALF_WIDTH);
  vec3 way=boltFoot-boltTop;
  vec3 beside=normalize(cross(way,boltTop+way*.5))*length(way);
  point=boltTop+way*place.x+beside*place.y;
  gl_Position=clipFromScene*vec4(point,1.);
  gl_Position.z=gl_Position.w-2.*NEAR_PLANE_M/NEARER;
  cloudy=cloudOverBolt();
}
`;

/** Laid over finished colours: the brighter the bolt, the less of what is behind it stays. */
export const VR_BOLT_FRAGMENT = /* glsl */ `
${COMMON}
${LIGHTNING_COLOR}
${BOLT}
${PICTURE_DISTANCES}
${NEARER}
uniform float boltSpan;
in vec2 place;
in vec3 point;
flat in float cloudy;
out vec4 frag;
/** The bolt fades towards the cloud that swallows it: a flat cloud base would cut it off along a straight line. */
float outOfCloud(){
  float behind=textureLod(distanceTex,point,0.).r/(length(point)*NEARER);
  float nearGround=smoothstep(.3,.5,place.x);
  return max(smoothstep(1.,1.5,behind),nearGround);
}
void main(){
  float pixel=length(vec2(dFdx(place.y),dFdy(place.y)))*boltSpan;
  frag=vec4(1.-exp(-LIGHTNING_COLOR*boltAt(place.x,place.y,boltSpan,pixel)*cloudy*outOfCloud()),1);
}
`;

/** Covers the view of one eye, and finds the direction in the scene that each point of it shows. */
export const VR_GLOW_VERTEX = /* glsl */ `
precision highp float;
precision highp int;
${CLOUD_OVER_BOLT}
uniform mat4 clipFromScene;
out vec3 direction;
flat out float cloudy;
vec3 clipRow(int row){return vec3(clipFromScene[0][row],clipFromScene[1][row],clipFromScene[2][row]);}
void main(){
  vec2 at=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
  gl_Position=vec4(at,0.,1.);
  // The direction that shows at this place of the view lies in both of these planes.
  vec3 depth=clipRow(3);
  direction=cross(clipRow(0)-at.x*depth,clipRow(1)-at.y*depth);
  direction*=sign(dot(depth,direction));
  cloudy=cloudOverBolt();
}
`;

/** Brightens what is there, so the clouds light up with their own shapes. */
export const VR_GLOW_FRAGMENT = /* glsl */ `
precision highp float;
${LIGHTNING_COLOR}
uniform vec3 boltTop;
uniform float glowKm, glowBrightness;
in vec3 direction;
flat in float cloudy;
out vec4 frag;
void main(){
  vec3 ray=normalize(direction);
  float away=length(boltTop-ray*max(dot(boltTop,ray),0.))/glowKm;
  frag=vec4(LIGHTNING_COLOR*glowBrightness*cloudy*exp(-away*1.3),1);
}
`;
