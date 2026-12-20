/**
 * Unified 10-layer spherical cloud renderer:
 * - High ice shells (Cirrus, Cirrocumulus, Cirrostratus) at 6–13 km ASL
 * - Mid mixed shells (Altocumulus, Altostratus) at 2–6.5 km ASL
 * - Low & vertical 3D volumetric raymarch (Cumulus, Stratocumulus, Stratus, Nimbostratus, Cumulonimbus)
 * One single source of truth for Auto and Manual modes, depth-sorted front to back from ground to orbit.
 */
export const CLOUDS = /* glsl */ `
// ---------------------------------------------------------------- clouds
/** World-fixed 3D coordinate on the sphere for cloud noise at physical scale tileKm. */
vec3 sphereCloudCoord(vec3 ecef,float altKm,float tileKm){
  return ecef*((EARTH_RADIUS+altKm)/tileKm);
}

/** High-precision local world-fixed coordinate modulo 48 km for fine near-camera micro detail. */
vec3 localFineCoord(vec3 p,float tileKm){
  vec3 dispEcef=p.x*earthEast+p.y*earthUp+p.z*earthNorth;
  return (cloudOriginFrac*48.+dispEcef)/tileKm;
}

/** Decorrelated, zero-mean isotropic 3D warp vector from independent rotated noise samples. */
vec3 isotropicWarp(float a,float b,float c){
  return vec3(a-.50,b-.50,c-.50);
}

/** World-fixed ECEF coordinate rotated into a layer's wind frame (x = along wind, y = across wind, z = radial). */
vec3 windAlignedCoord(vec3 ecef,float altKm,float tileKm,vec2 windDir,float driftKm){
  vec3 windEcef=windDir.x*earthEast+windDir.y*earthNorth;
  vec3 crossEcef=-windDir.y*earthEast+windDir.x*earthNorth;
  vec3 drifted=normalize(ecef-windEcef*(driftKm/EARTH_RADIUS));
  float scale=(EARTH_RADIUS+altKm)/tileKm;
  return vec3(dot(drifted,windEcef),dot(drifted,crossEcef),dot(drifted,earthUp))*scale;
}

/** Intersects ray (ro, rd) with a thin spherical cloud shell at altKm ASL, valid from below, above, or orbit. */
float hitCloudShell(vec3 ro,vec3 rd,float altKm,float tEnd){
  if(altKm<=0.)return -1.;
  vec2 hit=sphereHit(ro,rd,EARTH_CENTER,EARTH_RADIUS+altKm);
  if(hit.y<=0.)return -1.;
  float eyeAlt=pointAltitudeKm(ro);
  float t=eyeAlt<altKm?hit.y:hit.x;
  if(t<=0.||t>=tEnd)return -1.;
  return t;
}

/**
 * Calibrated coverage mask: maps cover in [0, 1] smoothly from 0% to 100% sky coverage for every genus,
 * with cover = 0.5 sitting right at the noise median (~50% sky coverage) and cover = 0.01 fading gently.
 */
float cloudCoverMask(float field,float cover,float feather){
  if(cover<=.004)return 0.;
  float edge=mix(.88,.14,pow(cover,.96));
  float mask=smoothstep(edge-feather,edge+feather,field);
  float onset=smoothstep(.004,.07,cover);
  return mix(mask*onset,1.,smoothstep(.93,1.,cover));
}

// The red channel is Perlin remapped above the Worley floor (mean ~.76).
// Centre it before combining with the much darker cellular channels.
float cloudStructure(float r){return sat((r-.55)*2.4);}

/** Organize cellular clouds into broad banks, retaining continuous overcast. */
float bankedCloudCover(float cover,float bank){
  float bankShare=mix(.12,1.55,smoothstep(.32,.76,bank));
  return sat(cover*mix(bankShare,1.,smoothstep(.72,1.,cover)));
}

// ---------------------------------------------------------------- high ice layers (Ci, Cc, Cs)
float evalCirrusTau(vec3 ecef,float altKm,float fp,vec4 cfg,vec2 windDir){
  float cover=cfg.x;
  if(cover<=.004)return 0.;
  float dens=cfg.z,scl=max(cfg.w,.35);
  float drift=cloudTime*.055;
  vec3 p=windAlignedCoord(ecef,altKm,22.*scl,windDir,drift)+cloudSeed*3.1;
  float lodW=log2(max(fp*VOLUME_TEXELS/(26.*scl),1.));
  float w1=textureLod(noiseTex,p*vec3(.30,.45,.45)+vec3(.17,.43,.29),lodW).r;
  float w2=textureLod(noiseTex,CLOUD_ROT3*p*vec3(.34,.50,.45)+vec3(.59,.13,.71),lodW).r;
  // Gentle curved mare's-tail filaments stretched along upper-level wind (never folded into marbled swirls).
  vec3 stretched=p*vec3(.33,1.85,.65)+vec3((w1-.75)*.52,(w2-.75)*.49,0.);
  float group=textureLod(noiseTex,p*vec3(.34,.62,.5)+vec3(.41,.19,.63),lodW).r;
  float lodF=log2(max(fp*VOLUME_TEXELS/(9.*scl),1.));
  float fineKeep=1.-smoothstep(.04,.35,fp);
  float streakA=textureLod(noiseTex,stretched+vec3(.23,.61,.11),lodF).r;
  float streakB=fineKeep>.01
    ?mix(.50,textureLod(noiseTex,stretched*vec3(1.9,2.4,1.2)+vec3(.71,.29,.53),lodF+1.).g,fineKeep)
    :.50;
  // Fine, crosswind filaments sit in the wake of the broader ice streaks.
  float fibres=fineKeep>.01
    ? mix(.47,textureLod(noiseTex,stretched*vec3(6.,4.7,1.)+vec3(streakB*.4,streakA*.71,.16),lodF+1.4).g,fineKeep)
    : .47;
  float wisps=cloudStructure(streakA)*.58+normWorley(streakB)*.32+normWorley(fibres)*.10;
  float field=cloudStructure(group)*.58+wisps*.42;
  float mask=cloudCoverMask(field,cover,.32);
  float feathery=smoothstep(.24,.80,wisps)*mix(.74,1.08,normWorley(fibres));
  return mask*feathery*CIRRUS_TAU*dens*1.35;
}

float evalCirrocumulusTau(vec3 ecef,float altKm,float fp,vec4 cfg,vec2 windDir){
  float cover=cfg.x;
  if(cover<=.004)return 0.;
  float dens=cfg.z,scl=max(cfg.w,.35);
  float drift=cloudTime*.048;
  vec3 p=windAlignedCoord(ecef,altKm,15.*scl,windDir,drift)+cloudSeed*4.7+vec3(2.3,1.1,0.);
  float lodP=log2(max(fp*VOLUME_TEXELS/(18.*scl),1.));
  float patchField=cloudStructure(textureLod(noiseTex,p*vec3(.48,.68,.6),lodP).r);
  float w1=textureLod(noiseTex,p*vec3(.32,.42,.5)+vec3(.31,.67,.19),lodP).r;
  vec3 q=p*vec3(3.2,6.8,1.8)+vec3((w1-.5)*.38,(w1-.5)*.28,0.);
  float lodR=log2(max(fp*VOLUME_TEXELS/(2.8*scl),1.));
  float fineKeep=1.-smoothstep(.018,.16,fp);
  // Delicate rippled mackerel-sky wavelets aligned across the upper wind.
  float wavelets=fineKeep>.01
    ?mix(.50,normWorley(textureLod(noiseTex,q+vec3(.19,.47,.83),lodR).g)*.60
       +normWorley(textureLod(noiseTex,q*1.85+vec3(.61,.23,.37),lodR+1.).b)*.40,fineKeep)
    :.52;
  float mask=cloudCoverMask(patchField*.65+wavelets*.35,bankedCloudCover(cover,patchField),.18);
  float cells=mix(.62,smoothstep(.32,.76,wavelets),fineKeep);
  return mask*cells*CIRROCUMULUS_TAU*dens*1.40;
}

float evalCirrostratusTau(vec3 ecef,float altKm,float fp,vec4 cfg,vec2 windDir){
  float cover=cfg.x;
  if(cover<=.004)return 0.;
  float dens=cfg.z,scl=max(cfg.w,.35);
  float drift=cloudTime*.050;
  vec3 p=windAlignedCoord(ecef,altKm,28.*scl,windDir,drift)+cloudSeed*2.3+vec3(5.1,3.7,0.);
  float lodE=log2(max(fp*VOLUME_TEXELS/(32.*scl),1.));
  float extent=normWorley(textureLod(noiseTex,p*vec3(.45,.58,.5),lodE).g);
  float lodF=log2(max(fp*VOLUME_TEXELS/(9.*scl),1.));
  float fibre=normWorley(textureLod(noiseTex,p*vec3(.8,3.6,1.)+vec3(.37,.11,.73),lodF).g);
  float mask=cloudCoverMask(extent*.75+fibre*.25,cover,.16);
  return mask*(.68+.32*fibre)*CIRROSTRATUS_TAU*dens*1.15;
}

vec4 shadeHighShell(vec3 ro,vec3 rd,float t,float altKm,float tau,float csWeight,bool orbitalMode,out float sunSeen){
  sunSeen=1.;
  vec3 p=ro+rd*t;
  vec3 u=normalize(p-EARTH_CENTER);
  float cosInc=abs(dot(u,rd));
  float slant=1./(.42+.58*cosInc);
  float farAtten=orbitalMode?1.:(1.-smoothstep(155.,295.,t));
  float horizonSoft=smoothstep(.022,.11,cosInc)*farAtten;
  float effTau=min(tau*slant*horizonSoft,1.15);
  if(effTau<=.001)return vec4(0,0,0,1);

  float sunElev=mix(sunDir.y,dot(u,sunDir),smoothstep(18.,80.,t+cameraAltitudeKm));
  float sunLit=smoothstep(-.10,.14,sunElev);
  float lowSun=1.-smoothstep(.06,.45,sunElev);
  vec3 highSun=cloudSunAtElev(altKm,sunElev);
  float a=max(0.,1.-dot(rd,sunDir));
  vec3 beam=highSun*sunLit*(.08+.26*exp(-6.5*a))*mix(1.,1.12,lowSun);

  vec3 localAmbient=skyLight*mix(vec3(.46,.60,.88),vec3(.56,.62,.76),sunLit);
  vec3 spaceAmbient=mix(vec3(.004,.008,.018),skyLight*.36,smoothstep(-.10,.18,sunElev));
  vec3 fill=mix(localAmbient,spaceAmbient,orbitalMode?1.:smoothstep(12.,35.,cameraAltitudeKm));

  vec3 haloCol=vec3(0);
  if(csWeight>.02&&!orbitalMode){
    vec3 haloRing=vec3(
      exp(-pow((a-.0685)/.009,2.)),
      exp(-pow((a-.0728)/.011,2.)),
      exp(-pow((a-.0775)/.013,2.))
    )*sunLit*csWeight;
    haloCol=highSun*haloRing*.26;
  }

  float iceGain=mix(ICE_SCATTER,1.55,orbitalMode?1.:smoothstep(15.,60.,cameraAltitudeKm));
  vec3 lit=(beam+fill*.52+haloCol)*iceGain;
  float transmit=exp(-effTau);
  sunSeen=exp(-SUN_DISC_EXTINCTION*effTau);
  return vec4(lit*(1.-transmit),transmit);
}

/** Evaluates all enabled high ice genera (Ci, Cc, Cs) at their own altitudes, depth-composited cleanly. */
vec4 evalHighLayer(vec3 ro,vec3 rd,float tEnd,float cone,bool orbitalMode,out float tHigh,out float sunSeen){
  tHigh=-1.;
  sunSeen=1.;
  if(cloudCi.x<=.004&&cloudCc.x<=.004&&cloudCs.x<=.004)return vec4(0,0,0,1);

  vec3 accRgb=vec3(0);
  float accA=1.;
  float wSum=0.,wT=0.;

  for(int k=0;k<3;k++){
    vec4 cfg=k==0?cloudCi:(k==1?cloudCc:cloudCs);
    if(cfg.x<=.004)continue;
    vec2 windDir=k==0?cloudCiWind:(k==1?cloudCcWind:cloudCsWind);
    float altKm=cfg.y;
    float t=hitCloudShell(ro,rd,altKm,tEnd);
    if(t<=0.)continue;
    float nearFade=smoothstep(.4,2.8,t);
    vec3 p=ro+rd*t;
    vec3 ecef=pointEcef(p);
    OrbitalWeather ow=sampleOrbitalWeather(ecef);
    vec4 modCfg=vec4(sat(cfg.x*ow.coverMod),cfg.yzw);
    vec3 qEcef=normalize(ecef+ow.swirlOffset);
    float fp=max(t*cone,.012);
    float tau=k==0
      ?evalCirrusTau(qEcef,altKm,fp,modCfg,windDir)
      :(k==1?evalCirrocumulusTau(qEcef,altKm,fp,modCfg,windDir)
            :evalCirrostratusTau(qEcef,altKm,fp,modCfg,windDir));
    tau*=nearFade;
    if(tau<=.001)continue;
    float csW=k==2?sat(tau/(CIRROSTRATUS_TAU*.65)):0.;
    float layerSun;
    vec4 col=shadeHighShell(ro,rd,t,altKm,tau,csW,orbitalMode,layerSun);
    if(col.a<.999){
      accRgb+=accA*col.rgb;
      float opacity=accA*(1.-col.a);
      wSum+=opacity;
      wT+=opacity*t;
      accA*=col.a;
      sunSeen*=layerSun;
    }
  }
  if(wSum>1e-4)tHigh=wT/wSum;
  return vec4(accRgb,accA);
}

// ---------------------------------------------------------------- mid mixed layers (Ac, As)
float evalAltocumulusTau(vec3 ecef,float altKm,float fp,vec4 cfg,vec2 windDir){
  float cover=cfg.x;
  if(cover<=.004)return 0.;
  float dens=cfg.z,scl=max(cfg.w,.35);
  float drift=cloudTime*.034;
  vec3 p=windAlignedCoord(ecef,altKm,13.*scl,windDir,drift)+cloudSeed*2.7+vec3(1.9,4.3,0.);
  float lodBank=log2(max(fp*VOLUME_TEXELS/(16.*scl),1.));
  float cellKeep=1.-smoothstep(.02,.14,fp);
  float bank=cloudStructure(textureLod(noiseTex,p*vec3(.23,.48,.5)+vec3(.13,.61,.41),lodBank).r);
  float cells=.52;
  if(cellKeep>.01){
    float lodW=log2(max(fp*VOLUME_TEXELS/(20.*scl),1.));
    float w1=textureLod(noiseTex,p*vec3(.32,.42,.5)+vec3(.27,.51,.13),lodW).r;
    float w2=textureLod(noiseTex,CLOUD_ROT3*p*vec3(.36,.46,.5)+vec3(.61,.17,.43),lodW).r;
    float lodCell=log2(max(fp*VOLUME_TEXELS/(3.6*scl),1.));
    // Shaded rounded cellular rolls/puffs organized across the mid-level flow (gentle warp AFTER scaling = zero marble swirls).
    vec3 cellCoord=p*vec3(.85,1.9,1.4)+vec3((w1-.75)*.64,(w2-.75)*.72,0.);
    float cellsRaw=normWorley(textureLod(noiseTex,cellCoord+vec3(.47,.19,.83),lodCell).g)*.64
      +normWorley(textureLod(noiseTex,cellCoord*1.9+vec3(.21,.73,.11),lodCell+1.).b)*.36;
    cells=mix(.52,cellsRaw,cellKeep);
  }
  float field=bank*.68+cells*.32;
  float mask=cloudCoverMask(field,bankedCloudCover(cover,bank),.24);
  float puffMod=mix(.62,.25+.75*smoothstep(.18,.85,cells),cellKeep);
  return mask*puffMod*ALTOCUMULUS_TAU*dens*(.48+.65*cover);
}

float evalAltostratusTau(vec3 ecef,float altKm,float fp,vec4 cfg,vec2 windDir){
  float cover=cfg.x;
  if(cover<=.004)return 0.;
  float dens=cfg.z,scl=max(cfg.w,.35);
  float drift=cloudTime*.030;
  vec3 p=windAlignedCoord(ecef,altKm,24.*scl,windDir,drift)+cloudSeed*1.9+vec3(4.1,2.7,0.);
  float lodS=log2(max(fp*VOLUME_TEXELS/(26.*scl),1.));
  float swell=normWorley(textureLod(noiseTex,p*vec3(.42,.55,.5)+vec3(.17,.61,.33),lodS).g);
  float lodF=log2(max(fp*VOLUME_TEXELS/(10.*scl),1.));
  float streak=normWorley(textureLod(noiseTex,p*vec3(.75,1.8,.7)+vec3(.53,.29,.19),lodF).g);
  float field=sat(swell*.68+streak*.32);
  float mask=cloudCoverMask(field,cover,.16);
  return mask*(.56+.44*swell)*ALTOSTRATUS_TAU*dens*.95;
}

/** Sun transmittance through the high ice shells above world point p. */
float highLayerShadow(vec3 p){
  if(cloudCs.x<=.004)return 1.;
  vec3 u=normalize(p-EARTH_CENTER);
  float sunElev=dot(u,sunDir);
  if(sunElev<=.01)return 1.;
  float alt=pointAltitudeKm(p);
  float slant=1./(.38+.62*sunElev);
  float vis=1.;
  if(cloudCs.x>.004&&alt<cloudCs.y-.05){
    float tHit=hitCloudShell(p,sunDir,cloudCs.y,1e6);
    if(tHit>0.){
      float tau=evalCirrostratusTau(pointEcef(p+sunDir*tHit),cloudCs.y,.25,cloudCs,cloudCsWind);
      vis*=exp(-tau*slant*.75);
    }
  }
  return vis;
}

/** Sun transmittance through the mid mixed shells (Ac/As) above world point p. */
float midLayerShadow(vec3 p){
  if(cloudAc.x<=.004&&cloudAs.x<=.004)return 1.;
  vec3 u=normalize(p-EARTH_CENTER);
  float sunElev=dot(u,sunDir);
  if(sunElev<=.01)return 1.;
  float alt=pointAltitudeKm(p);
  float slant=1./(.38+.62*sunElev);
  float vis=1.;
  if(cloudAc.x>.004&&alt<cloudAc.y-.05){
    float tHit=hitCloudShell(p,sunDir,cloudAc.y,1e6);
    if(tHit>0.){
      float tau=evalAltocumulusTau(pointEcef(p+sunDir*tHit),cloudAc.y,.22,cloudAc,cloudAcWind);
      vis*=exp(-tau*slant*.68);
    }
  }
  if(cloudAs.x>.004&&alt<cloudAs.y-.05){
    float tHit=hitCloudShell(p,sunDir,cloudAs.y,1e6);
    if(tHit>0.){
      float tau=evalAltostratusTau(pointEcef(p+sunDir*tHit),cloudAs.y,.25,cloudAs,cloudAsWind);
      vis*=exp(-tau*slant*.72);
    }
  }
  return vis;
}

vec4 shadeMidShell(vec3 ro,vec3 rd,float t,float altKm,float tau,float sunEdge,float asShare,bool orbitalMode){
  vec3 p=ro+rd*t;
  vec3 u=normalize(p-EARTH_CENTER);
  float cosInc=abs(dot(u,rd));
  float slant=1./(.44+.56*cosInc);
  float farAtten=orbitalMode?1.:(1.-smoothstep(165.,310.,t));
  float horizonSoft=smoothstep(.03,.15,cosInc)*farAtten;
  float effTau=tau*slant*horizonSoft;
  if(effTau<=.002)return vec4(0,0,0,1);

  float sunElev=mix(sunDir.y,dot(u,sunDir),smoothstep(18.,80.,t+cameraAltitudeKm));
  float sunLit=smoothstep(-.08,.16,sunElev);
  vec3 sunAtMid=cloudSunAtElev(altKm,sunElev);
  float highVis=highLayerShadow(p);
  float fromAbove=smoothstep(-.18,.18,dot(u,-rd));

  float mu=dot(rd,sunDir);
  float lowSun=1.-smoothstep(.08,.48,sunElev);
  float forwardLobe=hg(mu,.76)*(.035+.055*lowSun)*(1.-.65*fromAbove);
  float backLobe=.24+.18*max(mu,0.)+.32*sunEdge;
  float directGain=mix(.24+.62*sunEdge,.56+.62*sunEdge,fromAbove)*(1.-.38*asShare);
  float bellyShade=mix(exp(-tau*.42),mix(.78,1.,sunEdge),fromAbove);

  vec3 localAmbient=skyLight*mix(vec3(.46,.58,.86),vec3(.60,.66,.78),sunLit);
  vec3 spaceAmbient=mix(vec3(.004,.008,.018),skyLight*.38,smoothstep(-.10,.18,sunElev));
  vec3 fill=mix(localAmbient,spaceAmbient,orbitalMode?1.:smoothstep(12.,35.,cameraAltitudeKm));

  vec3 direct=sunAtMid*sunLit*highVis*(directGain*backLobe+forwardLobe)*bellyShade;
  vec3 ambient=fill*mix(.46+.24*bellyShade,.62+.32*bellyShade,fromAbove);
  vec3 moodTint=mix(vec3(1.),vec3(.86,.90,.98),asShare*.45*(1.-fromAbove*.5));
  vec3 lit=(direct+ambient)*moodTint;

  float transmit=exp(-effTau);
  return vec4(lit*(1.-transmit),transmit);
}

/** Evaluates all enabled mid mixed genera (Ac, As) at their own altitudes, depth-composited cleanly. */
vec4 evalMidLayer(vec3 ro,vec3 rd,float tEnd,float cone,bool orbitalMode,out float tMid){
  tMid=-1.;
  if(cloudAc.x<=.004&&cloudAs.x<=.004)return vec4(0,0,0,1);

  vec3 accRgb=vec3(0);
  float accA=1.;
  float wSum=0.,wT=0.;

  for(int k=0;k<2;k++){
    vec4 cfg=k==0?cloudAc:cloudAs;
    if(cfg.x<=.004)continue;
    vec2 windDir=k==0?cloudAcWind:cloudAsWind;
    float altKm=cfg.y;
    float t=hitCloudShell(ro,rd,altKm,tEnd);
    if(t<=0.)continue;
    float nearFade=smoothstep(.35,2.4,t);
    vec3 p=ro+rd*t;
    vec3 ecef=pointEcef(p);
    OrbitalWeather ow=sampleOrbitalWeather(ecef);
    vec4 modCfg=vec4(sat(cfg.x*ow.coverMod),cfg.yzw);
    vec3 qEcef=normalize(ecef+ow.swirlOffset);
    float fp=max(t*cone,.01);
    float tau=(k==0
      ?evalAltocumulusTau(qEcef,altKm,fp,modCfg,windDir)
      :evalAltostratusTau(qEcef,altKm,fp,modCfg,windDir))*nearFade;
    if(tau<=.002)continue;

    float sunEdge=.55;
    if(k==0&&tau>.03){
      float offsetKm=clamp(fp*10.,.45,6.);
      vec3 ecefSun=normalize(pointEcef(p+sunDir*offsetKm)+ow.swirlOffset);
      float tauSun=evalAltocumulusTau(ecefSun,altKm,fp,modCfg,windDir)*nearFade;
      sunEdge=sat(.55+(tau-tauSun)*1.35);
    }
    vec4 col=shadeMidShell(ro,rd,t,altKm,tau,sunEdge,k==1?1.:0.,orbitalMode);
    if(col.a<.999){
      accRgb+=accA*col.rgb;
      float opacity=accA*(1.-col.a);
      wSum+=opacity;
      wT+=opacity*t;
      accA*=col.a;
    }
  }
  if(wSum>1e-4)tMid=wT/wSum;
  return vec4(accRgb,accA);
}

// ---------------------------------------------------------------- low & vertical 3D volume layers (Cu, Sc, St, Ns, Cb)
struct LowBodySample{
  float density;
  float h;
  float rough;
  float darkness;
  float extScale;
  float iceTop;
  float detailScale;
  vec3 macroWarp;
};

/**
 * Evaluates all enabled Low & Vertical genera (Cu, Sc, St, Ns, Cb) at world point p in one unified pass.
 * Each genus respects its own base altitude, thickness, coverage, density, scale, and wind direction.
 */
LowBodySample cloudBody(vec3 p,vec3 ecefHere,float altKm,float footprint,OrbitalWeather ow){
  LowBodySample s;
  s.density=0.;s.h=0.;s.rough=1.;s.darkness=.25;s.extScale=1.;s.iceTop=0.;s.detailScale=1.;s.macroWarp=vec3(0);
  if(altKm<cloudBase-.25||altKm>cloudTop+.05)return s;

  vec3 qEcef=normalize(ecefHere+ow.swirlOffset);
  float lodMacro=log2(max(footprint*VOLUME_TEXELS/60.,1.));
  vec4 macroA=textureLod(noiseTex,qEcef*92.+cloudSeed*.71,lodMacro);
  vec4 macroB=textureLod(noiseTex,CLOUD_ROT3*(qEcef*165.+vec3(.31,.67,.19))+cloudSeed*.43,lodMacro);
  float nA=normWorley(macroA.g);
  float nB=normWorley(macroB.g);
  float nBb=normWorley(macroB.b);
  s.macroWarp=isotropicWarp(nA,nB,nBb);

  float ridge;
  float clearance=cloudClearance(p,altKm,footprint,ridge);
  // Smooth, wide terrain feathering prevents hard vertical cloud edges against mountain peaks.
  float wall=smoothstep(-.05,CLOUD_WALL_CLEARANCE_KM*(.7+.6*nB),clearance);
  if(wall<=.002)return s;

  float cellResolve=1.-smoothstep(.12,.68,footprint);
  float macroBody=sat(nA*.52+nB*.30+nBb*.18);
  float humid=cloudHumidity();
  float driftBase=cloudTime*.030;

  float bestD=0.;
  float sumD=0.;
  float sumH=0.,sumRough=0.,sumDark=0.,sumExt=0.,sumIce=0.,sumScale=0.;

  // 1. Cumulus (Cu): crisp flat condensation base, sunlit cauliflower domes, clean sky gaps.
  if(cloudCu.x>.004&&altKm>=cloudCu.y-.08&&altKm<=cloudCu.y+cloudCu.z+.05){
    float cov=sat(cloudCu.x*ow.coverMod);
    float h=(altKm-cloudCu.y)/max(cloudCu.z,.2);
    float baseLift=ridge*CLOUD_RIDGE_LIFT*.25+(nBb-.5)*.04;
    float base=max(.04+baseLift,0.);
    float puffTop=mix(.46,1.,sat((nA*.55+nB*.45-.22)/.58)*(.55+.45*cov));
    float grad=smoothstep(base,base+.08,h)*(1.-smoothstep(puffTop*.42,puffTop,h))*wall;
    if(grad>.002){
      float scl=max(cloudCuGeom.x,.35);
      vec2 wDir=cloudCuGeom.yz;
      float field=macroBody;
      if(cellResolve>.01){
        float shear=h*CLOUD_WIND_SHEAR_KM;
        vec3 cA=windAlignedCoord(qEcef,altKm+cloudEvolve,CLOUD_SHAPE_KM*scl,wDir,driftBase+shear);
        cA.xy*=vec2(.72,1.08);
        cA+=s.macroWarp*.35;
        float lodA=log2(max(footprint*VOLUME_TEXELS/(CLOUD_SHAPE_KM*scl),1.));
        vec4 sA=textureLod(noiseTex,cA,lodA);
        float cells=normWorley(sA.g*.625+sA.b*.25+sA.a*.125)*.66+nB*.34;
        float lobes=cloudStructure(sA.r)*.66+nA*.34;
        field=mix(macroBody,sat(lobes*.50+cells*.50),cellResolve);
      }
      float mask=cloudCoverMask(field,bankedCloudCover(cov,macroBody),.2);
      float d=sat(mask*(.55+.55*field))*grad;
      if(d>.002){
        bestD=max(bestD,d);
        sumD+=d;sumH+=d*h;sumRough+=d*1.0;sumDark+=d*.26;sumExt+=d*cloudCu.w;sumScale+=d*scl;
      }
    }
  }

  // 2. Stratocumulus (Sc): lumpy wind-aligned rolls and broad banks with narrow sky breaks.
  if(cloudSc.x>.004&&altKm>=cloudSc.y-.08&&altKm<=cloudSc.y+cloudSc.z+.05){
    float cov=sat(cloudSc.x*ow.coverMod);
    float h=(altKm-cloudSc.y)/max(cloudSc.z,.2);
    float base=max(.04+(nBb-.5)*.05+ridge*CLOUD_RIDGE_LIFT*.25,0.);
    float scTop=mix(.62,.96,nB*.6+nA*.4);
    float grad=smoothstep(base,base+.12,h)*(1.-smoothstep(scTop*.50,scTop,h))*wall;
    if(grad>.002){
      float scl=max(cloudScGeom.x,.35);
      vec2 wDir=cloudScGeom.yz;
      float field=macroBody;
      if(cellResolve>.01){
        vec3 cA=windAlignedCoord(qEcef,altKm+cloudEvolve*.8,12.*scl,wDir,driftBase)*vec3(.65,1.35,1.)+s.macroWarp*.20;
        float lodA=log2(max(footprint*VOLUME_TEXELS/(12.*scl),1.));
        float rA=normWorley(textureLod(noiseTex,cA,lodA).g);
        field=mix(macroBody,sat(rA*.66+macroBody*.34),cellResolve);
      }
      float mask=cloudCoverMask(field,cov,.16);
      float d=sat(mask*(.52+.52*field))*grad;
      if(d>.002){
        bestD=max(bestD,d);
        sumD+=d;sumH+=d*h;sumRough+=d*.62;sumDark+=d*.44;sumExt+=d*cloudSc.w*.92;sumScale+=d*scl;
      }
    }
  }

  // 3. Stratus (St): smooth, flat, soft low grey deck (no cauliflower towers, no speckle).
  if(cloudSt.x>.004&&altKm>=cloudSt.y-.08&&altKm<=cloudSt.y+cloudSt.z+.05){
    float cov=sat(cloudSt.x*ow.coverMod);
    float h=(altKm-cloudSt.y)/max(cloudSt.z,.2);
    float base=max(.04+(nA-.5)*.04,0.);
    float grad=smoothstep(base,base+.16,h)*(1.-smoothstep(.58,.96,h))*wall;
    if(grad>.002){
      float scl=max(cloudStGeom.x,.35);
      vec2 wDir=cloudStGeom.yz;
      vec3 cS=windAlignedCoord(qEcef,altKm,26.*scl,wDir,driftBase*.85)+s.macroWarp*.12;
      float lodS=log2(max(footprint*VOLUME_TEXELS/(26.*scl),1.));
      float swell=sat((textureLod(noiseTex,cS,lodS).r-.39)/.50)*.70+macroBody*.30;
      float mask=cloudCoverMask(swell,cov,.16);
      float d=sat(mask*(.55+.35*swell))*grad*.82;
      if(d>.002){
        bestD=max(bestD,d);
        sumD+=d;sumH+=d*h;sumRough+=d*.12;sumDark+=d*.54;sumExt+=d*cloudSt.w*.68;sumScale+=d*scl;
      }
    }
  }

  // 4. Nimbostratus (Ns): thick, dark brooding rain deck with sagging virga curtains and deep shade.
  if(cloudNs.x>.004&&altKm>=cloudNs.y-.22&&altKm<=cloudNs.y+cloudNs.z+.05){
    float cov=sat(cloudNs.x*ow.coverMod);
    float h=(altKm-cloudNs.y)/max(cloudNs.z,.3);
    float scl=max(cloudNsGeom.x,.35);
    vec2 wDir=cloudNsGeom.yz;
    vec3 cN=windAlignedCoord(qEcef,altKm,22.*scl,wDir,driftBase)+s.macroWarp*.14;
    float lodN=log2(max(footprint*VOLUME_TEXELS/(22.*scl),1.));
    float deck=sat((textureLod(noiseTex,cN,lodN).r-.39)/.50)*.65+macroBody*.35;
    float virga=0.;
    if(h<.14&&footprint<.06){
      float vLod=log2(max(footprint*VOLUME_TEXELS/CLOUD_VIRGA_KM,1.));
      float vTex=textureLod(noiseTex,sphereCloudCoord(qEcef,altKm*.18,CLOUD_VIRGA_KM),vLod).g;
      virga=smoothstep(.54,.86,vTex)*.45;
    }
    float lower=max(.04-virga*.10,-.07);
    float grad=smoothstep(lower,lower+.16+.10*virga,h)*(1.-smoothstep(.60,.97,h))*wall;
    if(grad>.002){
      float mask=cloudCoverMask(deck,cov,.16);
      float d=sat(mask*(.60+.40*deck))*grad;
      if(d>.002){
        bestD=max(bestD,d);
        sumD+=d;sumH+=d*sat(h);sumRough+=d*.22;sumDark+=d*.88;sumExt+=d*cloudNs.w*1.05;sumScale+=d*scl;
      }
    }
  }

  // 5. Cumulonimbus (Cb): massive towering storm cores with dark rain bases and wide downwind glaciated anvil.
  if(cloudCb.x>.004&&altKm>=cloudCb.y-.22&&altKm<=cloudCb.y+cloudCb.z+.05){
    float cov=sat(cloudCb.x*ow.coverMod);
    float h=(altKm-cloudCb.y)/max(cloudCb.z,.5);
    float scl=max(cloudCbGeom.x,.35);
    vec2 wDir=cloudCbGeom.yz;
    float towerShear=h*1.35;
    vec3 cCore=windAlignedCoord(qEcef,altKm*.35+cloudEvolve,15.*scl,wDir,driftBase+towerShear)+s.macroWarp*.22;
    float lodC=log2(max(footprint*VOLUME_TEXELS/(15.*scl),1.));
    vec4 sC=textureLod(noiseTex,cCore,lodC);
    float coreField=sat(normWorley(sC.g*.625+sC.b*.25+sC.a*.125)*.55+sat((sC.r-.42)/.54)*.45);
    float virga=0.;
    if(h<.10&&footprint<.06){
      float vLod=log2(max(footprint*VOLUME_TEXELS/CLOUD_VIRGA_KM,1.));
      virga=smoothstep(.56,.88,textureLod(noiseTex,sphereCloudCoord(qEcef,altKm*.15,CLOUD_VIRGA_KM),vLod).g)*.42;
    }
    float lower=max(.03-virga*.06,-.03);
    float towerGrad=smoothstep(lower,lower+.08+.04*virga,h)*(1.-smoothstep(.74,.92,h))*wall;
    float towerMask=cloudCoverMask(coreField,cov,.19);
    float towerD=sat(towerMask*(.62+.46*coreField))*towerGrad;

    float anvilD=0.;
    float icePart=0.;
    float anvilSlab=smoothstep(CLOUD_ANVIL_FROM-.04,CLOUD_ANVIL_FROM+.06,h)*(1.-smoothstep(CLOUD_ANVIL_TO-.08,CLOUD_ANVIL_TO,h));
    if(anvilSlab>.002){
      float anvilShear=towerShear+max(h-CLOUD_ANVIL_FROM+.06,0.)*CLOUD_ANVIL_SHEAR_KM;
      vec3 cAnv=windAlignedCoord(qEcef,altKm*.25,22.*scl,wDir,driftBase+anvilShear)*vec3(.48,1.15,1.)+s.macroWarp*.12;
      float lodAnv=log2(max(footprint*VOLUME_TEXELS/(22.*scl),1.));
      float anvNoise=sat((textureLod(noiseTex,cAnv,lodAnv).r-.32)/.52)*.62+coreField*.38;
      float anvilCover=sat(cov*1.45+.14*smoothstep(.05,.25,cov));
      float anvMask=cloudCoverMask(anvNoise,anvilCover,.16);
      anvilD=anvilSlab*anvMask*(.60+.40*anvNoise)*.92;
      icePart=smoothstep(CLOUD_ANVIL_FROM,CLOUD_ANVIL_FROM+.10,h);
    }

    float d=max(towerD,anvilD);
    if(d>.002){
      float cbRough=mix(.68,.18,icePart);
      bestD=max(bestD,d);
      sumD+=d;sumH+=d*sat(h);sumRough+=d*cbRough;sumDark+=d*mix(.90,.20,icePart);
      sumExt+=d*cloudCb.w*mix(1.08,.74,icePart);sumIce+=d*icePart;sumScale+=d*scl;
    }
  }

  if(sumD<=.002)return s;
  float inv=1./sumD;
  s.density=sat(bestD);
  s.h=sumH*inv;
  s.rough=sumRough*inv;
  s.darkness=sumDark*inv;
  s.extScale=sumExt*inv;
  s.iceTop=sumIce*inv;
  s.detailScale=sumScale*inv;
  return s;
}

// Match the optical shape along the camera and sun rays at the scale of a billow.
float cloudBillow(vec4 noiseSample){
  float field=dot(noiseSample.gba,vec3(.72,.20,.08));
  return clamp(.53+(field-.48)*1.91,.08,.88);
}
float billowCarve(float billow,float upper,float rough){
  return (1.-billow)*mix(.35,.57,upper)*rough;
}

/**
 * Multi-scale 3D billowing & turbulent detail with footprint-driven distance merging:
 * carves bold sunlit cauliflower turrets on Cu/Cb, chunky rolls on Sc, and keeps St/Ns silky and speckle-free.
 */
float cloudDetail(vec3 p,vec3 ecefHere,float altKm,LowBodySample body,float footprint,OrbitalWeather ow,out float cavity){
  float rough=body.rough;
  float scl=body.detailScale;
  float upper=smoothstep(.04,.30,body.h);
  float billowKeep=1.-smoothstep(CLOUD_BILLOW_FADE_NEAR,CLOUD_BILLOW_FADE_FAR,footprint);

  vec3 warpedEcef=normalize(ecefHere+ow.swirlOffset);
  float billow=.56;
  vec3 bGba=vec3(.50);
  if(billowKeep>.01&&rough>.06){
    vec3 bCoord=CLOUD_ROT3*sphereCloudCoord(warpedEcef,altKm-body.h*.24+cloudEvolve*2.4,CLOUD_BILLOW_KM*scl)+body.macroWarp*1.05;
    float bLod=log2(max(footprint*VOLUME_TEXELS/(CLOUD_BILLOW_KM*scl),1.));
    vec4 b=textureLod(noiseTex,bCoord+voxelDither*(.55/VOLUME_TEXELS),bLod);
    billow=mix(.56,cloudBillow(b),billowKeep);
    bGba=vec3(normWorley(b.g),normWorley(b.b),normWorley(b.a));
  }
  float carve=billowCarve(billow,upper,rough);
  cavity=mix(.48,billow,(.45+.55*upper)*rough);
  float d=sat(remap(body.density,carve,1.,0.,1.));
  if(d<=0.)return 0.;

  float wispKeep=1.-smoothstep(CLOUD_WISP_FADE_NEAR,CLOUD_WISP_FADE_FAR,footprint);
  float wispCutWeight=mix(.14,.23,upper)*rough;
  float wisp=.54;
  vec3 wGba=vec3(.50);
  if(wispKeep>.01&&rough>.08){
    vec3 wCoord=sphereCloudCoord(warpedEcef,altKm+cloudEvolve*5.0,CLOUD_WISP_KM*scl)+isotropicWarp(bGba.x,bGba.y,bGba.z)*.32;
    float wLod=log2(max(footprint*VOLUME_TEXELS/(CLOUD_WISP_KM*scl),1.));
    vec4 wTex=textureLod(noiseTex,wCoord+voxelDither*(.55/VOLUME_TEXELS),wLod);
    wisp=mix(.54,normWorley(wTex.g*.72+wTex.b*.28),wispKeep);
    wGba=vec3(normWorley(wTex.g),normWorley(wTex.b),normWorley(wTex.a));
  }
  float wispCut=(1.-wisp)*wispCutWeight;
  d=sat(remap(d,wispCut,1.,0.,1.));
  if(d<=0.)return 0.;
  cavity=sat(cavity+(wisp-.54)*.40*(.45+.55*upper)*rough);

  float finest=1.-smoothstep(CLOUD_MICRO_FADE_NEAR,CLOUD_MICRO_FADE_FAR,footprint);
  if(finest>.01&&rough>.12&&length(p.xz)<LOCAL_PATCH_LIMIT_KM){
    vec3 mCoord=CLOUD_ROT3*localFineCoord(p,CLOUD_MICRO_KM)+isotropicWarp(wGba.x,wGba.y,wGba.z)*.16+vec3(.37,.11,.61);
    float mLod=log2(max(footprint*VOLUME_TEXELS/CLOUD_MICRO_KM,1.));
    vec4 m=textureLod(noiseTex,mCoord+voxelDither*(.45/VOLUME_TEXELS),mLod);
    float micro=m.g*.6+m.b*.4;
    float rimBand=smoothstep(.02,.24,d)*(1.-smoothstep(.26,.68,d));
    float bite=(.55+.35*upper)*rough*finest;
    d-=CLOUD_EDGE_ERODE*bite*rimBand*sat((.56-micro)*2.2);
    cavity=sat(cavity+(micro-.5)*.38*finest*rough);
    if(d<=0.)return 0.;
  }
  return sat(pow(d,1.15+.45*rough)*mix(1.22,1.12,rough));
}

/**
 * Optical depth toward the sun through the low/vertical volume.
 * Geometric steps share a cloudBody call site to keep shader link time down.
 */
float sunOpticalDepth(vec3 p,float jitter,float distKm,int steps,OrbitalWeather ow){
  float depth=0.,len=.11*(.78+.44*jitter);
  vec3 q=p;
  for(int i=0;i<CLOUD_SUN_STEPS;i++){
    if(i>=steps)break;
    q+=sunDir*len;
    float qAlt=pointAltitudeKm(q);
    if(qAlt>cloudTop+.05)break;
    vec3 qEcef=pointEcef(q);
    float sampleFp=i==0?len*.66:len*1.25;
    LowBodySample body=cloudBody(q,qEcef,qAlt,sampleFp,ow);
    if(body.density>0.){
      float carve=.18*body.rough;
      if(i==0&&steps>1&&distKm<22.&&body.rough>.22){
        float scl=body.detailScale;
        vec3 bCoord=CLOUD_ROT3*sphereCloudCoord(normalize(qEcef+ow.swirlOffset),qAlt-body.h*.24+cloudEvolve*2.4,CLOUD_BILLOW_KM*scl)+body.macroWarp*1.05;
        vec4 b=textureLod(noiseTex,bCoord,log2(max(len*VOLUME_TEXELS/(CLOUD_BILLOW_KM*scl),1.)));
        carve=billowCarve(cloudBillow(b),smoothstep(.04,.30,body.h),body.rough);
      }
      float ext=CLOUD_EXTINCTION*body.extScale*1.48;
      depth+=pow(sat(remap(body.density,carve,1.,0.,1.)),1.12)*len*ext*(i==0?1.45:1.95);
      if(depth>CLOUD_SUN_DEPTH_CAP)break;
    }
    len*=2.75;
  }
  return depth;
}

vec3 overcastSky(float cover);

/**
 * Volumetric raymarch of all enabled Low & Vertical cloud layers (Cu, Sc, St, Ns, Cb).
 * Energy-conserving 4-order Mie-to-isotropic multiple scattering, cool blue-slate bases, warm sunlit tops.
 */
vec4 traceLowClouds(vec3 ro,vec3 rd,float tEnd,float jitter,float stepScale,float cone,bool orbitalMode,out float depth){
  depth=tEnd;
  if(cloudTop<=cloudBase+.01)return vec4(0,0,0,1);

  vec2 topHit=sphereHit(ro,rd,EARTH_CENTER,EARTH_RADIUS+cloudTop);
  if(topHit.y<=0.)return vec4(0,0,0,1);
  float t0=max(topHit.x,0.);
  float t1=min(topHit.y,tEnd);
  if(!orbitalMode)t1=min(t1,CLOUD_FAR_KM);

  float shellBottom=max(cloudBase-.22,0.);
  vec2 baseHit=sphereHit(ro,rd,EARTH_CENTER,EARTH_RADIUS+shellBottom);
  float eyeAlt=pointAltitudeKm(ro);
  if(eyeAlt<shellBottom){
    if(baseHit.y<=0.)return vec4(0,0,0,1);
    t0=max(t0,baseHit.y);
  }else if(baseHit.x>t0&&baseHit.x<t1){
    t1=baseHit.x;
  }
  if(t1<=t0)return vec4(0,0,0,1);

  float mu=dot(rd,sunDir);
  float humid=cloudHumidity();
  float phase0=.16+.34*hg(mu,.72)+.05*hg(mu,.90)+.15*hg(mu,-.28)+humid*.05*hg(mu,.80);
  float phase1=.25+.22*hg(mu,.40);
  float phase2=.24+.06*mu;
  float phase3=.095;
  float backlit=smoothstep(.06,.94,mu);

  float orbitFactor=orbitalMode?1.:smoothstep(20.,60.,cameraAltitudeKm);
  float shellSpan=t1-t0;
  float orbitStep=max(shellSpan/9.,.14);

  vec3 slate=mix(skyLight,overcastSky(1.),.48)*vec3(.78,.93,1.18);
  float nearWater=1.-smoothstep(.2,1.6,cloudBase-waterLevel);
  vec3 groundLight=bounce*mix(vec3(1),vec3(.78,.94,1.16),.72*nearWater);

  float transmittance=1.;
  vec3 light=vec3(0);
  float weight=0.,weightedT=0.;

  bool fastRefl=stepScale>1.35;
  // Limit undersampling of backlit edges. Cover at least a full layer even
  // when the sun is low and the ray crosses the shell at a shallow angle.
  float stepCap=fastRefl||orbitalMode?1e6:max(.115,shellSpan/float(CLOUD_MAX_STEPS));
  float initBase=min(cloudStep(t0,stepScale),stepCap);
  float initStep=orbitalMode?min(initBase,orbitStep):mix(initBase,min(initBase,orbitStep),orbitFactor);
  // At grazing angles a growing empty step can jump over a whole turret.
  float emptyStride=mix(fastRefl?CLOUD_EMPTY_STRIDE:2.1,1.2,orbitFactor);
  // Use one full low-discrepancy cycle per pixel, independent of the sub-voxel shift.
  float startJitter=fastRefl?jitter:fract(voxelDither.x+.5-blueSequence.x+sequence);
  float t=t0+initStep*emptyStride*startJitter;

  float lastWeatherT=-1e9;
  OrbitalWeather cachedOw;
  cachedOw.coverMod=1.;
  cachedOw.swirlOffset=vec3(0);
  float cachedMidShadow=1.;
  float cachedMidT=-1e9;
  float lastTau=1.5;

  int maxSteps=fastRefl?18:CLOUD_MAX_STEPS;
  int sunSteps=fastRefl?1:CLOUD_SUN_STEPS;

  for(int i=0;i<CLOUD_MAX_STEPS;i++){
    if(i>=maxSteps||t>=t1)break;
    float baseDs=min(cloudStep(t,stepScale),stepCap);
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
    if(cameraAltitudeKm>20.&&t-lastWeatherT>max(shellSpan*.4,18.)){
      cachedOw=sampleOrbitalWeather(ecefHere);
      lastWeatherT=t;
    }

    float fp=max(t*cone,fastRefl?.045:ds*.043);
    LowBodySample body=cloudBody(p,ecefHere,altKm,fp,cachedOw);
    if(body.density<=0.){
      t+=ds*emptyStride;
      continue;
    }

    // Sample thin, backlit borders more closely than dense interiors.
    if(!fastRefl&&!orbitalMode&&body.density<.45)ds*=.64;
    float cavity;
    float d=cloudDetail(p,ecefHere,altKm,body,fp,cachedOw,cavity);
    if(d>.002){
      float h=body.h;
      float under=1.-smoothstep(0.,.28,h);
      float farFade=orbitalMode?1.:(1.-smoothstep(CLOUD_FAR_KM*.38,CLOUD_FAR_KM*.78,t));
      float hazeMask=orbitalMode?1.:smoothstep(CLOUD_HAZED_OUT,.50,seen);
      float dark=body.darkness;
      float extScale=mix(1.,.26,orbitFactor);
      float sigma=d*CLOUD_EXTINCTION*body.extScale*extScale*hazeMask*farFade*(1.+.28*dark*under);

      if(!fastRefl&&(cloudAc.x>.004||cloudAs.x>.004)&&t<95.&&(t-cachedMidT>max(16.,t*.20))){
        cachedMidShadow=midLayerShadow(p);
        cachedMidT=t;
      }

      float tau=transmittance>.24?sunOpticalDepth(p,fract(lightJitter+float(i)*.618),t,sunSteps,cachedOw)*.70:lastTau;
      lastTau=tau;
      // Include extinction inside this step, before the first light sample.
      tau+=min(sigma*.05,2.);
      float sunElev=mix(sunDir.y,dot(u,sunDir),smoothstep(18.,80.,t+cameraAltitudeKm));
      float lowSun=1.-smoothstep(.08,.50,sunElev);
      vec3 localSun=cloudSunAtElev(altKm,sunElev)*cachedMidShadow;
      vec3 topSun=localSun*mix(vec3(1.),vec3(1.06,1.01,.93),lowSun*smoothstep(.25,.85,h));
      vec3 liningColour=localSun*mix(vec3(1),vec3(1.14,.88,.64),lowSun);
      float liningPhase=hg(mu,.88)*(.008+.025*lowSun);

      float open=sat(h*1.18);
      float powder=mix(1.,sat(1.-exp(-d*4.8)),.68*(1.-.48*backlit)*(1.-.65*orbitFactor)*(.35+.65*body.rough));
      float single=phase0*exp(-tau)*powder;
      float multiple=phase1*exp(-tau*.38)+phase2*exp(-tau*.13)+phase3*exp(-tau*.038);

      vec3 multiNeutral=vec3(dot(localSun,vec3(.2126,.7152,.0722)));
      vec3 multipleColour=mix(localSun,multiNeutral*mix(vec3(.88,.94,1.08),vec3(.94,.98,1.08),body.iceTop),.46);
      float baseShade=1.-under*(.54+.34*dark);

      float dayFactor=smoothstep(-.10,.18,sunElev);
      vec3 localSky=mix(skyLight*vec3(.88,.96,1.14),mix(vec3(.004,.008,.018),skyLight*.44,dayFactor),orbitFactor);
      float skyOcc=exp(-d*(1.-h)*1.05)*(.58+.42*cavity);
      vec3 fill=localSky*(.05+.12*h+(.18+.42*h)*open)*skyOcc+groundLight*(.15+.18*(1.-h))*(1.-orbitFactor*.75);
      float shoulder=mix(.94,.48+.24*open,backlit);

      float billowKeep=1.-smoothstep(CLOUD_BILLOW_FADE_NEAR,CLOUD_BILLOW_FADE_FAR,fp);
      float cavityContrast=sat((cavity-.5)*1.45+.5);
      float lobe=mix(1.,.66+.68*cavityContrast,body.rough*billowKeep);

      vec3 coolFill=slate*under*(.13+.15*dark)*(1.-orbitFactor*.7);
      float rim=smoothstep(.02,.24,d)*(1.-smoothstep(.24,.74,d));
      vec3 lining=liningColour*liningPhase*rim*exp(-tau*.55)*(1.-orbitFactor*.65)*smoothstep(.35,.85,body.rough);

      float selfShade=mix(.52,1.,smoothstep(.0,.68,h))*(1.-.24*under);
      vec3 atmoRad=((topSun*single+multipleColour*multiple*baseShade)*selfShade+fill+coolFill)*shoulder*lobe+lining;
      float orbitNdl=max(dot(u,sunDir),0.);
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
 * Evaluates and depth-sorts all three spherical cloud altitude bands (low/vertical, mid, high)
 * into premultiplied hazed radiance (rgb) and combined transmittance (a).
 */
vec4 evaluateAllClouds(
  vec3 ro,vec3 rd,float tEnd,vec3 air,float jitter,float stepScale,float cone,
  bool applyHaze,bool orbitalMode,out float sunSeen
){
  sunSeen=1.;
  if(cloudGlobalCover<=.004)return vec4(0,0,0,1);

  bool belowLow=pointAltitudeKm(ro)<cloudBase;
  float tLow=tEnd;
  vec4 lowCol=traceLowClouds(ro,rd,tEnd,jitter,stepScale,cone,orbitalMode,tLow);
  float tMid=-1.;
  vec4 midCol=(belowLow&&lowCol.a<=CLOUD_OPAQUE)?vec4(0,0,0,1):evalMidLayer(ro,rd,tEnd,cone,orbitalMode,tMid);
  float tHigh=-1.,highSun=1.;
  vec4 highCol=(belowLow&&lowCol.a*midCol.a<=CLOUD_OPAQUE)?vec4(0,0,0,1):evalHighLayer(ro,rd,tEnd,cone,orbitalMode,tHigh,highSun);

  float totalTrans=lowCol.a*midCol.a*highCol.a;
  sunSeen=lowCol.a*midCol.a*highSun;
  if(totalTrans>.999)return vec4(0,0,0,1);

  vec4 c0=lowCol,c1=midCol,c2=highCol;
  float d0=lowCol.a<.999?tLow:-1.;
  float d1=midCol.a<.999?tMid:-1.;
  float d2=highCol.a<.999?tHigh:-1.;
  if(d0<d1){vec4 tc=c0;c0=c1;c1=tc;float td=d0;d0=d1;d1=td;}
  if(d1<d2){vec4 tc=c1;c1=c2;c2=tc;float td=d1;d1=d2;d2=td;}
  if(d0<d1){vec4 tc=c0;c0=c1;c1=tc;float td=d0;d0=d1;d1=td;}

  // Composite back-to-front (d0 >= d1 >= d2) and apply aerial perspective once at the opacity-weighted depth.
  vec3 light=vec3(0);
  float wSum=0.,wDepth=0.,remA=1.;
  if(d2>0.&&c2.a<.999){float op=remA*(1.-c2.a);wSum+=op;wDepth+=op*d2;remA*=c2.a;}
  if(d1>0.&&c1.a<.999){float op=remA*(1.-c1.a);wSum+=op;wDepth+=op*d1;remA*=c1.a;}
  if(d0>0.&&c0.a<.999){float op=remA*(1.-c0.a);wSum+=op;wDepth+=op*d0;remA*=c0.a;}

  if(d0>0.&&c0.a<.999)light=light*c0.a+c0.rgb;
  if(d1>0.&&c1.a<.999)light=light*c1.a+c1.rgb;
  if(d2>0.&&c2.a<.999)light=light*c2.a+c2.rgb;

  vec4 combined=vec4(light,totalTrans);
  if(!applyHaze||wSum<=1e-4)return combined;
  return vec4(hazedVolume(combined,ro,rd,wDepth/wSum,air),totalTrans);
}

/**
 * Water-reflection cloud helper preserving traceClouds signature so water.ts stays untouched
 * while still reflecting all three cloud bands accurately.
 */
vec4 traceClouds(vec3 ro,vec3 rd,float tEnd,float jitter,float stepScale,float cone,out float depth){
  float tLow=tEnd;
  vec4 low=traceLowClouds(ro,rd,tEnd,jitter,stepScale,cone,false,tLow);
  float reflCone=max(cone*2.5,.012);
  float tMid=-1.;
  vec4 mid=low.a<=.08?vec4(0,0,0,1):evalMidLayer(ro,rd,tEnd,reflCone,false,tMid);
  float tHigh=-1.,highSun=1.;
  vec4 high=low.a*mid.a<=.08?vec4(0,0,0,1):evalHighLayer(ro,rd,tEnd,reflCone,false,tHigh,highSun);
  vec3 rgb=low.rgb+low.a*(mid.rgb+mid.a*high.rgb);
  float a=low.a*mid.a*high.a;
  float wLow=1.-low.a,wMid=low.a*(1.-mid.a),wHigh=low.a*mid.a*(1.-high.a);
  float wSum=wLow+wMid+wHigh;
  depth=wSum>1e-4?(wLow*tLow+wMid*max(tMid,0.)+wHigh*max(tHigh,0.))/wSum:tEnd;
  return vec4(rgb,a);
}
`;
