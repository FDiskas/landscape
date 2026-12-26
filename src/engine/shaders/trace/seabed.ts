/** The floor of the sea by the coast, seen through the water. Depths and lengths in metres, `Coast` from coast.ts. */
export const SEABED = /* glsl */ `
struct Medium {vec3 extinction;vec3 scatter;vec3 bubbles;};

/** Depth (m) past which nothing of the floor reaches the eye. */
const float DEEPEST_SEEN=24.;
/** Samples of the floor along a ray: strides, halvings of the last one, and those round the hit for its lean and its shade. */
const int FLOOR_STRIDES=13,FLOOR_HALVINGS=3,FLOOR_TAPS=6;
/** Distance (m) at which higher ground nearby takes light from the floor. */
const float FLOOR_SHADE_M=.85;
/** How much (km per m of water) the water blurs what lies behind it. */
const float WATER_BLUR=.0000035;
/** Footprint (km) up to which a ray looks for the point where it meets the floor. From further off it lies straight below. */
const float FLOOR_RELIEF_SEEN=.0011;

struct Seabed{
  Coast coast;  // the coast where the ray meets the floor
  vec2 xz;      // that place (km)
  vec3 normal;
  float depth;  // m under the sea
  float seen;   // m of water between the eye's ray at the surface and the floor
  float shelter; // share of the sky's light that higher ground nearby leaves
  float fp;     // footprint (km) with the blur of the water
};

/** Follows a refracted ray from the surface, "y" (m) over the mean sea, to the floor. One loop, because each call of coastAt is slow to compile. */
Seabed traceSeabed(vec2 xz,float y,vec3 ray,float t,float fp){
  Seabed s;
  float drop=max(-ray.y,.4);
  vec2 way=ray.xz*.001;
  bool relief=fp<FLOOR_RELIEF_SEEN;
  float at=0.,before=0.,near=0.,far=0.,spread=0.,around=0.;
  int halvings=0,tap=relief?-1:0;
  vec2 rise=vec2(0);
  s.fp=fp;
  underWater=true;
  for(int i=0;i<=FLOOR_STRIDES+FLOOR_HALVINGS+FLOOR_TAPS;i++){
    vec2 q=xz+way*at;
    if(tap>0){
      float turn=float(tap)*2.399;
      vec2 off=tap==1?vec2(1,0):tap==2?vec2(0,1):vec2(cos(turn),sin(turn))*FLOOR_SHADE_M/spread;
      q=s.xz+off*spread*.001;
    }
    vec2 plain=plainGroundSample(q,t);
    Coast c=coastAt(q,plain,s.fp);
    float ground=mix((plain.x-plain.y)*1000.,c.ground,coastFade(t));
    if(tap>=0){
      if(tap==0){
        s.coast=c;s.xz=q;
        s.depth=max(-ground,.02);
        s.seen=(s.depth+y)/drop;
        s.fp=fp+WATER_BLUR*s.seen;
        spread=max(.05,s.fp*1000.);
      }else if(tap<3){
        if(tap==1)rise.x=ground+s.depth;else rise.y=ground+s.depth;
      }else{
        around+=max(ground+s.depth,0.);
      }
      if(++tap>=FLOOR_TAPS)break;
      continue;
    }
    float over=y-drop*at-ground;
    if(halvings==0){
      if(over>0.&&i<FLOOR_STRIDES-1){
        if(drop*at>DEEPEST_SEEN*1.3){tap=0;continue;}
        before=at;
        at+=max(over*.62,.07+.02*at);
        continue;
      }
      if(over>0.||at<=0.){tap=0;continue;}
      near=before;far=at;
    }else if(over<0.)far=at;else near=at;
    at=.5*(near+far);
    if(++halvings>FLOOR_HALVINGS)tap=0;
  }
  underWater=false;
  s.normal=normalize(vec3(-rise.x,spread,-rise.y));
  s.shelter=1./(1.+.8*around/(float(FLOOR_TAPS-3)*FLOOR_SHADE_M));
  return s;
}

/** Waves whose lenses make the net of light on the floor. */
const int LENS_WAVES=13;
/** Wavelengths (m) of the shortest and the longest of them. */
const vec2 LENS_METRES=vec2(.42,2.6);
/** Height of the sun (sine) at which it begins to draw that net, and at which it draws all of it. */
const vec2 CAUSTIC_SUN=vec2(.10,.60);

/**
 * How much the waves gather the light of the sun at a point of the floor, 1 on average. Each wave bends the beam by its
 * slope; where neighbouring rays cross, the floor is bright. Multiply only the direct beam by it: shade, cloud and murk
 * take the net away with the light that draws it.
 */
float caustics(vec2 metres,float depth,float fp,float turbid){
  float drawn=smoothstep(CAUSTIC_SUN.x,CAUSTIC_SUN.y,sunDir.y)*smoothstep(.05,.7,depth)*exp(-depth*(.13+.5*turbid))
    *(1.-smoothstep(.00005,.00032,fp))*smoothstep(.02,.3,ripples);
  if(drawn<.01)return 1.;
  vec4 bend=detailNoise(metres*.001,.0071,.63,fp);
  vec2 q=metres+(bend.gb-.48)*1.1;
  // Gusts leave some stretches with hardly a wave to focus the light.
  float rough=mix(.45,1.25,smoothstep(.36,.60,detailNoise(metres*.001,.037,.21,fp).g));
  vec3 curve=vec3(0);
  for(int i=0;i<LENS_WAVES;i++){
    vec3 r=hashCell(ivec3(i,71,5),907u);
    float k=TAU/(LENS_METRES.x*pow(LENS_METRES.y/LENS_METRES.x,(float(i)+r.x)/float(LENS_WAVES)));
    float turn=r.y*TAU;
    vec2 d=vec2(cos(turn),sin(turn));
    float phase=k*dot(d,q)-cloudTime*sqrt(9.81*k)+r.z*TAU;
    curve+=sqrt(k)*cos(phase)*vec3(d*d,d.x*d.y);
  }
  // Light has gone out of focus again in deep water.
  curve*=rough*.105*min(depth,3.2);
  float area=(1.-curve.x)*(1.-curve.y)-curve.z*curve.z;
  float gathered=1.16/(abs(area)+.20+.05*depth);
  return mix(1.,clamp(gathered,.45,3.4),drawn);
}

/** Size (m) of the cells that hold a few blades of weed each, large and small, and the footprint (km) at which single blades are lost. */
const vec2 BLADE_CELLS=vec2(1.15,.52);
const float BLADES_SEEN=.000030;

/** Blades of weed that the surge combs over the floor: cover (x), tone (y), and their lean (zw). */
vec4 weedBlades(vec2 metres,vec2 pull,float dense){
  vec4 top=vec4(0.,.5,0.,0.);
  float highest=-1.;
  for(int k=0;k<54;k++){
    int scale=k/27;
    float size=scale==0?BLADE_CELLS.x:BLADE_CELLS.y;
    int cellAt=k-27*scale;
    vec2 cell=floor(metres/size)+vec2((cellAt/3)%3-1,cellAt/9-1);
    vec3 r=hashCell(ivec3(ivec2(cell),cellAt%3+3*scale),937u);
    if(r.z>dense)continue;
    vec3 s=hashCell(ivec3(ivec2(cell),cellAt%3+3*scale),941u);
    float turn=(s.x-.5)*1.3,co=cos(turn),si=sin(turn);
    vec2 along=vec2(co*pull.x-si*pull.y,si*pull.x+co*pull.y);
    vec2 d=metres-(cell+r.xy)*size;
    float reach=size*mix(.45,.98,s.y);
    float u=dot(d,along)/reach;
    if(u<0.||u>1.)continue;
    float v=dot(d,vec2(-along.y,along.x))-(s.z-.5)*.7*u*u*reach;
    float width=reach*mix(.060,.135,s.z)*sqrt(u+.02)*(1.-u*u*u);
    if(abs(v)>width)continue;
    float height=r.z/dense+.35*u;
    if(height<highest)continue;
    highest=height;
    float across=v/width;
    top=vec4(1.,.25+.55*s.y+.25*u-.22*(1.-smoothstep(0.,.25,abs(across))),vec2(-along.y,along.x)*across*.55);
  }
  return top;
}

/** Light that the floor sends up, before the water between it and the surface dims it. */
vec3 shadeSeabed(Seabed s,vec3 sky,vec3 incident,Medium medium){
  float fp=s.fp;
  vec3 p=vec3(s.xz.x,waterLevel-s.depth*.001,s.xz.y);
  vec3 n=s.normal;
  float ground=waterLevel-s.depth*.001;
  vec3 colour=vec3(0);
  float loose=s.coast.sediment;
  vec4 lie=detailNoise(s.xz,.0127,.37,fp);
  // A thin skin of sand ends in rags among the stones, not along a line.
  loose=smoothstep(.22,.78,loose+((lie.b-.48)*.9+(lie.g-.48)*.8)*(1.-abs(2.*loose-1.)));
  if(loose<.99){
    vec3 rock=rockAlbedo(p,fp,0.,rockBeds(s.xz,ground,fp),0.)*rockSeries(p,ground,fp);
    vec4 cut=beddedRock(p,n,fp);
    vec3 lean=normalize(n+cut.xyz*.62);
    rock=coastRock(rock,p,-s.depth,n.y,cut.w,fp);
    SeaGrowth growth=seaGrowth(p,-s.depth,n.y,fp);
    float close=1.-smoothstep(BLADES_SEEN*.45,BLADES_SEEN,fp);
    if(growth.weed>.02&&close>0.){
      vec2 comb=normalize(swell.xy*.32+detailNoise(s.xz,.0093,.71,fp).gb-.48+vec2(1e-4));
      vec4 blade=weedBlades(s.xz*1000.+(lie.gb-.48)*.5,comb,.25+.75*growth.weed);
      vec3 frond=growth.colour*(.50+.95*blade.y);
      float lies=blade.x*close*smoothstep(.10,.50,growth.weed);
      rock=mix(rock*mix(1.,.62,close*growth.weed),frond,lies);
      lean=normalize(mix(lean,normalize(vec3(blade.z,1.,blade.w)),lies*.8));
    }
    n=lean;
    colour=rock;
  }
  if(loose>.01){
    vec4 grain=detailNoise(s.xz+(lie.gb-.48)*.0021,.00047,.71,fp),stones=detailNoise(s.xz,.0091,.29,fp),banks=detailNoise(s.xz,.061,.53,fp);
    vec4 drifts=detailNoise(s.xz+(banks.gb-.48)*.012,.173,.83,fp);
    // Fine marks show in some places only: an even grain would print one scale over the whole floor.
    float marked=smoothstep(.40,.62,banks.a*.5+drifts.b*.5);
    vec3 sand=vec3(.262,.226,.164)*(.62+.46*drifts.g+.34*(banks.b-.48)+(.30*(stones.b-.48)+.12*(grain.g-.48))*marked);
    // Gravel gathers by the rocks and where the waves pull hardest. Fine sand settles in the lee.
    float coarse=smoothstep(.46,.72,drifts.b*.34+banks.g*.22+.08*stones.g+.26*s.coast.hard+.45*(1.-loose));
    vec3 gravel=mix(vec3(.085,.074,.058),vec3(.215,.188,.146),smoothstep(.26,.70,grain.b*.55+stones.a*.45));
    sand=mix(sand,gravel,coarse*.85);
    float litter=smoothstep(.56,.70,stones.g*.25+banks.a*.35+drifts.a*.40)*exp(-s.depth/WEED_LIGHT_M);
    sand=mix(sand,vec3(.052,.040,.018),litter*.7);
    vec3 level=normalize(s.normal+vec3(grain.g-.48,0.,grain.a-.48)*(.04+.08*marked+.22*coarse));
    colour=mix(colour,sand,loose);
    n=normalize(mix(n,level,loose));
  }
  // The beam bends down as it enters: even a low sun comes from above here, but little of it gets in.
  vec3 beam=-refract(-sunDir,vec3(0,1,0),.75);
  float entering=max(sunDir.y,0.)*(1.-(.02+.98*pow(1.-sat(sunDir.y),5.)));
  float slant=1./max(beam.y,.5);
  vec3 direct=incident*entering*slant*max(dot(n,beam),0.)*exp(-medium.extinction*s.depth*(slant-1.));
  // On a steep face the net would run down in streaks.
  direct*=mix(1.,caustics(s.xz*1000.-beam.xz*slant*s.depth,s.depth,fp,marineScatter.w),smoothstep(.62,.92,s.normal.y));
  vec3 diffuse=sky*(.52+.40*n.y)*s.shelter;
  return colour*(direct*mix(.55,1.,s.shelter)+diffuse);
}
`;
