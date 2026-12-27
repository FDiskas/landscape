import { COMMON } from "./common";

/** Frames after which the finished average fully replaces the picture kept from the moving view. */
export const HANDOVER_SAMPLES = 12;

/**
 * Rebuilds a full-size picture of a moving view from few camera rays per frame. Every frame's rays pass
 * through other points of a pixel, so the earlier picture, moved to where its ground is now, supplies the
 * detail between them. Earlier light that the new rays contradict is pulled back to what they saw.
 */
export const TEMPORAL = /* glsl */ `
${COMMON}
// "traced" and "tracedStats" are this frame's rays; "past" and "pastTrack" the picture before it.
uniform sampler2D traced, tracedStats, past, pastTrack;
uniform vec2 resolution, subpixel;
uniform vec3 eye, camForward, camRight, camUp;
uniform vec3 pastEye, pastForward, pastRight, pastUp;
uniform float tanHalfFov, pastTanHalfFov, hasPast;
// One when nothing moves at all, so the earlier picture is right everywhere.
uniform float isFrozen;
// Time (s) of the scene since the earlier picture.
uniform float elapsed;
// Share of this frame while the land in view turns into other land; zero when both pictures show the same.
uniform float fade;
layout(location=0) out vec4 light;
// x distance (km) of what the pixel shows, y how many frames it is built from.
layout(location=1) out vec4 track;

const float LONGEST_MEMORY=32.;
const float MEMORY_AFTER_CHANGE=3.;
/** How far (standard deviations) earlier light may lie from this frame's rays: where the ground matches, and where it does not. */
const float LOOSE_CLIP=3.;
const float TIGHT_CLIP=1.;
/** Share of the distance by which matching ground may differ. */
const float SAME_GROUND=.008;
/** Frames kept when the ground rushes past, and the shift (share of the picture's height per frame) that counts as rushing. */
const float MEMORY_WHEN_FAST=0.;
const vec2 FAST_SHIFT=vec2(.004,.03);
const float STANDING_SHIFT=.0005;
/** Frames kept of moving water, whose glints do not run along with it, and the speed (m/s) from which it counts as moving. */
const float MEMORY_ON_WATER=7.;
const float MOVING_WATER=.4;
/** While land changes: ground this far off (km) whose distance differs by this much (km) has come over the horizon. */
const vec2 FAR_GROUND=vec2(150.,400.);
const vec2 OTHER_GROUND=vec2(8.,30.);
/** Fall-off of a ray's weight with its distance from the pixel, in traced pixels (alone, and with earlier frames) and in picture pixels. */
const float SOFT_RECONSTRUCTION=1.7;
const float RECONSTRUCTION=4.;
const float FRAMES_FOR_SHARP=6.;
const float SHARPNESS=2.;

// Averages and bounds are taken in a compressed range, so one bright glint does not outweigh its neighbours.
vec3 compress(vec3 c){return c/(1.+dot(c,vec3(.2126,.7152,.0722)));}
vec3 expand(vec3 c){return c/max(1.-dot(c,vec3(.2126,.7152,.0722)),.004);}

/** Catmull-Rom filter from five bilinear taps: moving the picture each frame must not blur it. */
vec4 sharpPast(vec2 uv){
  vec2 size=vec2(textureSize(past,0));
  vec2 at=uv*size;
  vec2 centre=floor(at-.5)+.5;
  vec2 f=at-centre;
  vec2 w0=f*(-.5+f*(1.-.5*f));
  vec2 w1=1.+f*f*(-2.5+1.5*f);
  vec2 w2=f*(.5+f*(2.-1.5*f));
  vec2 w3=f*f*(-.5+.5*f);
  vec2 w12=w1+w2;
  vec2 p0=(centre-1.)/size,p3=(centre+2.)/size,p12=(centre+w2/w12)/size;
  vec4 sum=textureLod(past,vec2(p12.x,p0.y),0.)*w12.x*w0.y
          +textureLod(past,vec2(p0.x,p12.y),0.)*w0.x*w12.y
          +textureLod(past,p12,0.)*w12.x*w12.y
          +textureLod(past,vec2(p3.x,p12.y),0.)*w3.x*w12.y
          +textureLod(past,vec2(p12.x,p3.y),0.)*w12.x*w3.y;
  float weight=w12.x*w0.y+w0.x*w12.y+w12.x*w12.y+w3.x*w12.y+w12.x*w3.y;
  return max(sum/weight,vec4(0));
}

/** Where a point at a distance along this pixel's ray was on the earlier picture, and how far away; negative when it was not. "moved" is its own way (km) since. */
vec3 pastPosition(vec2 uv,float distanceKm,vec3 moved){
  vec2 plane=(2.*uv-1.)*vec2(resolution.x/resolution.y,1.);
  vec3 ray=normalize(camForward+tanHalfFov*(plane.x*camRight+plane.y*camUp));
  vec3 seen=eye-pastEye+ray*distanceKm-moved;
  float depth=dot(seen,pastForward);
  if(depth<=0.)return vec3(-1);
  vec2 onPlane=vec2(dot(seen,pastRight),dot(seen,pastUp))/(depth*pastTanHalfFov);
  return vec3(.5+.5*onPlane*vec2(resolution.y/resolution.x,1.),length(seen));
}

void main(){
  vec2 uv=gl_FragCoord.xy/resolution;
  ivec2 limit=textureSize(traced,0)-1;
  vec2 tracedSize=vec2(limit+1);
  vec2 at=uv*tracedSize-subpixel;
  ivec2 middle=ivec2(floor(at));
  float picturePerTraced=resolution.y/tracedSize.y;

  vec4 sum=vec4(0),softSum=vec4(0),square=vec4(0);
  vec3 speed=vec3(0);
  float weights=0.,softWeights=0.,evidence=0.,closeness=0.,middleDistance=1e9;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    ivec2 p=middle+ivec2(x,y);
    vec2 offset=vec2(p)+.5-at;
    p=clamp(p,ivec2(0),limit);
    vec4 c=texelFetch(traced,p,0);
    c.rgb=compress(c.rgb);
    float d=dot(offset,offset);
    float w=exp(-RECONSTRUCTION*d);
    sum+=w*c;
    weights+=w;
    float soft=exp(-SOFT_RECONSTRUCTION*d);
    softSum+=soft*c;
    softWeights+=soft;
    square+=soft*c*c;
    evidence=max(evidence,exp(-SHARPNESS*d*picturePerTraced*picturePerTraced));
    vec4 seen=texelFetch(tracedStats,p,0);
    float distanceKm=seen.z;
    speed+=soft*seen.xwy;
    closeness+=soft/max(distanceKm,1e-5);
    if(x==0&&y==0)middleDistance=distanceKm;
  }
  vec4 fresh=sum/weights;
  vec4 mean=softSum/softWeights;
  vec4 deviation=sqrt(max(square/softWeights-mean*mean,vec4(0)));

  // Shifts follow one over the distance. Averaged like the light, they show no steps between traced pixels.
  vec3 before=pastPosition(uv,softWeights/closeness,speed*(elapsed*.001/softWeights));
  bool inside=hasPast>0.&&all(greaterThan(before.xy,vec2(0)))&&all(lessThan(before.xy,vec2(1)));
  float memory=0.;
  vec4 old=fresh;
  float fadeHere=1.;
  if(inside){
    vec2 pastSeen=textureLod(pastTrack,before.xy,0.).xy;
    memory=pastSeen.y;
    old=sharpPast(before.xy);
    old.rgb=compress(old.rgb);
    float shift=distance(before.xy,uv);
    // Earlier light would be stretched over ground that just came into view.
    float risen=smoothstep(FAR_GROUND.x,FAR_GROUND.y,min(pastSeen.x,before.z))*smoothstep(OTHER_GROUND.x,OTHER_GROUND.y,abs(pastSeen.x-before.z));
    fadeHere=mix(fade,1.,risen);
    // What stood in place cannot have come out from behind something else.
    float moved=smoothstep(SAME_GROUND,4.*SAME_GROUND,abs(pastSeen.x-before.z)/before.z)*smoothstep(0.,STANDING_SHIFT,shift);
    memory*=1.-moved;
    memory=min(memory,mix(LONGEST_MEMORY,MEMORY_WHEN_FAST,smoothstep(FAST_SHIFT.x,FAST_SHIFT.y,shift)));
    float runs=smoothstep(0.,MOVING_WATER,length(speed)/softWeights);
    memory=min(memory,mix(LONGEST_MEMORY,MEMORY_ON_WATER,runs));
    moved=max(moved,.6*runs);
    vec4 reach=mix(LOOSE_CLIP,TIGHT_CLIP,moved)*deviation+.004;
    vec4 kept=isFrozen>0.||fade>0.?old:clamp(old,min(mean-reach,fresh),max(mean+reach,fresh));
    float changed=length((old-kept).rgb)/(.02+length(deviation.rgb)+.25*length(mean.rgb));
    memory=min(memory,mix(LONGEST_MEMORY,MEMORY_AFTER_CHANGE,sat(changed*2.)));
    old=kept;
  }
  // Without earlier frames to fill the gaps, a narrow filter would show the traced pixels as blocks.
  // Then the wide filter's result is also all there is, so it counts in full.
  float sharp=sat(memory/FRAMES_FOR_SHARP);
  fresh=mix(mean,fresh,sharp);
  evidence=mix(1.,max(evidence,.04),sharp);
  float share=fade>0.?fadeHere:evidence/(memory+evidence);
  vec4 blended=mix(old,fresh,share);
  light=vec4(expand(blended.rgb),blended.a);
  track=vec4(middleDistance,min(memory+evidence,LONGEST_MEMORY),0.,0.);
}
`;

/** Fades from the moving view's picture to the still average while that gathers its first samples. */
export const HANDOVER = /* glsl */ `
${COMMON}
uniform sampler2D still, moving;
uniform vec2 resolution;
uniform float share;
out vec4 frag;
void main(){
  vec2 uv=gl_FragCoord.xy/resolution;
  frag=mix(textureLod(moving,uv,0.),textureLod(still,uv,0.),share);
}
`;
