/** Pieces of the camera pass that the single shader (frame.ts) and the split one (splitFrame.ts) share. */

/** Where a ray leaves the baked land. */
export const LOCAL_CYLINDER_EXIT = /* glsl */ `/** Distance along ray (ro, rd) to leave the circular local patch cylinder of radius R. */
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
`;

/** Light of the sun that thin clouds in front of it scatter. */
export const SUN_GLARE = /* glsl */ `  if(open>0.&&sunDir.y>-.02){
    float aSun=max(0.,1.-dot(rd,sunDir));
    float tau=-log(max(cloud.a,.001));
    float spread=1.+.7*tau;
    float glare=exp(-aSun*7000./(spread*spread))+.22*exp(-aSun*650./(spread*spread));
    color+=sunColor*glare*(1.-cloud.a)*exp(-.7*tau)*.9*smoothstep(-.02,.03,sunDir.y);
  }
`;

/** Colour and opacity of the spray that a ray crossed. */
export const SPRAY_LIGHT = /* glsl */ `    vec3 q=sprayPoint-vec3(swell.x,.19,swell.y)*cloudTime*windSpeed*.00049;
    float fp=pixelAngle*distance(sprayPoint,ro);
    vec3 axis=vec3(dot(q.xz,swell.xy)*.26,q.y,dot(q.xz,vec2(-swell.y,swell.x)));
    float sheet=solidNoise(axis,.018,fp).b;
    float fine=solidNoise(axis,.0033,fp/waterDetail).a;
    float sprayNoise=solidNoise(axis,.0017,fp/waterDetail).b;
    float droplets=smoothstep(.33,.64,sheet*.39+fine*.32+sprayNoise*.29);
    float cover=cloudShadow(sprayPoint);
    float forward=pow(sat(dot(rd,sunDir)),9.);
    float density=smoothstep(.16,.88,spray);
    float sunlit=smoothstep(.18,.95,sheet*.48+fine*.14+.51*forward);
    vec3 lit=overcastSky(cover)*(1.77-.92*density)+sunColor*(.029+1.26*forward*sunlit)*(.47+.53*cover)*sunRise()*vec3(1.,.88,.7);
    float glitter=smoothstep(.39,.75,sprayNoise*.68+fine*.32);
    lit*=.82+.28*droplets+.14*glitter;
    float opacity=sat(spray*(.74+.34*droplets));
`;

/** Which reflections deserve a ray, and what the others show. */
export const REFLECTION_WEIGHTS = /* glsl */ `/** Weight up to which a moving view does not follow a reflection, off a smooth surface and off a rough one, which shows no shapes. */
const vec2 FAINT_REFLECTION=vec2(.035,.12);

/** Weight from which every sample of a still follows a reflection. */
const float CERTAIN_REFLECTION=.1;
/** Pixels along the edge of a block that decides as one: a GPU saves nothing if some of a group still trace. */
const float MIRROR_BLOCK=8.;

/**
 * How much of a reflection its ray stands for; the light of the sky stands for the rest. That ray costs as much as the
 * camera's own. A moving view leaves it out where the reflection is faint. A still follows a faint one in some samples
 * only and counts it for the others as well (Russian roulette), so the average is the same as with a ray in each.
 */
float reflectionTraced(Reflection ray){
  float weight=max(ray.weight.r,max(ray.weight.g,ray.weight.b));
  if(quality>=3){
    float chance=weight/CERTAIN_REFLECTION;
    // A picture for VR averages so few samples that the blocks would show in deep shade.
    if(chance>=1.||stillPicture)return 1.;
    ivec2 block=ivec2(floor((tileOrigin+gl_FragCoord.xy)/MIRROR_BLOCK));
    return fract(hashCell(ivec3(block,11),83u).x+mirrorSequence)<chance?1./chance:0.;
  }
  float faint=mix(FAINT_REFLECTION.x,FAINT_REFLECTION.y,smoothstep(.06,.16,ray.cone));
  return smoothstep(faint,2.*faint,weight);
}

/** What a faint reflection shows without a ray: the sky, and less of it the further the ray points down. */
vec3 untracedReflection(vec3 direction){return overcastSky(1.)*smoothstep(-.25,.45,direction.y);}
`;

/** Spreads mirrored rays over the cone of a rough surface. */
export const REFLECTION_SPREAD = /* glsl */ `    // A rough surface sees a cone of directions. Stratify its solid
    // angle over the paused samples so sky gaps do not sparkle.
    float phi=TAU*fract(voxelDither.y+.5);
    float spread=cone*sqrt(-log(max(.001,.5+voxelDither.z)));
    vec3 side=normalize(cross(direction,abs(direction.y)<.9?vec3(0,1,0):vec3(1,0,0)));
    vec3 tangent=cross(direction,side);
    direction=normalize(direction+spread*(cos(phi)*side+sin(phi)*tangent));
    // The part of a near-horizontal lobe facing back into the water
    // sees another facet. Fold it above the mean plane at the horizon.
    if(ray.direction.y>=0.)direction.y=abs(direction.y);
`;

/** Blue noise per pixel. */
export const PIXEL_NOISE = /* glsl */ `/**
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
`;

/** The camera ray of a pixel and its random numbers. */
export const PIXEL_RAY = /* glsl */ `  // Keep camera FOV consistent with cameraBasis, sun shafts, CropFrame, and wallpaper export at every altitude.
  pixelAngle=2.*tanHalfFov/fullResolution.y;
  vec2 uv=(2.*(tileOrigin+gl_FragCoord.xy+subpixel)-fullResolution)/fullResolution.y;
  vec3 rd=normalize(camForward+tanHalfFov*(uv.x*camRight+uv.y*camUp));
  float jitter=fract(blueNoise(pixel,ivec2(0))+sequence);
  jitterGlobal=fract(jitter*7.31+.37);
  vec3 noise=hashCell(ivec3(pixel,int(sequence*4096.)),29u);
  voxelDither=fract(vec3(blueNoise(pixel,ivec2(91,17)),blueNoise(pixel,ivec2(29,103)),blueNoise(pixel,ivec2(61,47)))+blueSequence)-.5;
  lightJitter=fract(noise.x*13.7+noise.y);
`;

/** The statistics that a pixel keeps beside its average, and whether that average is good enough. */
export const SAMPLE_STATISTICS = /* glsl */ `// Per pixel: x spread of the samples (perceptual), y their number, z distance (km) of what the last one shows.
// A still picture for VR has single samples, and keeps its effects (x, y and w) in their place.
uniform sampler2D statsTex;
const float ADAPTIVE_SAMPLES=12.;
/** Error of the average, as a share of its brightness, that no longer shows. */
const float SETTLED_ERROR=.006;

/** Whether the average here and close by is already within the error nobody sees. */
bool isAverageSettled(ivec2 pixel){
  float sum=0.,peak=0.;
  ivec2 limit=textureSize(statsTex,0)-1;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec4 near=texelFetch(statsTex,clamp(pixel+2*ivec2(x,y),ivec2(0),limit),0);
    float variance=near.x/max(near.y,1.);
    sum+=variance;
    peak=max(peak,variance);
  }
  return sum/9.<SETTLED_ERROR*SETTLED_ERROR&&peak<9.*SETTLED_ERROR*SETTLED_ERROR;
}
`;

/** Adds a sample to the average of its pixel, by the statistics known so far. */
export const SAMPLE_AVERAGE = /* glsl */ `  float count=known.y;
  vec4 average=mix(result,previous,count/(count+1.));
  vec4 deviation=(result-previous)/(vec4(.08,.08,.08,1.)+average);
  float surprise=max(max(abs(deviation.r),abs(deviation.g)),max(abs(deviation.b),abs(deviation.a)));
  float spread=(known.x+surprise*surprise/(count+1.))*count/(count+1.);
`;
