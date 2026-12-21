import { COMMON, CUBIC_SAMPLE } from "./common";

/**
 * Builds the local heightfield anchored to the real Earth DEM before
 * stream-power erosion: height (km) in R, drainage area of one cell in G.
 * Every procedural feature (ridges, gullies, dunes, fjords, canyons, climate)
 * is evaluated in world-fixed 3D ECEF coordinates so flying and recentering
 * never shifts, repeats, or pops terrain.
 */
export const BAKE_TERRAIN = /* glsl */ `
${COMMON}
uniform sampler2D earthDemTex;
uniform sampler3D noiseTex;
uniform vec3 earthEast, earthUp, earthNorth;
uniform vec3 worldTileCell, worldTileFrac;
uniform vec2 texSize;
uniform uint seed;
uniform int baseCells, octaves;
uniform float ridge, warp, sharpness, terrace, reliefScale;
uniform float erosion, reliefKm, tileSize, noiseTileSize, baseWaterLevelKm;
uniform float isOcean, hasLake, fjordPreset, isArchipelago, presetBasinStrength, hasValleyLake;
out vec4 frag;

const float EARTH_RADIUS_KM=6371.;

vec3 earthDirAt(vec2 relKm){
  float r2=dot(relKm,relKm);
  float upKm=sqrt(max(EARTH_RADIUS_KM*EARTH_RADIUS_KM-r2,1.));
  return (relKm.x*earthEast+upKm*earthUp+relKm.y*earthNorth)/EARTH_RADIUS_KM;
}

vec2 ecefToEarthUv(vec3 ecef){
  float lat=asin(clamp(ecef.y,-1.,1.));
  float lon=atan(ecef.z,ecef.x);
  return vec2(lon/TAU+.5,.5-lat/PI);
}

vec3 worldDeltaTile(vec2 relKm){
  float r2=dot(relKm,relKm);
  float radialDrop=-r2/(EARTH_RADIUS_KM+sqrt(max(EARTH_RADIUS_KM*EARTH_RADIUS_KM-r2,1.)));
  return (relKm.x*earthEast+relKm.y*earthNorth+radialDrop*earthUp)/noiseTileSize;
}

/** Shared distant alpine relief matching globe.ts so the patch rim merges into real mountain peaks with zero step. */
float globeSphereNoise(vec3 ecef,float freq){
  vec3 p=ecef*freq;
  float n1=textureLod(noiseTex,p,0.).r;
  float n2=textureLod(noiseTex,p*2.3+vec3(.31,.17,.53),0.).g;
  return n1*.65+n2*.35;
}

float globeMacroReliefKm(vec3 ecef,float elevKm,float inlandWater){
  float land=smoothstep(-.05,.12,elevKm);
  float mount=smoothstep(.18,1.8,elevKm);
  float r1=1.-abs(globeSphereNoise(ecef,26.)*2.-1.);
  float r2=1.-abs(globeSphereNoise(ecef,68.)*2.-1.);
  float ridges=r1*r1*.62+r2*r2*.38;
  float detail=(ridges-.34)*mix(.04,.95,mount);
  return detail*reliefScale*land*(1.-smoothstep(.45,.82,inlandWater));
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
  return cubicEarthDem(ecefToEarthUv(earthDirAt(relKm)));
}

vec2 relKmOf(vec2 uv){
  return (fract(uv+.5)-.5)*tileSize;
}

vec3 latticeGrad3(ivec3 c,uint salt){
  vec3 h=hashCell(c,salt)*2.-1.;
  return h*inversesqrt(max(dot(h,h),1e-4));
}

/** World-fixed 3D gradient noise with analytic 3D derivatives (value, dx, dy, dz). */
vec4 gradientNoise3D(ivec3 c,vec3 f,uint salt){
  vec3 u=f*f*f*(f*(f*6.-15.)+10.);
  vec3 du=30.*f*f*(f*(f-2.)+1.);
  vec3 g000=latticeGrad3(c+ivec3(0,0,0),salt);
  vec3 g100=latticeGrad3(c+ivec3(1,0,0),salt);
  vec3 g010=latticeGrad3(c+ivec3(0,1,0),salt);
  vec3 g110=latticeGrad3(c+ivec3(1,1,0),salt);
  vec3 g001=latticeGrad3(c+ivec3(0,0,1),salt);
  vec3 g101=latticeGrad3(c+ivec3(1,0,1),salt);
  vec3 g011=latticeGrad3(c+ivec3(0,1,1),salt);
  vec3 g111=latticeGrad3(c+ivec3(1,1,1),salt);
  float v000=dot(g000,f-vec3(0,0,0));
  float v100=dot(g100,f-vec3(1,0,0));
  float v010=dot(g010,f-vec3(0,1,0));
  float v110=dot(g110,f-vec3(1,1,0));
  float v001=dot(g001,f-vec3(0,0,1));
  float v101=dot(g101,f-vec3(1,0,1));
  float v011=dot(g011,f-vec3(0,1,1));
  float v111=dot(g111,f-vec3(1,1,1));
  float k0=v000;
  float k1=v100-v000;
  float k2=v010-v000;
  float k3=v001-v000;
  float k4=v000-v100-v010+v110;
  float k5=v000-v010-v001+v011;
  float k6=v000-v001-v100+v101;
  float k7=-v000+v100+v010-v110+v001-v101-v011+v111;
  float val=k0+k1*u.x+k2*u.y+k3*u.z+k4*u.x*u.y+k5*u.y*u.z+k6*u.z*u.x+k7*u.x*u.y*u.z;
  vec3 gLerp=g000+(g100-g000)*u.x+(g010-g000)*u.y+(g001-g000)*u.z
    +(g000-g100-g010+g110)*u.x*u.y+(g000-g010-g001+g011)*u.y*u.z
    +(g000-g001-g100+g101)*u.z*u.x+(-g000+g100+g010-g110+g001-g101-g011+g111)*u.x*u.y*u.z;
  vec3 grad=gLerp+du*vec3(
    k1+k4*u.y+k6*u.z+k7*u.y*u.z,
    k2+k5*u.z+k4*u.x+k7*u.z*u.x,
    k3+k6*u.x+k5*u.y+k7*u.x*u.y
  );
  return vec4(val,grad);
}

vec4 sampleGrad3(ivec3 baseTile,vec3 fracTile,int cells,vec3 shift,uint salt){
  vec3 p=fracTile*float(cells)+shift;
  ivec3 c=baseTile*cells+ivec3(floor(p));
  return gradientNoise3D(c,fract(p),salt);
}

/** World-fixed ridged mountain fbm in 3D ECEF coordinates; outputs the tangential uphill gradient. */
float layeredShape3D(ivec3 baseTile,vec3 fracTile,vec3 ecef,out vec3 outGrad){
  vec3 warpVec=vec3(
    sampleGrad3(baseTile,fracTile,baseCells,vec3(3,1,5),seed).x,
    sampleGrad3(baseTile,fracTile,baseCells,vec3(41,23,11),seed+9u).x,
    sampleGrad3(baseTile,fracTile,baseCells,vec3(17,37,29),seed+19u).x
  )*warp;
  vec3 warpedFrac=fracTile+(warpVec-ecef*dot(warpVec,ecef))/float(baseCells);
  float sum=0.,amp=.5,norm=0.;
  vec3 slope=vec3(0);
  vec3 gradSum=vec3(0);
  int cells=baseCells;
  for(int i=0;i<10;i++){
    if(i>=octaves||float(cells)*(tileSize/noiseTileSize)>texSize.x/8.)break;
    vec3 shift=vec3(float(i)*13.,float(i)*7.,float(i)*11.);
    vec4 n=sampleGrad3(baseTile,warpedFrac,cells,shift,seed+uint(i)*31u)*1.65;
    float crest=1.-abs(n.x);
    float value=mix(n.x*.5+.5,crest*crest,ridge);
    vec3 tGrad=n.yzw-ecef*dot(n.yzw,ecef);
    slope+=tGrad*.5;
    float weight=i==0?1.:1./(1.+dot(slope,slope)*.45);
    sum+=amp*value*weight;
    if(i<4){
      float dVal=mix(.5,-2.*crest*sign(n.x),ridge);
      gradSum+=tGrad*(amp*weight*dVal*float(cells)/float(baseCells));
    }
    norm+=amp;
    amp*=.48; cells*=2;
  }
  outGrad=gradSum/max(norm,1e-4);
  return pow(max(sum/norm,0.),sharpness);
}

/** World-fixed 8-corner smooth 3D ridgelets oriented across the slope. */
vec4 gullies3D(ivec3 baseTile,vec3 fracTile,int cells,vec3 dir3,uint salt){
  vec3 p=fracTile*float(cells);
  ivec3 c=baseTile*cells+ivec3(floor(p));
  vec3 f=fract(p);
  vec3 w=f*f*(3.-2.*f);
  vec4 sum=vec4(0);
  for(int k=0;k<=1;k++)for(int j=0;j<=1;j++)for(int i=0;i<=1;i++){
    ivec3 o=ivec3(i,j,k);
    float wt=(i==0?1.-w.x:w.x)*(j==0?1.-w.y:w.y)*(k==0?1.-w.z:w.z);
    vec3 jitter=hashCell(c+o,salt)*.5;
    vec3 pp=f-vec3(o)-jitter;
    float phase=dot(pp,dir3)*TAU;
    sum+=vec4(cos(phase),-sin(phase)*dir3)*wt;
  }
  return sum;
}

// Faults run through the whole face, including the walls cut by glacial basins.
// Break the long crests into progressively smaller ribs down to the height grid.
float fracturedRelief(ivec3 tile,vec3 position){
  vec3 bend=vec3(
    sampleGrad3(tile,position,31,vec3(3,8,2),seed+401u).x,
    sampleGrad3(tile,position,37,vec3(9,4,7),seed+403u).x,
    sampleGrad3(tile,position,43,vec3(5,1,6),seed+409u).x
  );
  vec3 q=position+bend*.009;
  float ribs=0.;
  float width=.52;
  int cells=19;
  for(int i=0;i<5;i++){
    float v=sampleGrad3(tile,q,cells,vec3(9,13,7),seed+421u+uint(i)*19u).x;
    ribs+=(.145-abs(v))*width;
    width*=.586;
    cells*=2;
  }
  return ribs;
}

float duneField3D(ivec3 baseTile,vec3 fracTile){
  vec3 w=vec3(
    sampleGrad3(baseTile,fracTile,6,vec3(4,9,2),seed+17u).x,
    sampleGrad3(baseTile,fracTile,6,vec3(19,2,13),seed+53u).x,
    sampleGrad3(baseTile,fracTile,6,vec3(7,23,11),seed+67u).x
  )*.08;
  vec3 q=fracTile+w;
  float primary=1.-abs(sampleGrad3(baseTile,q,16,vec3(11,3,7),seed+79u).x*1.65);
  float star=1.-abs(sampleGrad3(baseTile,q,24,vec3(29,17,5),seed+83u).x*1.65);
  float ridgeShape=pow(mix(primary,max(primary,star*.82),.42),1.35);
  float crossRipple=sampleGrad3(baseTile,q,36,vec3(3,19,27),seed+91u).x*.16;
  return sat(ridgeShape*.88+crossRipple);
}

float geoLonDelta(float lon,float center){
  return mod(lon-center+540.,360.)-180.;
}

float geoLatBand(float lat,float lo,float hi,float f){
  return smoothstep(lo-f,lo+f,lat)*(1.-smoothstep(hi-f,hi+f,lat));
}

float geoRegion(float lat,float lon,float minLat,float maxLat,float minLon,float maxLon,float f){
  float cLon=.5*(minLon+maxLon);
  float hLon=.5*(maxLon-minLon);
  float lonMask=1.-smoothstep(hLon-f,hLon+f,abs(geoLonDelta(lon,cLon)));
  return geoLatBand(lat,minLat,maxLat,f)*lonMask;
}

void main(){
  vec2 uv=gl_FragCoord.xy/texSize;
  vec2 relKm=relKmOf(uv);
  vec3 ecef=earthDirAt(relKm);
  ivec3 baseTile=ivec3(round(worldTileCell));
  vec3 fracPos=worldTileFrac+worldDeltaTile(relKm);

  vec2 dem=cubicEarthDem(ecefToEarthUv(ecef));
  float realElevKm=dem.x;
  float rawWater=dem.y;

  // Measure macro slope, prominence, and neighborhood relief per texel so terrain never shifts on recenter.
  float probeKm=4.;
  float eEast=sampleEarth(relKm+vec2(probeKm,0)).x;
  float eWest=sampleEarth(relKm-vec2(probeKm,0)).x;
  float eNorth=sampleEarth(relKm+vec2(0,probeKm)).x;
  float eSouth=sampleEarth(relKm-vec2(0,probeKm)).x;
  float realSlope=length(vec2(eEast-eWest,eNorth-eSouth))/(2.*probeKm);
  float localAvg=(eEast+eWest+eNorth+eSouth)*.25;
  float prominence=realElevKm-localAvg;

  float minNear=realElevKm,maxNear=realElevKm,minCoast=realElevKm;
  for(int k=0;k<8;k++){
    float a=float(k)*(TAU/8.);
    vec2 dir=vec2(cos(a),sin(a));
    float se=sampleEarth(relKm+dir*18.).x;
    minNear=min(minNear,se);
    maxNear=max(maxNear,se);
    minCoast=min(minCoast,se);
    if((k&1)==0)minCoast=min(minCoast,sampleEarth(relKm+dir*56.).x);
  }
  float texelReliefKm=max(0.,maxNear-minNear);
  float texelOceanProx=1.-smoothstep(.02,.28,minCoast);

  // Per-texel geographic biome signals matching earthBiome.ts so transitions across recenter boundaries stay seamless.
  float latDeg=asin(clamp(ecef.y,-1.,1.))*(180./PI);
  float lonDeg=atan(ecef.z,ecef.x)*(180./PI);
  float namibKalahari=geoRegion(latDeg,lonDeg,-30.,-16.,11.,25.,3.5);
  float namibDunes=geoRegion(latDeg,lonDeg,-27.5,-21.,13.5,17.5,2.2);
  float coloradoSw=geoRegion(latDeg,lonDeg,26.,40.5,-119.,-104.,3.5);
  float coloradoPlateau=geoRegion(latDeg,lonDeg,34.5,38.5,-114.5,-108.5,1.8);
  float saharaArabia=geoRegion(latDeg,lonDeg,14.,33.,-18.,60.,4.5);
  float centralAsia=geoRegion(latDeg,lonDeg,36.,46.,54.,106.,4.);
  float outback=geoRegion(latDeg,lonDeg,-31.,-18.,114.,144.,4.);
  float atacama=geoRegion(latDeg,lonDeg,-29.,-15.,-73.,-66.,2.5);
  float regionalDry=max(max(namibKalahari,coloradoSw),max(max(saharaArabia,centralAsia),max(outback,atacama)));
  float riverSig=smoothstep(.18,.55,rawWater)*(1.-smoothstep(.76,.92,rawWater));
  float riparianWet=riverSig*(1.-smoothstep(.15,.8,max(realElevKm,0.)));
  float texelAridity=sat(regionalDry*(1.-smoothstep(3.2,5.2,realElevKm))*(1.-riparianWet*.72));
  float saharaSand=geoRegion(latDeg,lonDeg,16.,31.,-14.,56.,4.)*(1.-smoothstep(.9,1.8,realElevKm));
  float texelDune=sat(max(namibDunes*.96,max(saharaSand*.72,outback*.42))*(1.-smoothstep(1.2,2.,realElevKm))*(1.-riparianWet*.85));
  float texelStrata=sat(max(coloradoPlateau*.95,coloradoSw*.45));
  float texelCanyon=sat(texelStrata*smoothstep(.35,.85,texelReliefKm));
  float fjordBelts=max(
    max(geoRegion(latDeg,lonDeg,58.,71.5,4.,27.,2.5),geoRegion(latDeg,lonDeg,-47.5,-43.2,166.,169.5,1.5)),
    max(geoRegion(latDeg,lonDeg,-55.5,-41.,-76.5,-71.5,2.),max(geoRegion(latDeg,lonDeg,52.,62.,-152.,-126.,2.5),geoRegion(latDeg,lonDeg,60.,72.,-55.,-13.,2.5)))
  );
  float texelFjordBelt=sat(fjordBelts*smoothstep(.35,.65,texelOceanProx)*smoothstep(.55,.92,texelReliefKm)*(1.-texelAridity));
  float texelFjord=max(texelFjordBelt,fjordPreset*(1.-texelAridity));
  float texelTerrace=max(terrace,texelStrata*.72);

  vec3 grad3;
  float hRaw=layeredShape3D(baseTile,fracPos,ecef,grad3);
  float steps=7.;
  float level=hRaw*steps;
  float stepped=(floor(level)+pow(fract(level),3.))/steps;
  float h=mix(hRaw,stepped,texelTerrace);

  float gradLen=length(grad3);
  vec3 slope3=grad3/max(1.,gradLen);
  vec3 dir3=cross(ecef,slope3)*2.6;
  float slopeMask=smoothstep(.015,.22,gradLen);
  vec4 acc=vec4(0);
  float amp=.5,freq=1.;
  int period=baseCells*4;
  for(int i=0;i<4;i++){
    acc+=gullies3D(baseTile,fracPos,period,dir3+cross(ecef,acc.yzw)*3.,seed+uint(i)*101u)*amp*vec4(1,freq,freq,freq);
    amp*=.5; freq*=2.; period*=2;
  }
  float carved=(acc.x-.25)*erosion*slopeMask;

  // Circular radial fade matches LOCAL_PATCH_BLEND_KM..LOCAL_PATCH_LIMIT_KM so local detail meets the globe seamlessly.
  float radialFade=1.-smoothstep(tileSize*.35,tileSize*.47,length(relKm));

  // Separate Natural Earth lakes (rawWater ~ 1.0) from rivers (rawWater ~ 0.67).
  float lakeElevFit=1.-smoothstep(.04,.24,realElevKm-baseWaterLevelKm);
  float lakeMask=hasLake*smoothstep(.76,.96,rawWater)*lakeElevFit;
  float riverMask=smoothstep(.42,.68,rawWater)*(1.-lakeMask);
  float dry=1.-lakeMask;

  // Keep real Earth DEM elevation invariant across the patch so recentering never inflates or shrinks real ranges.
  float demElevKm=realElevKm;

  float land=isOcean>.5?smoothstep(-.04,.08,realElevKm):1.;
  float elevRough=smoothstep(.2,1.9,max(realElevKm,0.));
  float slopeRough=smoothstep(.005,.045,realSlope);
  float demReliefDrive=smoothstep(.15,.95,texelReliefKm);
  float mountainShare=sat(max(max(elevRough*.72,slopeRough*1.35),demReliefDrive));
  float alpineAmpKm=mix(.032,reliefKm*.88,mountainShare)*reliefScale;

  // Alpine ridges add dramatic sub-texel peaks to real DEM ranges; dunes sculpt sand seas.
  // Compensate sharpness exponent so tall tower presets (Dolomites) grow dramatic jagged spires instead of dipping below zero.
  float sharpMid=mix(.32,.20,smoothstep(1.2,1.7,sharpness));
  float spireBoost=pow(sat(h*1.42),1.40)*.64*smoothstep(.25,.60,texelTerrace);
  float alpineSignal=(h-sharpMid)+spireBoost+carved*1.35+clamp(prominence*.42,-.2,.34);
  float duneSignal=texelDune>0.?duneField3D(baseTile,fracPos)-.42:0.;
  float duneAmpKm=.34*reliefScale;
  float detailKm=mix(alpineSignal*alpineAmpKm,duneSignal*duneAmpKm,texelDune)*land*dry;

  // Gentle multi-scale lowland relief (broad rolling swells, dry rises, wet hollows and winding drainage draws)
  // breaks flat plains and feeds natural branching drainage into erosion while leaving mountains/dunes/fjords untouched.
  float lowlandShare=(1.-mountainShare)*(1.-texelDune)*land*dry*(1.-texelFjord)*(1.-texelCanyon)*(1.-isArchipelago);
  if(lowlandShare>.01){
    vec3 lWarp=vec3(
      sampleGrad3(baseTile,fracPos,6,vec3(7,19,11),seed+307u).x,
      sampleGrad3(baseTile,fracPos,6,vec3(29,3,17),seed+313u).x,
      sampleGrad3(baseTile,fracPos,6,vec3(13,23,5),seed+317u).x
    )*.09;
    vec3 lPos=fracPos+lWarp;
    float broadSwell=sampleGrad3(baseTile,lPos,7,vec3(5,11,23),seed+331u).x;
    float midRise=sampleGrad3(baseTile,lPos,19,vec3(17,7,29),seed+337u).x;
    float smallHollow=sampleGrad3(baseTile,lPos,41,vec3(31,13,3),seed+347u).x;
    float drawRaw=abs(sampleGrad3(baseTile,lPos,11,vec3(23,17,7),seed+353u).x);
    float drawCut=1.-smoothstep(.04,.24,drawRaw);
    float lowlandKm=(broadSwell*.038+midRise*.015+smallHollow*.0045-drawCut*.013)*reliefScale;
    detailKm+=lowlandKm*lowlandShare;
  }

  // Rivers carve a gentle descending thalweg following the local DEM elevation.
  float riverThalweg=riverMask*.022*land;
  float landHeightKm=demElevKm+detailKm-riverThalweg;

  float mountain=mountainShare*land*dry*(1.-texelAridity)*(1.-isArchipelago)*smoothstep(.75,1.65,reliefKm);
  float ribs=mountain>.001?fracturedRelief(baseTile,fracPos):0.;

  // World-fixed glacial valley lake / loch basins in moist mountain ranges (Alps, Highlands, Dolomites)
  // when no mapped Natural Earth lake covers the local patch.
  if(hasValleyLake>.5&&dry>.01&&texelFjord<.1&&texelCanyon<.1&&isArchipelago<.5){
    vec3 bWarp=vec3(
      sampleGrad3(baseTile,fracPos,3,vec3(11,5,17),seed+233u).x,
      sampleGrad3(baseTile,fracPos,3,vec3(23,13,7),seed+239u).x,
      sampleGrad3(baseTile,fracPos,3,vec3(5,29,19),seed+241u).x
    )*.14;
    vec3 bPos=fracPos+bWarp;
    float bField=sampleGrad3(baseTile,bPos,4,vec3(9,17,23),seed+251u).x;
    // Tributary ravines carry the rock structure down to the shore. Keep the
    // talus fan gentle at the water, then expose a steeper headwall above it.
    float valley=bField+mountain*(ribs*.18+(h-.32)*.095);
    float basinMask=1.-smoothstep(-.24,-.005,valley);
    float basinU=basinMask*basinMask*(3.-2.*basinMask);
    basinU=mix(basinU,1.-pow(1.-basinMask,1.5),mountain)*presetBasinStrength;
    float cirqueRim=smoothstep(-.04,.22,bField)*(1.-smoothstep(.44,.76,bField))*presetBasinStrength;
    float rimLift=cirqueRim*(.16+1.18*h)*reliefScale*max(.68,mountainShare);
    float valleyBed=baseWaterLevelKm-.018-.085*basinU;
    float framedLand=landHeightKm+rimLift;
    landHeightKm=mix(framedLand,valleyBed,basinU*dry);
  }

  // Archipelago preset sculpts world-fixed forested rocky islands in coastal waters.
  if(isArchipelago>.5&&dry>.01){
    float archMask=(1.-smoothstep(.25,.85,realElevKm))*smoothstep(-1.2,-.05,realElevKm);
    float islandRelief=(h-.36+carved)*.52*reliefScale;
    float archHeight=baseWaterLevelKm+islandRelief;
    landHeightKm=mix(landHeightKm,archHeight,dry*archMask);
  }

  // World-fixed branching glaciated fjord network on coastal mountain terrain (wide reflective sea corridors with dramatic walls).
  if(texelFjord>.01){
    vec3 fWarp=vec3(
      sampleGrad3(baseTile,fracPos,4,vec3(3,7,11),seed+131u).x,
      sampleGrad3(baseTile,fracPos,4,vec3(19,5,23),seed+137u).x,
      sampleGrad3(baseTile,fracPos,4,vec3(13,29,7),seed+143u).x
    )*.16;
    vec3 fPos=fracPos+fWarp;
    float fMain=abs(sampleGrad3(baseTile,fPos,4,vec3(5,13,17),seed+167u).x);
    float fBranch=abs(sampleGrad3(baseTile,fPos,8,vec3(23,3,31),seed+179u).x);
    float fjordDist=min(fMain,fBranch*1.18+.06)+ribs*.18*mountain;
    float channelInlet=1.-smoothstep(.13,.29,fjordDist);
    float fjordU=channelInlet*channelInlet*(3.-2.*channelInlet);
    float wallBand=smoothstep(.23,.43,fjordDist)*(1.-smoothstep(.56,.86,fjordDist));
    float fjordLandMask=smoothstep(-.06,.12,realElevKm)*(1.-smoothstep(1.85,2.9,realElevKm));
    float sheerWall=wallBand*(.14+.86*h)*reliefScale*texelFjord*fjordLandMask;
    float fjordLand=landHeightKm+sheerWall;
    float fjordBed=baseWaterLevelKm-.16-.06*fjordU;
    landHeightKm=mix(fjordLand,fjordBed,fjordU*texelFjord*fjordLandMask*dry);
  }

  // World-fixed terraced canyon network on stratified arid plateaus.
  if(texelCanyon>.01){
    vec3 cWarp=vec3(
      sampleGrad3(baseTile,fracPos,4,vec3(5,11,17),seed+149u).x,
      sampleGrad3(baseTile,fracPos,4,vec3(13,3,29),seed+193u).x,
      sampleGrad3(baseTile,fracPos,4,vec3(23,19,7),seed+197u).x
    )*.16;
    vec3 cPos=fracPos+cWarp;
    float cMain=abs(sampleGrad3(baseTile,cPos,4,vec3(7,23,13),seed+199u).x);
    float cSide=abs(sampleGrad3(baseTile,cPos,8,vec3(31,7,19),seed+211u).x);
    float canyonDist=min(cMain,cSide*1.2+.04);
    float canyonWall=1.-smoothstep(.03,.24,canyonDist);
    float strataSteps=6.;
    float sLevel=canyonWall*strataSteps;
    float steppedWall=(floor(sLevel)+smoothstep(.15,.85,pow(fract(sLevel),2.4)))/strataSteps;
    float canyonProfile=mix(canyonWall,steppedWall,.6);
    float canyonLandMask=smoothstep(.35,.85,realElevKm);
    landHeightKm-=texelCanyon*dry*canyonProfile*1.15*reliefScale*canyonLandMask;
  }

  // Keep the valley floor and mapped shore intact. Exposed alpine rock fractures
  // more deeply than the lower, soil-covered shoulders and talus fans.
  float riseKm=landHeightKm-baseWaterLevelKm;
  if(mountain>.001&&riseKm>-.05){
    float exposure=smoothstep(-.05,.32,riseKm)*(.2+.8*smoothstep(.18,1.25,riseKm));
    landHeightKm+=ribs*mountain*exposure*reliefScale*(1.45+texelTerrace*2.);
  }

  // Mapped lake basins slope gently from shallow littoral shelves (1-6 m) down to ~26 m in the lake interior.
  float bedRipple=sampleGrad3(baseTile,fracPos,24,vec3(7,13,5),seed+223u).x*.0025;
  float shallowShelf=lakeMask*lakeMask;
  float lakeDepthKm=.0025+.024*shallowShelf+bedRipple*lakeMask;
  float lakeBedKm=baseWaterLevelKm-lakeDepthKm;
  float localHeightKm=mix(landHeightKm,lakeBedKm,smoothstep(.02,.85,lakeMask));
  if(isOcean>.5&&realElevKm>.02&&lakeMask<.1&&texelFjord<.1&&isArchipelago<.5)localHeightKm=max(localHeightKm,.004);

  // Blend the patch rim into the exact same macro mountain relief rendered by globe.ts beyond LOCAL_PATCH_LIMIT_KM.
  float globeRimHeightKm=realElevKm+globeMacroReliefKm(ecef,realElevKm,rawWater);
  float heightKm=mix(globeRimHeightKm,localHeightKm,radialFade);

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
  float patchEdge=1.-smoothstep(.35,.47,max(rel.x,rel.y));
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
uniform float tileSize, maxHeight;
uniform vec2 texSize;
out vec4 frag;

void main(){
  vec2 uv=gl_FragCoord.xy/texSize;
  if(sunDir.y<=-.02){frag=vec4(0);return;}
  vec2 originRel=(fract(uv+.5)-.5)*tileSize;
  vec3 origin=vec3(uv.x*tileSize,max(textureLod(heightTex,uv,0.).r,textureLod(heightTex,uv,0.).g)+.003,uv.y*tileSize);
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
    float h=max(textureLod(heightTex,p.xz/tileSize,0.).r,textureLod(heightTex,p.xz/tileSize,0.).g);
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
