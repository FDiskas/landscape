/**
 * A simple picture of the view, for the time in which the full camera shader compiles. Land, trees, shadows, haze and
 * fog are the real ones. Ground and water have plain colours, nothing is mirrored but the sky, and the clouds are flat.
 * A browser needs seconds for it instead of a minute, because it leaves out what is long in the full shader.
 */
export const DRAFT_VIEW = /* glsl */ `
const int DRAFT_MARCH_STEPS=260;
const vec3 DRAFT_BARK=vec3(.07,.055,.042), DRAFT_SNOW=vec3(.78,.82,.88);
const vec3 DRAFT_GREEN_TURF=vec3(.050,.078,.026), DRAFT_DRY_TURF=vec3(.15,.115,.05);
/** Share of the light that a closed canopy sends back, because its crowns shade each other. */
const float DRAFT_CANOPY_SHADE=.5;
/** Lowest height (km) of the flat clouds, and the sizes (km) of their banks and of the lumps in them. */
const float DRAFT_CLOUD_BASE_KM=.8, DRAFT_CLOUD_BANK_KM=23., DRAFT_CLOUD_LUMP_KM=5.3;
const float DRAFT_WAVE_STEP_KM=.0012;

vec3 draftGroundAlbedo(vec2 xz,vec3 n,float t){
  float fp=t*pixelAngle;
  float ground=baseHeight(xz);
  vec4 broad=detailNoise(xz,1.9,.43,fp);
  vec4 fine=detailNoise(xz,.21,.77,fp);
  vec3 rock=mix(ROCK_DARK,ROCK_LIGHT,smoothstep(.2,.75,.5*(broad.g+fine.g)))*rockTint;
  rock=mix(rock,desertSand*(.8+.36*fine.g),max(aridity*.8,duneStrength));
  float hold=n.y+(broad.r-.55)*.16+(fine.b-.5)*.1-.26*smoothstep(treeLine-.08,treeLine+.65,ground);
  float humid=sat(1.-smoothstep(.3,.78,aridity)+wetland*.75);
  float turf=smoothstep(.68,.8,hold)*smoothstep(0.,.003,ground-waterAt(xz))*humid;
  vec3 albedo=mix(rock,mix(DRAFT_DRY_TURF,DRAFT_GREEN_TURF,sat(greenery))*(.7+.6*fine.g),turf);
  // Where no single trees are drawn, the woods are a tint of the ground.
  float woods=forestDensity(xz,ground,n.y);
  albedo=mix(albedo,foliageColour(SPRUCE,fine.g)*DRAFT_CANOPY_SHADE,woods*mix(.92,.5,canopyFade(t)));
  float snowCover=snowAt(xz,ground,n,n.y,0.,0.,broad.b);
  return mix(albedo,DRAFT_SNOW,snowCover*(1.-.7*woods));
}

vec3 draftPlantAlbedo(vec4 hit){
  if(isWoodMaterial(hit.y))return DRAFT_BARK;
  if(hit.y>=MAT_GRASS)return swardColour(.5,0.,hit.w);
  float species=hit.y==MAT_LARCH?LARCH:hit.y==MAT_LEAVES?BROADLEAF:SPRUCE;
  return crownColour(species,hit.w,.6*(1.-hit.z));
}

vec3 draftGround(vec3 p,float t,PlantProbe plants){
  vec4 surface=surfaceAt(p.xz);
  vec3 n=bakedNormal(surface);
  vec3 albedo=plants.struck?draftPlantAlbedo(plants.hit):draftGroundAlbedo(p.xz,n,t);
  if(plants.struck)n=plants.normal;
  float cover=cloudShadow(p);
  float sunVis=sunShadow(textureLod(shadowTex,p.xz/tileSize,0.).r)*cover*plants.shade;
  return albedo*(sunColor*max(dot(n,sunDir),0.)*sunVis
    +overcastSky(cover)*surface.z*(.62+.6*n.y)
    +bounce*surface.z*(.6-.4*n.y));
}

/** The clouds as one flat layer: how much of the sky they take and how they tone it, but not their shape. */
vec4 draftClouds(vec3 ro,vec3 rd,float tEnd,vec3 air){
  if(cloudGlobalCover<=.004)return vec4(0,0,0,1);
  float t=hitCloudShell(ro,rd,max(cloudBase,DRAFT_CLOUD_BASE_KM),tEnd);
  if(t<0.)return vec4(0,0,0,1);
  vec2 xz=(ro+rd*t).xz+cloudShift;
  float fp=t*pixelAngle;
  float bank=cloudStructure(detailNoise(xz,DRAFT_CLOUD_BANK_KM,.31,fp).r);
  vec4 lump=detailNoise(xz,DRAFT_CLOUD_LUMP_KM,.67,fp);
  float cover=cloudCoverMask(.45*bank+.55*lump.g,cloudGlobalCover,.2);
  vec3 light=overcastSky(1.-cover)*(.7+.6*lump.b)+sunColor*max(sunDir.y,0.)*(.16*(1.-.8*cover));
  vec4 layer=vec4(light*cover,1.-cover);
  return vec4(hazedVolume(layer,ro,rd,t,air),layer.a);
}

/** The slope of the baked waves, without the small ones and the foam that make up most of the work on real water. */
vec3 draftWaveNormal(vec2 xz,float t){
  float range=waveRange(xz);
  if(range<=0.)return vec3(0,1,0);
  float stepKm=max(DRAFT_WAVE_STEP_KM,2.*t*pixelAngle);
  float height=breakerAt(xz).x;
  vec2 rise=vec2(breakerAt(xz+vec2(stepKm,0)).x,breakerAt(xz+vec2(0,stepKm)).x)-height;
  vec2 slope=rise*range/(1000.*stepKm);
  return normalize(vec3(-slope.x,1.,-slope.y));
}

/** Where a ray meets the round Earth beyond the baked land; far away when it does not. */
float draftHorizon(vec3 ro,vec3 rd){
  vec2 sea=sphereHit(ro,rd,EARTH_CENTER,EARTH_RADIUS+seaLevel);
  return sea.x>0.&&sea.x<1e8?sea.x:1e9;
}

vec4 renderView(vec3 ro,vec3 rd,float jitter){
  vec3 air;
  vec3 color=skyRadiance(rd,pixelAngle,air);
  float tWater=waterDistance(ro,rd);
  float tExit=localCylinderExit(ro,rd,LOCAL_PATCH_LIMIT_KM);
  float tMost=min(MAX_DIST,tExit>0.?tExit+.05:MAX_DIST);
  tMost=min(tMost,max(WAVE_LIMIT_KM,tWater+.002));
  PlantProbe plants;
  bool wet;
  float spray;
  vec3 sprayPoint;
  float tGround=traceTerrain(ro,rd,tMost,DRAFT_MARCH_STEPS,0.,plants,wet,spray,sprayPoint);
  if(tGround>0.&&wet){tWater=tGround;tGround=-1.;}
  if(length((ro+rd*tWater).xz)>LOCAL_PATCH_LIMIT_KM)tWater=1e9;

  float tEnd=1e9;
  if(tGround>0.){
    tEnd=tGround;
    vec3 p=ro+rd*tEnd;
    color=draftGround(vec3(p.x,p.y+earthDrop(length(p.xz)),p.z),tEnd,plants);
  }else{
    bool nearWater=tWater<MAX_DIST;
    tEnd=nearWater?tWater:draftHorizon(ro,rd);
    if(tEnd<1e8){
      vec3 p=ro+rd*tEnd;
      float cover=cloudShadow(p);
      float depth=nearWater?max(waterAt(p.xz)-baseHeight(p.xz),.0005):.5;
      vec3 n=nearWater?draftWaveNormal(p.xz,tEnd):normalize(p-EARTH_CENTER);
      color=distantWater(n,rd,depth,cover*plants.shade,sunColor*sunRise(),overcastSky(cover),smoothstep(.2,.9,cloudGlobalCover),1.-isOcean);
    }
  }
  bool open=tEnd>1e8;
  if(!open){
    AirLayer path=airBetween(ro,rd,tEnd,air);
    color=color*path.transmit+path.glow;
  }
  vec4 clouds=draftClouds(ro,rd,tEnd,air);
  if(open)color+=solarDisc(rd,clouds.a);
  color=color*clouds.a+clouds.rgb;
#ifdef VIEW_DISTANCE
  viewDistance=min(tEnd,MAX_DIST);
#endif
  float fogDepthKm;
  vec4 mist=traceFog(ro,rd,min(tEnd,MAX_DIST),air,fogDepthKm);
  color=color*mist.a+hazedVolume(mist,ro,rd,fogDepthKm,air);
  return vec4(color,open?clouds.a*mist.a:0.);
}
`;
