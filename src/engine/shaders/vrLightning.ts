import { COMMON } from "./common";
import { BOLT, LIGHTNING_COLOR } from "./lightning";
import { DRAWN_DISTANCE, NEAR_PLANE } from "./vr";

/** The bolt's plane is a grid, because its parts are drawn at different shares of their distance. */
const BOLT_CELLS_PER_SIDE = 8;
const VERTICES_PER_CELL = 6;
export const BOLT_VERTICES = BOLT_CELLS_PER_SIDE ** 2 * VERTICES_PER_CELL;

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
${DRAWN_DISTANCE}
uniform mat4 clipFromScene;
uniform vec3 boltFoot;
/** Reach of the branches to each side, in lengths of the bolt. */
const float HALF_WIDTH=.8;
/** Share of the way down, and how many lengths of the bolt to the side. */
out vec2 place;
/** The same place in true km from the scene's camera. */
out vec3 point;
flat out float cloudy;
/** Corner of the grid, 0 to 1 along both sides; each cell has two triangles. */
vec2 gridCorner(){
  int cell=gl_VertexID/${VERTICES_PER_CELL}, corner=gl_VertexID%${VERTICES_PER_CELL};
  ivec2 inCell=ivec2(corner==1||corner>=4,corner==2||corner==3||corner==5);
  return vec2(ivec2(cell%${BOLT_CELLS_PER_SIDE},cell/${BOLT_CELLS_PER_SIDE})+inCell)/${BOLT_CELLS_PER_SIDE}.;
}
void main(){
  vec2 corner=gridCorner();
  place=vec2(corner.x,(corner.y*2.-1.)*HALF_WIDTH);
  vec3 way=boltFoot-boltTop;
  vec3 beside=normalize(cross(way,boltTop+way*.5))*length(way);
  point=boltTop+way*place.x+beside*place.y;
  float trueKm=length(point);
  float drawnKm=drawnDistance(trueKm);
  gl_Position=clipFromScene*vec4(point*drawnKm/trueKm,1.);
  gl_Position.z=gl_Position.w-2.*NEAR_PLANE_M*drawnKm/drawnDistance(trueKm*NEARER);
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
