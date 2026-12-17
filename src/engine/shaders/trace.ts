import { COMMON, CUBIC_SAMPLE } from "./common";

/**
 * Camera pass. Marches the baked heightfield (with near-field rock ledges,
 * hummocks, boulders and conifer canopies), shades rock beds, grass blades,
 * forest, snow and water, traces reflections, integrates a cumulus layer and
 * aerial perspective (molecular and aerosol scattering).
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
uniform vec3 waterAbsorb, waterScatter, rockTint;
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
// Micro relief and boulders fade out beyond this distance (km).
const float MICRO_FAR=.45;
const float BOULDER_CELL=.007;
// Grass blades resolve inside GRASS_NEAR (km); the blade layer is marched in GRASS_STEPS slices.
const float GRASS_NEAR=.05, BLADE_TILE_KM=.0011;
const int GRASS_STEPS=12;
// Thickness of one rock bed (km).
const float STRATA_KM=.011;
const vec3 FLOWER_GOLD=vec3(.7,.5,.04), FLOWER_VIOLET=vec3(.32,.16,.46), FLOWER_WHITE=vec3(.78);
// Extinction per km at ground density (molecules, aerosols) and its falloff per km of height.
const vec3 RAYLEIGH=vec3(.011,.023,.05);
const float MIE=.03;
const float RAYLEIGH_FALLOFF=.36, MIE_FALLOFF=.85;
const float CLOUD_EXTINCTION=75.;
const float CLOUD_FAR=70.;
// Weather map, cloud body, billow and wisp scales (km).
const float WEATHER_KM=30., CLOUD_SHAPE_KM=10., CLOUD_BILLOW_KM=1.9, CLOUD_WISP_KM=.55;
// Cloud march: steps grow with distance (km) and stretch across empty air.
const int CLOUD_MAX_STEPS=256;
const float CLOUD_MIN_STEP=.035, CLOUD_STEP_GROWTH=.011, CLOUD_EMPTY_STRIDE=2.5;
const float VOLUME_TEXELS=128.;

float pixelAngle;
// Random per pixel and sample, so that stepped marches and trilinear creases
// average out across the accumulated samples: a [0,1) offset for the grass
// slices, a sub-voxel shift for cloud noise and a [0,1) light-march start.
float jitterGlobal;
vec3 voxelDither;
float lightJitter;

float hg(float mu,float g){float d=1.+g*g-2.*g*mu;return (1.-g*g)/(d*sqrt(d));}
float cloudStep(float t,float scale){return max(CLOUD_MIN_STEP,t*CLOUD_STEP_GROWTH)*scale;}

vec4 planarNoise(vec2 xz,float tileKm,float layer,float footprint){
  return textureLod(noiseTex,vec3(xz/tileKm,layer),log2(max(footprint*VOLUME_TEXELS/tileKm,1.)));
}
vec4 volumeNoise(vec3 p,float tileKm,float footprint){
  return textureLod(noiseTex,p/tileKm,log2(max(footprint*VOLUME_TEXELS/tileKm,1.)));
}
/**
 * Volume noise shifted by up to a voxel, differently for every sample: the
 * accumulated average blurs the creases of trilinear filtering, which a flat
 * cloud base seen edge-on would otherwise show as fine ripples.
 */
vec4 ditheredNoise(vec3 p,float tileKm,float footprint){
  return volumeNoise(p+voxelDither*(tileKm/VOLUME_TEXELS),tileKm,footprint);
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

float nearFade(float t){return 1.-smoothstep(MICRO_FAR*.5,MICRO_FAR,t);}

/** Knolls, tussocks and clods a walker sees: relief from metres down to a hand's width (km). */
float microRelief(vec2 xz,float upness,float fp){
  float rough=1.-smoothstep(.75,.95,upness);
  vec4 knolls=planarNoise(xz,.026,.21,fp);
  vec4 tussocks=planarNoise(xz,.0065,.43,fp);
  vec4 clods=planarNoise(xz,.0017,.59,fp);
  float soft=(knolls.r-.55)*.0012+(tussocks.g-.5)*.00032+(clods.b-.5)*.00009;
  float broken=(1.-abs(knolls.g*2.-1.)-.6)*.0016;
  return soft+broken*rough;
}

/** Share of ground cells that hold a boulder: stony slopes, alpine pasture and scree, not woods or shore. */
float boulderDensity(vec2 xz,float ground,float upness){
  float patches=planarNoise(xz,.38,.83,0.).g;
  float steep=1.-smoothstep(.78,.96,upness);
  float alpine=smoothstep(treeLine-.15,treeLine+.1,ground);
  float dry=smoothstep(waterLevel+.002,waterLevel+.01,ground);
  float woods=forestDensity(xz,ground,upness);
  return sat(steep*.35+alpine*.18+(patches-.6)*.7)*dry*(1.-woods)*(1.-smoothstep(snowLine-.05,snowLine+.1,ground));
}

/** Height above the ground of the tallest boulder (x) and its random tone (y). */
vec2 boulderField(vec2 xz,float density){
  if(density<.01)return vec2(0);
  vec2 g=xz/BOULDER_CELL;
  vec2 i=floor(g),f=g-i;
  vec2 top=vec2(0);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec2 o=vec2(x,y);
    vec3 r=hashCell(ivec3(ivec2(i+o)+ivec2(1<<20),9),131u);
    if(r.z>density)continue;
    float angle=r.x*TAU*7.;
    vec2 d=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*((o+.25+.5*r.xy-f)*BOULDER_CELL);
    d.y*=1.+r.y*.9;
    // Most stones are small; a few are blocks the size of a hut.
    float radius=BOULDER_CELL*(.04+.34*r.y*r.y*r.x);
    // Broken outline: a few lobes and flat sides around the stone.
    float a=atan(d.y,d.x);
    float outline=1.+.16*sin(3.*a+r.x*31.)+.09*sin(5.*a+r.y*17.)+.05*sin(9.*a+r.z*41.);
    float q=length(d)/(radius*outline);
    if(q>=1.)continue;
    // A flat-topped block, half buried in the turf, with a tilted top face.
    float slab=1.+dot(d/radius,vec2(r.y-.5,r.x-.5))*.5;
    float h=radius*mix(.35,.75,r.x)*slab*(min(pow(1.-q*q,.3)*1.25,1.)-.3)/.7;
    if(h>top.x)top=vec2(h,r.y);
  }
  return top;
}

float boulderHeight(vec2 xz,float ground,float upness,float fp){
  vec2 stone=boulderField(xz,boulderDensity(xz,ground,upness));
  if(stone.x<=0.)return 0.;
  // Facets and cracks on the stone surface.
  float facets=planarNoise(xz,.0045,.67,fp).g;
  return stone.x*(.8+.4*facets);
}

/** Position within the rock bed (fract) for the ground height: beds are tilted and warped. */
float bedCoordinate(vec2 xz,float ground){
  float warp=planarNoise(xz,.8,.9,0.).r;
  return (ground+dot(xz,vec2(.11,-.06))+(warp-.5)*.05)/STRATA_KM;
}

/**
 * Steep rock breaks into ledges along its beds: each bed weathers back to a
 * sloping tread under a short vertical riser.
 */
float rockLedges(vec2 xz,float ground,float upness){
  float steep=1.-smoothstep(.55,.85,upness);
  if(steep<=0.)return 0.;
  float s=bedCoordinate(xz,ground);
  float f=fract(s);
  return (smoothstep(.78,1.,f)-f)*STRATA_KM*.65*steep;
}

/** Relief of bare ground below the heightfield texel: outcrops, ledges, hummocks and boulders. */
float groundDetail(vec2 xz,float ground,float upness,float t){
  float h=rockDetail(xz,upness)+rockLedges(xz,ground,upness);
  float near=nearFade(t);
  if(near>0.){
    float fp=t*pixelAngle;
    h+=(microRelief(xz,upness,fp)+boulderHeight(xz,ground,upness,fp))*near;
  }
  return h;
}

float detailHeight(vec2 xz,float ground,vec3 nBase,float t){
  float canopy=treeCanopy(xz,forestDensity(xz,ground,nBase.y),broadleafShare(ground)).x;
  if(canopy>0.)canopy*=1.+(planarNoise(xz,LEAF_CLUMP_KM,.5,0.).r-.5)*.25;
  return (groundDetail(xz,ground,nBase.y,t)+canopy)*detailFade(t);
}

float terrainHeight(vec2 xz,float t){
  float h=groundHeight(xz,t);
  if(detailFade(t)<=0.)return h;
  return h+detailHeight(xz,h,bakedNormal(surfaceAt(xz)),t);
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
  if(detailFade(t)<=0.)return nBase;
  // Differences at the pixel footprint, but no finer than the smallest relief.
  float e=max(.00003,t*pixelAngle);
  float d0=detailHeight(xz,ground,nBase,t);
  float dx=detailHeight(xz+vec2(e,0),ground,nBase,t);
  float dz=detailHeight(xz+vec2(0,e),ground,nBase,t);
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

/** Air mass along the ray (km at ground density) for a density that falls off with height. */
float airPath(vec3 ro,vec3 rd,float t,float falloff){
  float k=rd.y*falloff;
  float path=abs(k)>1e-4?(1.-exp(-t*k))/k:t;
  return exp(-ro.y*falloff)*path;
}

/** Transmittance and in-scattered light of the air between the eye and a point. */
struct AirLayer{vec3 transmit;vec3 glow;};

/**
 * Molecules scatter blue most and thin out slowly with height; aerosols scatter
 * all colours, mostly forward, and stay in the valleys. Distant ranges turn
 * blue first, then pale, and the haze brightens toward the sun.
 */
AirLayer airBetween(vec3 ro,vec3 rd,float t,vec3 air){
  vec3 tauR=RAYLEIGH*haze*airPath(ro,rd,t,RAYLEIGH_FALLOFF);
  float tauM=MIE*haze*airPath(ro,rd,t,MIE_FALLOFF);
  vec3 transmit=exp(-tauR-tauM);
  float sunUp=smoothstep(-.06,.04,sunDir.y);
  vec3 grey=vec3(dot(air,vec3(.2126,.7152,.0722)));
  vec3 aerosol=mix(air,grey,.45)*.9+sunColor*hg(dot(rd,sunDir),.76)*.035*sunUp;
  vec3 scatter=(air*tauR+aerosol*tauM)/max(tauR+tauM,vec3(1e-6));
  return AirLayer(transmit,scatter*(1.-transmit));
}

vec3 aerialPerspective(vec3 color,vec3 ro,vec3 rd,float t,vec3 air){
  AirLayer a=airBetween(ro,rd,t,air);
  return color*a.transmit+a.glow;
}

/** Cloud light (premultiplied, transmittance in a) seen through the air in front of it. */
vec3 hazedClouds(vec4 cloud,vec3 ro,vec3 rd,float depth,vec3 air){
  AirLayer a=airBetween(ro,rd,depth,air);
  return cloud.rgb*a.transmit+a.glow*(1.-cloud.a);
}

// ---------------------------------------------------------------- clouds
/** Cloud body before fine detail: density (x) and height within the layer (y). */
vec2 cloudBody(vec3 q,float footprint){
  float h=(q.y-cloudBase)/(cloudTop-cloudBase);
  if(h<=0.||h>=1.)return vec2(0,h);
  vec4 broad=planarNoise(q.xz,WEATHER_KM,.31,0.);
  vec4 local=planarNoise(q.xz,WEATHER_KM*.29,.47,0.);
  // Clear gaps and cloud streets: a contrasty weather map, not an even sprinkle.
  float weather=smoothstep(.3,.75,broad.r*.55+local.g*.45);
  float coverage=sat(cloudCoverage*(.15+1.7*weather));
  if(coverage<=.01)return vec2(0,h);
  // Flat bases at the condensation level; towers grow where the air is most unstable.
  float tower=sat((broad.b*.5+local.r*.5-.3)/.45)*mix(.55,1.,coverage);
  float top=mix(.22,1.,tower);
  // Bases are level within a cloud but differ between clouds, and round off over a few hundred metres.
  float base=(local.b-.5)*.1;
  float gradient=smoothstep(base,base+.1,h)*(1.-smoothstep(top*.4,top,h));
  if(gradient<=0.)return vec2(0,h);
  vec4 shape=ditheredNoise(q,CLOUD_SHAPE_KM,footprint);
  float cells=shape.g*.625+shape.b*.25+shape.a*.125;
  float body=sat((shape.r-.66)/.32)*.6+sat((cells-.25)/.45)*.4;
  return vec2(sat(remap(body*gradient,1.-coverage,1.,0.,1.)),h);
}

/**
 * Cumulus after the Nubis model: billows carve rounded cauliflower lobes into
 * the upper cloud, and inverted billows tear the base into ragged wisps.
 */
float cloudDetail(vec3 q,vec2 body,float footprint){
  vec4 b=ditheredNoise(q+vec3(0,-body.y*.3,0),CLOUD_BILLOW_KM,footprint);
  float billow=b.g*.625+b.b*.25+b.a*.125;
  float upper=sat(body.y*5.);
  float carve=mix(billow*.4,1.-billow,upper);
  float d=sat(remap(body.x,carve*.6,1.,0.,1.));
  if(d<=0.)return 0.;
  vec4 w=ditheredNoise(q+(b.gba-.5)*.35,CLOUD_WISP_KM,footprint);
  float wisp=w.g*.6+w.b*.4;
  // A steep ramp past the carved edge gives the crisp rims of a growing cumulus;
  // the base, seen edge-on, stays smooth instead of streaked.
  return min(sat(remap(d,(1.-wisp)*mix(.08,.22,upper),1.,0.,1.))*2.2,1.);
}

vec3 cloudSpace(vec3 p){return vec3(p.x+cloudShift.x,p.y,p.z+cloudShift.y);}

/** Undetailed density, for shadows and light paths; a fixed carve stands in for the billows. */
float cloudCoarse(vec3 p,float footprint){
  return sat(remap(cloudBody(cloudSpace(p),footprint).x,.18,1.,0.,1.));
}

/**
 * Optical depth toward the sun. Trilinear noise has creases at every voxel; a
 * jittered start spreads them over the accumulated samples, so they do not
 * print as bands of light and shade.
 */
float sunOpticalDepth(vec3 p,float jitter){
  float depth=0.,len=.06*(.7+.6*jitter);
  vec3 q=p;
  for(int i=0;i<7;i++){
    q+=sunDir*len;
    depth+=cloudCoarse(q,len)*len;
    len*=1.6;
  }
  return depth*CLOUD_EXTINCTION;
}

vec4 traceClouds(vec3 ro,vec3 rd,float tEnd,float jitter,float stepScale,out float depth){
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
  float mu=dot(rd,sunDir);
  // Phase lobes and scattering orders follow Cloud Lab (github.com/lovisdotio/cloud-lab, MIT).
  float phase=.22+.335*hg(mu,.64)+.043*hg(mu,.89)+.13*hg(mu,-.28);
  float backlit=smoothstep(.03,.91,-mu);
  float transmittance=1.;
  vec3 light=vec3(0);
  float weight=0.,weightedT=0.;
  // Steps grow with distance, so near clouds keep their billows; empty air is crossed in longer strides.
  // The jitter spans a whole empty stride, or the samples clump into bands.
  float t=t0+cloudStep(t0,stepScale)*CLOUD_EMPTY_STRIDE*jitter;
  for(int i=0;i<CLOUD_MAX_STEPS;i++){
    if(t>=t1)break;
    float ds=cloudStep(t,stepScale);
    vec3 p=ro+rd*t;
    vec3 q=cloudSpace(p);
    // Filter by the pixel, not the step: jittered steps average out across samples.
    float fp=max(t*pixelAngle,ds*.03);
    vec2 body=cloudBody(q,fp);
    if(body.x<=0.){t+=ds*CLOUD_EMPTY_STRIDE;continue;}
    float d=cloudDetail(q,body,fp);
    if(d>.002){
      float sigma=d*CLOUD_EXTINCTION;
      // A hashed start, not the screen-space jitter: that one is correlated between
      // rows, and the light march is noisy enough at low sun to print it as stripes.
      float tau=sunOpticalDepth(p,fract(lightJitter+float(i)*.618))*.75;
      float h=body.y;
      float open=sat(h*1.15);
      // Successive orders: shorter effective optical paths and broader lobes.
      float multiple=(.406+.103*mu)*exp(-.32*tau)+(.221+.02*mu)*exp(-.094*tau)+.068*exp(-.034*tau);
      // Sky light reaches the tops; the bases see mostly the darker ground.
      vec3 fill=skyLight*(.03+.08*h+(.14+.36*h)*open)+bounce*(.2+.16*(1.-h));
      float shoulder=mix(1.,.49*mix(.42,1.,open)+.06,backlit);
      vec3 radiance=(sunColor*(phase*exp(-tau)+multiple)+fill)*shoulder;
      float stepT=exp(-sigma*ds);
      float absorbed=transmittance*(1.-stepT);
      light+=radiance*absorbed;
      weight+=absorbed;weightedT+=absorbed*t;
      transmittance*=stepT;
      if(transmittance<.01)break;
    }
    t+=ds;
  }
  if(weight>0.)depth=weightedT/weight;
  return vec4(light,transmittance);
}

float cloudShadow(vec3 p){
  if(cloudCoverage<=.001||sunDir.y<=.01)return 1.;
  float t=((cloudBase+cloudTop)*.5-p.y)/sunDir.y;
  if(t<0.)return 1.;
  vec3 q=p+sunDir*t;
  float d=cloudCoarse(q,.3)+cloudCoarse(q+sunDir*.3,.3)+cloudCoarse(q-sunDir*.3,.3);
  return mix(.08,1.,exp(-d*4.));
}

// ---------------------------------------------------------------- shading
// Rock is textured in world space (3D noise), so cliffs do not stretch a ground projection.
const vec3 ROCK_DARK=vec3(.045,.043,.04), ROCK_LIGHT=vec3(.21,.2,.185);
const vec3 SCREE=vec3(.2,.195,.185);

/**
 * Sedimentary beds, the same ones the ledges follow. Returns the position
 * within the bed (x, 0 at its base) and the bed's own tone (y), both faded to
 * their mean once a pixel spans several beds.
 */
vec2 rockBeds(vec2 xz,float ground,float fp){
  float s=bedCoordinate(xz,ground);
  float tone=hashCell(ivec3(int(floor(s)),7,3),5u).x;
  float resolved=1.-smoothstep(.15,.6,fp/STRATA_KM);
  return mix(vec2(.5),vec2(fract(s),tone),resolved);
}

vec3 rockAlbedo(vec3 p,float fp,float drainage,vec2 beds){
  vec4 coarse=volumeNoise(p,.6,fp);
  vec4 fine=volumeNoise(p,.07,fp);
  vec4 grain=volumeNoise(p,.006,fp);
  // Water stains run down the faces: noise squashed along the vertical.
  float stain=volumeNoise(p*vec3(1,.2,1),.09,fp).g;
  float tone=coarse.r*.45+fine.g*.35+grain.b*.2;
  vec3 rock=mix(ROCK_DARK,ROCK_LIGHT,smoothstep(.3,.85,tone))*rockTint;
  rock*=mix(.7,1.25,beds.y);
  rock=mix(rock,rock*vec3(1.12,1.,.84),smoothstep(.55,.8,coarse.b)*.6);
  rock*=1.-.4*smoothstep(.55,.8,stain);
  // Crusts of lichen on the lower, damper rock.
  float lichen=smoothstep(.6,.8,fine.a)*(1.-smoothstep(treeLine,treeLine+.4,p.y));
  rock=mix(rock,vec3(.16,.15,.085),lichen*.45);
  return rock*mix(1.,.75,drainage);
}

/** Worley relief, from coarse to the pixel; returns the bent normal and a cavity term in w. */
vec4 noiseBump(vec3 p,vec3 n,float fp,float tile,float amp){
  vec3 slope=vec3(0);
  float cavity=0.;
  for(int i=0;i<6;i++){
    if(i>=3&&tile<fp*6.)break;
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
vec4 rockBump(vec3 p,vec3 n,float fp){return noiseBump(p*vec3(1,.4,1),n,fp,.25,.13);}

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
  return sat(flowers*field*lowland)*mix(.14,speck,resolved)*.9;
}

vec3 petalField(vec2 xz,float fp,vec4 broad,vec4 fine){
  float hue=planarNoise(xz,.6,.71,fp).r;
  vec3 petal=mix(FLOWER_GOLD,FLOWER_VIOLET,smoothstep(.45,.6,hue));
  return mix(petal,FLOWER_WHITE,step(.82,fine.a)*.7);
}

/** Grass colour without blossom: lush in wet hollows, straw on dry knolls, olive above the trees. */
vec3 swardAlbedo(vec2 xz,float fp,float ground,float drainage,vec4 broad,vec4 fine){
  vec3 lush=vec3(.065,.1,.026),dry=vec3(.2,.165,.075),alpine=vec3(.11,.1,.05);
  float pasture=planarNoise(xz,7.3,.19,fp).g;
  // Mottling at the scale of a few strides: dry tufts, dark clumps.
  vec4 tufts=planarNoise(xz,.012,.27,fp);
  float green=sat(.2+greenery*.45+(broad.g*.5+pasture*.5-.55)*1.6+drainage*.4+(tufts.r-.5)*.5);
  vec3 grass=mix(dry,lush,green);
  grass=mix(grass,alpine,smoothstep(treeLine-.05,treeLine+.3,ground));
  return grass*(.75+.5*fine.g*broad.a)*(.8+.4*tufts.g);
}

vec3 grassAlbedo(vec2 xz,float fp,float ground,float drainage,vec4 broad,vec4 fine){
  vec3 grass=swardAlbedo(xz,fp,ground,drainage,broad,fine);
  return mix(grass,petalField(xz,fp,broad,fine),flowerCover(xz,fp,broad,ground));
}

/** Height of the sward (km): long in lush lowland meadows, short on dry or alpine ground. */
float swardHeight(vec2 xz,float ground,float drainage){
  float lush=planarNoise(xz,.06,.15,0.).g;
  float alpine=smoothstep(treeLine-.1,treeLine+.25,ground);
  return mix(.00012,.00055,sat(lush*.8+drainage*.6))*mix(1.,.35,alpine);
}

/**
 * Marches the grass layer above a ground hit, from its top back down to the
 * soil. Blades are thin worley cells that narrow toward the tip and lean with
 * the wind. Returns the height fraction of the first blade struck (x, 0: the
 * ray reached the soil), the tone of its clump (y) and a random per blade (z).
 */
vec3 grassBlades(vec3 p,vec3 rd,vec3 n,float sward){
  float slant=max(dot(-rd,n),.05);
  float span=sward/slant;
  vec2 lean=(planarNoise(p.xz,.018,.11,0.).rg-.5)*2.2;
  for(int i=0;i<GRASS_STEPS;i++){
    float f=1.-(float(i)+jitterGlobal)/float(GRASS_STEPS);
    vec3 q=p-rd*(span*f);
    vec2 xz=q.xz-lean*(f*f*sward);
    vec4 cells=planarNoise(xz,BLADE_TILE_KM,.37,0.);
    if(cells.a>mix(.6,.84,f*f))return vec3(max(f,.01),cells.g,fract(cells.b*53.+cells.r*17.));
  }
  return vec3(0);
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
  float patchy=(broad.r-.55)*.16+(fine.b-.5)*.08;
  float grassCover=smoothstep(.76,.86,nBase.y+patchy+drainage*.14-convex*.18)*smoothstep(0.,.003,rel);
  // Scree collects in hollows below steep faces.
  float hollow=sat(-convex*1.5+(fine.r-.5)*.4);
  float scree=smoothstep(.55,.72,nBase.y)*(1.-smoothstep(.86,.95,nBase.y))*smoothstep(.1,.5,hollow)*(1.-grassCover);
  float sand=(1.-smoothstep(.0003,.0025,rel))*smoothstep(.72,.9,nBase.y);
  // Snow lingers in gullies and hollows; wind strips the ridges.
  float snowCover=smoothstep(snowLine-.12,snowLine+.12,ground+(broad.r-.6)*.35-convex*.1+drainage*.12)
    *smoothstep(.4,.66,n.y)*snow;

  // Boulders sit on top of everything but snow and trees.
  float near=fade>0.?nearFade(footprintDistance):0.;
  vec2 stone=near>0.?boulderField(xz,boulderDensity(xz,ground,baked.y)):vec2(0);
  float boulder=smoothstep(.00003,.00015,stone.x)*near;
  grassCover*=1.-boulder;
  scree*=1.-boulder;

  float rockiness=max((1.-grassCover*.8)*(1.-snowCover*.6)*(1.-sand),boulder);
  vec3 surfaceNormal=n;
  vec4 bump=rockBump(p,n,fp);
  n=normalize(mix(n,bump.xyz,rockiness));
  vec2 beds=rockBeds(xz,ground,fp);
  vec3 rock=rockAlbedo(p,fp,drainage,beds)*sat(1.+bump.w*1.4);
  // The riser of each bed is shaded by the overhang of the one above.
  rock*=mix(.72,1.,smoothstep(0.,.25,beds.x));
  rock=mix(rock,rock*(.75+.5*stone.y),boulder);
  vec3 gravel=SCREE*rockTint*(.8+.4*fine.g)*(.75+.5*volumeNoise(p,.003,fp).g);

  vec3 albedo=mix(rock,gravel,scree);
  vec3 grass=grassAlbedo(xz,fp,ground,drainage,broad,fine);
  float swardShade=1.;
  // Close up, the sward is a layer of blades over dark soil; further out, its mean.
  float bladeView=near*(1.-smoothstep(GRASS_NEAR*.5,GRASS_NEAR,footprintDistance))*step(.05,grassCover);
  float slant=max(dot(-rd,nBase),0.);
  float meanShade=mix(.92,.72,slant);
  if(bladeView>0.){
    vec3 blade=grassBlades(p,rd,nBase,swardHeight(xz,ground,drainage));
    float hit=step(.001,blade.x);
    vec3 straw=vec3(.22,.18,.085);
    // Each blade has its own shade; some are dead straw, more toward the tips of dry clumps.
    vec3 struck=swardAlbedo(xz+vec2(blade.y*.01),0.,ground,drainage,broad,fine)*(.55+.9*blade.z);
    float dead=step(.86-.25*smoothstep(.5,.9,blade.y)*blade.x,blade.z);
    struck=mix(struck,straw*(.7+.6*blade.z),dead);
    if(blade.x>.7&&blade.y>1.-flowerCover(xz,0.,broad,ground))struck=petalField(xz,0.,broad,fine);
    vec3 bladeColor=mix(vec3(.06,.05,.03),struck,hit);
    float bladeShade=mix(.3,mix(.4,1.,pow(blade.x,1.4)),hit);
    grass=mix(grass,bladeColor,bladeView);
    swardShade=mix(meanShade,bladeShade,bladeView);
    // Blades face every way, so each catches the sun differently.
    float facing=blade.z*TAU*5.;
    vec3 bladeNormal=normalize(nBase*.6+vec3(cos(facing),0.,sin(facing)));
    n=normalize(mix(n,bladeNormal,bladeView*hit*grassCover));
  }else{
    swardShade=meanShade;
  }
  albedo=mix(albedo,grass,grassCover);
  albedo=mix(albedo,vec3(.34,.31,.25),sand);
  albedo*=mix(.55,1.,smoothstep(0.,.0015,rel));
  albedo*=mix(1.,swardShade,grassCover);
  // On rock, snow keeps to ledges and the tops of beds, and slides off the risers.
  float ledge=1.-smoothstep(.0,.3,beds.x);
  snowCover*=mix(1.,smoothstep(.42,.7,n.y+ledge*.18),rockiness);

  vec3 needles=vec3(.018,.034,.016)*(.75+.5*fine.g);
  vec3 leaves=vec3(.026,.046,.018)*(.8+.4*fine.b);
  // Height above the bare ground: a hit well above it is a crown, even at the crown's thin rim.
  float lift=canopy>0.?p.y-ground-groundDetail(xz,ground,baked.y,footprintDistance)*fade:0.;
  float tree=step(.0004,canopy)*smoothstep(.0001,.0006,lift);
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
    color=aerialPerspective(shadeTerrain(p+r*tHit,r,travelled+tHit,false),p,r,tHit,air);
    tEnd=tHit;
  }
  float depth;
  vec4 cloud=traceClouds(p,r,tEnd,jitter,quality==2?2.5:5.,depth);
  return color*cloud.a+hazedClouds(cloud,p,r,depth,air);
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
    // The lake sits under the same air as its shores, so it fades with them.
    color=aerialPerspective(shadeWater(ro+rd*tWater,rd,tWater,jitter),ro,rd,tWater,air);
    tEnd=tWater;
  }else{
    open=1.;
  }
  float depth;
  vec4 cloud=traceClouds(ro,rd,tEnd,jitter,quality==0?2.4:quality==1?1.3:.75,depth);
  return vec4(color*cloud.a+hazedClouds(cloud,ro,rd,depth,air),open*cloud.a);
}

void main(){
  pixelAngle=2.*tanHalfFov/resolution.y;
  vec2 uv=(2.*(gl_FragCoord.xy+subpixel)-resolution)/resolution.y;
  vec3 rd=normalize(camForward+tanHalfFov*(uv.x*camRight+uv.y*camUp));
  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+sequence);
  jitterGlobal=fract(jitter*7.31+.37);
  vec3 noise=hashCell(ivec3(gl_FragCoord.xy,int(sequence*4096.)),29u);
  voxelDither=noise-.5;
  lightJitter=fract(noise.x*13.7+noise.y);
  vec4 result=renderView(eye,rd,jitter);
  result.rgb=min(result.rgb,vec3(64.));
  vec4 previous=texelFetch(history,ivec2(gl_FragCoord.xy),0);
  frag=mix(result,previous,blend);
}
`;
