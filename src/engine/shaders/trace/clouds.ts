/**
 * Unified three-layer spherical cloud system (low/convective volume, mid altocumulus/altostratus, high cirrus).
 * Photorealistic atmospheric light transport: 4-order energy-conserving Mie-to-isotropic multiple scattering,
 * Beer-powder cauliflower crease depth, blue-sky cavity fill, feathered wispy rims, coherent weather formations,
 * cross-layer shadows, and seamless scaling from ground to orbit.
 */
export const CLOUDS = /* glsl */ `
// ---------------------------------------------------------------- clouds
/** Size of the low cloud elements against the usual when Cloud height lifts the deck. */
float cloudSize(){return mix(1.,CLOUD_HIGH_SCALE,cloudHigh);}

/** World-fixed 3D coordinate on the sphere for cloud noise (tileKm scale, isotropic across equator and poles). */
vec3 sphereCloudCoord(vec3 ecef,float altKm,float tileKm){
  return ecef*((EARTH_RADIUS+altKm)/tileKm);
}

/** Smoothly swirled ECEF direction at exact point p using the cached WeatherState's gentle tangent offset. */
vec3 swirledEcefAt(vec3 ecef,WeatherState w){
  return normalize(ecef+w.swirlOffset);
}

/** High-precision local world-fixed coordinate modulo 48 km for fine near-camera micro detail. */
vec3 localFineCoord(vec3 p,float tileKm){
  vec3 dispEcef=p.x*earthEast+p.y*earthUp+p.z*earthNorth;
  return (cloudOriginFrac*48.+dispEcef)/tileKm;
}

/**
 * Decorrelated, zero-mean isotropic 3D warp vector from independent rotated Worley samples.
 * Never uses a single sample's correlated .rgb (which would bias along the (1,1,1) diagonal and shear puffs).
 */
vec3 isotropicWarp(float a,float b,float c){
  return vec3(a-.50,b-.50,c-.50);
}

/** Intersects ray (ro, rd) with a thin spherical cloud shell at altKm ASL, valid from below, above, or orbit. */
float hitCloudShell(vec3 ro,vec3 rd,float altKm,float tEnd){
  vec2 hit=sphereHit(ro,rd,EARTH_CENTER,EARTH_RADIUS+altKm);
  if(hit.y<=0.)return -1.;
  float eyeAlt=pointAltitudeKm(ro);
  float t=eyeAlt<altKm?hit.y:hit.x;
  if(t<=0.||t>=tEnd)return -1.;
  return t;
}

/** Smoothly converts a normalized 0..1 noise field into a soft-edged coverage mask leaving clear sky below cover = 1. */
float cloudCoverMask(float field,float cover){
  float edge=.54+.48*(.5-cover);
  float mask=smoothstep(edge-.15,edge+.16,field);
  return mix(mask,1.,smoothstep(.96,1.,cover))*step(.005,cover);
}

/**
 * Optical depth of the high ice layer (Ci / Cc / Cs) at spherical point ecef.
 * Uses upper-jet wind veered clockwise from surface wind for silky mare's-tail filaments and storm outflow.
 */
float highLayerOpticalDepth(vec3 ecef,float fp,WeatherState w,out float csWeight){
  csWeight=0.;
  if(w.highCover<=.005)return 0.;
  vec3 jetEcef=spinY(swirledEcefAt(ecef,w),-cloudTime*.000048);
  vec3 pMacro=CLOUD_ROT3*(jetEcef*14.+cloudSeed*1.3);
  float lodW=log2(max(fp*VOLUME_TEXELS/180.,1.));
  float w1=normWorley(textureLod(noiseTex,pMacro*.42,lodW).g);
  float w2=normWorley(textureLod(noiseTex,CLOUD_ROT3*pMacro*.47+vec3(.31,.67,.19),lodW).g);
  vec3 q=pMacro+isotropicWarp(w1,w2,w1*.5+w2*.5)*.95;

  float streakLod=log2(max(fp*VOLUME_TEXELS/26.,1.));
  float fineKeep=1.-smoothstep(.05,.42,fp);
  // Sweeping feathery ice filaments stretched along upper-level jet trajectories.
  float band=normWorley(textureLod(noiseTex,q*vec3(.72,2.5,.72)+vec3(.19,.41,.73),streakLod).g);
  float wisps=fineKeep>.01
    ?mix(.50,normWorley(textureLod(noiseTex,CLOUD_ROT3*q*vec3(2.0,6.8,2.0)+vec3(.53,.11,.37),streakLod+1.).g),fineKeep)
    :.50;
  float field=band*.52+wisps*.48;

  float ciCover=cloudManual>.5?(cloudIce.x>.001?w.highCover:0.):w.highCover;
  float ccCover=cloudManual>.5?(cloudIce.y>.001?w.highCover:0.):w.highCover*.26*smoothstep(.30,.75,band);
  float csCover=cloudManual>.5?(cloudIce.z>.001?w.highCover:0.):cloudIce.z*w.highCover;

  float tau=0.;
  if(ciCover>.005){
    float ciMask=cloudCoverMask(field,ciCover)*smoothstep(.24,.76,band*.45+wisps*.55);
    tau+=ciMask*ciMask*CIRRUS_TAU*2.6;
  }
  if(ccCover>.005){
    float ripLod=log2(max(fp*VOLUME_TEXELS/10.,1.));
    float rip=fineKeep>.01?mix(.50,normWorley(textureLod(noiseTex,q*vec3(4.8,8.5,4.8)+vec3(.31,.67,.19),ripLod).b),fineKeep):.50;
    tau+=cloudCoverMask(band,ccCover)*smoothstep(.38,.70,rip)*CIRROCUMULUS_TAU*1.3;
  }
  if(csCover>.005){
    float csMask=cloudCoverMask(band*.75+.25*wisps,csCover)*(.68+.32*wisps);
    float csTau=csMask*CIRROSTRATUS_TAU;
    tau+=csTau;
    csWeight=sat(csMask);
  }
  return tau;
}

/**
 * Optical depth of the mid layer (Ac / As) at spherical point ecef.
 * Veered mid-level flow, soft altocumulus wavelets and translucent silky frontal altostratus veils.
 */
float midLayerOpticalDepth(vec3 ecef,float fp,WeatherState w,out float asShare){
  asShare=0.;
  if(w.midCover<=.005)return 0.;
  vec3 midEcef=spinY(swirledEcefAt(ecef,w),-cloudTime*.000031);
  vec3 pBase=CLOUD_ROT3*(midEcef*24.+cloudSeed*2.1);
  float lodW=log2(max(fp*VOLUME_TEXELS/120.,1.));
  float w1=normWorley(textureLod(noiseTex,pBase*.30+vec3(.27,.51,.13),lodW).g);
  float w2=normWorley(textureLod(noiseTex,CLOUD_ROT3*pBase*.34+vec3(.61,.17,.43),lodW).g);
  vec3 q=pBase+isotropicWarp(w1,w2,w1*.6-w2*.4+.50)*.82;

  float lodMacro=log2(max(fp*VOLUME_TEXELS/28.,1.));
  float lodCell=log2(max(fp*VOLUME_TEXELS/6.5,1.));
  float cellKeep=1.-smoothstep(.022,.15,fp);
  float swell=normWorley(textureLod(noiseTex,q*.45+vec3(.13,.61,.41),lodMacro).g);
  float cellsRaw=cellKeep>.01
    ?normWorley(textureLod(noiseTex,CLOUD_ROT3*q*vec3(1.5,2.2,1.5)+vec3(.47,.19,.83),lodCell).g)*.62
     +normWorley(textureLod(noiseTex,q*vec3(3.1,4.0,3.1)+vec3(.21,.73,.11),lodCell+1.).b)*.38
    :.52;
  float cells=mix(.52,cellsRaw,cellKeep);

  float acCover=0.;
  float asCover=0.;
  if(cloudManual>.5){
    acCover=cloudMid.x>.001?w.midCover:0.;
    asCover=cloudMid.y>.001?w.midCover:0.;
  }else{
    float sheetShare=sat(w.front*.55+cloudMid.y*.75);
    asCover=w.midCover*sheetShare*.65;
    acCover=w.midCover*(1.-sheetShare*.50);
  }

  float tau=0.;
  if(acCover>.005){
    float acField=swell*.50+cells*.50;
    float acMask=cloudCoverMask(acField,acCover)*smoothstep(.28,.72,mix(.55,cells,cellKeep));
    tau+=acMask*(.48+.52*smoothstep(.38,.85,cells))*ALTOCUMULUS_TAU*.68;
  }
  if(asCover>.005){
    float asMask=cloudCoverMask(swell*.72+cells*.28,asCover)*(.50+.50*swell);
    float asTau=asMask*ALTOSTRATUS_TAU*.56;
    tau+=asTau;
    asShare=asTau/max(tau,1e-4);
  }
  return tau;
}

/** Sun transmittance through the high ice layer above world point p, reusing cached WeatherState for speed. */
float highLayerShadow(vec3 p,WeatherState w){
  if(w.highCover<=.01)return 1.;
  vec3 u=normalize(p-EARTH_CENTER);
  float sunElev=dot(u,sunDir);
  if(sunElev<=.01)return 1.;
  float alt=pointAltitudeKm(p);
  if(alt>=cloudHighAltKm-.05)return 1.;
  float tHit=hitCloudShell(p,sunDir,cloudHighAltKm,1e6);
  if(tHit<=0.)return 1.;
  vec3 ecef=pointEcef(p+sunDir*tHit);
  float csW;
  float tau=highLayerOpticalDepth(ecef,.25,w,csW);
  float slant=1./(.38+.62*sunElev);
  return exp(-tau*slant*(.35+.65*csW));
}

/** Sun transmittance through the mid layer above world point p, reusing cached WeatherState for speed. */
float midLayerShadow(vec3 p,WeatherState w){
  if(w.midCover<=.01)return 1.;
  vec3 u=normalize(p-EARTH_CENTER);
  float sunElev=dot(u,sunDir);
  if(sunElev<=.01)return 1.;
  float alt=pointAltitudeKm(p);
  if(alt>=cloudMidAltKm-.05)return 1.;
  float tHit=hitCloudShell(p,sunDir,cloudMidAltKm,1e6);
  if(tHit<=0.)return 1.;
  vec3 ecef=pointEcef(p+sunDir*tHit);
  float asS;
  float tau=midLayerOpticalDepth(ecef,.22,w,asS);
  float slant=1./(.38+.62*sunElev);
  return exp(-tau*slant*.65);
}

/**
 * Low and vertical cloud body before fine billow detail: returns vec2(density, normalizedHeight).
 * Builds coherent, organic cloud decks, streets, towering storm cores, silky downwind anvils,
 * and ragged lower scud, smoothly handing over to silky synoptic bands in orbit.
 */
vec2 cloudBody(vec3 p,vec3 ecefHere,float altKm,float footprint,WeatherState w,out vec3 macroWarpOut){
  macroWarpOut=vec3(0);
  float shellH=max(cloudTop-cloudBase,.25);
  float h=(altKm-cloudBase)/shellH;
  if(h<=0.||h>=1.||w.lowCover<=.01)return vec2(0,h);

  float layer=w.layerBias;
  float coverage=w.lowCover;
  float tall=min(1.,CLOUD_STANDARD_SHELL_KM/shellH);

  vec3 driftedEcef=spinY(swirledEcefAt(ecefHere,w),-cloudTime*.000014);
  float size=cloudSize();

  // Synoptic & mesoscale coherent cloud formations (190 km and 95 km) driving both decks and orbital cyclones.
  float lodMacro=log2(max(footprint*VOLUME_TEXELS/150.,1.));
  vec4 macroA=textureLod(noiseTex,driftedEcef*33.+cloudSeed*.71,lodMacro);
  vec4 macroB=textureLod(noiseTex,CLOUD_ROT3*(driftedEcef*66.+vec3(.31,.67,.19))+cloudSeed*.43,lodMacro);
  float nA=normWorley(macroA.g);
  float nB=normWorley(macroB.g);
  float nBb=normWorley(macroB.b);
  macroWarpOut=isotropicWarp(nA,nB,nBb);

  // Vertical build-up: broad decks stay shallow (0.18..0.42 of shell) while storm cores tower dramatically to 0.85..1.0.
  float cellTower=sat((normWorley(macroA.b)*.50+nB*.50-.18)/.62)*mix(.42,1.,coverage);
  float convDrive=sat(w.convect*.98+(cloudTower-FAIR_WEATHER_TOWER)*mix(.60,.38,cloudAnvil)+cloudTowerShift*.45);
  float tower=sat(cellTower*(.26+1.25*convDrive))*(1.-cloudHigh);

  float ridge;
  float clearance=cloudClearance(p,altKm,footprint,ridge);

  float shallowTop=mix(.20,.42,layer)+layer*(nB-.5)*.20*(1.-.8*cloudSolid);
  float top=mix(shallowTop,1.,tower*smoothstep(.14,.82,convDrive));
  top=min(top*(1.+.22*ridge),1.);

  float humid=cloudHumidity();
  float undulation=((nBb-.5)*.07+(normWorley(macroA.a)-.5)*.06)*mix(1.,.45,layer);
  float base=max(CLOUD_BASE_RISE+undulation+ridge*CLOUD_RIDGE_LIFT-humid*.03,0.)*tall;
  float fade=(.08+.06*humid)*tall;

  float virga=0.;
  if(h<base+fade&&footprint<.05){
    float streakLod=log2(max(footprint*VOLUME_TEXELS/CLOUD_VIRGA_KM,1.));
    float streak=textureLod(noiseTex,sphereCloudCoord(driftedEcef,altKm*.2,CLOUD_VIRGA_KM),streakLod).g;
    float rainStrength=sat(.20+.55*tower+w.darkness*.48+cloudAnvil*.22);
    virga=smoothstep(.56,.88,streak)*rainStrength*(1.-.45*layer*(1.-cloudSolid))*.60;
  }
  float lower=base*(1.-virga);
  float baseFade=fade*(1.+1.4*virga);

  float wall=smoothstep(0.,CLOUD_WALL_CLEARANCE_KM*(.6+.8*nB),clearance);
  float topSoft=mix(.42,.20,layer);
  // Soft rounded cumulus dome profile with gently feathered underside and wispy crown.
  float gradient=smoothstep(lower,lower+baseFade,h)*(1.-smoothstep(top*topSoft,top,h))*wall;

  // Localized fibrous glaciated anvil plume spreading downwind ONLY atop active convective storm cores.
  float anvilMask=max(cloudAnvil,cloudStorm*.88);
  float slab=anvilMask*smoothstep(CLOUD_ANVIL_FROM,CLOUD_ANVIL_FROM+.09,h)*(1.-smoothstep(CLOUD_ANVIL_TO-.10,CLOUD_ANVIL_TO,h));
  float scudBand=w.scud*smoothstep(.008,.045,h)*(1.-smoothstep(.09,.19,h))*wall;
  if(gradient<=0.&&slab<=0.&&scudBand<=0.)return vec2(0,h);

  // Smooth footprint handover: coherent sculpted banks near/mid, silky continuous cyclone bands & marine Sc in orbit.
  float cellResolve=1.-smoothstep(.10,.62,footprint);
  // Rich silky orbital density distribution (continuous translucent fringes to dense bright cores, never harsh binary chalk).
  float macroBody=sat(nA*.50+nB*.32+nBb*.18);
  float body=macroBody;
  float shapeBR=nB;
  float cellsA=nA;
  float sheet=macroBody;

  if(cellResolve>.01){
    // Downwind lean of cumulus turrets and sweeping upper-level shear of storm anvils.
    vec3 windEcef=CLOUD_WIND.x*earthEast+CLOUD_WIND.y*earthNorth;
    float shearKm=h*CLOUD_WIND_SHEAR_KM*(1.-.45*layer)+max(h-CLOUD_ANVIL_FROM,0.)*CLOUD_ANVIL_SHEAR_KM*anvilMask;
    vec3 shearedEcef=normalize(driftedEcef-windEcef*(shearKm/EARTH_RADIUS));

    // Decorrelated, zero-mean isotropic warp + two orthogonally rotated incommensurate scales for cohesive natural formations.
    vec3 warpVec=macroWarpOut*.75;
    vec3 shapeCoordA=sphereCloudCoord(shearedEcef,altKm+cloudEvolve,CLOUD_SHAPE_KM*size)+warpVec;
    vec3 shapeCoordB=CLOUD_ROT3*sphereCloudCoord(shearedEcef,altKm-cloudEvolve*.7,CLOUD_SHAPE_ALT_KM*size)-warpVec*.55+vec3(.37,.71,.19);
    float lodShapeA=log2(max(footprint*VOLUME_TEXELS/(CLOUD_SHAPE_KM*size),1.));
    float lodShapeB=log2(max(footprint*VOLUME_TEXELS/(CLOUD_SHAPE_ALT_KM*size),1.));
    vec4 shapeA=textureLod(noiseTex,shapeCoordA,lodShapeA);
    vec4 shapeB=textureLod(noiseTex,shapeCoordB,lodShapeB);

    cellsA=normWorley(shapeA.g*.625+shapeA.b*.25+shapeA.a*.125);
    float cellsB=normWorley(shapeB.g*.625+shapeB.b*.25+shapeB.a*.125);
    shapeBR=sat((shapeB.r-.44)/.52);
    // Large macro-connected decks and billowing clusters mixed with varied trailing fragments (no uniform popcorn blobs!).
    float smallRegion=smoothstep(.25,.75,nA*.55+normWorley(macroB.a)*.45);
    float lobes=mix(.62,.28,smallRegion);
    float puffs=lobes*(sat((shapeA.r-.46)/.50)*.58+sat((shapeB.r-.46)/.50)*.42)
               +(1.-lobes)*(cellsA*.55+cellsB*.45);
    puffs=sat(puffs*.64+macroBody*.44);

    float sheetCut=.14+.36*(1.-coverage)*(1.-cloudSolid);
    sheet=sat((cellsA*.48+cellsB*.34+macroBody*.28-sheetCut)/.50);
    float localBody=mix(mix(puffs,sheet,layer),.86+.14*sheet,cloudSolid);
    body=mix(macroBody,localBody,cellResolve);
  }

  float cut=mix(1.-coverage*.92,.02,cloudSolid);
  float rawDens=sat(remap(body,cut,1.,0.,1.))*gradient;
  // Softly feather thin vapor edges (pow 1.25) so clouds look like luminous air & droplets, never hard plaster cutouts!
  float density=pow(rawDens,mix(1.22,1.65,smoothstep(.15,.75,footprint)));

  // Localized silky glaciated anvil plume fanning downwind above active storm cores.
  float anvilDensity=0.;
  if(slab>0.){
    float coreEnergy=smoothstep(.36,.78,w.convect)*smoothstep(.40,.78,tower);
    float plume=smoothstep(.26,.74,shapeBR*.55+cellsA*.45)*coreEnergy;
    anvilDensity=slab*plume*(.42+.58*sheet)*sat(coverage*1.15)*.78;
  }

  // Ragged dark-based low scud drifting below storm cores and moist fronts.
  float scudDensity=0.;
  if(scudBand>0.){
    float scudField=smoothstep(.42,.78,cellsA*.52+nB*.48);
    scudDensity=scudBand*scudField*scudField*.62;
  }

  return vec2(max(density,max(anvilDensity,scudDensity)),h);
}

/**
 * Multi-scale 3D billowing & turbulent detail with footprint-driven distance merging:
 * carves bold sunlit cauliflower turrets at the top AND churning turbulent undersides at the base (so ground
 * views never see smooth marshmallow balloons), with wispy entrainment folds and zero periodic lattices.
 */
float cloudDetail(vec3 p,vec3 ecefHere,float altKm,vec2 body,float footprint,WeatherState w,vec3 macroWarpIn,out float cavity){
  float layer=w.layerBias;
  float size=cloudSize();
  float upper=smoothstep(.04,.32,body.y);
  float billowKeep=1.-smoothstep(CLOUD_BILLOW_FADE_NEAR,CLOUD_BILLOW_FADE_FAR,footprint);
  // Keep strong billowing relief on cloud bases too (0.36..0.64) so underside views from the ground are richly sculpted!
  float carveWeight=mix(.36,.64,upper)*(1.-.26*layer)*(1.-.78*cloudSolid);

  vec3 warpedEcef=swirledEcefAt(ecefHere,w);
  float billow=.56;
  vec3 bGba=vec3(.50);
  if(billowKeep>.01){
    // Reuse macroWarp computed in cloudBody (saves 2 full 3D texture taps per dense march step!).
    vec3 bCoord=CLOUD_ROT3*sphereCloudCoord(warpedEcef,altKm-body.y*.26+cloudEvolve*2.5,CLOUD_BILLOW_KM*size)+macroWarpIn*1.35;
    float bLod=log2(max(footprint*VOLUME_TEXELS/(CLOUD_BILLOW_KM*size),1.));
    vec4 b=textureLod(noiseTex,bCoord+voxelDither/VOLUME_TEXELS,bLod);
    float rawBillow=b.g*.625+b.b*.25+b.a*.125;
    billow=mix(.56,rawBillow,billowKeep);
    bGba=vec3(normWorley(b.g),normWorley(b.b),normWorley(b.a));
  }
  float carve=(1.-billow)*carveWeight;
  cavity=mix(.46,billow,smoothstep(.02,.20,body.y)*(1.-.38*layer)*(1.-.6*cloudSolid));
  float d=sat(remap(body.x,carve,1.,0.,1.));
  if(d<=0.)return 0.;

  float wispKeep=1.-smoothstep(CLOUD_WISP_FADE_NEAR,CLOUD_WISP_FADE_FAR,footprint);
  float wispCutWeight=mix(.16,.30,upper)*(1.-.26*layer)*(1.-.78*cloudSolid);
  float wisp=.54;
  vec3 wGba=vec3(.50);
  if(wispKeep>.01){
    vec3 wCoord=sphereCloudCoord(warpedEcef,altKm+cloudEvolve*5.5,CLOUD_WISP_KM*size)+isotropicWarp(bGba.x,bGba.y,bGba.z)*.42;
    float wLod=log2(max(footprint*VOLUME_TEXELS/(CLOUD_WISP_KM*size),1.));
    vec4 wTex=textureLod(noiseTex,wCoord+voxelDither/VOLUME_TEXELS,wLod);
    wisp=mix(.54,wTex.g*.62+wTex.b*.38,wispKeep);
    wGba=vec3(normWorley(wTex.g),normWorley(wTex.b),normWorley(wTex.a));
  }
  float wispCut=(1.-wisp)*wispCutWeight;
  d=sat(remap(d,wispCut,1.,0.,1.));
  if(d<=0.)return 0.;
  cavity=sat(cavity+(wisp-.54)*.50*(.45+.55*upper)*(1.-.38*layer));

  float finest=1.-smoothstep(CLOUD_MICRO_FADE_NEAR,CLOUD_MICRO_FADE_FAR,footprint);
  if(finest>.01&&length(p.xz)<LOCAL_PATCH_LIMIT_KM){
    vec3 mCoord=CLOUD_ROT3*localFineCoord(p,CLOUD_MICRO_KM)+isotropicWarp(wGba.x,wGba.y,wGba.z)*.20+vec3(.37,.11,.61);
    float mLod=log2(max(footprint*VOLUME_TEXELS/CLOUD_MICRO_KM,1.));
    vec4 m=textureLod(noiseTex,mCoord+voxelDither/VOLUME_TEXELS,mLod);
    float micro=m.g*.6+m.b*.4;
    float rimBand=smoothstep(.01,.24,d)*(1.-smoothstep(.26,.72,d));
    float bite=(.70+.30*upper)*(1.-.32*layer)*(1.-cloudSolid)*finest;
    d-=CLOUD_EDGE_ERODE*bite*rimBand*sat((.58-micro)*2.4);
    cavity=sat(cavity+(micro-.5)*.55*finest);
    if(d<=0.)return 0.;
  }
  // Keep vapor rims softly feathered while letting deep storm cores reach full opacity smoothly.
  float core=pow(d,1.18);
  return sat(core*mix(1.45,1.25,layer));
}

/**
 * Optical depth toward the sun through the low/vertical layer.
 * Single call site of cloudBody keeps D3D/ANGLE shader link fast; reuses the cached WeatherState
 * while evaluating exact ECEF coordinates at each sun step.
 */
float sunOpticalDepth(vec3 p,float jitter,float distKm,WeatherState w){
  float depth=0.,len=.18*(.65+.70*jitter);
  float extinction=CLOUD_EXTINCTION*cloudDensity;
  vec3 q=p;
  for(int i=0;i<CLOUD_SUN_STEPS;i++){
    q+=sunDir*len;
    float qAlt=pointAltitudeKm(q);
    vec3 qEcef=pointEcef(q);
    vec3 unusedWarp;
    vec2 body=cloudBody(q,qEcef,qAlt,len,w,unusedWarp);
    if(body.x>0.){
      float carve=.22;
      if(i==0&&distKm<34.){
        float size=cloudSize();
        vec3 bCoord=CLOUD_ROT3*sphereCloudCoord(swirledEcefAt(qEcef,w),qAlt-body.y*.26+cloudEvolve*2.5,CLOUD_BILLOW_KM*size);
        vec4 b=textureLod(noiseTex,bCoord,log2(max(len*VOLUME_TEXELS/(CLOUD_BILLOW_KM*size),1.)));
        float billow=b.g*.625+b.b*.25+b.a*.125;
        carve=(1.-billow)*mix(.30,.56,smoothstep(.04,.32,body.y))*(1.-.26*w.layerBias)*(1.-.78*cloudSolid);
      }
      depth+=pow(sat(remap(body.x,carve,1.,0.,1.)),1.15)*len*(i==0?1.35:1.65);
      if(depth*extinction>CLOUD_SUN_DEPTH_CAP)break;
    }
    len*=3.1;
  }
  return depth*extinction;
}

vec3 overcastSky(float cover);

/** Evaluates the mid-level spherical cloud shell (altocumulus / altostratus) from above, below, or orbit. */
vec4 evalMidLayer(vec3 ro,vec3 rd,float tEnd,float cone,bool orbitalMode,out float tMid){
  tMid=-1.;
  if(cloudGlobalCover<=.005)return vec4(0,0,0,1);
  if(cloudManual>.5&&cloudMid.x<=.001&&cloudMid.y<=.001)return vec4(0,0,0,1);
  float t=hitCloudShell(ro,rd,cloudMidAltKm,tEnd);
  if(t<=0.)return vec4(0,0,0,1);

  float nearFade=smoothstep(.4,2.8,t);
  vec3 p=ro+rd*t;
  vec3 u=normalize(p-EARTH_CENTER);
  vec3 ecef=localDirToEcef(u);
  WeatherState w=sampleWeather(ecef);
  if(w.midCover<=.01)return vec4(0,0,0,1);

  float fp=max(t*cone,.01);
  float asShare;
  float tau=midLayerOpticalDepth(ecef,fp,w,asShare)*nearFade;
  if(tau<=.002)return vec4(0,0,0,1);

  float cosInc=abs(dot(u,rd));
  float slant=1./(.44+.56*cosInc);
  float farAtten=orbitalMode?1.:(1.-smoothstep(175.,330.,t));
  float horizonSoft=smoothstep(.04,.18,cosInc)*farAtten;
  float effTau=tau*slant*horizonSoft;
  if(effTau<=.002)return vec4(0,0,0,1);

  float sunElev=mix(sunDir.y,dot(u,sunDir),smoothstep(18.,80.,t+cameraAltitudeKm));
  float sunLit=smoothstep(-.08,.16,sunElev);
  vec3 sunAtMid=cloudSunAtElev(cloudMidAltKm,sunElev);
  float highVis=highLayerShadow(p,w);

  float sunEdge=.55;
  if(tau>.04){
    float offsetKm=clamp(fp*10.,.45,8.);
    vec3 ecefSun=pointEcef(p+sunDir*offsetKm);
    float dummyAs;
    float tauSun=midLayerOpticalDepth(ecefSun,fp,w,dummyAs);
    sunEdge=sat(.55+(tau-tauSun)*1.15);
  }
  float fromAbove=smoothstep(-.18,.18,dot(u,-rd));

  float mu=dot(rd,sunDir);
  float lowSun=1.-smoothstep(.08,.48,sunElev);
  float forwardLobe=hg(mu,.76)*(.035+.055*lowSun)*(1.-.65*fromAbove);
  float backLobe=.22+.18*max(mu,0.)+.28*sunEdge;
  float directGain=mix(.24+.58*sunEdge,.54+.64*sunEdge,fromAbove)*(1.-.40*asShare);
  float bellyShade=mix(exp(-tau*.38),mix(.78,1.,sunEdge),fromAbove);

  vec3 localAmbient=skyLight*mix(vec3(.44,.58,.88),vec3(.60,.66,.78),sunLit);
  vec3 spaceAmbient=mix(vec3(.004,.008,.018),skyLight*.38,smoothstep(-.10,.18,sunElev));
  vec3 fill=mix(localAmbient,spaceAmbient,orbitalMode?1.:smoothstep(12.,35.,cameraAltitudeKm));

  vec3 direct=sunAtMid*sunLit*highVis*(directGain*backLobe+forwardLobe)*bellyShade;
  vec3 ambient=fill*mix(.48+.24*bellyShade,.64+.32*bellyShade,fromAbove);
  vec3 moodTint=mix(vec3(1.),vec3(.88,.93,1.04),w.darkness*.35*(1.-fromAbove*.5));
  vec3 lit=(direct+ambient)*moodTint;

  float transmit=exp(-effTau);
  tMid=t;
  return vec4(lit*(1.-transmit),transmit);
}

/** Evaluates the high spherical ice cloud shell (cirrus / cirrocumulus / cirrostratus) from ground, flight, or orbit. */
vec4 evalHighLayer(vec3 ro,vec3 rd,float tEnd,float cone,bool orbitalMode,out float tHigh,out float sunSeen){
  tHigh=-1.;
  sunSeen=1.;
  if(cloudGlobalCover<=.005)return vec4(0,0,0,1);
  if(cloudManual>.5&&cloudIce.x<=.001&&cloudIce.y<=.001&&cloudIce.z<=.001)return vec4(0,0,0,1);
  float t=hitCloudShell(ro,rd,cloudHighAltKm,tEnd);
  if(t<=0.)return vec4(0,0,0,1);

  float nearFade=smoothstep(.6,3.6,t);
  vec3 p=ro+rd*t;
  vec3 u=normalize(p-EARTH_CENTER);
  vec3 ecef=localDirToEcef(u);
  WeatherState w=sampleWeather(ecef);
  if(w.highCover<=.01)return vec4(0,0,0,1);

  float fp=max(t*cone,.015);
  float csWeight;
  float tau=highLayerOpticalDepth(ecef,fp,w,csWeight)*nearFade;
  if(tau<=.001)return vec4(0,0,0,1);

  float cosInc=abs(dot(u,rd));
  float slant=1./(.38+.62*cosInc);
  float farAtten=orbitalMode?1.:(1.-smoothstep(160.,315.,t));
  float horizonSoft=smoothstep(.014,.085,cosInc)*farAtten;
  float effTau=tau*slant*horizonSoft;
  if(effTau<=.001)return vec4(0,0,0,1);

  float sunElev=mix(sunDir.y,dot(u,sunDir),smoothstep(18.,80.,t+cameraAltitudeKm));
  float sunLit=smoothstep(-.10,.14,sunElev);
  float lowSun=1.-smoothstep(.08,.48,sunElev);
  vec3 highSun=cloudSunAtElev(cloudHighAltKm,sunElev);
  float a=max(0.,1.-dot(rd,sunDir));
  vec3 beam=highSun*sunLit*(.06+.32*exp(-6.8*a))*mix(1.,1.18,lowSun);

  vec3 localAmbient=skyLight*mix(vec3(.44,.58,.88),vec3(.54,.58,.72),sunLit);
  vec3 spaceAmbient=mix(vec3(.004,.008,.018),skyLight*.36,smoothstep(-.10,.18,sunElev));
  vec3 fill=mix(localAmbient,spaceAmbient,orbitalMode?1.:smoothstep(12.,35.,cameraAltitudeKm));

  vec3 haloCol=vec3(0);
  if(csWeight>.02&&!orbitalMode){
    vec3 haloRing=vec3(
      exp(-pow((a-.0685)/.009,2.)),
      exp(-pow((a-.0728)/.011,2.)),
      exp(-pow((a-.0775)/.013,2.))
    )*sunLit*csWeight;
    haloCol=highSun*haloRing*.22;
  }

  float iceGain=mix(ICE_SCATTER,2.1,orbitalMode?1.:smoothstep(15.,60.,cameraAltitudeKm));
  vec3 lit=(beam+fill*.48+haloCol)*iceGain;

  float transmit=exp(-effTau);
  sunSeen=exp(-SUN_DISC_EXTINCTION*effTau);
  tHigh=t;
  return vec4(lit*(1.-transmit),transmit);
}

/**
 * Volumetric raymarch of the low and vertical convective layer (Sc, Cu, St, Ns, Cb + scud).
 * Uses energy-conserving 4-order multiple scattering, blue-noise start jitter (eliminating screen-space
 * slice bands), cool sky-lit shadow cavities, warm sunlit turrets, and silky orbital translucency.
 */
vec4 traceLowClouds(vec3 ro,vec3 rd,float tEnd,float jitter,float stepScale,float cone,bool orbitalMode,out float depth){
  depth=tEnd;
  if(cloudGlobalCover<=.005)return vec4(0,0,0,1);
  if(cloudManual>.5&&cloudCoverage<=.001)return vec4(0,0,0,1);

  vec2 topHit=sphereHit(ro,rd,EARTH_CENTER,EARTH_RADIUS+cloudTop);
  if(topHit.y<=0.)return vec4(0,0,0,1);
  float t0=max(topHit.x,0.);
  float t1=min(topHit.y,tEnd);
  if(!orbitalMode)t1=min(t1,CLOUD_FAR_KM);

  vec2 baseHit=sphereHit(ro,rd,EARTH_CENTER,EARTH_RADIUS+cloudBase);
  float eyeAlt=pointAltitudeKm(ro);
  if(eyeAlt<cloudBase){
    if(baseHit.y<=0.)return vec4(0,0,0,1);
    t0=max(t0,baseHit.y);
  }else if(baseHit.x>t0&&baseHit.x<t1){
    t1=baseHit.x;
  }
  if(t1<=t0)return vec4(0,0,0,1);

  float mu=dot(rd,sunDir);
  float humid=cloudHumidity();
  // Energy-conserving dual-lobe Mie single scatter + 3 progressively isotropic multiple-scatter orders.
  float phase0=.16+.34*hg(mu,.72)+.05*hg(mu,.90)+.15*hg(mu,-.28)+humid*.05*hg(mu,.80);
  float phase1=.25+.22*hg(mu,.40);
  float phase2=.24+.06*mu;
  float phase3=.095;
  float backlit=smoothstep(.03,.91,-mu);
  float shellScale=max(1.,(cloudTop-cloudBase)/CLOUD_STANDARD_SHELL_KM);

  float orbitFactor=orbitalMode?1.:smoothstep(20.,60.,cameraAltitudeKm);
  float shellSpan=t1-t0;
  float orbitStep=max(shellSpan/8.,.14);

  // Cool atmospheric blue-slate under-deck fill (shadows read blue-grey like real film, never muddy neutral grey).
  vec3 slate=mix(skyLight,overcastSky(1.),.48)*vec3(.78,.93,1.18);
  float nearWater=1.-smoothstep(.2,1.6,cloudBase-waterLevel);
  vec3 groundLight=bounce*mix(vec3(1),vec3(.78,.94,1.16),.72*nearWater);

  float transmittance=1.;
  vec3 light=vec3(0);
  float weight=0.,weightedT=0.;

  float initBase=cloudStep(t0,stepScale);
  float initStep=orbitalMode?min(initBase,orbitStep):mix(initBase,min(initBase,orbitStep),orbitFactor);
  float emptyStride=mix(CLOUD_EMPTY_STRIDE,1.2,orbitFactor);
  // Blue-noise per-pixel start offset eliminates horizontal slice lines across puff edges.
  float startJitter=fract(voxelDither.x+.5+jitter*.25);
  float t=t0+initStep*emptyStride*startJitter;
  float lastWeatherT=-1e9;
  WeatherState cachedW;
  float cachedMidShadow=1.;
  float cachedMidT=-1e9;
  float lastTau=1.5;

  for(int i=0;i<CLOUD_MAX_STEPS;i++){
    if(t>=t1)break;
    float baseDs=cloudStep(t,stepScale);
    float ds=orbitalMode?min(baseDs,orbitStep):mix(baseDs,min(baseDs,orbitStep),orbitFactor);
    vec3 p=ro+rd*t;
    float altKm=pointAltitudeKm(p);

    float seen=1.;
    if(!orbitalMode){
      seen=exp(-(RAYLEIGH.g*airPath(ro,rd,t,RAYLEIGH_FALLOFF)+MIE*airPath(ro,rd,t,MIE_FALLOFF))*haze);
      if(seen<CLOUD_HAZED_OUT)break;
    }

    vec3 u=normalize(p-EARTH_CENTER);
    vec3 ecefHere=localDirToEcef(u);
    float weatherStep=orbitalMode?max(shellSpan*.5,10.):max(18.,t*.20);
    if(t-lastWeatherT>weatherStep){
      cachedW=sampleWeather(ecefHere);
      lastWeatherT=t;
    }
    if(cachedW.lowCover<=.02){
      t+=ds*emptyStride;
      continue;
    }

    float fp=max(t*cone,ds*.04);
    vec3 macroWarp;
    vec2 body=cloudBody(p,ecefHere,altKm,fp,cachedW,macroWarp);
    if(body.x<=0.){
      t+=ds*emptyStride;
      continue;
    }

    float cavity;
    float d=cloudDetail(p,ecefHere,altKm,body,fp,cachedW,macroWarp,cavity);
    if(d>.002){
      float h=sat(body.y*shellScale);
      float under=1.-smoothstep(0.,.26,h);
      float farFade=orbitalMode?1.:(1.-smoothstep(CLOUD_FAR_KM*.36,CLOUD_FAR_KM*.76,t));
      float hazeMask=orbitalMode?1.:smoothstep(CLOUD_HAZED_OUT,.50,seen);
      float dark=cachedW.darkness;
      // Silky translucent orbital optical density (0.24x) reveals ocean & continents cleanly through thin fringes!
      float extScale=mix(1.,.24,orbitFactor);
      float sigma=d*CLOUD_EXTINCTION*cloudDensity*extScale*hazeMask*farFade*(1.+.42*dark*under);

      if(cachedW.midCover>.08&&altKm<cloudMidAltKm-.15&&t<95.&&(t-cachedMidT>max(14.,t*.18))){
        cachedMidShadow=midLayerShadow(p,cachedW);
        cachedMidT=t;
      }else if(altKm>=cloudMidAltKm-.15){
        cachedMidShadow=1.;
      }

      // Reuse optical depth for the final < 18% opaque tail where extra sun-march loops are visually imperceptible.
      float tau=transmittance>.18?sunOpticalDepth(p,fract(lightJitter+float(i)*.618),t,cachedW)*.76:lastTau;
      lastTau=tau;
      float sunElev=mix(sunDir.y,dot(u,sunDir),smoothstep(18.,80.,t+cameraAltitudeKm));
      float lowSun=1.-smoothstep(.08,.50,sunElev);
      vec3 localSun=cloudSunAtElev(altKm,sunElev)*cachedMidShadow;
      // Warm sunlit top highlights vs slightly cooler deep interior scatter.
      vec3 topSun=localSun*mix(vec3(1.),vec3(1.06,1.01,.93),lowSun*smoothstep(.25,.85,h));
      vec3 liningColour=localSun*mix(vec3(1),vec3(1.14,.88,.64),lowSun);
      float liningPhase=hg(mu,.91)*(.018+.050*lowSun);

      float open=sat(h*1.18);
      float iceTop=max(cloudAnvil,cloudStorm*.88)*smoothstep(CLOUD_ANVIL_FROM,CLOUD_ANVIL_TO,body.y);
      // Beer-powder crease contrast on sun-facing turrets + four-octave energy-conserving multiple scattering.
      float powder=mix(1.,sat(1.-exp(-d*5.2)),.68*(1.-backlit)*(1.-.65*orbitFactor));
      float single=phase0*exp(-tau)*powder;
      float multiple=phase1*exp(-tau*.34)+phase2*exp(-tau*.11)+phase3*exp(-tau*.032);

      vec3 multiNeutral=vec3(dot(localSun,vec3(.2126,.7152,.0722)));
      // Deep multiple scatter shifts subtly toward luminous cool-blue sky tint instead of flat neutral grey.
      vec3 multipleColour=mix(localSun,multiNeutral*mix(vec3(.92,.96,1.06),vec3(.94,.98,1.09),iceTop),.44);
      float baseShade=1.-under*(.36+.34*dark);

      float dayFactor=smoothstep(-.10,.18,sunElev);
      vec3 localSky=mix(skyLight*vec3(.88,.96,1.14),mix(vec3(.004,.008,.018),skyLight*.44,dayFactor),orbitFactor);
      float skyOcc=exp(-d*(1.-h)*1.15)*(.58+.42*cavity);
      vec3 fill=localSky*(.04+.11*h+(.18+.42*h)*open)*skyOcc+groundLight*(.16+.20*(1.-h))*(1.-orbitFactor*.75);
      float shoulder=mix(1.,.52*mix(.46,1.,open)+.08,backlit);

      // Sculptural turret lobe contrast fades smoothly as fine billows merge with distance.
      float billowKeep=1.-smoothstep(CLOUD_BILLOW_FADE_NEAR,CLOUD_BILLOW_FADE_FAR,fp);
      float cavityContrast=sat((cavity-.5)*1.55+.5);
      float lobe=mix(1.,.44+1.12*cavityContrast,smoothstep(.04,.30,h)*(1.-.36*cachedW.layerBias)*billowKeep);

      vec3 coolFill=slate*under*(.14+.16*dark)*(1.-orbitFactor*.7);
      float rim=smoothstep(.008,.22,d)*(1.-smoothstep(.22,.78,d));
      vec3 lining=liningColour*liningPhase*rim*exp(-tau*.50)*(1.-orbitFactor*.65);

      vec3 atmoRad=(topSun*single+multipleColour*multiple*baseShade+fill+coolFill)*shoulder*lobe+lining;
      float orbitNdl=max(dot(u,sunDir),0.);
      // Soft atmospheric cloud top reflectance in orbit: bright sunlit cyclone cores, cooler shadowed edges, warm terminator!
      vec3 orbitRad=vec3(.93,.95,.98)*(localSun*orbitNdl*(.30+.50*exp(-tau*.42))+localSky*.58);
      vec3 radiance=mix(atmoRad,orbitRad,orbitFactor*.74);

      float stepT=exp(-sigma*ds);
      float absorbed=transmittance*(1.-stepT);
      light+=radiance*absorbed;
      weight+=absorbed;weightedT+=absorbed*t;
      transmittance*=stepT;
      if(transmittance<CLOUD_OPAQUE)break;
    }
    t+=ds;
  }
  if(weight>0.)depth=weightedT/weight;
  return vec4(light,transmittance);
}

/**
 * Evaluates and depth-sorts all three spherical cloud layers (low/convective, mid Ac/As, high Ci/Cc/Cs)
 * into premultiplied hazed radiance (rgb) and combined transmittance (a), independent of background color.
 */
vec4 evaluateAllClouds(
  vec3 ro,vec3 rd,float tEnd,vec3 air,float jitter,float stepScale,float cone,
  bool applyHaze,bool orbitalMode,out float sunSeen
){
  sunSeen=1.;
  if(cloudGlobalCover<=.005)return vec4(0,0,0,1);

  float tLow=tEnd;
  vec4 lowCol=traceLowClouds(ro,rd,tEnd,jitter,stepScale,cone,orbitalMode,tLow);
  float tMid=-1.;
  vec4 midCol=evalMidLayer(ro,rd,tEnd,cone,orbitalMode,tMid);
  float tHigh=-1.,highSun=1.;
  vec4 highCol=evalHighLayer(ro,rd,tEnd,cone,orbitalMode,tHigh,highSun);

  float totalTrans=lowCol.a*midCol.a*highCol.a;
  sunSeen=lowCol.a*midCol.a*highSun;

  vec4 c0=lowCol,c1=midCol,c2=highCol;
  float d0=lowCol.a<.999?tLow:-1.;
  float d1=midCol.a<.999?tMid:-1.;
  float d2=highCol.a<.999?tHigh:-1.;
  if(d0<d1){vec4 tc=c0;c0=c1;c1=tc;float td=d0;d0=d1;d1=td;}
  if(d1<d2){vec4 tc=c1;c1=c2;c2=tc;float td=d1;d1=d2;d2=td;}
  if(d0<d1){vec4 tc=c0;c0=c1;c1=tc;float td=d0;d0=d1;d1=td;}

  vec3 light=vec3(0);
  if(d0>0.&&c0.a<.999)light=light*c0.a+(applyHaze?hazedVolume(c0,ro,rd,d0,air):c0.rgb);
  if(d1>0.&&c1.a<.999)light=light*c1.a+(applyHaze?hazedVolume(c1,ro,rd,d1,air):c1.rgb);
  if(d2>0.&&c2.a<.999)light=light*c2.a+(applyHaze?hazedVolume(c2,ro,rd,d2,air):c2.rgb);
  return vec4(light,totalTrans);
}

/**
 * Water-reflection cloud helper preserving traceClouds signature so water.ts stays untouched
 * while still reflecting all three cloud layers accurately.
 */
vec4 traceClouds(vec3 ro,vec3 rd,float tEnd,float jitter,float stepScale,float cone,out float depth){
  float tLow=tEnd;
  vec4 low=traceLowClouds(ro,rd,tEnd,jitter,stepScale,cone,false,tLow);
  float tMid=-1.;
  vec4 mid=evalMidLayer(ro,rd,tEnd,cone,false,tMid);
  float tHigh=-1.,highSun=1.;
  vec4 high=evalHighLayer(ro,rd,tEnd,cone,false,tHigh,highSun);
  vec3 rgb=low.rgb+low.a*(mid.rgb+mid.a*high.rgb);
  float a=low.a*mid.a*high.a;
  float wLow=1.-low.a,wMid=low.a*(1.-mid.a),wHigh=low.a*mid.a*(1.-high.a);
  float wSum=wLow+wMid+wHigh;
  depth=wSum>1e-4?(wLow*tLow+wMid*max(tMid,0.)+wHigh*max(tHigh,0.))/wSum:tEnd;
  return vec4(rgb,a);
}
`;
