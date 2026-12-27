/** Gullies and ribs of a mountain side, from the texel of the heightfield down to the pixel. */
export const GULLIES = /* glsl */ `
/** The widest gullies (km from rib to rib): about three texels of the heightfield, which holds all that is larger. */
const float GULLY_KM=.19;
const int GULLY_OCTAVES=6;
/** Each octave is this much smaller than the one before. */
const float GULLY_STEP=.46;
/** Depth of a gully as a share of its width. */
const float GULLY_DEPTH=.115;
/** How far the sides of a gully turn the smaller ones that drain into it. */
const float GULLY_BRANCHING=1.5;
/** Depth of the gullies on a wall as a share of that on a slope. */
const float WALL_GULLIES=.42;

struct Gullies{
  float height; // km, about zero on average
  vec2 slope;   // d height / d xz
  float carved; // 1 along the bed of a gully, -1 on the crest of a rib, 0 on average
};

/** How whole the smaller gullies are at a point: broken in patches, more so the steeper the face. */
vec3 gulliesLeft(vec3 p,float upness,float fp){
  vec4 faults=solidNoise(p,.34,fp);
  vec3 patches=smoothstep(vec3(.30),vec3(.64),faults.gba+.35*(faults.agb-.48));
  return mix(vec3(1.),patches*vec3(1.2,.8,.45),1.-smoothstep(.45,.85,upness));
}

/** Waves that run across a direction, with their own place in every cell: value and gradient per cell. */
vec3 brokenWaves(vec2 q,vec2 across,uint salt){
  vec2 c=floor(q),f=q-c;
  vec2 w=f*f*(3.-2.*f);
  vec3 sum=vec3(0);
  for(int k=0;k<4;k++){
    vec2 o=vec2(k&1,k>>1);
    vec3 r=hashCell(ivec3(ivec2(c+o),17),salt);
    float share=(k&1)==0?1.-w.x:w.x;
    share*=(k>>1)==0?1.-w.y:w.y;
    float phase=(dot(f-o,across)*(.8+.4*r.y)+r.x)*TAU;
    sum+=share*vec3(cos(phase),-sin(phase)*across*TAU*(.8+.4*r.y));
  }
  return sum;
}

/**
 * Water cuts a slope into gullies that run down it, and smaller ones into their sides, so every octave follows the
 * slope that the octaves before it have left. Crests are sharp and beds rounded. An octave fades out before a
 * footprint (km) spans half a gully. Direction of the fall comes from the baked normal, so the march and the
 * shading see the same shapes. "whole" is how much of the gullies is left (second, third and all finer
 * octaves, and in part the widest): faults and ledges break them, or a cliff would be combed from top to foot like the bark of a tree.
 */
Gullies gulliesAt(vec2 xz,vec3 ground,float rise,float fp,int octaves,vec3 whole){
  Gullies g=Gullies(0.,vec2(0),0.);
  vec2 uphill=-ground.xz/max(ground.y,.2);
  float steep=length(uphill);
  // Nothing is cut into flat ground, nor into the shore.
  float cut=smoothstep(.16,.75,steep)*smoothstep(.003,.05,rise);
  if(cut<=.01)return g;
  vec2 q=xz+waveOffset;
  vec2 bent=uphill;
  // A wall sheds its water in sheets: its ribs are shallow, or it would look like bark.
  float worn=mix(1.,WALL_GULLIES,smoothstep(.85,1.7,steep));
  float width=GULLY_KM,weight=.5;
  for(int i=0;i<GULLY_OCTAVES;i++){
    if(i>=octaves)break;
    float seen=1.-smoothstep(.2,.48,fp/width);
    if(seen<=0.)break;
    vec2 fall=bent/max(length(bent),.05);
    vec3 wave=brokenWaves(q/width+float(i)*vec2(7.3,3.1),vec2(-fall.y,fall.x),701u+uint(i)*13u);
    float crest=sqrt(wave.x*wave.x+.012);
    vec2 slope=-wave.x/crest*wave.yz;
    float left=i==0?.3+.7*whole.y:i==1?whole.x:i==2?whole.y:whole.z;
    float depth=GULLY_DEPTH*cut*seen*left*worn;
    g.height+=(.47-crest)*depth*width;
    g.slope+=slope*depth;
    g.carved+=(crest-.47)*2.*weight*cut*seen*left;
    bent+=slope*GULLY_DEPTH*GULLY_BRANCHING*cut*left;
    width*=GULLY_STEP;
    weight*=.62;
  }
  return g;
}

/** Relief (km) of outcrops and gullies over the filtered ground: what a ray meets, and what plants are rooted in. */
float reliefUnderPlants(vec3 p,float ground,float water,vec3 normal,float t){
  float fp=t*pixelAngle;
  return outcropRelief(p.xz,ground,normal.y,t)+gulliesAt(p.xz,normal,ground-water,fp,3,gulliesLeft(p,normal.y,fp)).height;
}
`;
