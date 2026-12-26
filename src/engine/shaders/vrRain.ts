import { COMMON } from "./common";
import { GRADE } from "./finish";
import { DRAWN_DISTANCE, NEAR_PLANE } from "./vr";

export const VERTICES_PER_DROP = 6;

/** Drops that fall around the person, each a thin upright strip that is turned to the eye. */
export const VR_RAIN_VERTEX = /* glsl */ `
${COMMON}
${GRADE}
${NEAR_PLANE}
${DRAWN_DISTANCE}
uniform mat4 clipFromScene;
/** In km from the scene's camera. */
uniform vec3 eyePlace;
uniform float motionSeconds, windSpeed;
uniform vec4 swell;
uniform vec3 skyLight, horizon;
/** Size (m) of the box of rain around the person. It repeats, so a drop that leaves it comes back at the top. */
const vec3 BOX_M=vec3(16,11,16);
const float FALL_M_PER_S=8.;
/** A bright drop leaves a trace on the eye for about this long. */
const float TRACE_S=.022;
const float HALF_WIDTH_M=.0011;
/** Half a pixel of a headset, as an angle. Thinner drops would flicker, so they get fainter instead. */
const float HALF_PIXEL_RAD=.0005;
out float across;
flat out vec4 drop;
void main(){
  int corner=gl_VertexID%${VERTICES_PER_DROP};
  vec2 side=vec2(corner==1||corner>=4,corner==2||corner==3||corner==5);
  vec3 seed=hashCell(ivec3(gl_VertexID/${VERTICES_PER_DROP},5,9),431u);
  vec3 velocity=vec3(swell.x*windSpeed*.3,-FALL_M_PER_S*(.85+.3*seed.y),swell.y*windSpeed*.3);
  vec3 place=(fract(seed+velocity*motionSeconds/BOX_M)-.5)*BOX_M;
  vec3 eyeM=eyePlace*1000.;
  float away=distance(place,eyeM);
  float halfWidth=max(HALF_WIDTH_M,HALF_PIXEL_RAD*away);
  vec3 beside=normalize(cross(velocity,place-eyeM))*halfWidth;
  vec3 pointKm=(place+velocity*(TRACE_S*(side.y-.5))+beside*(side.x*2.-1.))*.001;
  float trueKm=max(length(pointKm),1e-6);
  gl_Position=clipFromScene*vec4(pointKm*(drawnDistance(trueKm)/trueKm),1.);
  gl_Position.z=gl_Position.w-2.*NEAR_PLANE_M;
  across=side.x*2.-1.;
  // Right before the eyes a drop is only a blur that both eyes see in other places.
  float seen=smoothstep(.5,1.4,away)*(1.-smoothstep(5.,8.,away))*HALF_WIDTH_M/halfWidth;
  drop=vec4(graded(.5*(skyLight+horizon)),.5*seen);
}
`;

export const VR_RAIN_FRAGMENT = /* glsl */ `
precision highp float;
in float across;
flat in vec4 drop;
out vec4 frag;
void main(){frag=vec4(drop.rgb,1.)*(drop.a*(1.-across*across));}
`;
