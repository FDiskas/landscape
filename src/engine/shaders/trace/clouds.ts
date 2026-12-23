import { CLOUD_MARCH } from "./cloudMarch";
import { WEATHER_FRONTS } from "./weatherFronts";
import { WEATHER_REGIONS } from "./weatherRegions";

/**
 * Local 10-layer spherical cloud renderer:
 * - High ice shells (Cirrus, Cirrocumulus, Cirrostratus) at 6–13 km ASL
 * - Mid mixed shells (Altocumulus, Altostratus) at 2–6.5 km ASL
 * - Low & vertical 3D volumetric raymarch (Cumulus, Stratocumulus, Stratus, Nimbostratus, Cumulonimbus)
 * One single source of truth for Auto and Manual modes, depth-sorted from the surface to high flight.
 */
export const CLOUDS = /* glsl */ `
${WEATHER_REGIONS}
${WEATHER_FRONTS}
// ---------------------------------------------------------------- clouds
/** What the planet's weather adds to the clouds of the ray being drawn. */
float cloudFront=0.;
/** Distance (km) at which the thin layers fade into the air. From high up they show farther. */
float layerDistance(float t){return t-1.6*max(cameraAltitudeKm-10.,0.);}
/** Share of a thin layer that the planet's weather leaves in place. */
float frontShare(){return cloudFront==0.?1.:2.*smoothstep(-2.6,2.6,cloudFront);}

/** World-fixed ECEF coordinate rotated into a layer's wind frame at the place of the weather (x = along wind, y = across wind, z = radial). */
vec3 windAlignedCoord(vec3 ecef,float altKm,float tileKm,vec2 windDir,float driftKm){
  vec3 windEcef=windDir.x*cloudEast+windDir.y*cloudNorth;
  vec3 crossEcef=-windDir.y*cloudEast+windDir.x*cloudNorth;
  vec3 drifted=normalize(ecef-windEcef*(driftKm/EARTH_RADIUS));
  float scale=(EARTH_RADIUS+altKm)/tileKm;
  return vec3(dot(drifted,windEcef),dot(drifted,crossEcef),dot(drifted,cloudUp))*scale;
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
  float edge=mix(.96,.10,pow(cover,.97));
  float mask=smoothstep(edge-feather,edge+feather,field);
  float onset=smoothstep(.004,.07,cover);
  return mix(mask*onset,1.,smoothstep(.93,1.,cover));
}

// The red channel is Perlin remapped above the Worley floor (mean ~.76).
// Centre it before combining with the much darker cellular channels.
float cloudStructure(float r){return sat((r-.574)*2.4);}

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

vec4 shadeHighShell(vec3 ro,vec3 rd,float t,float altKm,float tau,float csWeight,out float sunSeen){
  sunSeen=1.;
  vec3 p=ro+rd*t;
  vec3 u=normalize(p-EARTH_CENTER);
  float cosInc=abs(dot(u,rd));
  float slant=1./(.42+.58*cosInc);
  float farAtten=(1.-smoothstep(155.,295.,layerDistance(t)));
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
  vec3 fill=mix(localAmbient,spaceAmbient,smoothstep(12.,35.,cameraAltitudeKm));

  vec3 haloCol=vec3(0);
  if(csWeight>.02){
    vec3 haloRing=vec3(
      exp(-pow((a-.0685)/.009,2.)),
      exp(-pow((a-.0728)/.011,2.)),
      exp(-pow((a-.0775)/.013,2.))
    )*sunLit*csWeight;
    haloCol=highSun*haloRing*.26;
  }

  float iceGain=mix(ICE_SCATTER,1.55,smoothstep(15.,60.,cameraAltitudeKm));
  vec3 lit=(beam+fill*.52+haloCol)*iceGain;
  float transmit=exp(-effTau);
  sunSeen=exp(-SUN_DISC_EXTINCTION*effTau);
  return vec4(lit*(1.-transmit),transmit);
}

/** Evaluates all enabled high ice genera (Ci, Cc, Cs) at their own altitudes, depth-composited cleanly. */
vec4 evalHighLayer(vec3 ro,vec3 rd,float tEnd,float cone,out float tHigh,out float sunSeen){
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
    float fp=max(t*cone,.012);
    float tau=k==0
      ?evalCirrusTau(ecef,altKm,fp,cfg,windDir)
      :(k==1?evalCirrocumulusTau(ecef,altKm,fp,cfg,windDir)
            :evalCirrostratusTau(ecef,altKm,fp,cfg,windDir));
    tau*=nearFade*frontShare()*regionalShell(ecef,fp);
    if(tau<=.001)continue;
    float csW=k==2?sat(tau/(CIRROSTRATUS_TAU*.65)):0.;
    float layerSun;
    vec4 col=shadeHighShell(ro,rd,t,altKm,tau,csW,layerSun);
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
  float bank=cloudStructure(textureLod(noiseTex,p*vec3(.36,.44,.5)+vec3(.13,.61,.41),log2(max(fp*VOLUME_TEXELS/(32.*scl),1.))).r);
  float cellKeep=1.-smoothstep(.05,.24,fp);
  float puff=.5,crumb=.5;
  if(cellKeep>.01){
    // Rows of round puffs lie across the wind, each a few hundred metres wide.
    vec2 bend=vec2(bank-.5,textureLod(noiseTex,p*.62+vec3(.27,.51,.13),0.).g-.48);
    vec3 row=vec3(p.xy*vec2(3.7,2.7)+bend*vec2(.5,.34),p.z);
    float lod=log2(max(fp*VOLUME_TEXELS*3.7/(13.*scl),1.));
    puff=normWorley(textureLod(noiseTex,row,lod).g);
    vec4 fine=textureLod(noiseTex,CLOUD_ROT3*row*3.1,lod+1.6);
    crumb=normWorley(fine.g)+.9*(fine.b-.48)+.55*(fine.a-.48);
    puff=mix(.5,puff,cellKeep);
    crumb=mix(.5,crumb,cellKeep);
  }
  float held=bankedCloudCover(cover,bank);
  float gaps=mix(.62,.16,held);
  float body=smoothstep(gaps-.02,gaps+.46,puff*.64+crumb*.36);
  float mask=cloudCoverMask(bank*.72+puff*.28,held,.20);
  return mask*body*ALTOCUMULUS_TAU*dens*(.55+1.9*puff);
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
  if(max(cloudCi.x,max(cloudCc.x,cloudCs.x))<=.004)return 1.;
  vec3 u=normalize(p-EARTH_CENTER);
  float sunElev=dot(u,sunDir);
  if(sunElev<=.01)return 1.;
  float alt=pointAltitudeKm(p);
  float slant=regionalShell(pointEcef(p),.25)/(.38+.62*sunElev);
  float vis=1.;
  if(cloudCi.x>.004&&alt<cloudCi.y){
    float t=hitCloudShell(p,sunDir,cloudCi.y,1e6);
    if(t>0.)vis*=exp(-evalCirrusTau(pointEcef(p+sunDir*t),cloudCi.y,.12,cloudCi,cloudCiWind)*slant);
  }
  if(cloudCc.x>.004&&alt<cloudCc.y){
    float t=hitCloudShell(p,sunDir,cloudCc.y,1e6);
    if(t>0.)vis*=exp(-evalCirrocumulusTau(pointEcef(p+sunDir*t),cloudCc.y,.12,cloudCc,cloudCcWind)*slant);
  }
  if(cloudCs.x>.004&&alt<cloudCs.y-.05){
    float tHit=hitCloudShell(p,sunDir,cloudCs.y,1e6);
    if(tHit>0.){
      float tau=evalCirrostratusTau(pointEcef(p+sunDir*tHit),cloudCs.y,.25,cloudCs,cloudCsWind);
      vis*=exp(-tau*slant*.75);
    }
  }
  return vis;
}

/** The shadow of a mid layer sets in over this height (km). At once, it would draw a level line across every tower. */
const float MID_SHADOW_ONSET_KM=1.6;

/** Sun transmittance through the mid mixed shells (Ac/As) above world point p. */
float midLayerShadow(vec3 p){
  if(cloudAc.x<=.004&&cloudAs.x<=.004)return 1.;
  vec3 u=normalize(p-EARTH_CENTER);
  float sunElev=dot(u,sunDir);
  if(sunElev<=.01)return 1.;
  float alt=pointAltitudeKm(p);
  float slant=regionalShell(pointEcef(p),.25)/(.38+.62*sunElev);
  float vis=1.;
  if(cloudAc.x>.004&&alt<cloudAc.y-.05){
    float tHit=hitCloudShell(p,sunDir,cloudAc.y,1e6);
    if(tHit>0.){
      float tau=evalAltocumulusTau(pointEcef(p+sunDir*tHit),cloudAc.y,.22,cloudAc,cloudAcWind);
      vis*=exp(-tau*slant*.68*smoothstep(0.,MID_SHADOW_ONSET_KM,cloudAc.y-alt));
    }
  }
  if(cloudAs.x>.004&&alt<cloudAs.y-.05){
    float tHit=hitCloudShell(p,sunDir,cloudAs.y,1e6);
    if(tHit>0.){
      float tau=evalAltostratusTau(pointEcef(p+sunDir*tHit),cloudAs.y,.25,cloudAs,cloudAsWind);
      vis*=exp(-tau*slant*.72*smoothstep(0.,MID_SHADOW_ONSET_KM,cloudAs.y-alt));
    }
  }
  return vis;
}

vec4 shadeMidShell(vec3 ro,vec3 rd,float t,float altKm,float tau,float sunEdge,float asShare){
  vec3 p=ro+rd*t;
  vec3 u=normalize(p-EARTH_CENTER);
  float cosInc=abs(dot(u,rd));
  float slant=1./(.44+.56*cosInc);
  float farAtten=(1.-smoothstep(165.,310.,layerDistance(t)));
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
  vec3 fill=mix(localAmbient,spaceAmbient,smoothstep(12.,35.,cameraAltitudeKm));

  vec3 direct=sunAtMid*sunLit*highVis*(directGain*backLobe+forwardLobe)*bellyShade;
  vec3 ambient=fill*mix(.46+.24*bellyShade,.62+.32*bellyShade,fromAbove);
  vec3 moodTint=mix(vec3(1.),vec3(.86,.90,.98),asShare*.45*(1.-fromAbove*.5));
  vec3 lit=(direct+ambient)*moodTint;

  float transmit=exp(-effTau);
  return vec4(lit*(1.-transmit),transmit);
}

/** Evaluates all enabled mid mixed genera (Ac, As) at their own altitudes, depth-composited cleanly. */
vec4 evalMidLayer(vec3 ro,vec3 rd,float tEnd,float cone,out float tMid){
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
    float fp=max(t*cone,.01);
    float tau=(k==0
      ?evalAltocumulusTau(ecef,altKm,fp,cfg,windDir)
      :evalAltostratusTau(ecef,altKm,fp,cfg,windDir))*nearFade*frontShare()*regionalShell(ecef,fp);
    if(tau<=.002)continue;

    float sunEdge=.55;
    if(k==0&&tau>.03){
      float offsetKm=clamp(fp*10.,.30,6.);
      vec3 ecefSun=pointEcef(p+sunDir*offsetKm);
      float tauSun=evalAltocumulusTau(ecefSun,altKm,fp,cfg,windDir)*nearFade;
      sunEdge=.5+.5*tanh((tau-tauSun)*.9);
    }
    vec4 col=shadeMidShell(ro,rd,t,altKm,tau,sunEdge,k==1?1.:0.);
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

${CLOUD_MARCH}
/** Clouds along a ray: light (premultiplied), transmittance and opacity-weighted distance, before the air in front. */
struct CloudColumn{vec3 light;float transmit;float depth;};

CloudColumn nearerOver(CloudColumn a,CloudColumn b){
  if(a.transmit>=.9999)return b;
  if(b.transmit>=.9999)return a;
  // A layer has some thickness, so where it runs into a tower it sinks in gradually. A hard order would draw a line.
  float soft=.3+.14*min(a.depth,b.depth);
  float first=smoothstep(-soft,soft,b.depth-a.depth);
  float transmit=a.transmit*b.transmit;
  vec3 light=a.light*mix(b.transmit,1.,first)+b.light*mix(1.,a.transmit,first);
  float shareA=(1.-a.transmit)*mix(b.transmit,1.,first);
  return CloudColumn(light,transmit,mix(b.depth,a.depth,sat(shareA/(1.-transmit))));
}

/** All cloud layers along a ray, sorted by distance. The same for views from the ground and from space. */
CloudColumn gatherClouds(vec3 ro,vec3 rd,float tEnd,float jitter,float stepScale,float cone,out float sunSeen){
  sunSeen=1.;
  CloudColumn clear=CloudColumn(vec3(0),1.,-1.);
  if(tEnd<=0.)return clear;
  vec2 deck=sphereHit(ro,rd,EARTH_CENTER,EARTH_RADIUS+max(cloudShellTop,4.));
  float reach=max(deck.x,0.);
  cloudFront=cloudFrontAt(pointEcef(ro+rd*reach),reach*cone);

  float depth=tEnd;
  vec4 low=traceLowClouds(ro,rd,tEnd,jitter,stepScale,cone,depth);
  CloudColumn total=CloudColumn(low.rgb,low.a,depth);
  bool below=pointAltitudeKm(ro)<cloudShellBase;
  if(below&&low.a<=CLOUD_OPAQUE)total.transmit=low.a;
  else{
    vec4 mid=evalMidLayer(ro,rd,tEnd,cone,depth);
    total=nearerOver(total,CloudColumn(mid.rgb,mid.a,depth));
    float iceSun;
    vec4 high=evalHighLayer(ro,rd,tEnd,cone,depth,iceSun);
    total=nearerOver(total,CloudColumn(high.rgb,high.a,depth));
    sunSeen=mid.a*iceSun;
  }
  sunSeen*=low.a;
  return total;
}

/** Distance (km) of the clouds the last ray met, weighted by opacity. */
float cloudDistance=MAX_DIST;

/** The clouds along a ray through the air in front of them: premultiplied light and transmittance. */
vec4 evaluateAllClouds(
  vec3 ro,vec3 rd,float tEnd,vec3 air,float jitter,float stepScale,float cone,
  out float sunSeen
){
  CloudColumn clouds=gatherClouds(ro,rd,tEnd,jitter,stepScale,cone,sunSeen);
  cloudDistance=MAX_DIST;
  if(clouds.transmit>.999)return vec4(0,0,0,1);
  cloudDistance=clouds.depth;
  return vec4(hazedVolume(vec4(clouds.light,clouds.transmit),ro,rd,clouds.depth,air),clouds.transmit);
}
`;
