import { RAINBOW_ARCS } from "./rainbow";

/**
 * Moves the water and the rain of a still picture, and finds the light of its rainbow. The picture's own map tells where
 * they are, so everything else costs a single texture read. Needs `COMMON`.
 */
export const VR_EFFECTS = /* glsl */ `
precision highp samplerCube;
/** Shares of water, of rain and of sunlit drops in what shows in a direction. */
uniform samplerCube effectsTex;
uniform float distanceLod;
/** The clock (s), and 0 where nothing may move. */
uniform float motionSeconds, motionStrength;
uniform float waterDropKm, windSpeed;
uniform vec4 swell;
uniform vec3 sunDir, sunColor, eyePlace;
${RAINBOW_ARCS}

/** What water and rain do to the picture at one point of it. */
struct Motion{
  /** Added to the direction in which the picture is looked up. */
  vec3 shift;
  /** Brightens or darkens what is there. */
  float light;
};

const int RIPPLE_TRAINS=6;
/** Angle (radians) of a pixel of a headset. */
const float PIXEL_RAD=.0008;
/** The most (radians) that a ripple shifts what is mirrored in it. */
const float RIPPLE_SHIFT=.0045;

/** Slope of moving waves where a ray meets the water: about -1 to 1. Waves finer than a pixel fade out. */
vec2 rippleSlope(vec3 ray){
  float down=max(-ray.y,.0005);
  float dropM=waterDropKm*1000.;
  float rangeM=dropM/down;
  float footprintM=rangeM*PIXEL_RAD/max(down,.02);
  vec2 at=ray.xz*rangeM;
  // From higher up only longer waves can be seen.
  float waveM=clamp(dropM*.3,3.,45.);
  // Bent fronts, so that the few trains never form a regular pattern.
  at+=waveM*.35*sin(at.yx*(1.7/waveM)+vec2(0,2.1)+.13*motionSeconds);
  vec2 slope=vec2(0);
  float weight=.42;
  for(int train=0;train<RIPPLE_TRAINS;train++){
    float turn=.95*sin(float(train)*2.4+.6);
    vec2 heading=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*swell.xy;
    float k=TAU/waveM;
    float keep=1.-smoothstep(.12,.45,footprintM/waveM);
    slope+=heading*(weight*keep*cos(k*dot(at,heading)-sqrt(9.81*k)*motionSeconds+float(train)*1.7));
    waveM*=.57;
    weight*=.8;
  }
  return slope;
}

/** Smooth noise along one column. Each column starts at a height of its own, so no rows show. */
float columnNoise(int column,float height){
  height+=fract(float(column)*.618034);
  float cell=floor(height),f=height-cell;
  return mix(hashCell(ivec3(column,int(cell),1),677u).x,hashCell(ivec3(column,int(cell)+1,1),677u).x,f*f*(3.-2.*f));
}

/** Smooth noise that repeats after "turn" columns to the side, where a full circle closes. */
float circleNoise(vec2 at,int turn){
  float cell=floor(at.x),f=at.x-cell;
  int left=wrapCell(ivec2(int(cell),0),turn).x,right=wrapCell(ivec2(int(cell)+1,0),turn).x;
  return mix(columnNoise(left,at.y),columnNoise(right,at.y),f*f*(3.-2.*f));
}

/** Threads of far rain that fall and drift, 0 to 1. */
float fallingThreads(vec3 ray){
  float height=ray.y/max(length(ray.xz),.05);
  float turn=atan(ray.x,ray.z)/TAU+.004*height;
  float wide=circleNoise(vec2(turn*420.+.12*motionSeconds,height*7.+.55*motionSeconds),420);
  float fine=circleNoise(vec2(turn*1300.+.2*motionSeconds,height*16.+1.5*motionSeconds),1300);
  return .6*wide+.4*fine;
}

const float LEAST_EFFECT=.004;
/** How much the threads brighten and darken dense rain. */
const float THREAD_CONTRAST=.42;

Motion motionAt(vec3 ray,vec3 effects,float threads){
  Motion motion=Motion(vec3(0),1.);
  // The shore and the trees in front of the water stay where they are.
  float water=smoothstep(.7,1.,effects.r)*motionStrength;
  if(water>LEAST_EFFECT){
    vec2 slope=rippleSlope(ray)*water*mix(.55,1.,smoothstep(1.,16.,windSpeed));
    float towards=dot(slope,normalize(ray.xz+vec2(1e-5)));
    motion.shift=RIPPLE_SHIFT*vec3(slope.x*.5,towards,slope.y*.5);
    motion.light=1.+.24*towards;
  }
  motion.light*=1.+THREAD_CONTRAST*motionStrength*effects.g*(threads-.5);
  return motion;
}

/** Drops far away have no place of their own for the eye: each eye sees the bow around the same direction. */
vec3 bowLight(vec3 place,float sunlit,float threads){
  float shimmer=mix(1.,.65+.7*threads,motionStrength);
  return sunColor*rainbowArcs(dot(normalize(place-eyePlace),sunDir))*(sunlit*shimmer);
}

float threadsAt(vec3 ray,vec3 effects){
  return max(effects.g,effects.b)*motionStrength>LEAST_EFFECT?fallingThreads(ray):.5;
}
`;
