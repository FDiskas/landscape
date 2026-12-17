import { COMMON, CUBIC_SAMPLE } from "./common";

/**
 * Camera pass. Marches the baked heightfield (with near-field rock detail and
 * conifer canopies), shades rock, meadow, forest, snow and water, traces
 * reflections, integrates a volumetric cloud layer and aerial perspective.
 * Each call adds one jittered sample to the running average in `history`.
 */
export const TRACE = /* glsl */ `
${COMMON}
${CUBIC_SAMPLE}
uniform sampler2D heightTex, surfaceTex, shadowTex, history;
uniform sampler3D noiseTex;
uniform vec2 resolution, subpixel;
uniform float sequence, blend;
uniform vec3 eye, camForward, camRight, camUp;
uniform float tanHalfFov;
uniform vec3 sunDir, sunColor, zenith, horizon, below, skyLight, bounce;
uniform float halo, stars, cirrus;
uniform float tileSize, maxHeight, waterLevel, snowLine, treeLine;
uniform float snow, greenery, forest, flowers, ripples, haze;
uniform vec3 waterAbsorb, waterScatter;
uniform float cloudCoverage, cloudBase, cloudTop;
uniform vec2 cloudShift;
uniform int quality;
out vec4 frag;

const float MAX_DIST=110.;
const float DETAIL_NEAR=1.1, DETAIL_FAR=2.4;
// Cubic height filtering costs four taps, so it fades to bilinear over this range (km).
const vec2 CUBIC_RANGE=vec2(5.,9.);
const float TREE_CELL=.0105, TREE_HEIGHT=.021;
// Close-up trees read as cones, so the foreground stays an open meadow (km).
const vec2 TREE_CLEARING=vec2(.08,.3);
const float LEAF_CLUMP_KM=.03;
const int CANOPY_SHADOW_STEPS=6;
const float CANOPY_SHADOW_STEP=.0035, CANOPY_SHADOW_SOFTNESS=.002;
const float FLOWER_TILE_KM=.045;
const vec3 FLOWER_GOLD=vec3(.7,.5,.04), FLOWER_VIOLET=vec3(.36,.14,.55), FLOWER_WHITE=vec3(.78);
const float CLOUD_EXTINCTION=75.;
const vec3 AERIAL_SCATTER=vec3(.022,.032,.05);
const float CLOUD_FAR=70.;
const float VOLUME_TEXELS=128.;

float pixelAngle;

float hg(float mu,float g){float d=1.+g*g-2.*g*mu;return (1.-g*g)/(d*sqrt(d));}

vec4 planarNoise(vec2 xz,float tileKm,float layer,float footprint){
  return textureLod(noiseTex,vec3(xz/tileKm,layer),log2(max(footprint*VOLUME_TEXELS/tileKm,1.)));
}
vec4 volumeNoise(vec3 p,float tileKm,float footprint){
  return textureLod(noiseTex,p/tileKm,log2(max(footprint*VOLUME_TEXELS/tileKm,1.)));
}

// ---------------------------------------------------------------- terrain
float baseHeight(vec2 xz){return textureLod(heightTex,xz/tileSize,0.).r;}
vec4 surfaceAt(vec2 xz){return textureLod(surfaceTex,xz/tileSize,0.);}
vec3 bakedNormal(vec4 s){return vec3(s.x,sqrt(max(1.-dot(s.xy,s.xy),0.)),s.y);}
float detailFade(float t){return 1.-smoothstep(DETAIL_NEAR,DETAIL_FAR,t);}

/** Height (x) and drainage (y): cubic near the camera, where bilinear texels show as facets. */
vec2 groundSample(vec2 xz,float t){
  vec2 uv=xz/tileSize;
  if(t>=CUBIC_RANGE.y)return textureLod(heightTex,uv,0.).rg;
  vec2 filtered=cubicSample(heightTex,uv).rg;
  if(t<=CUBIC_RANGE.x)return filtered;
  return mix(filtered,textureLod(heightTex,uv,0.).rg,smoothstep(CUBIC_RANGE.x,CUBIC_RANGE.y,t));
}
float groundHeight(vec2 xz,float t){return groundSample(xz,t).x;}

/** Normal of the filtered ground at the scale of the pixel footprint. */
vec3 groundNormal(vec2 xz,float t,float fp,vec3 baked){
  if(t>=CUBIC_RANGE.y)return baked;
  float texel=tileSize/float(textureSize(heightTex,0).x);
  float e=max(texel*.5,fp);
  float dx=groundHeight(xz+vec2(e,0),t)-groundHeight(xz-vec2(e,0),t);
  float dz=groundHeight(xz+vec2(0,e),t)-groundHeight(xz-vec2(0,e),t);
  vec3 filtered=normalize(vec3(-dx,2.*e,-dz));
  return normalize(mix(filtered,baked,smoothstep(CUBIC_RANGE.x,CUBIC_RANGE.y,t)));
}

float forestDensity(vec2 xz,float ground,float upness){
  if(forest<=0.)return 0.;
  float above=smoothstep(waterLevel+.004,waterLevel+.018,ground);
  float under=1.-smoothstep(treeLine-.14,treeLine,ground);
  float level=smoothstep(.78,.92,upness);
  float patches=planarNoise(xz,4.2,.27,0.).g*.75+planarNoise(xz,1.1,.61,0.).r*.25;
  float threshold=1.-forest*.42;
  float clearing=smoothstep(TREE_CLEARING.x,TREE_CLEARING.y,length(xz-eye.xz));
  return smoothstep(threshold-.06,threshold+.06,patches)*above*under*level*clearing;
}

vec3 treeHash(vec2 cell){return hashCell(ivec3(ivec2(cell)+ivec2(1<<20),3),71u);}

/** Broadleaf share of the woods: valley floors are deciduous, slopes are conifer. */
float broadleafShare(float ground){
  return .4*(1.-smoothstep(waterLevel+.04,waterLevel+.3,ground));
}

/** Crown height above ground (x), broadleaf weight (y) and a per-tree random (z) of the tallest crown. */
vec3 treeCanopy(vec2 xz,float density,float broadleaf){
  if(density<.02)return vec3(0);
  vec2 g=xz/TREE_CELL;
  vec2 i=floor(g),f=g-i;
  vec3 top=vec3(0);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec2 o=vec2(x,y);
    vec3 r=treeHash(i+o);
    // Density is sampled at the shading point, not the trunk: a hard cut would
    // slice crowns along its contours, so trees shrink smoothly instead.
    float presence=sat((density-r.z)*6.);
    if(presence<=0.)continue;
    vec2 d=(o+.2+.6*r.xy-f)*TREE_CELL;
    float height=TREE_HEIGHT*(.6+.8*r.x)*sqrt(presence);
    float leafy=step(r.y,broadleaf);
    float radius=height*mix(.24,.46,leafy);
    float q=length(d)/radius;
    if(q>=1.)continue;
    // Spruce outline: branch tips reach out unevenly around the trunk, with gaps between whorls.
    float tips=sin(atan(d.y,d.x)*7.+r.x*40.)*q*.16;
    float whorls=(.5+.5*sin(q*26.+r.y*9.))*q*.06;
    float conifer=max(pow(1.-q,1.05)*(1.+tips)-whorls,0.);
    float dome=(1.-q*q*sqrt(q))*mix(.7,.85,r.x);
    float crown=height*mix(conifer,dome,leafy);
    if(crown>top.x)top=vec3(crown,leafy,r.z);
  }
  return top;
}

/** Outcrops and knolls below the heightfield's 23 m texel, strongest on steep ground. */
float rockDetail(vec2 xz,float upness){
  float steep=1.-smoothstep(.72,.95,upness);
  float ridged=1.-abs(planarNoise(xz,.42,.13,0.).r*2.-1.);
  float knolls=planarNoise(xz,.13,.37,0.).g;
  float grit=planarNoise(xz,.045,.61,0.).b;
  return ((ridged-.62)*.011+(knolls-.5)*.006+(grit-.5)*.0018)*(.3+.7*steep);
}

float detailHeight(vec2 xz,float ground,vec3 nBase,float fade){
  float canopy=treeCanopy(xz,forestDensity(xz,ground,nBase.y),broadleafShare(ground)).x;
  if(canopy>0.)canopy*=1.+(planarNoise(xz,LEAF_CLUMP_KM,.5,0.).r-.5)*.25;
  return (rockDetail(xz,nBase.y)+canopy)*fade;
}

float terrainHeight(vec2 xz,float t){
  float h=groundHeight(xz,t);
  float fade=detailFade(t);
  if(fade<=0.)return h;
  return h+detailHeight(xz,h,bakedNormal(surfaceAt(xz)),fade);
}

float traceTerrain(vec3 ro,vec3 rd,float tMax,int maxSteps,bool detailed){
  float top=maxHeight+TREE_HEIGHT*1.6+.01;
  float t=0.;
  if(ro.y>top){
    if(rd.y>=0.)return -1.;
    t=(top-ro.y)/rd.y;
  }
  if(rd.y>0.)tMax=min(tMax,(top-ro.y)/rd.y);
  float previous=t;
  for(int i=0;i<720;i++){
    if(i>=maxSteps||t>tMax)break;
    vec3 p=ro+rd*t;
    float gap=p.y-(detailed?terrainHeight(p.xz,t):baseHeight(p.xz));
    if(gap<.00022*t+.00003){
      float lo=previous,hi=t;
      for(int j=0;j<6;j++){
        float mid=.5*(lo+hi);
        vec3 q=ro+rd*mid;
        float g=q.y-(detailed?terrainHeight(q.xz,mid):baseHeight(q.xz));
        if(g<0.)hi=mid;else lo=mid;
      }
      return hi;
    }
    previous=t;
    t+=max(gap*.42,.0004+t*.0016);
  }
  return t<tMax?t:-1.;
}

vec3 terrainNormal(vec2 xz,float t,vec3 nBase,float ground){
  float fade=detailFade(t);
  if(fade<=0.)return nBase;
  float e=max(.0009,t*pixelAngle*1.5);
  float d0=detailHeight(xz,ground,nBase,fade);
  float dx=detailHeight(xz+vec2(e,0),ground,nBase,fade);
  float dz=detailHeight(xz+vec2(0,e),ground,nBase,fade);
  vec3 g=nBase/nBase.y;
  return normalize(vec3(g.x-(dx-d0)/e,1.,g.z-(dz-d0)/e));
}

// ---------------------------------------------------------------- sky
vec3 starField(vec3 rd){
  vec3 g=rd*420.;
  vec3 h=hashCell(ivec3(floor(g))+ivec3(1<<16),97u);
  vec3 d=fract(g)-(.25+.5*h.zxy);
  float core=exp(-dot(d,d)*90.);
  return vec3(.85,.92,1.)*step(.982,h.x)*core*pow(h.y,5.)*7.*smoothstep(0.,.2,rd.y);
}

vec3 skyRadiance(vec3 rd,float mu,out vec3 air){
  float y=rd.y+.035;
  float fall=sqrt(.0009+y*y);
  vec3 high=mix(zenith,horizon,exp(-9.1*fall));
  vec3 low=mix(below,horizon,exp(-6.5*fall));
  vec3 color=mix(low,high,smoothstep(-.09,.06,y));
  float a=max(0.,1.-mu);
  vec3 glow=sunColor*halo;
  color+=glow*(.028*exp(-4.9*a)+.152*exp(-30.*a));
  air=color;
  if(rd.y>0.&&cirrus>0.){
    float lift=rd.y+.09;
    vec2 dome=rd.xz/lift;
    vec2 q=vec2(dome.x*.08+dome.y*.03,dome.y*.028-dome.x*.01)+cloudShift*.004;
    float fp=pixelAngle/(lift*lift);
    float wisp=planarNoise(q,1.,.83,fp*.08).r*.6+planarNoise(q*3.1,1.,.29,fp*.25).g*.4;
    float veil=smoothstep(.6,.88,wisp)*cirrus*smoothstep(0.,.18,rd.y);
    color+=veil*(sunColor*(.04+.3*exp(-7.*a))+skyLight*.5);
  }
  if(stars>0.&&rd.y>0.)color+=starField(rd)*stars;
  color+=glow*(.34*exp(-170.*a)+1.5*exp(-1470.*a)+7.*exp(-14500.*a));
  float disk=smoothstep(.99996,.999985,mu);
  return color+sunColor*40.*disk;
}

/** Air mass along the ray (km at ground density); the air thins with height. */
float airPath(vec3 ro,vec3 rd,float t){
  const float FALLOFF=.42;
  float k=rd.y*FALLOFF;
  float path=abs(k)>1e-4?(1.-exp(-t*k))/k:t;
  return exp(-ro.y*FALLOFF)*path;
}

float fogAmount(vec3 ro,vec3 rd,float t){
  return 1.-exp(-haze*.026*airPath(ro,rd,t));
}

/**
 * Aerial perspective over land: short wavelengths scatter most, so distant
 * ranges fade toward the sky colour and turn blue before they turn grey.
 */
vec3 aerialPerspective(vec3 color,vec3 ro,vec3 rd,float t,vec3 air){
  vec3 transmit=exp(-haze*airPath(ro,rd,t)*AERIAL_SCATTER);
  return color*transmit+air*(1.-transmit);
}

// ---------------------------------------------------------------- clouds
float cloudDensity(vec3 p,float footprint,bool detailed){
  float h=(p.y-cloudBase)/(cloudTop-cloudBase);
  if(h<=0.||h>=1.)return 0.;
  vec3 q=vec3(p.x+cloudShift.x,p.y,p.z+cloudShift.y);
  float weather=sat((planarNoise(q.xz,38.,.31,0.).r-.62)/.33);
  vec4 shape=volumeNoise(q,9.5,footprint);
  float cells=shape.g*.625+shape.b*.25+shape.a*.125;
  float field=sat((shape.r-.68)/.3)*.6+sat((cells-.25)/.45)*.4;
  float profile=smoothstep(0.,.12,h)*smoothstep(1.,.4,h);
  float coverage=sat(cloudCoverage*(.55+.9*weather));
  float threshold=1.-coverage;
  float raw=field*mix(.55,1.,profile)*profile;
  if(raw<threshold-.25)return 0.;
  // Carve billows (worley spheres) before thresholding; the mean carve is
  // added back so the undetailed shadow lookup keeps the same coverage.
  const float MEAN_CARVE=.24;
  if(detailed){
    vec4 mid=volumeNoise(q+vec3(0,-shape.g*.3,0),2.4,footprint);
    float billow=mid.g*.6+mid.b*.3+mid.a*.1;
    raw-=(1.-billow)*.3-MEAN_CARVE;
    // Fibrous edges: warped fine noise eats most where the cloud is thin.
    float edge=1.-smoothstep(0.,.2,raw-threshold);
    vec4 fine=volumeNoise(q+(mid.gba-.5)*.3,.75,footprint);
    float wisp=fine.g*.6+fine.b*.4;
    raw-=(1.-wisp)*(.06+.22*edge)*(1.-h*.5);
  }
  // A wide, quadratic ramp from the threshold keeps the outer third of a cloud
  // translucent, so far clouds still show a soft rim several pixels wide.
  float x=sat((raw-threshold)/max(coverage,.2));
  return min(x*x*1.8,1.);
}

float sunOpticalDepth(vec3 p){
  float depth=0.,len=.06;
  vec3 q=p;
  for(int i=0;i<6;i++){
    q+=sunDir*len;
    depth+=cloudDensity(q,len,false)*len;
    len*=1.7;
  }
  return depth*CLOUD_EXTINCTION;
}

vec4 traceClouds(vec3 ro,vec3 rd,float tEnd,float jitter,int steps,out float depth){
  depth=tEnd;
  if(cloudCoverage<=.001)return vec4(0,0,0,1);
  float t0,t1;
  if(abs(rd.y)<1e-5){
    if(ro.y<=cloudBase||ro.y>=cloudTop)return vec4(0,0,0,1);
    t0=0.;t1=CLOUD_FAR;
  }else{
    float a=(cloudBase-ro.y)/rd.y,b=(cloudTop-ro.y)/rd.y;
    t0=max(min(a,b),0.);t1=max(a,b);
  }
  t1=min(t1,min(tEnd,CLOUD_FAR));
  if(t1<=t0)return vec4(0,0,0,1);
  float ds=(t1-t0)/float(steps);
  float mu=dot(rd,sunDir);
  // Phase lobes and scattering orders follow Cloud Lab (github.com/lovisdotio/cloud-lab, MIT).
  float phase=.22+.335*hg(mu,.64)+.043*hg(mu,.89)+.13*hg(mu,-.28);
  float backlit=smoothstep(.03,.91,-mu);
  float transmittance=1.;
  vec3 light=vec3(0);
  float weight=0.,weightedT=0.;
  for(int i=0;i<160;i++){
    if(i>=steps)break;
    float t=t0+(float(i)+jitter)*ds;
    vec3 p=ro+rd*t;
    // Filter by the pixel, not the step: jittered steps average out across samples.
    float d=cloudDensity(p,max(t*pixelAngle,ds*.04),true);
    if(d<=.002)continue;
    float sigma=d*CLOUD_EXTINCTION;
    float tau=sunOpticalDepth(p)*.6;
    float h=(p.y-cloudBase)/(cloudTop-cloudBase);
    float open=sat(h*1.15);
    // Successive orders: shorter effective optical paths and broader lobes.
    float multiple=(.406+.103*mu)*exp(-.32*tau)+(.221+.02*mu)*exp(-.094*tau)+.068*exp(-.034*tau);
    vec3 fill=skyLight*(.038+.095*h+(.16+.34*h)*open)+bounce*(.245+.19*(1.-h));
    float shoulder=mix(1.,.49*mix(.42,1.,open)+.06,backlit);
    vec3 radiance=(sunColor*(phase*exp(-tau)+multiple)+fill)*shoulder;
    float stepT=exp(-sigma*ds);
    float absorbed=transmittance*(1.-stepT);
    light+=radiance*absorbed;
    weight+=absorbed;weightedT+=absorbed*t;
    transmittance*=stepT;
    if(transmittance<.01)break;
  }
  if(weight>0.)depth=weightedT/weight;
  return vec4(light,transmittance);
}

float cloudShadow(vec3 p){
  if(cloudCoverage<=.001||sunDir.y<=.01)return 1.;
  float t=((cloudBase+cloudTop)*.5-p.y)/sunDir.y;
  if(t<0.)return 1.;
  vec3 q=p+sunDir*t;
  float d=cloudDensity(q,.3,false)+cloudDensity(q+sunDir*.3,.3,false);
  return mix(.1,1.,exp(-d*5.));
}

// ---------------------------------------------------------------- shading
// Rock is textured in world space (3D noise), so cliffs do not stretch a ground projection.
const vec3 ROCK_DARK=vec3(.065,.064,.062), ROCK_LIGHT=vec3(.24,.235,.225);
const vec3 SCREE=vec3(.2,.195,.185);

vec3 rockAlbedo(vec3 p,float fp,float drainage){
  vec4 coarse=volumeNoise(p,.6,fp);
  vec4 fine=volumeNoise(p,.07,fp);
  // Water stains run down the faces: noise squashed along the vertical.
  float stain=volumeNoise(p*vec3(1,.2,1),.09,fp).g;
  float tone=coarse.r*.55+fine.g*.45;
  vec3 rock=mix(ROCK_DARK,ROCK_LIGHT,smoothstep(.3,.85,tone));
  rock=mix(rock,rock*vec3(1.1,1.,.86),smoothstep(.55,.8,coarse.b)*.6);
  rock*=1.-.35*smoothstep(.55,.8,stain);
  return rock*mix(1.,.75,drainage);
}

/** Worley relief over three octaves; returns the bent normal and a cavity term in w. */
vec4 noiseBump(vec3 p,vec3 n,float fp,float tile,float amp){
  vec3 slope=vec3(0);
  float cavity=0.;
  for(int i=0;i<3;i++){
    float e=max(tile/VOLUME_TEXELS,fp);
    float lod=log2(max(fp*VOLUME_TEXELS/tile,1.));
    float h0=textureLod(noiseTex,p/tile,lod).g;
    vec3 h1=vec3(textureLod(noiseTex,(p+vec3(e,0,0))/tile,lod).g,
                 textureLod(noiseTex,(p+vec3(0,e,0))/tile,lod).g,
                 textureLod(noiseTex,(p+vec3(0,0,e))/tile,lod).g);
    slope+=(h1-h0)/e*tile*amp;
    if(i==0)cavity=h0-.6;
    tile*=.31;amp*=.8;
  }
  slope-=n*dot(slope,n);
  return vec4(normalize(n-slope),cavity);
}

// Joints in rock run mostly vertical, so the relief is stretched along the fall line.
vec4 rockBump(vec3 p,vec3 n,float fp){return noiseBump(p*vec3(1,.4,1),n,fp,.12,.08);}

// Foliage clumps a few metres across, deep enough to self-shade.
vec4 foliageBump(vec3 p,vec3 n,float fp){return noiseBump(p,n,fp,.022,.35);}

/** Sun light left after neighbouring crowns: a short march toward the sun through the canopy. */
float canopyShadow(vec3 p,float density,float broadleaf){
  if(sunDir.y<=0.)return 1.;
  float lit=1.;
  for(int i=1;i<=CANOPY_SHADOW_STEPS;i++){
    vec3 q=p+sunDir*(float(i)*CANOPY_SHADOW_STEP);
    float top=groundHeight(q.xz,0.)+treeCanopy(q.xz,density,broadleaf).x;
    lit=min(lit,sat((q.y-top)/CANOPY_SHADOW_SOFTNESS+.5));
  }
  return lit;
}

/**
 * Share of the ground covered by blossom. Single flowers only resolve up close,
 * so beyond that the speckle fades to its mean and patches read as a colour wash.
 */
float flowerCover(vec2 xz,float fp,vec4 broad,float ground){
  if(flowers<=0.)return 0.;
  float field=smoothstep(.42,.72,planarNoise(xz,.9,.53,fp).b)*smoothstep(.35,.65,broad.b);
  float lowland=1.-smoothstep(treeLine-.1,treeLine+.1,ground);
  float speck=smoothstep(.55,.78,planarNoise(xz,FLOWER_TILE_KM,.53,fp).g);
  float resolved=1.-smoothstep(.0005,.004,fp);
  return sat(flowers*field*lowland)*mix(.32,speck,resolved)*.9;
}

vec3 petalField(vec2 xz,float fp,vec4 broad,vec4 fine){
  float hue=planarNoise(xz,.6,.71,fp).r;
  vec3 petal=mix(FLOWER_GOLD,FLOWER_VIOLET,smoothstep(.45,.6,hue));
  return mix(petal,FLOWER_WHITE,step(.82,fine.a)*.7);
}

vec3 grassAlbedo(vec2 xz,float fp,float ground,float drainage,vec4 broad,vec4 fine){
  vec3 lush=vec3(.05,.095,.022),dry=vec3(.13,.12,.055),alpine=vec3(.075,.085,.04);
  float pasture=planarNoise(xz,7.3,.19,fp).g;
  float green=sat(.25+greenery*.45+(broad.g*.5+pasture*.5-.55)*1.6+drainage*.4);
  vec3 grass=mix(dry,lush,green);
  grass=mix(grass,alpine,smoothstep(treeLine-.05,treeLine+.3,ground));
  grass*=.75+.5*fine.g*broad.a;
  return mix(grass,petalField(xz,fp,broad,fine),flowerCover(xz,fp,broad,ground));
}

vec3 shadeTerrain(vec3 p,vec3 rd,float footprintDistance,bool detailed){
  vec2 xz=p.xz;
  vec4 s=surfaceAt(xz);
  vec3 baked=bakedNormal(s);
  float ao=s.z,convex=s.w;
  float fp=footprintDistance*pixelAngle;
  vec2 hf=groundSample(xz,footprintDistance);
  float ground=hf.x,drainage=hf.y;
  vec3 nBase=groundNormal(xz,footprintDistance,fp,baked);
  float fade=detailed?detailFade(footprintDistance):0.;
  // Same inputs as the march, so crowns are shaded where they were hit.
  float woods=forestDensity(xz,ground,baked.y);
  vec3 crown=fade>0.?treeCanopy(xz,woods,broadleafShare(ground)):vec3(0);
  float canopy=crown.x*fade;
  vec3 n=fade>0.?terrainNormal(xz,footprintDistance,nBase,ground):nBase;
  vec4 broad=planarNoise(xz,1.9,.43,fp);
  vec4 fine=planarNoise(xz,.21,.77,fp);
  float rel=ground-waterLevel;

  // Grass holds on gentle and concave ground, broken by rock where the slope steepens.
  float patchy=(broad.r-.55)*.3+(fine.b-.5)*.05;
  float grassCover=smoothstep(.76,.86,nBase.y+patchy+drainage*.1-convex*.12)*smoothstep(0.,.003,rel);
  // Scree collects in hollows below steep faces.
  float hollow=sat(-convex*1.5+(fine.r-.5)*.4);
  float scree=smoothstep(.55,.72,nBase.y)*(1.-smoothstep(.86,.95,nBase.y))*smoothstep(.1,.5,hollow)*(1.-grassCover);
  float sand=(1.-smoothstep(.0003,.0025,rel))*smoothstep(.72,.9,nBase.y);
  // Snow lingers in gullies and hollows; wind strips the ridges.
  float snowCover=smoothstep(snowLine-.12,snowLine+.12,ground+(broad.r-.6)*.35-convex*.1+drainage*.12)
    *smoothstep(.4,.66,n.y)*snow;

  float rockiness=(1.-grassCover*.8)*(1.-snowCover*.6)*(1.-sand);
  vec3 surfaceNormal=n;
  vec4 bump=rockBump(p,n,fp);
  n=normalize(mix(n,bump.xyz,rockiness));
  vec3 rock=rockAlbedo(p,fp,drainage)*sat(1.+bump.w*1.4);
  vec3 gravel=SCREE*(.8+.4*fine.g);

  vec3 albedo=mix(rock,gravel,scree);
  albedo=mix(albedo,grassAlbedo(xz,fp,ground,drainage,broad,fine),grassCover);
  albedo=mix(albedo,vec3(.34,.31,.25),sand);
  albedo*=mix(.55,1.,smoothstep(0.,.0015,rel));

  vec3 needles=vec3(.018,.034,.016)*(.75+.5*fine.g);
  vec3 leaves=vec3(.026,.046,.018)*(.8+.4*fine.b);
  float lift=p.y-ground;
  float tree=smoothstep(.0015,.004,canopy)*smoothstep(.0002,.001,lift);
  // Each tree gets its own shade and a touch of yellow or blue.
  vec3 foliage=mix(needles,leaves,crown.y)*(.7+.6*crown.z);
  foliage*=mix(vec3(.9,1.,1.1),vec3(1.12,1.,.82),crown.z);
  float within=sat(lift/max(canopy,.001));
  float clumps=1.;
  if(tree>0.){
    vec4 leafBump=foliageBump(p,surfaceNormal,fp);
    n=normalize(mix(n,leafBump.xyz,tree));
    clumps=sat(1.+leafBump.w*1.6);
  }
  float distantWoods=woods*(1.-fade);
  albedo=mix(albedo,needles*.85,distantWoods);
  ao*=mix(1.,.62,distantWoods);
  albedo=mix(albedo,foliage*mix(.6,1.2,within)*clumps,tree);
  float occlusion=ao*mix(1.,mix(.25,1.,within)*clumps,tree);
  albedo=mix(albedo,vec3(.8,.84,.9),snowCover*(1.-tree)*(1.-distantWoods*.7));

  float sunVis=textureLod(shadowTex,xz/tileSize,0.).r*cloudShadow(p);
  // The baked shadow is coarser than a tree; crowns shade each other and the ground below.
  if(fade>0.&&woods>.02)sunVis*=canopyShadow(p,woods,broadleafShare(ground));
  float ndl=max(dot(n,sunDir),0.);
  vec3 light=sunColor*ndl*sunVis
    +skyLight*occlusion*(.62+.6*n.y)
    +bounce*occlusion*(.6-.4*n.y);
  float backlit=pow(sat(dot(rd,sunDir)),4.)*sunVis;
  vec3 color=albedo*light+albedo*sunColor*backlit*(grassCover*.35+tree*.25)*(1.-snowCover);
  vec3 hv=normalize(sunDir-rd);
  color+=sunColor*sunVis*snowCover*pow(max(dot(n,hv),0.),48.)*.18;
  return color;
}

vec3 waterNormal(vec2 xz,float t){
  float strength=ripples*(.25+.75*exp(-t*.08));
  float fp=t*pixelAngle;
  vec2 slope=vec2(0);
  float tile=.11,amp=1.;
  for(int i=0;i<3;i++){
    vec2 q=xz*vec2(1.,1.9);
    float e=tile/VOLUME_TEXELS;
    float lod=log2(max(fp*VOLUME_TEXELS/tile,1.));
    float layer=.52+float(i)*.17;
    float h0=textureLod(noiseTex,vec3(q/tile,layer),lod).r;
    float hx=textureLod(noiseTex,vec3((q+vec2(e,0))/tile,layer),lod).r;
    float hz=textureLod(noiseTex,vec3((q+vec2(0,e))/tile,layer),lod).r;
    slope+=vec2(hx-h0,hz-h0)*VOLUME_TEXELS*.045*amp;
    tile*=.41;amp*=.8;
  }
  return normalize(vec3(-slope.x*strength,1.,-slope.y*strength));
}

vec3 traceReflection(vec3 p,vec3 r,float travelled,float jitter){
  vec3 air;
  vec3 color=skyRadiance(r,dot(r,sunDir),air);
  float tHit=traceTerrain(p+r*.001,r,MAX_DIST,quality==2?220:130,false);
  float tEnd=MAX_DIST;
  if(tHit>0.){
    color=shadeTerrain(p+r*tHit,r,travelled+tHit,false);
    color=mix(color,air,fogAmount(p,r,tHit));
    tEnd=tHit;
  }
  float depth;
  vec4 cloud=traceClouds(p,r,tEnd,jitter,quality==2?40:18,depth);
  cloud.rgb=mix(cloud.rgb,air*(1.-cloud.a),fogAmount(p,r,depth));
  return color*cloud.a+cloud.rgb;
}

vec3 shadeWater(vec3 p,vec3 rd,float t,float jitter){
  vec3 n=waterNormal(p.xz,t);
  float facing=max(dot(-rd,n),0.);
  float fresnel=.02+.98*pow(1.-facing,5.);
  vec3 r=reflect(rd,n);
  r=normalize(vec3(r.x,abs(r.y)+.002,r.z));
  vec3 reflected=traceReflection(p,r,t,jitter);

  vec3 refracted=refract(rd,n,.75);
  float down=max(-refracted.y,.2);
  float depth=max(waterLevel-baseHeight(p.xz),0.);
  vec2 bedXZ=p.xz+refracted.xz*(depth/down);
  float bedDepth=max(waterLevel-baseHeight(bedXZ),0.);
  float path=bedDepth/down+bedDepth;
  vec3 bedAlbedo=mix(vec3(.3,.27,.2),vec3(.11,.1,.085),smoothstep(.002,.02,bedDepth));
  float sunVis=textureLod(shadowTex,p.xz/tileSize,0.).r*cloudShadow(p);
  float sunHeight=max(sunDir.y,0.);
  vec3 bedLight=sunColor*sunHeight*sunVis+skyLight*.6;
  vec3 transmit=exp(-waterAbsorb*path);
  vec3 body=waterScatter*(skyLight*.8+sunColor*sunHeight*sunVis*.4);
  vec3 under=bedAlbedo*bedLight*transmit+body*(1.-exp(-path*90.));
  vec3 color=mix(under,reflected,fresnel);

  vec3 hv=normalize(sunDir-rd);
  float rough=.012+.1*ripples;
  float a2=rough*rough;
  float nh=max(dot(n,hv),0.);
  float lobe=a2/(PI*pow(nh*nh*(a2-1.)+1.,2.));
  color+=sunColor*lobe*.02*sunVis*step(0.,sunDir.y);

  float foam=(1.-smoothstep(0.,.0012,depth))*smoothstep(.55,.85,planarNoise(p.xz,.06,.2,t*pixelAngle).g)*ripples;
  return mix(color,(sunColor*sunHeight*sunVis+skyLight)*.6,foam*.6);
}

// ---------------------------------------------------------------- frame
vec4 renderView(vec3 ro,vec3 rd,float jitter){
  vec3 air;
  vec3 color=skyRadiance(rd,dot(rd,sunDir),air);
  float tWater=rd.y<0.?(waterLevel-ro.y)/rd.y:1e9;
  int steps=quality==0?220:quality==1?360:560;
  float tHit=traceTerrain(ro,rd,min(tWater,MAX_DIST),steps,true);
  float tEnd=MAX_DIST;
  float open=0.;
  if(tHit>0.){
    color=aerialPerspective(shadeTerrain(ro+rd*tHit,rd,tHit,true),ro,rd,tHit,air);
    tEnd=tHit;
  }else if(tWater<MAX_DIST){
    color=mix(shadeWater(ro+rd*tWater,rd,tWater,jitter),air,fogAmount(ro,rd,tWater));
    tEnd=tWater;
  }else{
    open=1.;
  }
  float depth;
  vec4 cloud=traceClouds(ro,rd,tEnd,jitter,quality==0?36:quality==1?56:96,depth);
  cloud.rgb=mix(cloud.rgb,air*(1.-cloud.a),fogAmount(ro,rd,depth));
  return vec4(color*cloud.a+cloud.rgb,open*cloud.a);
}

void main(){
  pixelAngle=2.*tanHalfFov/resolution.y;
  vec2 uv=(2.*(gl_FragCoord.xy+subpixel)-resolution)/resolution.y;
  vec3 rd=normalize(camForward+tanHalfFov*(uv.x*camRight+uv.y*camUp));
  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+sequence);
  vec4 result=renderView(eye,rd,jitter);
  result.rgb=min(result.rgb,vec3(64.));
  vec4 previous=texelFetch(history,ivec2(gl_FragCoord.xy),0);
  frag=mix(result,previous,blend);
}
`;
