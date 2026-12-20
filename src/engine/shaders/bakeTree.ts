import { COMMON } from "./common";
import {
  BROADLEAF_BOX_RADIUS,
  CONIFER_BOX_RADIUS,
  TREE_SDF_RANGE,
  TREE_TILE,
  TREE_Y_MIN,
  TREE_Y_SPAN,
} from "../treeAtlas";

/**
 * Startup 3D bake shader for the 6 canonical tree archetypes tiled along X:
 *   0 = Spruce A (full drooping subalpine Norway spruce with lateral fronds)
 *   1 = Spruce B (narrower craggy alpine spruce, higher crown base)
 *   2 = Larch (airy upward-curving feathery whorls, visible inner trunk)
 *   3 = Broadleaf A (irregular oak/beech crown, forked limbs, organic bough masses)
 *   4 = Broadleaf B (taller birch/maple crown, airier multi-tier leafy masses with sky pockets)
 *   5 = Snag (weathered dead spruce trunk with jagged broken stubs)
 *
 * Output channels (RGBA8, LINEAR, CLAMP_TO_EDGE, no mipmaps):
 *   R = foliage SDF encoded around 0.5 (range +/- TREE_SDF_RANGE * height)
 *   G = wood SDF encoded around 0.5 (trunk + flared root + limbs + stubs)
 *   B = pre-baked internal crown AO (0 = sunlit outer tips, 1 = deep shaded interior/underside)
 *   A = fine foliage density / tip-freshness mask (0 = sky gaps, 1 = dense needle/leaf sprays)
 */
export const BAKE_TREE_VOLUME = /* glsl */ `
${COMMON}
uniform float layer;
uniform vec3 tileSize;
uniform int tileCount;
out vec4 frag;

const float SDF_RANGE = ${TREE_SDF_RANGE};
const float Y_MIN = ${TREE_Y_MIN};
const float Y_SPAN = ${TREE_Y_SPAN};
const float CONIFER_BOX_R = ${CONIFER_BOX_RADIUS};
const float BROADLEAF_BOX_R = ${BROADLEAF_BOX_RADIUS};

float encodeSdf(float d){
  return sat(.5+d/(2.*SDF_RANGE));
}

float smin(float a,float b,float k){
  float h=sat(.5+.5*(b-a)/k);
  return mix(b,a,h)-k*h*(1.-h);
}

/** Tapered capsule SDF from a (radius r0) to b (radius r1). */
float sdTaperedCapsule(vec3 p,vec3 a,vec3 b,float r0,float r1){
  vec3 pa=p-a,ba=b-a;
  float h=sat(dot(pa,ba)/max(dot(ba,ba),1e-6));
  return length(pa-ba*h)-mix(r0,r1,h);
}

/** Smooth 3D value noise for organic bough/cluster sculpting during startup bake. */
float bakeValueNoise(vec3 p,uint salt){
  vec3 i=floor(p);
  vec3 f=p-i;
  vec3 u=f*f*(3.-2.*f);
  ivec3 c=ivec3(i)+ivec3(4096);
  float n000=hashCell(c+ivec3(0,0,0),salt).x;
  float n100=hashCell(c+ivec3(1,0,0),salt).x;
  float n010=hashCell(c+ivec3(0,1,0),salt).x;
  float n110=hashCell(c+ivec3(1,1,0),salt).x;
  float n001=hashCell(c+ivec3(0,0,1),salt).x;
  float n101=hashCell(c+ivec3(1,0,1),salt).x;
  float n011=hashCell(c+ivec3(0,1,1),salt).x;
  float n111=hashCell(c+ivec3(1,1,1),salt).x;
  return mix(
    mix(mix(n000,n100,u.x),mix(n010,n110,u.x),u.y),
    mix(mix(n001,n101,u.x),mix(n011,n111,u.x),u.y),
    u.z
  );
}

float bakeFbm(vec3 p,uint salt){
  return bakeValueNoise(p,salt)*.56
    +bakeValueNoise(p*2.07+vec3(7.3,3.1,11.7),salt+17u)*.29
    +bakeValueNoise(p*4.19+vec3(13.1,19.7,5.3),salt+31u)*.15;
}

/** Root-flared canonical trunk radius (normalized to height = 1.0); clamps y at 0. */
float canonicalTrunkRadius(float y,float baseRadius){
  float yc=max(y,0.);
  float flare=1.+.82*exp(-(yc*21.+2.5)*1.1);
  return baseRadius*flare;
}

/** Subtle organic trunk spine offset in XZ. */
vec2 trunkSpine(float y,float seedPhase,float amp){
  float yc=max(y,0.);
  return vec2(sin(yc*3.2+seedPhase),cos(yc*2.6+seedPhase*1.7))*amp*yc;
}

struct ConiferSpec{
  float crownBase;
  float reach;
  float spacing;
  float droop;
  float thickness;
  uint salt;
};

ConiferSpec coniferSpec(int tile){
  if(tile==${TREE_TILE.spruceB})return ConiferSpec(.34,.244,.065,.09,.015,113u);
  if(tile==${TREE_TILE.larch})return ConiferSpec(.24,.22,.059,-.13,.013,157u);
  return ConiferSpec(.13,.242,.051,.35,.017,79u);
}

/** A branch and its paired lateral sprays, in the frame of the nearest spoke of this whorl.
 * The woody rib and the foliage follow the same bent axis, even at broken tips. */
vec3 coniferTier(vec3 q,float along,float tier,ConiferSpec spec){
  float attach=spec.crownBase+(tier+.5)*spec.spacing;
  if(tier<0.||attach>.97)return vec3(1.,0.,1.);
  vec3 whorl=hashCell(ivec3(int(tier)+32,4,7),spec.salt);
  float count=5.+floor(whorl.z*3.);
  float sector=(atan(q.z,q.x)/TAU+.5)*count+whorl.x;
  float spoke=floor(sector+.5);
  vec3 branch=hashCell(ivec3(int(tier)+32,int(mod(spoke,count)),13),spec.salt+29u);
  float angle=(sector-spoke)*TAU/count;
  float radius=length(q.xz);
  float x=radius*cos(angle);
  float side=radius*abs(sin(angle));
  float skirt=sat((.99-attach)/(1.-spec.crownBase));
  float reach=spec.reach*pow(skirt,.74)*(.84+.23*whorl.y)*(.57+.57*branch.x);
  float u=sat(x/reach);
  float lift=.012*u*u+(branch.y-.5)*.032*u;
  float y=(along-tier-.5)*spec.spacing-lift;
  float wood=max(length(vec2(side,y))-mix(.0068,.003,u),x-reach*.94);

  // The secondary shoots diverge in pairs. Each hangs below its parent and curls at the tip.
  float fan=.5+.5*cos((x-.86*side)*232.+branch.z*TAU);
  float spread=(.008+.036*skirt)*(.44+.56*sin(PI*u))*(.44+.68*fan);
  float depth=spec.thickness*(.56+.58*fan)*(1.-.49*u);
  float dy=y+side*(.42+.4*branch.z);
  float leaf=max(abs(dy)-depth,max(side-spread,x-reach));
  leaf=max(leaf,reach*(.07+.22*branch.z)-x);
  float density=sat((.85-.44*u)*(.68+.55*fan));
  return vec3(leaf,density,wood);
}

vec3 evalConifer(vec3 p,int tile){
  ConiferSpec spec=coniferSpec(tile);
  float seed=float(tile)+.73;
  vec2 spine=trunkSpine(p.y,seed,.009);
  vec3 q=vec3(p.x-spine.x,p.y,p.z-spine.y);
  float radial=length(q.xz);
  float bend=radial*(.38+.62*sat(radial/spec.reach));
  float along=(q.y+spec.droop*bend-spec.crownBase)/spec.spacing;
  along+=.17*sin(q.y*16.+seed*5.)+.09*sin(q.y*37.+seed*9.);
  float tier=floor(along);
  vec3 nearest=coniferTier(q,along,tier,spec);
  vec3 other=coniferTier(q,along,tier+(fract(along)<.5?-1.:1.),spec);
  vec2 needles=nearest.x<other.x?nearest.xy:other.xy;
  float clump=bakeFbm(q*31.+vec3(seed*4.),spec.salt+61u);
  float distanceToSprays=needles.x+(.494-clump)*.054;
  float leader=length(vec2(radial,max(0.,q.y-.975)))-.007-.009*sat((.97-q.y)*8.);
  float crown=min(distanceToSprays,max(leader,.81-q.y));
  crown=max(crown,radial-(CONIFER_BOX_R-.022));
  float trunk=canonicalTrunkRadius(q.y,.012)*pow(sat(1.-q.y/.98),.65);
  float wood=max(radial-trunk,max(q.y-.98,Y_MIN-q.y));
  return vec3(crown,sat(needles.y+clump*.45-.15),min(wood,min(nearest.z,other.z)));
}

/** Forked leaders with separate clusters at the ends of secondary branches. */
vec3 evalBroadleaf(vec3 p,int tile){
  bool birch=tile==${TREE_TILE.broadleafB};
  float seed=birch?5.31:1.67;
  uint salt=birch?227u:193u;
  vec2 spine=trunkSpine(p.y,seed,.022);
  vec3 q=vec3(p.x-spine.x,p.y,p.z-spine.y);
  float trunk=canonicalTrunkRadius(q.y,birch?.017:.020)*(1.-.46*sat(q.y/.75));
  float wood=max(length(q.xz)-trunk,max(q.y-.62,Y_MIN-q.y));
  float foliage=1.;
  float spread=birch?.86:1.;
  for(int i=0;i<9;i++){
    float u=float(i)/8.;
    vec3 arm=hashCell(ivec3(i+10,tile+1,3),salt);
    float angle=float(i)*2.39996+seed+(arm.x-.5)*.78;
    float reach=(.16+.075*arm.y)*spread*(1.-.53*u*u);
    float rise=.34+(birch?.44:.365)*u+arm.z*.075;
    vec3 root=vec3(0.,.21+.37*u,0.);
    vec3 fork=vec3(cos(angle)*reach,rise,sin(angle)*reach);
    wood=smin(wood,sdTaperedCapsule(q,root,fork,.015,.008),.006);
    for(int j=0;j<3;j++){
      vec3 twig=hashCell(ivec3(i,j+1,tile+5),salt+41u);
      float azimuth=angle+(float(j)-1.)*(.92+twig.y*.87);
      float extension=(.044+.064*twig.x)*spread;
      vec3 tip=fork+vec3(cos(azimuth)*extension,.027+.07*twig.z,sin(azimuth)*extension);
      wood=min(wood,sdTaperedCapsule(q,fork,tip,.01,.006));
      float size=mix(.076,.124,twig.y);
      vec3 rel=q-tip;
      rel.xz/=spread;
      rel.y*=birch?.99:1.22;
      foliage=smin(foliage,(length(rel)-size)*.76,.013);
    }
  }
  float clusters=bakeFbm(q*12.+seed,salt+53u);
  float tips=bakeValueNoise(q*36.+seed,salt+89u);
  foliage+=(.49-clusters)*.122+(.5-tips)*.039;
  foliage=max(foliage,length(p.xz)-(BROADLEAF_BOX_R-.037));
  foliage=max(foliage,p.y-1.015);
  return vec3(foliage,sat(.34+clusters*.47+tips*.18),wood);
}

/** Evaluates weathered dead snag (tile 5): bent tapered trunk + jagged broken stubs, no foliage. */
vec3 evalSnag(vec3 p){
  vec2 spine=trunkSpine(p.y,3.14,.020);
  vec3 q=vec3(p.x-spine.x,p.y,p.z-spine.y);
  float topH=.82;
  float rTrunk=canonicalTrunkRadius(q.y,.0145)*(1.-.62*sat(max(q.y,0.)/topH));
  float topCut=topH+.025*sin(atan(q.z,q.x)*3.+1.2);
  float wood=max(length(q.xz)-rTrunk,max(q.y-topCut,Y_MIN-q.y));

  for(int k=0;k<12;k++){
    vec3 rk=hashCell(ivec3(k+50,5,19),311u);
    float y0=mix(.16,.74,float(k)/11.+(rk.x-.5)*.06);
    float ang=rk.y*TAU+float(k)*2.399;
    float reach=mix(.035,.125,rk.z)*(1.-.55*sat(y0/topH));
    float slope=mix(-.035,.018,rk.x);
    vec3 a=vec3(0.,y0,0.);
    vec3 b=vec3(cos(ang)*reach,y0+slope,sin(ang)*reach);
    float r0=mix(.006,.009,rk.z)*(1.-.4*y0);
    wood=min(wood,sdTaperedCapsule(q,a,b,r0,r0*.32));
  }
  return vec3(SDF_RANGE,0.,wood);
}

vec3 evalArchetype(vec3 p,int tile){
  if(tile==${TREE_TILE.snag})return evalSnag(p);
  if(tile==${TREE_TILE.broadleafA}||tile==${TREE_TILE.broadleafB})return evalBroadleaf(p,tile);
  return evalConifer(p,tile);
}

void main(){
  int tile=clamp(int(floor(gl_FragCoord.x/tileSize.x)),0,tileCount-1);
  vec3 uvw=vec3(
    fract(gl_FragCoord.x/tileSize.x),
    gl_FragCoord.y/tileSize.y,
    (layer+.5)/tileSize.z
  );
  bool isBroad=(tile==${TREE_TILE.broadleafA}||tile==${TREE_TILE.broadleafB});
  float boxR=isBroad?BROADLEAF_BOX_R:CONIFER_BOX_R;
  vec3 p=vec3((uvw.x*2.-1.)*boxR,Y_MIN+uvw.y*Y_SPAN,(uvw.z*2.-1.)*boxR);

  vec3 res=evalArchetype(p,tile);
  float foliageSdf=res.x;
  float densityMask=res.y;
  float woodSdf=res.z;

  // Multi-direction pre-baked internal crown AO (0 = exposed sunlit tip/top, 1 = deep shadowed interior/underside).
  float crownAo=0.;
  if(tile!=${TREE_TILE.snag}&&min(foliageSdf,woodSdf)<.10){
    vec3 dirs[5]=vec3[5](
      vec3(0.,1.,0.),
      normalize(vec3(.65,.65,.35)),
      normalize(vec3(-.65,.65,.35)),
      normalize(vec3(.35,.65,-.65)),
      normalize(vec3(-.35,.65,-.65))
    );
    float occ=0.;
    for(int d=0;d<5;d++){
      float s1=evalArchetype(p+dirs[d]*.045,tile).x;
      float s2=evalArchetype(p+dirs[d]*.115,tile).x;
      occ+=(1.-smoothstep(-.018,.034,s1))*.58+(1.-smoothstep(-.032,.05,s2))*.42;
    }
    occ/=5.;
    float radialCore=1.-sat(length(p.xz)/(boxR*.78));
    float underShadow=isBroad?(1.-smoothstep(.30,.72,p.y))*.35:0.;
    crownAo=sat(occ*.78+radialCore*.24*(1.-smoothstep(.68,.95,p.y))+underShadow);
  }

  frag=vec4(encodeSdf(foliageSdf),encodeSdf(woodSdf),crownAo,densityMask);
}
`;
