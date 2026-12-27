import { COMMON } from "./common";
import {
  BROADLEAF_BOX_RADIUS,
  CONIFER_BOX_RADIUS,
  CYPRESS_LEE_SHIFT,
  TREE_SDF_RANGE,
  TREE_TILE,
  TREE_Y_MIN,
  TREE_Y_SPAN,
} from "../treeAtlas";

/**
 * Startup 3D bake of the canonical plants of `TREE_TILE`, tiled along X. Each is grown from its parts: whorls of bent
 * branches for the conifers, limbs that fork into twigs with a leaf cluster each for the other trees and the shrubs,
 * arching blades and stems for grasses and herbs.
 *
 * Output channels (RGBA8, LINEAR, CLAMP_TO_EDGE, no mipmaps):
 *   R = foliage SDF encoded around 0.5 (range +/- TREE_SDF_RANGE * height)
 *   G = wood SDF encoded around 0.5 (trunk, roots, limbs, stubs); on grasses and herbs the seed or flower heads
 *   B = how much of the sky the plant itself hides (0 = open tips, 1 = deep inside or below)
 *   A = tip freshness (0 = old leaves near the wood, 1 = outer sprays)
 */
export const BAKE_TREE_VOLUME = /* glsl */ `
${COMMON}
uniform float layer;
uniform vec3 tileSize;
uniform int tileCount;
out vec4 frag;

const float SDF_RANGE=${TREE_SDF_RANGE};
const float Y_MIN=${TREE_Y_MIN};
const float Y_SPAN=${TREE_Y_SPAN};
const float CONIFER_BOX_R=${CONIFER_BOX_RADIUS};
const float BROADLEAF_BOX_R=${BROADLEAF_BOX_RADIUS};
const float LEE_SHIFT=${CYPRESS_LEE_SHIFT};
const float GOLDEN_ANGLE=2.39996;

/** Distance to the leaves (x), to wood or flower heads (y), share of the sky hidden (z), freshness of the leaves (w). */
vec4 nothing(){return vec4(1.,1.,0.,.5);}

float encodeSdf(float d){return sat(.5+d/(2.*SDF_RANGE));}

float smin(float a,float b,float k){
  float h=sat(.5+.5*(b-a)/k);
  return mix(b,a,h)-k*h*(1.-h);
}

/** Tapered capsule from a (radius r0) to b (radius r1). */
float sdTaperedCapsule(vec3 p,vec3 a,vec3 b,float r0,float r1){
  vec3 pa=p-a,ba=b-a;
  float h=sat(dot(pa,ba)/max(dot(ba,ba),1e-6));
  return length(pa-ba*h)-mix(r0,r1,h);
}

float bakeValueNoise(vec3 p,uint salt){
  vec3 i=floor(p);
  vec3 f=p-i;
  vec3 u=f*f*(3.-2.*f);
  ivec3 c=ivec3(i)+ivec3(4096);
  float total=0.;
  for(int k=0;k<8;k++){
    ivec3 o=ivec3(k&1,k>>1&1,k>>2&1);
    vec3 w=mix(1.-u,u,vec3(o));
    total+=hashCell(c+o,salt).x*w.x*w.y*w.z;
  }
  return total;
}

float bakeFbm(vec3 p,uint salt){
  float total=0.,weight=.56;
  for(int i=0;i<3;i++){
    total+=bakeValueNoise(p,salt+uint(i)*17u)*weight;
    p=p*2.07+vec3(7.3,3.1,11.7);
    weight*=.52;
  }
  return total;
}

/** Trunk radius with roots that spread in a few buttresses. */
float trunkRadius(vec3 q,float base,float top){
  float y=max(q.y,0.);
  float buttress=1.+.34*sin(atan(q.z,q.x)*5.+1.3)+.2*sin(atan(q.z,q.x)*3.+.4);
  float flare=1.+(.95+.6*buttress)*exp(-y*30.);
  return base*flare*pow(sat(1.-y/top),.62);
}

/** How far the trunk strays from plumb. */
vec2 trunkSpine(float y,float phase,float amp){
  float yc=max(y,0.);
  return vec2(sin(yc*5.2+phase)-sin(phase),cos(yc*4.1+phase*1.7)-cos(phase*1.7))*amp;
}

// ---------------------------------------------------------------- conifers
struct ConiferHabit{float crownBase;float reach;int tiers;float rise;float droop;float spray;float hang;float gaps;uint salt;};

ConiferHabit coniferHabit(int tile){
  if(tile==${TREE_TILE.spruceB})return ConiferHabit(.27,.17,17,.05,.45,.026,.030,.34,113u);
  if(tile==${TREE_TILE.larch})return ConiferHabit(.20,.225,15,.24,.30,.024,.017,.22,157u);
  return ConiferHabit(.07,.235,18,.04,.62,.032,.040,.14,79u);
}

/**
 * A conifer: whorls of branches that leave the trunk level, sag under their load and lift at the tip. Lengths differ
 * from branch to branch and some are gone, so the outline is ragged and the sky shows between the tiers.
 */
vec4 evalConifer(vec3 p,int tile){
  ConiferHabit h=coniferHabit(tile);
  vec2 spine=trunkSpine(p.y,float(tile)+.73,.006);
  vec3 q=vec3(p.x-spine.x,p.y,p.z-spine.y);
  float radial=length(q.xz);
  vec4 plant=nothing();
  plant.y=max(radial-trunkRadius(q,.0135,1.02),max(q.y-1.,Y_MIN-q.y));
  float spacing=(1.-h.crownBase)/float(h.tiers);
  float around=atan(q.z,q.x);
  // A drooping branch reaches the height of tiers below its own.
  int home=int(floor((q.y-h.crownBase)/spacing));
  float hidden=0.;
  for(int k=-2;k<=4;k++){
    int tier=home+k;
    if(tier<0||tier>=h.tiers)continue;
    float up=(float(tier)+.5)/float(h.tiers);
    vec3 whorl=hashCell(ivec3(tier+32,4,7),h.salt);
    int count=5+int(whorl.z*2.99);
    for(int b=0;b<count;b++){
      vec3 r=hashCell(ivec3(tier+32,b,13),h.salt+29u);
      vec3 s=hashCell(ivec3(tier+32,b,17),h.salt+41u);
      if(s.x<h.gaps*(1.-.7*up))continue;
      float reach=h.reach*pow(1.-up,.80)*(.52+.62*r.x)+.012;
      float angle=(float(b)+whorl.x+(r.y-.5)*.75)*TAU/float(count);
      float attach=h.crownBase+(1.-h.crownBase)*(up+(s.y-.5)*.9/float(h.tiers));
      vec2 dir=vec2(cos(angle),sin(angle));
      float along=dot(q.xz,dir);
      float side=dot(q.xz,vec2(-dir.y,dir.x));
      side+=sin(along/reach*3.+r.z*TAU)*.012;
      float u=sat(along/reach);
      float axis=attach+reach*(h.rise*u-h.droop*u*u+h.droop*.52*u*u*u*u)*(1.05-.8*up);
      vec3 at=vec3(along-clamp(along,0.,reach),q.y-axis,side);
      plant.y=min(plant.y,length(at)-mix(.0056,.0018,u)*(1.2-.6*up));
      // Side shoots stand off in a flat fan, and hang the more the older the branch is.
      float comb=.5+.5*sin(along*(128.+38.*r.z)+sign(side)*1.4+s.z*TAU);
      float wide=h.spray*(1.25-.65*up)*pow(sin(PI*pow(mix(.13,1.,u),.72)),.65)*(.62+.62*comb);
      float bare=reach*(.10+.22*s.z)*(1.-up);
      float hang=h.hang*(.55+.75*r.y)*(1.-.5*up)*(1.-.45*u);
      float fallen=q.y-(axis-abs(side)*.45-hang*.42);
      float thick=hang*(.58+.38*comb)+.004;
      float leaf=max(max(abs(side)-wide,abs(fallen)-thick*sqrt(sat(1.-abs(side)/max(wide,.001))+.05)),max(along-reach,bare-along));
      if(leaf<plant.x){plant.x=leaf;plant.w=sat(.15+.75*u+.2*comb);}
      hidden+=smoothstep(.055,-.01,length(vec2(max(abs(side)-wide,0.),max(along-reach,0.))))*smoothstep(.0,.03,axis-q.y);
    }
  }
  float leader=length(vec2(radial,max(0.,q.y-.985)))-.004-.012*sat((.985-q.y)*9.);
  plant.x=min(plant.x,max(leader,.90-q.y));
  plant.x+=(.47-bakeFbm(q*38.+float(tile)*4.,h.salt+61u))*.026;
  plant.x=max(plant.x,max(abs(p.x),abs(p.z))-(CONIFER_BOX_R-.008));
  float envelope=h.reach*pow(sat(1.-(q.y-h.crownBase)/(1.-h.crownBase)),.80)+.02;
  float inside=1.-smoothstep(.25,.95,radial/envelope);
  plant.z=sat(1.-exp(-hidden*.42)+.0+.42*inside*(1.-smoothstep(.75,1.,q.y)));
  return plant;
}

// ---------------------------------------------------------------- trees and shrubs with limbs
/**
 * How a plant grows its limbs. Pairs are for the lowest and the highest limb. "stem" is the radius of the trunk, or 0
 * for a plant that branches from the ground. "elbow" sags a limb before it rises. "wind" (0..1) turns limbs downwind.
 */
struct LimbHabit{
  float stem;float stemTop;vec2 root;vec2 reach;vec2 rise;float elbow;float limb;int limbs;
  float twig;float twigRise;float cluster;float flatness;float ragged;float hollow;float wind;float lean;uint salt;
};

LimbHabit limbHabit(int tile){
  if(tile==${TREE_TILE.broadleafB})return LimbHabit(.0165,.93,vec2(.24,.84),vec2(.25,.09),vec2(.17,.12),.02,.0085,15,.095,-.12,.062,1.05,.060,.05,0.,.018,227u);
  if(tile==${TREE_TILE.pine})return LimbHabit(.021,.90,vec2(.44,.86),vec2(.27,.13),vec2(.07,.10),.05,.0105,13,.095,.32,.066,.56,.052,.07,.12,.03,269u);
  if(tile==${TREE_TILE.cypress})return LimbHabit(.034,.62,vec2(.17,.55),vec2(.47,.40),vec2(.26,.40),.10,.0165,14,.115,.18,.074,.42,.046,.05,.85,.10,307u);
  if(tile==${TREE_TILE.thicket})return LimbHabit(0.,0.,vec2(.0,.02),vec2(.34,.12),vec2(.26,.84),-.03,.013,13,.12,.25,.080,.86,.070,.12,.10,0.,353u);
  if(tile==${TREE_TILE.shrub})return LimbHabit(0.,0.,vec2(.0,.02),vec2(.40,.12),vec2(.10,.80),-.05,.013,16,.13,.35,.083,.80,.066,.14,.10,0.,401u);
  if(tile==${TREE_TILE.heath})return LimbHabit(0.,0.,vec2(.0,.02),vec2(.36,.08),vec2(.24,.88),-.02,.0105,17,.10,.95,.044,1.75,.050,.03,.05,0.,439u);
  return LimbHabit(.030,.72,vec2(.20,.60),vec2(.33,.13),vec2(.20,.32),.05,.0155,14,.115,.22,.084,.78,.066,.10,.06,.03,193u);
}

vec3 bentLimb(vec3 a,vec3 elbow,vec3 b,float t){return mix(mix(a,elbow,t),mix(elbow,b,t),t);}

const int TWIGS=6;

/** Pulls a leaf cluster in under the dome of the crown. The box of the model would cut one that reaches past it flat. */
vec3 underDome(vec3 at,float radius,float shift){
  vec2 out2=at.xz-vec2(shift,0.);
  float away=length(out2),most=BROADLEAF_BOX_R-.030-radius;
  if(away>most)at.xz=vec2(shift,0.)+out2*most/away;
  float spread=min(away,most)/BROADLEAF_BOX_R;
  at.y=min(at.y,1.02-.24*spread*spread-radius*.9);
  return at;
}

vec4 evalLimbed(vec3 p,int tile){
  LimbHabit h=limbHabit(tile);
  float phase=float(h.salt)*.37;
  float shift=tile==${TREE_TILE.cypress}?LEE_SHIFT:0.;
  vec4 plant=nothing();
  vec2 spine=trunkSpine(p.y,phase,h.lean)+vec2(h.wind*h.lean*1.9*p.y,0.);
  if(h.stem>0.){
    vec3 q=vec3(p.x-spine.x,p.y,p.z-spine.y);
    plant.y=max(length(q.xz)-trunkRadius(q,h.stem,h.stemTop*1.25),max(q.y-h.stemTop,Y_MIN-q.y));
  }
  float hidden=0.,nearest=1.;
  for(int i=0;i<h.limbs;i++){
    float u=(float(i)+.5)/float(h.limbs);
    vec3 r=hashCell(ivec3(i+10,1,3),h.salt);
    vec3 s=hashCell(ivec3(i+10,2,5),h.salt);
    float azimuth=float(i)*GOLDEN_ANGLE+phase+(r.x-.5)*1.2;
    vec2 dir=normalize(vec2(cos(azimuth),sin(azimuth))+vec2(h.wind*.95,.0001));
    float reach=mix(h.reach.x,h.reach.y,pow(u,1.3))*(.58+.62*r.z)*(1.+h.wind*(.62*dir.x-.22));
    float rise=mix(h.rise.x,h.rise.y,u)*(.72+.52*s.x);
    float y0=mix(h.root.x,h.root.y,u)+(h.stem>0.?(r.y-.5)*.06:0.);
    vec2 foot=trunkSpine(y0,phase,h.lean)+vec2(h.wind*h.lean*1.9*y0,0.);
    if(h.stem<=0.)foot=dir*.10*r.y;
    vec3 a=vec3(foot.x,y0,foot.y);
    vec3 b=underDome(a+vec3(dir.x*reach,rise,dir.y*reach),h.cluster*.6,shift);
    vec3 elbow=mix(a,b,.5)+vec3(-dir.y,0.,dir.x)*reach*.42*(s.y-.5)-vec3(0.,h.elbow*(.5+s.z),0.);
    float size=length(b-a);
    if(length(p-mix(a,b,.6))-(.62*size+h.twig*1.4+h.cluster*2.)>SDF_RANGE)continue;
    vec3 from=a;
    for(int k=1;k<=4;k++){
      float t=float(k)/4.;
      vec3 to=bentLimb(a,elbow,b,t);
      plant.y=smin(plant.y,sdTaperedCapsule(p,from,to,h.limb*(1.12-.82*(t-.25)),h.limb*(1.12-.82*t)),.006);
      from=to;
    }
    for(int j=0;j<TWIGS;j++){
      vec3 q=hashCell(ivec3(i,j+1,9),h.salt+41u);
      vec3 w=hashCell(ivec3(i,j+1,11),h.salt+53u);
      float t=1.-float(j)*(h.stem>0.?.125:.155)-.06*q.x;
      vec3 at=bentLimb(a,elbow,b,t);
      float turn=j==0?(q.x-.5)*.5:(j%2==0?1.:-1.)*(.55+.85*q.x);
      vec2 out2=vec2(cos(turn)*dir.x-sin(turn)*dir.y,sin(turn)*dir.x+cos(turn)*dir.y);
      float extent=h.twig*(.45+.85*q.y);
      // One leaf cluster at the tip. Its size varies a lot, and some twigs are bare.
      float radius=h.cluster*(.42+.86*w.x)*(w.y<.10?.3:1.);
      vec3 tip=underDome(at+vec3(out2.x,h.twigRise+(q.z-.42)*.9,out2.y)*extent,radius,shift);
      plant.y=min(plant.y,sdTaperedCapsule(p,at,tip,h.limb*.42,h.limb*.16));
      vec3 rel=p-tip-vec3(0.,radius*h.flatness*.25,0.);
      rel.y/=h.flatness*(.8+.45*w.z);
      float leaf=(length(rel)-radius)*min(h.flatness,1.);
      plant.x=smin(plant.x,leaf,.008);
      nearest=min(nearest,length(rel)/radius);
      vec3 toward=tip-p;
      float away=length(toward)+radius*.7;
      hidden+=radius*radius/(away*away)*sat(.42+.9*toward.y/away);
    }
  }
  float seed=float(tile)*3.1;
  float sprays=bakeFbm(p*17.+seed,h.salt+53u);
  float shoots=bakeValueNoise(p*46.+seed,h.salt+89u);
  plant.x+=(.50-sprays)*h.ragged*1.7+(.5-shoots)*.030;
  // Leaves grow where the light is, so the limbs show inside the crown.
  float core=1.-smoothstep(.0,.17,length(p.xz-spine));
  plant.x+=core*(1.-smoothstep(.45,.80,p.y))*h.hollow;
  plant.x=max(plant.x,max(max(abs(p.x-shift),abs(p.z))-(BROADLEAF_BOX_R-.012),p.y-1.045));
  plant.z=sat(1.-exp(-max(hidden-.16,0.)*1.05));
  plant.w=sat(.18+.62*smoothstep(.35,1.,nearest)+.5*(shoots-.4));
  return plant;
}

/** A dead conifer: a bent, silver trunk with the broken stubs of its branches. */
vec4 evalSnag(vec3 p){
  vec2 spine=trunkSpine(p.y,3.14,.016);
  vec3 q=vec3(p.x-spine.x,p.y,p.z-spine.y);
  float broken=.86+.03*sin(atan(q.z,q.x)*3.+1.2);
  vec4 plant=nothing();
  plant.y=max(length(q.xz)-trunkRadius(q,.0155,1.15),max(q.y-broken,Y_MIN-q.y));
  for(int k=0;k<26;k++){
    vec3 r=hashCell(ivec3(k+50,5,19),311u);
    vec3 s=hashCell(ivec3(k+50,6,19),311u);
    float y0=mix(.14,.80,(float(k)+r.x)/26.);
    float angle=float(k)*GOLDEN_ANGLE+r.y*1.4;
    float reach=mix(.02,.15,r.z*r.z)*(1.15-.8*y0);
    vec2 dir=vec2(cos(angle),sin(angle));
    vec3 a=vec3(0.,y0,0.);
    vec3 b=a+vec3(dir.x*reach,-reach*(.1+.5*s.x),dir.y*reach);
    vec3 c=b+vec3(dir.x-dir.y*(s.y-.5),.35*(s.z-.3),dir.y+dir.x*(s.y-.5))*reach*.55;
    plant.y=min(plant.y,min(sdTaperedCapsule(q,a,b,.0062,.004),sdTaperedCapsule(q,b,c,.004,.0018)));
  }
  return plant;
}

// ---------------------------------------------------------------- grasses and herbs
/** A tuft of blades that rise from one root and arch outward; seeding ones carry stiff culms with a plume. */
vec4 evalGrass(vec3 p,bool seeding){
  uint salt=seeding?547u:503u;
  vec4 plant=nothing();
  int blades=seeding?84:96;
  int culms=seeding?17:0;
  for(int i=0;i<blades;i++){
    vec3 r=hashCell(ivec3(i,3,1),salt);
    vec3 s=hashCell(ivec3(i,5,2),salt);
    bool culm=i<culms;
    float angle=float(i)*GOLDEN_ANGLE+r.x;
    vec2 dir=vec2(cos(angle),sin(angle));
    float height=culm?.74+.20*r.y:(seeding?.20+.34*r.y:.34+.58*r.y*r.y);
    float reach=culm?.05+.17*r.z:.10+.33*r.z;
    vec3 a=vec3(dir.x,0.,dir.y)*.13*sqrt(s.x)-vec3(0.,.03,0.);
    vec3 top=a+vec3(dir.x*reach*.42,height,dir.y*reach*.42);
    // Blades nod over at the tip; culms stay nearly straight.
    vec3 tip=a+vec3(dir.x*reach,height*(culm?1.05:mix(.98,.55,s.y)),dir.y*reach);
    float wide=culm?.0046:.0072;
    vec3 from=a;
    for(int k=1;k<=3;k++){
      float t=float(k)/3.;
      vec3 to=bentLimb(a,top,tip,t);
      plant.x=min(plant.x,sdTaperedCapsule(p,from,to,wide*(1.30-.80*t),wide*(1.03-.80*t)));
      from=to;
    }
    if(culm){
      vec3 plume=tip+normalize(tip-top+vec3(0.,.02,0.))*.10;
      float bristle=.5+.5*sin((p.y+p.x*.7)*210.+s.z*TAU);
      plant.y=min(plant.y,sdTaperedCapsule(p,tip-vec3(0.,.02,0.),plume,.0115,.004)+.004*bristle);
    }
  }
  float middle=1.-smoothstep(.03,.26,length(p.xz));
  plant.z=sat((1.-smoothstep(.0,.42,p.y))*.75+.35*middle*(1.-smoothstep(.2,.7,p.y)));
  plant.w=smoothstep(.05,.7,p.y);
  return plant;
}

/** A leafy perennial: stems from one root, leaves up the stems, a flat flower head on most of them. */
vec4 evalHerb(vec3 p){
  const uint salt=587u;
  vec4 plant=nothing();
  for(int i=0;i<15;i++){
    vec3 r=hashCell(ivec3(i,3,1),salt);
    vec3 s=hashCell(ivec3(i,5,2),salt);
    float angle=float(i)*GOLDEN_ANGLE+r.x;
    vec2 dir=vec2(cos(angle),sin(angle));
    float height=.42+.50*r.y,reach=.08+.29*sqrt((float(i)+.5)/15.)*(.6+.6*r.z);
    vec3 a=vec3(dir.x,0.,dir.y)*.03-vec3(0.,.03,0.);
    vec3 bend=a+vec3(dir.x*reach*.65,height*.5,dir.y*reach*.65);
    vec3 tip=a+vec3(dir.x*reach,height,dir.y*reach);
    plant.x=min(plant.x,min(sdTaperedCapsule(p,a,bend,.010,.008),sdTaperedCapsule(p,bend,tip,.008,.006)));
    for(int j=0;j<7;j++){
      vec3 q=hashCell(ivec3(i,j,7),salt+3u);
      float t=.10+.125*float(j)+.05*q.x;
      vec3 at=bentLimb(a,bend,tip,t);
      float turn=angle+float(j)*2.2+q.y;
      float extent=(.150-.095*t)*(.7+.6*q.z);
      vec3 end=at+vec3(cos(turn),.38-.5*q.x,sin(turn))*extent;
      vec3 rel=p-mix(at,end,.55);
      vec3 axis=normalize(end-at);
      float forward=dot(rel,axis);
      float flat2=length(rel-axis*forward);
      plant.x=min(plant.x,(length(vec2(forward/extent*.017/.55,flat2))-.017)*.6);
    }
    if(s.x<.78){
      vec3 rel=p-tip;
      float bumps=.004*sin(rel.x*330.+s.y*9.)*sin(rel.z*330.+s.z*9.);
      plant.y=min(plant.y,(length(rel*vec3(1.,2.3,1.))-.030-.020*s.y+bumps)*.5);
    }
  }
  plant.z=sat((1.-smoothstep(.05,.62,p.y))*.85);
  plant.w=smoothstep(.15,.8,p.y);
  return plant;
}

vec4 evalPlant(vec3 p,int tile){
  if(tile==${TREE_TILE.snag})return evalSnag(p);
  if(tile<=${TREE_TILE.larch})return evalConifer(p,tile);
  if(tile==${TREE_TILE.herb})return evalHerb(p);
  if(tile==${TREE_TILE.tussock}||tile==${TREE_TILE.seedingGrass})return evalGrass(p,tile==${TREE_TILE.seedingGrass});
  return evalLimbed(p,tile);
}

void main(){
  int tile=clamp(int(floor(gl_FragCoord.x/tileSize.x)),0,tileCount-1);
  vec3 uvw=vec3(fract(gl_FragCoord.x/tileSize.x),gl_FragCoord.y/tileSize.y,(layer+.5)/tileSize.z);
  bool slim=tile<=${TREE_TILE.larch}||tile==${TREE_TILE.snag};
  float boxR=slim?CONIFER_BOX_R:BROADLEAF_BOX_R;
  vec3 p=vec3((uvw.x*2.-1.)*boxR,Y_MIN+uvw.y*Y_SPAN,(uvw.z*2.-1.)*boxR);
  if(tile==${TREE_TILE.cypress})p.x+=LEE_SHIFT;
  vec4 plant=evalPlant(p,tile);
  frag=vec4(encodeSdf(plant.x),encodeSdf(plant.y),plant.z,plant.w);
}
`;
