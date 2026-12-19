import { COMMON, CUBIC_SAMPLE, PERIODIC_NOISE } from "./common";

/**
 * Builds the local 48 km heightfield anchored to the real Earth DEM before
 * stream-power erosion: height (km) in R, drainage area of one cell in G,
 * and real inland water mask (lakes/rivers) in B.
 * Real DEM sets continents, oceans, coastlines, valleys and mountain belts;
 * the active preset's ridged noise and gullies add sub-10 km mountain detail.
 */
export const BAKE_TERRAIN = /* glsl */ `
${COMMON}
${PERIODIC_NOISE}
uniform sampler2D earthDemTex;
uniform vec3 earthEast, earthUp, earthNorth;
uniform vec2 texSize;
uniform uint seed;
uniform int baseCells, octaves;
uniform float ridge, warp, sharpness, terrace, reliefScale;
uniform float basinDepth, basinFloor, ringHeight;
uniform vec2 basinRadius, ringRadius;
uniform float erosion, reliefKm, localReliefKm, tileSize, baseWaterLevelKm;
uniform float isOcean, hasLake, aridity, duneStrength, strataStrength;
uniform float fjordStrength, canyonStrength, presetBasinStrength, hasValleyLake, isArchipelago;
out vec4 frag;

const float EARTH_RADIUS_KM=6371.;

vec2 earthUvAt(vec2 relKm){
  vec3 local=normalize(vec3(relKm.x,EARTH_RADIUS_KM,relKm.y));
  vec3 ecef=local.x*earthEast+local.y*earthUp+local.z*earthNorth;
  float lat=asin(clamp(ecef.y,-1.,1.));
  float lon=atan(ecef.z,ecef.x);
  return vec2(lon/TAU+.5,.5-lat/PI);
}

/** Catmull-Rom cubic sample of the global equirectangular DEM so ~10 km texels never look faceted. */
vec2 cubicEarthDem(vec2 uv){
  vec2 size=vec2(textureSize(earthDemTex,0));
  vec2 p=uv*size-.5;
  vec2 i=floor(p);
  vec2 f=p-i;
  vec2 f2=f*f,f3=f2*f;
  vec4 wx=vec4(-.5*f3.x+f2.x-.5*f.x,1.5*f3.x-2.5*f2.x+1.,-1.5*f3.x+2.*f2.x+.5*f.x,.5*f3.x-.5*f2.x);
  vec4 wy=vec4(-.5*f3.y+f2.y-.5*f.y,1.5*f3.y-2.5*f2.y+1.,-1.5*f3.y+2.*f2.y+.5*f.y,.5*f3.y-.5*f2.y);
  vec2 sum=vec2(0);
  for(int y=-1;y<=2;y++){
    float ty=clamp((i.y+float(y)+.5)/size.y,.5/size.y,1.-.5/size.y);
    vec2 row=vec2(0);
    for(int x=-1;x<=2;x++){
      float tx=fract((i.x+float(x)+.5)/size.x);
      row+=textureLod(earthDemTex,vec2(tx,ty),0.).rg*wx[x+1];
    }
    sum+=row*wy[y+1];
  }
  return vec2(sum.x,sat(sum.y));
}

vec2 sampleEarth(vec2 relKm){
  return cubicEarthDem(earthUvAt(relKm));
}

float layeredShape(vec2 uv){
  vec2 p=uv*float(baseCells);
  vec2 offset=vec2(gradientNoise(p+vec2(3,1),baseCells,seed).x,gradientNoise(p+vec2(41,23),baseCells,seed+9u).x);
  p+=offset*warp;
  float sum=0.,amp=.5,freq=1.,norm=0.;
  vec2 slope=vec2(0);
  int cells=baseCells;
  for(int i=0;i<10;i++){
    if(i>=octaves||float(cells)>texSize.x/10.)break;
    vec3 n=gradientNoise(p*freq+vec2(float(i)*13.,float(i)*7.),cells,seed+uint(i)*31u)*1.45;
    float crest=1.-abs(n.x);
    float value=mix(n.x*.5+.5,crest*crest,ridge);
    slope+=n.yz*.5;
    float weight=i==0?1.:1./(1.+dot(slope,slope)*.45);
    sum+=amp*value*weight;
    norm+=amp;
    amp*=.48; freq*=2.; cells*=2;
  }
  return pow(max(sum/norm,0.),sharpness);
}

vec2 relKmOf(vec2 uv){
  return (fract(uv+.5)-.5)*tileSize;
}

float presetMountainField(vec2 uv){
  float h=layeredShape(uv);
  float steps=7.;
  float level=h*steps;
  float stepped=(floor(level)+pow(fract(level),3.))/steps;
  return mix(h,stepped,terrace);
}

vec3 gullies(vec2 p,vec2 dir,int period,uint salt){
  vec2 ip=floor(p),fp=p-ip;
  ivec2 c=ivec2(ip);
  vec3 sum=vec3(0);
  float weight=0.;
  for(int i=-2;i<=1;i++)for(int j=-2;j<=1;j++){
    ivec2 o=ivec2(i,j);
    vec2 jitter=hashCell(ivec3(wrapCell(c-o,period),5),salt).xy*.5;
    vec2 pp=fp+vec2(o)-jitter;
    float w=exp(-dot(pp,pp)*2.);
    float phase=dot(pp,dir)*TAU;
    sum+=vec3(cos(phase),-sin(phase)*dir)*w;
    weight+=w;
  }
  return sum/weight;
}

float duneField(vec2 relKm){
  // Continuous world-tangent dune waves (no uv=0 wrap seam at the patch center).
  vec2 p=relKm*.42;
  vec2 w=vec2(
    gradientNoise(relKm*.12+vec2(4,9),64,seed+17u).x,
    gradientNoise(relKm*.12+vec2(19,2),64,seed+53u).x
  );
  vec2 q=p+w*1.45;
  float primary=1.-abs(sin(q.x*1.55+q.y*.6+w.y*2.2));
  float star=1.-abs(sin(q.y*1.95-q.x*.8+w.x*1.9));
  float ridgeShape=pow(mix(primary,max(primary,star*.82),.42),1.35);
  float crossRipple=gradientNoise(relKm*.75+w,128,seed+91u).x*.12;
  return sat(ridgeShape*.88+crossRipple);
}

void main(){
  vec2 uv=gl_FragCoord.xy/texSize;
  vec2 relKm=relKmOf(uv);
  vec2 dem=sampleEarth(relKm);
  float realElevKm=dem.x;
  float rawWater=dem.y;

  // Measure macro slope and prominence over the real DEM so peaks stand out and plains stay gentle.
  float probeKm=4.;
  float eEast=sampleEarth(relKm+vec2(probeKm,0)).x;
  float eWest=sampleEarth(relKm-vec2(probeKm,0)).x;
  float eNorth=sampleEarth(relKm+vec2(0,probeKm)).x;
  float eSouth=sampleEarth(relKm-vec2(0,-probeKm)).x;
  float realSlope=length(vec2(eEast-eWest,eNorth-eSouth))/(2.*probeKm);
  float localAvg=(eEast+eWest+eNorth+eSouth)*.25;
  float prominence=realElevKm-localAvg;

  float e=.5/texSize.x;
  float h=presetMountainField(uv);
  vec2 grad=vec2(presetMountainField(uv+vec2(e,0))-h,presetMountainField(uv+vec2(0,e))-h)/(e*float(baseCells));
  vec2 slope=grad/max(1.,length(grad));
  vec2 dir=vec2(slope.y,-slope.x)*2.6;
  float slopeMask=smoothstep(.015,.22,length(grad));
  vec3 acc=vec3(0);
  float amp=.5,freq=1.;
  int period=baseCells*4;
  for(int i=0;i<4;i++){
    acc+=gullies(uv*float(period),dir+acc.zy*vec2(1,-1)*3.,period,seed+uint(i)*101u)*amp*vec3(1,freq,freq);
    amp*=.5; freq*=2.; period*=2;
  }
  float carved=(acc.x-.25)*erosion*slopeMask;

  // Circular radial fade keeps the patch boundary seamless with the surrounding Earth sphere.
  float radialFade=1.-smoothstep(tileSize*.34,tileSize*.46,length(relKm));

  // Separate Natural Earth lakes (rawWater ~ 1.0) from rivers (rawWater ~ 0.67).
  // Elevation gate stops coarse 15 km lake pixels from chopping into adjacent mountain flanks.
  float lakeElevFit=1.-smoothstep(.04,.24,realElevKm-baseWaterLevelKm);
  float lakeMask=hasLake*smoothstep(.76,.96,rawWater)*lakeElevFit;
  float riverMask=smoothstep(.42,.68,rawWater)*(1.-lakeMask);
  float dry=1.-lakeMask;

  // Macro DEM relief scales with the Relief slider inside the patch and fades back to real Earth at the rim.
  float demElevKm=mix(realElevKm,baseWaterLevelKm+(realElevKm-baseWaterLevelKm)*mix(1.,reliefScale,.5),radialFade);

  // Preset mountain ring and sub-DEM ridged peaks give real-scale alpine relief, fjord walls, canyons, and dunes.
  float distKm=length(relKm);
  float ring=smoothstep(ringRadius.x,ringRadius.y,distKm);
  float shaped=h*(1.+ringHeight*.45*ring);
  float land=isOcean>.5?smoothstep(-.04,.08,realElevKm):1.;
  float elevRough=smoothstep(.2,1.9,max(realElevKm,0.));
  float slopeRough=smoothstep(.005,.045,realSlope);
  float demReliefDrive=smoothstep(.15,.95,localReliefKm);
  float mountainShare=sat(max(max(elevRough*.72,slopeRough*1.35),demReliefDrive));
  float alpineAmpKm=mix(.032,reliefKm*.88,mountainShare)*reliefScale;

  // Alpine ridges add dramatic sub-texel peaks to real DEM ranges; dunes sculpt sand seas.
  float alpineSignal=(shaped-.32)+carved*1.35+clamp(prominence*.42,-.2,.34);
  float duneSignal=(duneField(relKm)-.42);
  float duneAmpKm=.34*reliefScale;
  float detailKm=mix(alpineSignal*alpineAmpKm,duneSignal*duneAmpKm,duneStrength)*land*dry*radialFade;

  // Rivers carve a gentle descending thalweg following the local DEM elevation (never flattened to one plane).
  float riverThalweg=riverMask*.022*land*radialFade;
  float landHeightKm=demElevKm+detailKm-riverThalweg;

  // Archipelago preset sculpts forested rocky islands emerging cleanly out of clear sea.
  if(isArchipelago>.5&&dry>.01){
    float islandRelief=(h-.36+carved)*.52*reliefScale;
    float archHeight=baseWaterLevelKm+islandRelief;
    landHeightKm=mix(landHeightKm,archHeight,radialFade*dry);
  }

  // Non-arid mountain presets carve an organic glacial lake/loch valley or dry flowering meadow basin.
  if(presetBasinStrength>.01&&isArchipelago<.5){
    vec2 basinWarp=vec2(
      gradientNoise(uv*4.+vec2(7,3),4,seed+71u).x,
      gradientNoise(uv*4.+vec2(19,13),4,seed+89u).x
    )*.55;
    vec2 q=relKm/max(basinRadius,vec2(.5))+basinWarp;
    float basin=1.-smoothstep(.45,1.35,length(q));
    float basinWeight=basin*presetBasinStrength*radialFade*dry;
    float targetFloor=hasValleyLake>.5?baseWaterLevelKm-.065:max(baseWaterLevelKm+.08,demElevKm-.12);
    landHeightKm=mix(landHeightKm,targetFloor+h*.08*reliefScale,basinWeight);
  }

  // Glaciated coastal fjords carve a deep U-shaped sea inlet flanked by sheer walls right through the origin.
  if(fjordStrength>.01){
    float fMeander=gradientNoise(uv*3.+vec2(3,7),3,seed+131u).x*1.8+gradientNoise(uv*6.+vec2(11,5),6,seed+167u).x*.65;
    float fMeander0=gradientNoise(vec2(3,7),3,seed+131u).x*1.8+gradientNoise(vec2(11,5),6,seed+167u).x*.65;
    float fOffset=fMeander-fMeander0;
    float fjordDist=abs(relKm.x+fOffset);
    float channelInlet=1.-smoothstep(.65,2.45,fjordDist);
    float fjordU=channelInlet*channelInlet*(3.-2.*channelInlet);
    float wallBand=smoothstep(1.3,3.8,fjordDist)*(1.-smoothstep(5.5,14.,fjordDist));
    float sheerWall=wallBand*(.55+.55*h)*reliefScale*fjordStrength*radialFade;
    float fjordLand=landHeightKm+sheerWall;
    float fjordBed=baseWaterLevelKm-.14-.05*fjordU;
    landHeightKm=mix(fjordLand,fjordBed,fjordU*fjordStrength*radialFade*dry);
  }

  // Stratified arid plateaus carve a deep terraced red-rock canyon gorge with tributary walls.
  if(canyonStrength>.01){
    float cMeander=gradientNoise(uv*3.+vec2(5,11),3,seed+149u).x*2.2+gradientNoise(uv*7.+vec2(13,3),7,seed+193u).x*.75;
    float cMeander0=gradientNoise(vec2(5,11),3,seed+149u).x*2.2+gradientNoise(vec2(13,3),7,seed+193u).x*.75;
    float cOffset=cMeander-cMeander0;
    float mainDist=abs(relKm.y*.38+relKm.x*.925+cOffset);
    float sideDist=abs(-relKm.x*.38+relKm.y*.925+cOffset*.7-2.6);
    float canyonWall=max(1.-smoothstep(.45,3.8,mainDist),(1.-smoothstep(.35,2.1,sideDist))*.72);
    float strataSteps=6.;
    float sLevel=canyonWall*strataSteps;
    float steppedWall=(floor(sLevel)+smoothstep(.15,.85,pow(fract(sLevel),2.4)))/strataSteps;
    float canyonProfile=mix(canyonWall,steppedWall,.6);
    landHeightKm-=canyonStrength*dry*canyonProfile*1.15*reliefScale*radialFade;
  }

  // Mapped lake basins slope gently from shallow littoral shelves (1-6 m) down to ~26 m in the lake interior.
  float bedRipple=gradientNoise(relKm*.5+vec2(7,13),64,seed+211u).x*.0025;
  float shallowShelf=lakeMask*lakeMask;
  float lakeDepthKm=.0025+.024*shallowShelf+bedRipple*lakeMask;
  float lakeBedKm=baseWaterLevelKm-lakeDepthKm;
  float heightKm=mix(landHeightKm,lakeBedKm,smoothstep(.02,.85,lakeMask));
  if(isOcean>.5&&realElevKm>.02&&lakeMask<.1&&fjordStrength<.1&&isArchipelago<.5)heightKm=max(heightKm,.004);

  frag=vec4(heightKm,1.,0.,0.);
}
`;

/** Eight neighbours with opposite pairs adjacent, so the reverse of direction k is k^1. */
const NEIGHBOURHOOD = /* glsl */ `
const ivec2 NEIGHBOUR[8]=ivec2[8](ivec2(1,0),ivec2(-1,0),ivec2(0,1),ivec2(0,-1),
  ivec2(1,1),ivec2(-1,-1),ivec2(1,-1),ivec2(-1,1));
const float SPACING[8]=float[8](1.,1.,1.,1.,1.4142136,1.4142136,1.4142136,1.4142136);
// Multiple-flow-direction exponent: water splits over every lower neighbour by slope^p.
const float FLOW_EXPONENT=1.1;
uniform sampler2D state;
vec4 cell(ivec2 c){return texelFetch(state,wrapCell(c,textureSize(state,0).x),0);}
`;

/**
 * Erosion pass 1 of 2. Keeps height and drainage area, and adds the total
 * downhill weight (B) and the direction of the lowest neighbour (A), which
 * drains a pit.
 */
export const EROSION_FLOW = /* glsl */ `
${COMMON}
${NEIGHBOURHOOD}
out vec4 frag;

void main(){
  ivec2 c=ivec2(gl_FragCoord.xy);
  vec4 s=cell(c);
  float total=0.,lowest=1e9;
  int outlet=0;
  for(int k=0;k<8;k++){
    float h=cell(c+NEIGHBOUR[k]).x;
    float drop=(s.x-h)/SPACING[k];
    if(drop>0.)total+=pow(drop,FLOW_EXPONENT);
    if(h<lowest){lowest=h;outlet=k;}
  }
  frag=vec4(s.x,s.y,total,float(outlet));
}
`;

/**
 * Erosion pass 2 of 2: stream-power incision (Braun & Willett, run in
 * parallel as in Schott et al. 2023). Drainage area gathers one more cell of
 * upstream flow per pass. Each cell is pulled implicitly toward its steepest
 * receiver at a rate k*A^m, so valleys cut deep and ridges stay sharp.
 * Pits fill slowly toward their outlet. Cells at or below the base level
 * (lake or sea) do not change.
 */
export const EROSION_STEP = /* glsl */ `
${COMMON}
${NEIGHBOURHOOD}
uniform float strength, baseLevel, texelKm;
out vec4 frag;

const float AREA_EXPONENT=.5;
const float TALUS=2.2;
const float DIFFUSION=.004;
const float PIT_LIFT=.00001;
const float SHORE_FADE_KM=.06;

void main(){
  ivec2 c=ivec2(gl_FragCoord.xy);
  float h=cell(c).x;
  float area=1.,steepest=0.,receiver=h,run=1.;
  float lowest=1e9,ceiling=1e9,neighbourSum=0.;
  for(int k=0;k<8;k++){
    vec4 n=cell(c+NEIGHBOUR[k]);
    float rise=(n.x-h)/SPACING[k];
    if(n.z>0.){
      if(rise>0.)area+=n.y*pow(rise,FLOW_EXPONENT)/n.z;
    }else if(int(n.w)==(k^1)){
      area+=n.y;
    }
    if(-rise>steepest){steepest=-rise;receiver=n.x;run=SPACING[k];}
    lowest=min(lowest,n.x);
    ceiling=min(ceiling,n.x+TALUS*SPACING[k]*texelKm);
    neighbourSum+=n.x;
  }
  float next=h;
  vec2 uv=(gl_FragCoord.xy)/vec2(textureSize(state,0));
  vec2 rel=abs(fract(uv+.5)-.5);
  float patchEdge=1.-smoothstep(.36,.46,max(rel.x,rel.y));
  if(h>baseLevel&&patchEdge>0.){
    // Fading near the shore keeps valley floors sloping into the water instead of planing flat shelves at its level.
    float rate=strength*patchEdge*pow(area,AREA_EXPONENT)*smoothstep(0.,SHORE_FADE_KM,h-baseLevel);
    if(steepest>0.){
      float e=rate/run;
      next=(h+e*receiver)/(1.+e);
    }else{
      next=(h+rate*(lowest+PIT_LIFT))/(1.+rate);
    }
    next+=DIFFUSION*(neighbourSum/8.-h);
    next=max(min(next,ceiling),baseLevel);
  }
  frag=vec4(next,area,0,0);
}
`;

/** Averages blocks of the full heightfield into the coarse erosion grid (height, area 1). */
export const EROSION_SEED = /* glsl */ `
${COMMON}
uniform sampler2D source;
uniform int factor;
out vec4 frag;

void main(){
  ivec2 base=ivec2(gl_FragCoord.xy)*factor;
  float sum=0.;
  for(int y=0;y<8;y++)for(int x=0;x<8;x++){
    if(x<factor&&y<factor)sum+=texelFetch(source,base+ivec2(x,y),0).r;
  }
  frag=vec4(sum/float(factor*factor),1,0,0);
}
`;

/**
 * Adds the coarse erosion (eroded minus uneroded, cubic-filtered) to the full
 * heightfield. Writes height (R, km) and a log drainage signal (G, 0..1).
 */
export const EROSION_RESOLVE = /* glsl */ `
${COMMON}
${CUBIC_SAMPLE}
uniform sampler2D source, eroded, original;
uniform float areaScale;
out vec4 frag;

const float DRAINAGE_LOG_RANGE=16.;

void main(){
  vec2 uv=gl_FragCoord.xy/vec2(textureSize(source,0));
  float h=texelFetch(source,ivec2(gl_FragCoord.xy),0).r;
  vec4 after=cubicSample(eroded,uv);
  float before=cubicSample(original,uv).r;
  float drainage=sat(log2(max(after.y*areaScale,1.))/DRAINAGE_LOG_RANGE);
  frag=vec4(h+after.x-before,drainage,0,1);
}
`;

/** Normal (xz), horizon-based ambient occlusion and curvature of the heightfield. */
export const BAKE_SURFACE = /* glsl */ `
${COMMON}
uniform sampler2D heightTex;
uniform float texelKm;
out vec4 frag;

float heightAt(ivec2 c){
  ivec2 size=textureSize(heightTex,0);
  return texelFetch(heightTex,wrapCell(c,size.x),0).r;
}
void main(){
  ivec2 c=ivec2(gl_FragCoord.xy);
  float h=heightAt(c);
  float dx=(heightAt(c+ivec2(1,0))-heightAt(c-ivec2(1,0)))/(2.*texelKm);
  float dz=(heightAt(c+ivec2(0,1))-heightAt(c-ivec2(0,1)))/(2.*texelKm);
  vec3 n=normalize(vec3(-dx,1.,-dz));

  float open=0.;
  for(int d=0;d<12;d++){
    float a=float(d)*TAU/12.+.31;
    vec2 dir=vec2(cos(a),sin(a));
    float horizon=0.;
    float dist=1.;
    for(int s=0;s<9;s++){
      float rise=(heightAt(c+ivec2(round(dir*dist)))-h)/(dist*texelKm);
      horizon=max(horizon,rise);
      dist*=1.85;
    }
    open+=1.-horizon/sqrt(1.+horizon*horizon);
  }
  float ring=0.;
  for(int d=0;d<8;d++){
    float a=float(d)*TAU/8.;
    ring+=heightAt(c+ivec2(round(vec2(cos(a),sin(a))*5.)));
  }
  float convexity=(h-ring/8.)/(5.*texelKm);
  frag=vec4(n.x,n.z,open/12.,clamp(convexity*6.,-1.,1.));
}
`;

/** Soft sun visibility over the heightfield, rebaked when the sun moves. */
export const BAKE_SHADOW = /* glsl */ `
${COMMON}
uniform sampler2D heightTex;
uniform vec3 sunDir;
uniform float tileSize, maxHeight, waterLevel;
uniform vec2 texSize;
out vec4 frag;

void main(){
  vec2 uv=gl_FragCoord.xy/texSize;
  if(sunDir.y<=-.02){frag=vec4(0);return;}
  vec2 originRel=(fract(uv+.5)-.5)*tileSize;
  vec3 origin=vec3(uv.x*tileSize,max(textureLod(heightTex,uv,0.).r,waterLevel)+.003,uv.y*tileSize);
  vec3 dir=normalize(vec3(sunDir.x,max(sunDir.y,.004),sunDir.z));
  float visible=1.;
  float t=.012;
  float limit=tileSize*.48;
  for(int i=0;i<128;i++){
    vec2 pRel=originRel+dir.xz*t;
    if(abs(pRel.x)>limit||abs(pRel.y)>limit)break;
    vec3 p=origin+dir*t;
    if(p.y>maxHeight)break;
    // Water is the surface: a bar drowned in the lake casts no shade on it.
    float h=max(textureLod(heightTex,p.xz/tileSize,0.).r,waterLevel);
    visible=min(visible,14.*(p.y-h)/t);
    if(visible<-.05)break;
    t*=1.075;
  }
  float soft=smoothstep(0.,1.,sat(visible));
  frag=vec4(soft*smoothstep(-.02,.03,sunDir.y),0,0,1);
}
`;

/**
 * Packs the heightfield for CPU readback: each texel holds the heights of a
 * 2×2 block, in the order (x,y) = (0,0), (1,0), (0,1), (1,1).
 */
export const BAKE_PROBE = /* glsl */ `
${COMMON}
uniform sampler2D heightTex;
out vec4 frag;

void main(){
  ivec2 base=ivec2(gl_FragCoord.xy)*2;
  frag=vec4(texelFetch(heightTex,base,0).r,texelFetch(heightTex,base+ivec2(1,0),0).r,
            texelFetch(heightTex,base+ivec2(0,1),0).r,texelFetch(heightTex,base+ivec2(1,1),0).r);
}
`;

/**
 * Tileable 3D noise volume: R perlin-worley, G/B/A worley fbm at rising
 * frequency. Used for clouds, vegetation patches, rock and water detail.
 */
export const BAKE_NOISE_VOLUME = /* glsl */ `
${COMMON}
uniform float layer, volumeSize;
out vec4 frag;

float worley(vec3 p,int cells){
  vec3 x=p*float(cells);
  ivec3 c=ivec3(floor(x));
  vec3 f=fract(x);
  float nearest=1.;
  for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
    ivec3 o=ivec3(i,j,k);
    vec3 point=vec3(o)+hashCell(wrapCell(c+o,cells),11u);
    vec3 d=point-f;
    nearest=min(nearest,dot(d,d));
  }
  return 1.-sqrt(nearest);
}
float worleyFbm(vec3 p,int cells){
  return worley(p,cells)*.625+worley(p,cells*2)*.25+worley(p,cells*4)*.125;
}
float gradient3(vec3 p,int cells){
  vec3 x=p*float(cells);
  ivec3 c=ivec3(floor(x));
  vec3 f=fract(x);
  vec3 u=f*f*f*(f*(f*6.-15.)+10.);
  float corner[8];
  for(int n=0;n<8;n++){
    ivec3 o=ivec3(n&1,(n>>1)&1,(n>>2)&1);
    vec3 g=normalize(hashCell(wrapCell(c+o,cells),23u)*2.-1.);
    corner[n]=dot(g,f-vec3(o));
  }
  return mix(mix(mix(corner[0],corner[1],u.x),mix(corner[2],corner[3],u.x),u.y),
             mix(mix(corner[4],corner[5],u.x),mix(corner[6],corner[7],u.x),u.y),u.z);
}
float perlinFbm(vec3 p,int cells){
  float sum=0.,amp=1.,norm=0.;
  for(int i=0;i<6;i++){
    sum+=gradient3(p,cells)*amp;
    norm+=amp;
    amp*=.5; cells*=2;
  }
  return sum/norm*.5+.5;
}
void main(){
  vec3 p=vec3(gl_FragCoord.xy,layer+.5)/volumeSize;
  float perlin=abs(perlinFbm(p,4)*2.-1.);
  perlin=mix(1.,perlin,.5);
  float g=worleyFbm(p,4), b=worleyFbm(p,8), a=worleyFbm(p,16);
  float perlinWorley=remap(perlin,0.,1.,g,1.);
  frag=vec4(sat(perlinWorley),g,b,a);
}
`;
