import { COMMON } from "./common";
import {
  BROADLEAF_BOX_RADIUS,
  CONIFER_BOX_RADIUS,
  TREE_SDF_RANGE,
  TREE_TILE,
  TREE_Y_MAX,
  TREE_Y_MIN,
  TREE_Y_SPAN,
} from "../treeAtlas";

/**
 * Startup 3D bake shader for the 6 canonical tree archetypes tiled along X:
 *   0 = Spruce A (full drooping subalpine Norway spruce with lateral fronds)
 *   1 = Spruce B (narrower craggy alpine spruce, higher crown base)
 *   2 = Larch (airy upward-curving feathery whorls, visible inner trunk)
 *   3 = Broadleaf A (irregular oak/beech crown, 4 primary + 8 secondary limbs, organic bough masses)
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
const float Y_MAX = ${TREE_Y_MAX};
const float Y_SPAN = ${TREE_Y_SPAN};
const float CONIFER_BOX_R = ${CONIFER_BOX_RADIUS};
const float BROADLEAF_BOX_R = ${BROADLEAF_BOX_RADIUS};
const float CONIFER_TRUNK_TOP = .85;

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
  float maxWidth;
  float spacing;
  float droop;
  float tipLift;
  float boughThickness;
  float airy;
  float seed;
  uint salt;
};

ConiferSpec coniferSpec(int tile){
  if(tile==${TREE_TILE.spruceB}){
    return ConiferSpec(.12,.192,.060,.45,.018,.025,.24,2.41,113u);
  }
  if(tile==${TREE_TILE.larch}){
    return ConiferSpec(.17,.220,.068,-.14,.012,.020,.48,4.17,157u);
  }
  return ConiferSpec(.065,.215,.054,.40,.020,.028,.16,.73,79u);
}

/**
 * Evaluates one conifer whorl tier with 5-7 asymmetric primary boughs plus
 * chevron lateral sub-shoots fanning off each bough. Returns (foliageSdf, densityMask, radialFrac).
 */
vec3 evalConiferTier(vec3 q,float along,float tier,ConiferSpec spec){
  if(tier<0.)return vec3(1.,0.,1.);
  float attach=spec.crownBase+(tier+.5)*spec.spacing;
  float rise=sat((.96-attach)/max(.96-spec.crownBase,.05));
  if(rise<=0.)return vec3(1.,0.,1.);
  float radial=length(q.xz);
  vec3 tw=hashCell(ivec3(int(tier)+32,int(spec.salt),7),spec.salt);
  float branches=5.+floor(tw.z*3.);
  float ang=atan(q.z,q.x);
  float sector=(ang/TAU+.5)*branches+tw.x;
  float branchIdx=floor(sector+.5);
  float wrappedIdx=mod(branchIdx+branches*4.,branches);
  float phase=(sector-branchIdx)*TAU;
  vec3 bw=hashCell(ivec3(int(tier)+32,int(wrappedIdx),13),spec.salt+29u);
  // Individual limb length with occasional broken/shortened boughs for natural asymmetry.
  float limbLen=mix(.60,1.10,bw.x)*(bw.x<.12?.52:1.);
  float tierReach=spec.maxWidth*pow(rise,.90)*(.84+.24*tw.y)*limbLen+.016*sat(rise*4.);
  // Angular lobe around each primary bough, plus chevron lateral sub-shoots fanning at ~40 degrees.
  float primaryLobe=pow(.5+.5*cos(phase),1.45);
  float perpDist=radial*abs(sin(phase/branches));
  float frondFreq=mix(135.,175.,spec.airy);
  float frondWave=.5+.5*sin((radial-perpDist*.88)*frondFreq+bw.y*TAU);
  float outer=sat(radial/max(tierReach,.01));
  float lateralSpread=mix(.30,1.,primaryLobe)+(.24*frondWave-.05)*smoothstep(.15,.72,outer)*(1.-.45*primaryLobe);
  float boughReach=tierReach*sat(lateralSpread);
  // Subtle per-bough vertical offset + upturned growing tips on outer spruce sprays.
  float tierCenter=tier+.5+(bw.z-.5)*.20;
  float tipCurl=spec.tipLift*outer*outer;
  float dy=(along-tierCenter)*spec.spacing-tipCurl;
  // Boughs thicken near inner shoots and feather gracefully toward airy outer needle tips.
  float fill=mix(spec.boughThickness,spec.boughThickness*mix(.38,.26,spec.airy),outer);
  fill*=.80+.36*frondWave;
  float plate=abs(dy)-fill;
  float radialGap=(radial-boughReach)*.78;
  float sdf=max(plate,radialGap);
  // Carve delicate gaps between lateral fronds in thin outer foliage.
  float tipThin=smoothstep(.48,.94,outer);
  float frondGap=(.46-frondWave)*mix(.011,.020,spec.airy)*tipThin;
  sdf=max(sdf,sdf+frondGap);
  float density=sat(mix(.94,.32,outer)*(.58+.52*frondWave)*(1.-.26*spec.airy));
  return vec3(sdf,density,outer);
}

/** Evaluates conifer foliage (x = sdf, y = densityMask) and wood (z = sdf) in canonical space. */
vec3 evalConifer(vec3 p,int tile){
  ConiferSpec spec=coniferSpec(tile);
  vec2 spine=trunkSpine(p.y,spec.seed,.009);
  vec3 q=vec3(p.x-spine.x,p.y,p.z-spine.y);
  float radial=length(q.xz);
  // Branches leave level near trunk and curve downward (spruce) or lift gently (larch).
  float bend=radial*(.45+.55*sat(radial/(spec.maxWidth*.85)));
  float droop=spec.droop*mix(1.,.32,smoothstep(.55,1.,q.y));
  float along=(q.y+droop*bend-spec.crownBase)/spec.spacing;
  along+=.16*sin(q.y*16.+spec.seed*5.)+.08*sin(q.y*37.+spec.seed*9.);
  float tier=floor(along);
  float neighbour=along-tier<.5?-1.:1.;
  vec3 best=evalConiferTier(q,along,tier,spec);
  vec3 alt=evalConiferTier(q,along,tier+neighbour,spec);
  if(alt.x<best.x)best=alt;

  // Slender feathered spire leader at the top 16% so conifers finish in a crisp organic needle tip.
  float leaderU=sat((q.y-.84)/.155);
  float leaderR=.024*(1.-leaderU)*(1.+.18*sin(atan(q.z,q.x)*5.+q.y*52.));
  float leader=max(radial-leaderR,max(q.y-.995,.82-q.y));
  best.x=smin(best.x,leader,.010);
  // Conical top envelope ensures crown never forms a flat cap and stays well inside Y_MAX.
  best.x=max(best.x,(q.y-.995+radial*2.4)*.42);

  // Sculpt organic spray clusters & sky holes into the baked foliage SDF.
  float n1=bakeFbm(q*22.+vec3(spec.seed*4.),spec.salt+61u);
  float n2=bakeValueNoise(q*44.+vec3(spec.seed*9.),spec.salt+97u);
  float tuftScale=mix(1.,.28,smoothstep(.78,.98,q.y));
  best.x+=(.49-n1)*.026*tuftScale+(.5-n2)*.011*tuftScale;
  float thinTip=smoothstep(.48,.90,best.z);
  float holeCut=(n2-mix(.62,.52,spec.airy))*.032*thinTip*smoothstep(-.032,-.004,best.x);
  best.x=max(best.x,holeCut);
  // Keep the terminal shoot connected after the spray erosion. The atlas
  // otherwise loses the narrow tip between neighbouring voxels.
  best.x=smin(best.x,leader,.006);
  best.x*=.95;

  // Strict box-edge margin so clamping never smears negative SDF onto atlas boundaries.
  best.x=max(best.x,length(p.xz)-(CONIFER_BOX_R-.032));
  best.x=max(best.x,p.y-.995);

  float density=sat(best.y*(.68+.52*n1)*(1.-.45*smoothstep(.58,.88,n2)*thinTip));

  // Tapered conifer trunk to CONIFER_TRUNK_TOP with root flare (y clamped at 0) plus inner bough stubs.
  float rTrunk=canonicalTrunkRadius(q.y,.0155)*pow(sat(1.-max(q.y,0.)/CONIFER_TRUNK_TOP),.72);
  float wood=max(radial-rTrunk,max(q.y-CONIFER_TRUNK_TOP,Y_MIN-q.y));
  if(q.y>spec.crownBase&&q.y<CONIFER_TRUNK_TOP*.88&&radial<spec.maxWidth*.60){
    float tIdx=floor((q.y+droop*bend*.5-spec.crownBase)/spec.spacing);
    vec3 tw=hashCell(ivec3(int(tIdx)+32,int(spec.salt),7),spec.salt);
    float bCount=5.+floor(tw.z*3.);
    float sec=(atan(q.z,q.x)/TAU+.5)*bCount+tw.x;
    float dPhi=abs(sec-floor(sec+.5))*TAU/bCount;
    float bAttach=spec.crownBase+(tIdx+.5)*spec.spacing;
    float bY=bAttach-droop*radial*.45;
    float bReach=spec.maxWidth*pow(sat((.92-bAttach)/(.92-spec.crownBase)),.9)*.56;
    float bRad=mix(.0065,.0025,sat(radial/max(bReach,.01)));
    float bDist=max(length(vec2(q.y-bY,radial*sin(dPhi)))-bRad,radial-bReach);
    wood=min(wood,bDist);
  }
  return vec3(best.x,density,wood);
}

/**
 * Evaluates broadleaf foliage (x = sdf, y = densityMask) and wood (z = sdf) in canonical space.
 * Combines a unified asymmetric multi-lobed canopy envelope with limb-anchored bough masses
 * and strong multi-octave turbulence so crowns read as natural wild forest trees (never round balloons).
 */
vec3 evalBroadleaf(vec3 p,int tile){
  bool birch=(tile==${TREE_TILE.broadleafB});
  float seed=birch?5.31:1.67;
  uint salt=birch?227u:193u;
  vec2 spine=trunkSpine(p.y,seed,.016);
  vec3 q=vec3(p.x-spine.x,p.y,p.z-spine.y);
  float forkY=birch?.27:.22;
  float trunkTop=birch?.42:.34;

  // Gnarled trunk with root flare (y clamped at 0).
  float rTrunk=canonicalTrunkRadius(q.y,birch?.017:.022)*(1.-.38*sat(q.y/.75));
  float wood=max(length(q.xz)-rTrunk,max(q.y-trunkTop,Y_MIN-q.y));
  vec3 forkPt=vec3(0.,forkY,0.);
  vec3 crownApex=birch?vec3(.02,.80,.015):vec3(-.02,.74,.02);
  wood=smin(wood,sdTaperedCapsule(q,forkPt,crownApex,rTrunk*.56,.005),.012);

  // Coherent asymmetric base crown envelope (lower grounded skirt, domed top, irregular harmonic lobes).
  float crownBase=birch?.26:.22;
  float crownMid=birch?.62:.58;
  float crownHalfH=(.96-crownBase)*.5;
  float baseW=birch?.285:.325;
  float ang=atan(q.z,q.x);
  float harm=1.+.20*sin(3.*ang+seed*5.+q.y*4.5)+.14*sin(5.*ang+seed*9.-q.y*6.2)+.12*cos(ang-seed*2.1);
  vec2 crownShift=vec2(cos(seed*2.3),sin(seed*2.3))*.045;
  vec3 relCrown=q-vec3(crownShift.x,crownMid,crownShift.y);
  // Slightly fuller lower-mid belly tapering organically toward an uneven upper crown.
  float yFrac=sat((q.y-crownBase)/(.96-crownBase));
  float profileW=baseW*harm*mix(.88,1.06,sin(yFrac*PI*.88));
  float baseShell=(length(vec3(relCrown.x/profileW,relCrown.y/crownHalfH,relCrown.z/profileW))-1.)*min(profileW,crownHalfH);

  // 4 primary limbs + 8 secondary sub-branches reaching into limb-anchored irregular bough masses.
  float boughMass=baseShell;
  float spreadScale=birch?.84:1.0;

  for(int k=0;k<4;k++){
    float fk=float(k);
    vec3 rk=hashCell(ivec3(k+10,tile+1,3),salt);
    float limbAng=fk*(TAU*.25)+seed*.4+(rk.x-.5)*.45;
    float asym=1.+.14*cos(limbAng-.7);
    float pReach=mix(.16,.23,rk.y)*spreadScale*asym;
    float pTop=mix(.52,.64,rk.z)+(birch?.06:0.);
    vec3 pStart=vec3(0.,forkY+fk*.016,0.);
    vec3 pEnd=vec3(cos(limbAng)*pReach,pTop,sin(limbAng)*pReach);
    float limbR=rTrunk*mix(.54,.42,rk.x);
    wood=smin(wood,sdTaperedCapsule(q,pStart,pEnd,limbR,limbR*.34),.010);

    // Flattened organic bough foliage mass extending outward from each primary limb.
    vec3 cMain=pEnd+vec3(cos(limbAng)*.045,.045,sin(limbAng)*.045);
    vec3 rMain=vec3(mix(.14,.18,rk.y)*spreadScale,mix(.085,.115,rk.z),mix(.14,.18,rk.x)*spreadScale);
    float dMain=(length((q-cMain)/rMain)-1.)*rMain.y;
    boughMass=smin(boughMass,dMain,.045);

    for(int j=0;j<2;j++){
      float side=j==0?-1.:1.;
      vec3 rj=hashCell(ivec3(k*4+j+20,tile+5,11),salt+41u);
      vec3 sStart=mix(pStart,pEnd,mix(.45,.72,rj.x));
      float sAng=limbAng+side*mix(.40,.75,rj.y);
      float sReach=pReach+mix(.055,.115,rj.z)*spreadScale;
      float sTop=min(pTop+mix(.07,.19,rj.x)+(j==1?.04:-.04),.84);
      vec3 sEnd=vec3(cos(sAng)*sReach,sTop,sin(sAng)*sReach);
      wood=min(wood,sdTaperedCapsule(q,sStart,sEnd,limbR*.42,.0045));

      vec3 cSub=sEnd+vec3(cos(sAng)*.025,.028,sin(sAng)*.025);
      vec3 rSub=vec3(mix(.105,.140,rj.y)*spreadScale,mix(.068,.092,rj.z),mix(.105,.140,rj.x)*spreadScale);
      float dSub=(length((q-cSub)/rSub)-1.)*rSub.y;
      boughMass=smin(boughMass,dSub,.040);
    }
  }

  // Strong multi-octave 3D turbulence breaks every smooth curve into jagged leafy boughs & deep shadow clefts.
  float nMacro=bakeFbm(q*7.2+vec3(seed*2.1),salt+53u);
  float nMid=bakeFbm(q*16.5+vec3(seed*5.7),salt+89u);
  float nFine=bakeValueNoise(q*34.+vec3(seed*9.3),salt+127u);
  float foliage=boughMass+(.49-nMacro)*.115+(.50-nMid)*.052+(.50-nFine)*.020;

  // Smooth noise-warped underside vault around the trunk fork so limbs show naturally (no hard cut plane).
  float trunkVault=length(vec3(q.x/.16,(q.y-(forkY+.04))/.15,q.z/.16))-1.;
  float vaultCut=-(trunkVault+(.5-nMid)*.28)*.12;
  foliage=max(foliage,vaultCut);

  // Airy sky pockets near the outer rim and underside so light filters through the canopy.
  float underZone=1.-smoothstep(crownBase+.06,crownMid,q.y);
  float holeCut=(nMid-mix(.64,.50,underZone))*.11*smoothstep(-.09,-.01,foliage);
  foliage=max(foliage,holeCut);
  foliage*=.94;

  // Smooth radial soft-envelope keeps all foliage safely inside BROADLEAF_BOX_R without sharp clipping edges.
  float rOut=length(p.xz)-(BROADLEAF_BOX_R-.045);
  foliage=max(foliage,rOut);
  foliage=max(foliage,p.y-.985);
  foliage=max(foliage,(forkY-.02)-q.y);

  float density=sat((.40+.68*nMid+.22*(nFine-.5))*(1.-.42*underZone)*smoothstep(.04,-.06,foliage));
  return vec3(foliage,density,wood);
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
      occ+=smoothstep(.03,-.045,s1)*.58+smoothstep(.04,-.075,s2)*.42;
    }
    occ/=5.;
    float radialCore=1.-sat(length(p.xz)/(boxR*.78));
    float underShadow=isBroad?(1.-smoothstep(.30,.72,p.y))*.35:0.;
    crownAo=sat(occ*.78+radialCore*.24*(1.-smoothstep(.68,.95,p.y))+underShadow);
  }

  frag=vec4(encodeSdf(foliageSdf),encodeSdf(woodSdf),crownAo,densityMask);
}
`;
