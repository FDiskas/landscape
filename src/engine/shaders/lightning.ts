export const LIGHTNING_COLOR = /* glsl */ `
const vec3 LIGHTNING_COLOR=vec3(.74,.82,1.);
`;

/** The shape and light of one bolt, for the lens pass and for VR. Lengths are in units of the picture's height. */
export const BOLT = /* glsl */ `
uniform vec4 boltShape; // half width, seed, share in sight, brightness
const int BOLT_BRANCHES=5;

float boltRandom(float cell,float line){return hashCell(ivec3(int(cell),int(line*37.),int(boltShape.y*1000.)),811u).x-.5;}

/** Sideways way of the channel at a share h of its length: large bends first, then ever smaller kinks. */
float boltBend(float h,float line){
  float bend=0.,size=.17,cells=3.;
  for(int i=0;i<6;i++){
    float at=h*cells+line*5.;
    bend+=size*mix(boltRandom(floor(at),line+float(i)),boltRandom(floor(at)+1.,line+float(i)),fract(at));
    size*=.52;cells*=2.1;
  }
  return bend;
}

/** Light of a line at distance d: a white-hot core, never thinner than about a pixel, in a soft halo. */
float boltLight(float d,float width,float pixel){
  float core=max(width,.55*pixel);
  return width/core*14.*exp(-d*d/(core*core))+.55*exp(-d/(width*9.+.002));
}

/** Light of the channel and its branches at a share h of its length (span), and as many lengths to the side. */
float boltAt(float h,float side,float span,float pixel){
  if(h<-.02||h>boltShape.z||abs(side)>.8)return 0.;
  float start=boltBend(0.,0.);
  float channel=boltBend(clamp(h,0.,1.),0.)-start;
  float light=boltLight(abs(side-channel)*span,boltShape.x,pixel);
  for(int i=1;i<=BOLT_BRANCHES;i++){
    float line=float(i);
    float fork=.08+.7*(boltRandom(1.,line)+.5),reach=.14+.26*(boltRandom(2.,line)+.5);
    float along=(h-fork)/reach;
    if(along<0.||along>1.)continue;
    float slope=boltRandom(3.,line)*2.;
    slope+=sign(slope)*.25;
    float branch=boltBend(fork,0.)-start+slope*(h-fork)+.6*(boltBend(h,line)-boltBend(fork,line));
    light+=.38*(1.-along)*boltLight(abs(side-branch)*span/sqrt(1.+slope*slope),boltShape.x*.55,pixel);
  }
  return light*boltShape.w*smoothstep(-.02,.10,h);
}
`;

/** Lightning drawn over the finished picture, so a strike costs one lens pass and no ray tracing. */
export const LIGHTNING = /* glsl */ `
uniform vec4 boltLine;  // where the channel starts and ends on the picture
uniform vec4 boltGlow;  // centre, reach, brightness
${LIGHTNING_COLOR}
${BOLT}
vec3 withLightning(vec3 hdr,vec2 uv,float guideLodBase){
  if(boltGlow.w<=0.)return hdr;
  float aspect=fullResolution.x/fullResolution.y;
  // No cloud there means no lightning there: clear sky lets neither channel nor glow show.
  float clearSky=textureLod(guideTex,clamp(boltGlow.xy,.02,.98),guideLodBase+5.).a;
  float cloudy=1.-smoothstep(.15,.6,clearSky);
  float away=length((uv-boltGlow.xy)*vec2(aspect,1.))/boltGlow.z;
  float glow=boltGlow.w*cloudy*exp(-away*1.3);
  // The clouds light up with their own shapes, so brighten what is there.
  hdr=hdr*(1.+2.6*glow*LIGHTNING_COLOR)+.035*glow*LIGHTNING_COLOR;
  if(boltShape.w<=0.)return hdr;

  vec2 scaled=vec2(aspect,1.);
  vec2 top=boltLine.xy*scaled,way=boltLine.zw*scaled-top;
  float span=max(length(way),1e-4);
  vec2 down=way/span,from=uv*scaled-top;
  float h=dot(from,down)/span,side=dot(from,vec2(-down.y,down.x))/span;
  return hdr+LIGHTNING_COLOR*boltAt(h,side,span,1./fullResolution.y)*cloudy;
}
`;
