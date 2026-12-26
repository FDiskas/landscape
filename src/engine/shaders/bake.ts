import { COMMON, CUBIC_SAMPLE } from "./common";
import { EARTH_MAP } from "./earthMap";
import { MOUNTAIN_FORM } from "./mountainForm";
import { WORLD_NOISE } from "./worldNoise";

/**
 * Builds the local heightfield anchored to the real Earth DEM before
 * stream-power erosion: height (km) in R, drainage area of one cell in G.
 * Every procedural feature (ridges, gullies, dunes, fjords, canyons, climate)
 * is evaluated in world-fixed 3D ECEF coordinates so flying and recentering
 * never shifts, repeats, or pops terrain.
 */
export const BAKE_TERRAIN = /* glsl */ `
${COMMON}
${WORLD_NOISE}
${MOUNTAIN_FORM}
uniform sampler2D earthDemTex;
uniform int baseCells, octaves;
uniform float ridge, warp, sharpness, terrace, reliefScale;
uniform float erosion, reliefKm;
uniform float isOcean, hasLake, fjordPreset, isArchipelago, presetBasinStrength, hasValleyLake;
// Settings that hold for the whole Earth, from which a texel finds its own water level and basins.
uniform float basinDepth, valleyLakePreset;
out vec4 frag;

${EARTH_MAP}
vec2 sampleEarth(vec2 relKm){
  return cubicEarthMap(ecefToEarthUv(earthDirAt(relKm)));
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
    if(i>=octaves||float(cells)*(tileSize/noiseTileSize)>texSize.x/(regional>.5?3.:8.))break;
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
    // Ribs finer than the height grid would only alias.
    if(float(cells)*(tileSize/noiseTileSize)>texSize.x/2.5)break;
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

/** Cells per 48 km tile of the bays along a coast, of the coves in them and of the points between coves. */
const ivec3 BAY_CELLS=ivec3(19,47,113);
/** How far (km) the widest bends raise or lower the shore, and what the middle and the narrow ones add to them. */
const float BAY_LIFT_KM=.021;
const vec2 BAY_BENDS=vec2(.62,.34);
/**
 * How much deeper bays cut, everywhere and for each unit of slope of the land behind them: a steep coast needs more to
 * move its line as far. Points do not grow with it. They are what the sea has left of the old line, so none is built out
 * over deep water. Narrow coves count for more here.
 */
const vec2 BAY_CUT_KM=vec2(.005,.75);
const vec2 COVE_BENDS=vec2(.92,.80);
/** Slope of the land past which its bays grow no deeper. */
const float STEEPEST_BAY=.16;
/** Height (km) above and below the sea from which the bends fade, and where they end. */
const vec2 BAY_REACH_KM=vec2(.05,.30);
float coastalBends(ivec3 tile,vec3 place,float slope){
  float bay=worldNoise(tile,place,BAY_CELLS.x,811u);
  vec2 cove=vec2(worldNoise(tile,place,BAY_CELLS.y,821u),0.);
  if(gridHolds(BAY_CELLS.z,3.))cove.y=worldNoise(tile,place,BAY_CELLS.z,823u);
  float cut=max(bay+dot(cove,COVE_BENDS),0.)*(BAY_CUT_KM.x+BAY_CUT_KM.y*min(slope,STEEPEST_BAY));
  return -(bay+dot(cove,BAY_BENDS))*BAY_LIFT_KM-cut;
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

  vec2 dem=cubicEarthMap(ecefToEarthUv(ecef));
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
  // The sandstone desert of Hisma, with Wadi Rum in it: towers of rock between flat corridors of sand.
  float texelJebel=geoRegion(latDeg,lonDeg,28.7,30.1,34.95,36.6,.3);
  float texelDune=(1.-.9*texelJebel)*sat(max(namibDunes*.96,max(saharaSand*.72,outback*.42))*(1.-smoothstep(1.2,2.,realElevKm))*(1.-riparianWet*.85));
  float texelStrata=sat(max(coloradoPlateau*.95,coloradoSw*.45));
  float texelCanyon=sat(texelStrata*smoothstep(.35,.85,texelReliefKm));
  float fjordBelts=max(
    max(geoRegion(latDeg,lonDeg,58.,71.5,4.,27.,2.5),geoRegion(latDeg,lonDeg,-47.5,-43.2,166.,169.5,1.5)),
    max(geoRegion(latDeg,lonDeg,-55.5,-41.,-76.5,-71.5,2.),max(geoRegion(latDeg,lonDeg,52.,62.,-152.,-126.,2.5),geoRegion(latDeg,lonDeg,60.,72.,-55.,-13.,2.5)))
  );
  float texelFjordBelt=sat(fjordBelts*smoothstep(.35,.65,texelOceanProx)*smoothstep(.55,.92,texelReliefKm)*(1.-texelAridity));
  float texelFjord=max(texelFjordBelt,fjordPreset*(1.-texelAridity));
  float texelTerrace=max(terrace,texelStrata*.72);

  // In the core of the patch, water and basins follow the values of its centre. Toward the rim every texel finds
  // its own, by the same rules, so that all patches and the map of the region meet in the same land.
  float core=regional>.5?0.:1.-smoothstep(tileSize*.35,tileSize*.47,length(relKm));
  float valleyFloorKm=minNear;
  for(int k=0;k<4;k++){
    float a=(float(k)+.5)*(TAU/4.);
    valleyFloorKm=min(valleyFloorKm,sampleEarth(relKm+vec2(cos(a),sin(a))*10.).x);
  }
  float mapLake=smoothstep(.5,.8,rawWater);
  float inFjord=smoothstep(.25,.45,texelFjord);
  float inDesert=max(smoothstep(.35,.55,texelAridity),smoothstep(.15,.35,texelCanyon));
  float texelCoast=1.-smoothstep(0.,.03,valleyFloorKm);
  float texelBasin=max(isArchipelago,basinDepth*smoothstep(.22,.52,texelReliefKm))*(1.-mapLake)*(1.-inFjord)*(1.-inDesert);
  float texelValleyLake=valleyLakePreset*smoothstep(.1,.2,texelBasin);
  float texelWaterKm=valleyFloorKm+mix(isArchipelago>.5?.08:-.08,.18,texelValleyLake);
  texelWaterKm=mix(texelWaterKm,valleyFloorKm-.25-texelCanyon*1.4,inDesert);
  texelWaterKm=mix(mix(texelWaterKm,realElevKm,mapLake),0.,max(texelCoast,inFjord));
  float waterBaseKm=mix(texelWaterKm,baseWaterLevelKm,core);
  float coastal=mix(max(texelCoast,inFjord),isOcean,core);
  float lakeShare=mix(1.,hasLake,core);
  float valleyLake=mix(texelValleyLake,hasValleyLake,core);
  float basinStrength=mix(texelBasin,presetBasinStrength,core);

  vec3 grad3;
  float hRaw=layeredShape3D(baseTile,fracPos,ecef,grad3);
  float steps=7.;
  float level=hRaw*steps;
  float stepped=(floor(level)+pow(fract(level),3.))/steps;
  float h=mix(hRaw,stepped,texelTerrace*(1.-massifs));
  // Ranges are made of massifs and the ridges that lead to them. Hills and plains keep the plain layers of noise.
  Massif range=Massif(h,0.);
  if(massifs>0.){
    range=massifAt(baseTile,fracPos,ecef,baseCells);
    h=mix(h,range.height,massifs);
  }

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

  // Separate Natural Earth lakes (rawWater ~ 1.0) from rivers (rawWater ~ 0.67).
  float lakeElevFit=1.-smoothstep(.04,.24,realElevKm-waterBaseKm);
  float lakeMask=lakeShare*smoothstep(.76,.96,rawWater)*lakeElevFit;
  float riverMask=smoothstep(.42,.68,rawWater)*(1.-lakeMask);
  float dry=1.-lakeMask;

  // Keep real Earth DEM elevation invariant across the patch so recentering never inflates or shrinks real ranges.
  float demElevKm=realElevKm;

  float land=mix(1.,smoothstep(-.04,.08,realElevKm),coastal);
  float elevRough=smoothstep(.2,1.9,max(realElevKm,0.));
  float slopeRough=smoothstep(.005,.045,realSlope);
  float demReliefDrive=smoothstep(.15,.95,texelReliefKm);
  float mountainShare=sat(max(max(elevRough*.72,slopeRough*1.35),demReliefDrive));
  float alpineAmpKm=mix(.032,reliefKm*.88,mountainShare)*reliefScale;

  // Alpine ridges add dramatic sub-texel peaks to real DEM ranges; dunes sculpt sand seas.
  // Compensate sharpness exponent so tall tower presets (Dolomites) grow dramatic jagged spires instead of dipping below zero.
  float sharpMid=mix(mix(.32,.20,smoothstep(1.2,1.7,sharpness)),MASSIF_MID,massifs);
  float spireBoost=pow(sat(h*1.42),1.40)*.64*smoothstep(.25,.60,texelTerrace)*(1.-massifs);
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
  if(valleyLake>.01&&dry>.01&&texelFjord<.1&&texelCanyon<.1&&isArchipelago<.5){
    vec3 bWarp=vec3(
      sampleGrad3(baseTile,fracPos,3,vec3(11,5,17),seed+233u).x,
      sampleGrad3(baseTile,fracPos,3,vec3(23,13,7),seed+239u).x,
      sampleGrad3(baseTile,fracPos,3,vec3(5,29,19),seed+241u).x
    )*.14;
    vec3 bPos=fracPos+bWarp;
    float bField=sampleGrad3(baseTile,bPos,4,vec3(9,17,23),seed+251u).x;
    // Tributary ravines carry the rock structure down to the shore. Keep the
    // talus fan gentle at the water, then expose a steeper headwall above it.
    float valley=bField+mountain*(ribs*.18*(1.-massifs)+(h-.32)*.095)+massifs*(LAKE_AVOIDS_MASSIF.x+range.block*LAKE_AVOIDS_MASSIF.y);
    float basinMask=1.-smoothstep(-.24,-.005,valley);
    float basinU=basinMask*basinMask*(3.-2.*basinMask);
    basinU=mix(basinU,1.-pow(1.-basinMask,1.5),mountain)*basinStrength*valleyLake;
    float cirqueRim=smoothstep(-.04,.22,bField)*(1.-smoothstep(.44,.76,bField))*basinStrength*valleyLake;
    float rimLift=cirqueRim*(.16+1.18*h)*reliefScale*max(.68,mountainShare)*(1.-.88*massifs);
    float valleyBed=waterBaseKm-.018-.085*basinU;
    float framedLand=landHeightKm+rimLift;
    landHeightKm=mix(framedLand,valleyBed,basinU*dry);
  }

  // Archipelago preset sculpts world-fixed forested rocky islands in coastal waters.
  if(isArchipelago>.5&&dry>.01){
    float archMask=(1.-smoothstep(.25,.85,realElevKm))*smoothstep(-1.2,-.05,realElevKm);
    float islandRelief=(h-.36+carved)*.52*reliefScale;
    float archHeight=waterBaseKm+islandRelief;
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
    float fjordBed=waterBaseKm-.16-.06*fjordU;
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

  if(texelJebel>.01){
    float sandKm=realElevKm+detailKm*.16;
    landHeightKm=mix(landHeightKm,sandKm+jebelHeight(baseTile,fracPos)*reliefScale,texelJebel*dry);
  }

  // Keep the valley floor and mapped shore intact. Exposed alpine rock fractures
  // more deeply than the lower, soil-covered shoulders and talus fans.
  float riseKm=landHeightKm-waterBaseKm;
  if(mountain>.001&&riseKm>-.05){
    float exposure=smoothstep(-.05,.32,riseKm)*(.2+.8*smoothstep(.18,1.25,riseKm));
    landHeightKm+=ribs*mountain*exposure*reliefScale*mix(1.45+texelTerrace*2.,.30,massifs);
  }

  // Mapped lake basins slope gently from shallow littoral shelves (1-6 m) down to ~26 m in the lake interior.
  float bedRipple=sampleGrad3(baseTile,fracPos,24,vec3(7,13,5),seed+223u).x*.0025;
  float shallowShelf=lakeMask*lakeMask;
  float lakeDepthKm=.0025+.024*shallowShelf+bedRipple*lakeMask;
  float lakeBedKm=waterBaseKm-lakeDepthKm;
  float localHeightKm=mix(landHeightKm,lakeBedKm,smoothstep(.02,.85,lakeMask));
  if(coastal>.5&&realElevKm>.02&&lakeMask<.1&&texelFjord<.1&&isArchipelago<.5)localHeightKm=max(localHeightKm,.004);

  // The global map knows a coast only as a smooth line. Resistant rock stands out as headlands, and bays lie between.
  float openCoast=coastal*(1.-isArchipelago)*(1.-inFjord)*(1.-lakeMask);
  if(openCoast>.01)localHeightKm+=coastalBends(baseTile,fracPos,realSlope)*openCoast*(1.-smoothstep(BAY_REACH_KM.x,BAY_REACH_KM.y,abs(localHeightKm)));

  // The patch gets its walls after erosion. The map of the region has no erosion, so it gets them here.
  if(regional>.5&&cliffs>0.){
    localHeightKm=withWalls(localHeightKm,WallSite(baseTile,fracPos,mountainShare*land*dry,waterBaseKm));
  }

  // The region map keeps the water level of each texel, the patch the drainage area that erosion starts with.
  frag=vec4(localHeightKm,regional>.5?waterBaseKm:1.,0.,0.);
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
const float TALUS=1.5;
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
${WORLD_NOISE}
${MOUNTAIN_FORM}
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
  float land=h+after.x-before;
  if(cliffs>0.){
    vec2 stepUv=vec2(1./float(textureSize(eroded,0).x),0.);
    vec2 rise=vec2(cubicSample(eroded,uv+stepUv.xy).r-cubicSample(eroded,uv-stepUv.xy).r,
                   cubicSample(eroded,uv+stepUv.yx).r-cubicSample(eroded,uv-stepUv.yx).r)/(2.*stepUv.x*tileSize);
    float rugged=smoothstep(WALL_SLOPE.x,WALL_SLOPE.y,length(rise));
    ivec3 tile=ivec3(round(worldTileCell));
    vec3 place=worldTileFrac+worldDeltaTile(relKmOf(uv));
    land=withWalls(land,WallSite(tile,place,rugged,baseWaterLevelKm));
  }
  frag=vec4(land,drainage,0,1);
}
`;

/**
 * Piles debris below the walls. Frost breaks stones off a wall, and they fill the hollow between its foot and the
 * ground before it: an apron that is steep at the wall and runs out into the valley, with cones below the chimneys.
 * The ground averaged over the reach of such an apron lies above the true ground in just these hollows.
 */
export const BAKE_TALUS = /* glsl */ `
${COMMON}
uniform sampler2D source;
uniform float texelKm, cliffs, baseWaterLevelKm;
out vec4 frag;

const int RINGS=5,SPOKES=10;
/** Reach (km) of an apron from the foot of its wall. */
const float APRON_KM=.44;
/** Share of the hollow that fills up, and the depth (km) below which a hollow keeps its shape. */
const float FILLED=.86,SHALLOW_KM=.006;
/** Slope (rise over run) of the mountain side past which stones do not come to rest. */
const vec2 REPOSE=vec2(.85,1.5);

float heightAt(vec2 texel){return textureLod(source,texel/vec2(textureSize(source,0)),0.).r;}

void main(){
  vec2 here=gl_FragCoord.xy;
  vec4 land=texelFetch(source,ivec2(here),0);
  float dry=smoothstep(0.,.05,land.r-baseWaterLevelKm);
  if(cliffs<=0.||dry<=0.){frag=vec4(land.rg,0.,1.);return;}
  float sum=land.r,weights=1.;
  vec2 rise=vec2(0);
  for(int ring=1;ring<=RINGS;ring++){
    float share=float(ring)/float(RINGS);
    float reach=APRON_KM*share;
    float weight=exp(-2.2*share*share)*share*1.6;
    for(int k=0;k<SPOKES;k++){
      float a=(float(k)+.5*float(ring&1))*TAU/float(SPOKES);
      vec2 dir=vec2(cos(a),sin(a));
      float h=heightAt(here+dir*reach/texelKm);
      sum+=h*weight;
      weights+=weight;
      rise+=dir*h*(2./(float(SPOKES*RINGS)*reach));
    }
  }
  float hollow=max(0.,sum/weights-land.r-SHALLOW_KM);
  float rests=1.-smoothstep(REPOSE.x,REPOSE.y,length(rise));
  frag=vec4(land.r+hollow*FILLED*rests*dry*min(1.,cliffs*1.5),land.g,0.,1.);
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
