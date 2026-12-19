/** Sky, stars, aerial perspective and the air the light crosses. */
export const SKY = /* glsl */ `
// ---------------------------------------------------------------- sky
vec3 localDirToCelestial(vec3 rd){
  return normalize(rd.x*celestialEast+rd.y*celestialUp+rd.z*celestialNorth);
}

/** Fallback procedural star field locked to celestial direction, used only while the NASA map loads or if loading fails. */
vec3 fallbackStars(vec3 cDir,float coneAngle){
  vec3 g=cDir*260.;
  vec3 h=hashCell(ivec3(floor(g))+ivec3(1<<16),97u);
  vec3 d=fract(g)-(.25+.5*h.zxy);
  float width=max(.08,coneAngle*260.*.55);
  float core=exp(-dot(d,d)/(width*width));
  vec3 tint=mix(vec3(1.,.86,.72),vec3(.78,.88,1.),h.z);
  return tint*step(.978,h.x)*core*pow(h.y,4.)*4.5;
}

/**
 * Samples the NASA Deep Star Maps 2020 cube map in ICRF / J2000 celestial coordinates with
 * footprint-matched linear mipmaps so stars stay locked to the sky without swimming or shimmering.
 */
vec3 sampleStarMap(vec3 rd,float coneAngle){
  vec3 cDir=localDirToCelestial(rd);
  if(starMapFaceSize<=0.)return fallbackStars(cDir,coneAngle);
  float faceAxis=max(abs(cDir.x),max(abs(cDir.y),abs(cDir.z)));
  float texelAngle=(2./starMapFaceSize)*faceAxis;
  float lodBias=quality==0?0.:.25;
  float lod=max(0.,log2(max(coneAngle/texelAngle,1e-4))-lodBias);
  vec3 sampleRgb=textureLod(starMapTex,cDir,lod).rgb;
  if(starMapEncoded>.5){
    vec3 linearRgb=max(sampleRgb*sampleRgb*sampleRgb-vec3(.00016),vec3(0));
    float luma=dot(linearRgb,vec3(.2126,.7152,.0722));
    float boost=1.+3.2*pow(max(luma-.04,0.),.75);
    return linearRgb*boost;
  }
  return sampleRgb;
}

/**
 * Atmospheric night sky star layer: fades stars and Milky Way with twilight, moonlight glare,
 * horizon airmass and haze extinction, while clouds, fog and terrain occlude them downstream.
 */
vec3 starField(vec3 rd,float mu,vec3 skyBg,float coneAngle){
  vec3 raw=sampleStarMap(rd,coneAngle);
  float horizonFade=smoothstep(0.,.055,rd.y);
  float airmass=1./(max(rd.y,0.)+.085);
  vec3 extinction=exp(-vec3(.12,.17,.28)*max(haze,.15)*max(airmass-1.,0.))*horizonFade;
  float bgLuma=dot(skyBg,vec3(.2126,.7152,.0722));
  float a=max(0.,1.-mu);
  float moonGlare=halo*(.35*exp(-8.*a)+.85*exp(-55.*a));
  float wash=bgLuma+moonGlare*.08;
  float starVis=stars*exp(-wash*8.);
  float milkyVis=smoothstep(.35,.95,stars)*exp(-wash*32.);
  vec3 diffuse=min(raw,vec3(.05));
  vec3 bright=max(raw-diffuse,vec3(0));
  return (diffuse*milkyVis+bright*starVis)*extinction*2.2;
}

/**
 * Veils of the sky dome: the genera that lie too high or are too thin and wide to march as a volume. Each is a flat
 * sheet at its own height, with the optical depth its density and thickness give (cloudConstants.ts); how much of
 * the sky it covers only decides where it is, never how thick. They are listed from the nearest to the eye.
 */
float domeLift(vec3 rd,float heightKm){return rd.y+CLOUD_HORIZON_KM/heightKm;}

/** Longer path through a veil near the horizon. */
float veilSlant(vec3 rd){return 1./(.35+.65*max(rd.y,0.));}

/**
 * 0..1: where a noise field (spread about .5) lies above the cut that leaves a share of the sky clouded. A cover
 * under 1 always leaves gaps, a cover of 1 closes the sky.
 */
float skyCover(float field,float cover){
  float edge=.5+.52*(.5-cover);
  float mask=smoothstep(edge-.1,edge+.1,field);
  return mix(mask,1.,smoothstep(.95,1.,cover))*step(.001,cover);
}

vec2 acrossWind(vec2 dome){return vec2(dot(dome,CLOUD_WIND),dot(dome,vec2(-CLOUD_WIND.y,CLOUD_WIND.x)));}

/**
 * Direct sunlight reaching a cloud at altitudeKm: lower air reddens and dims a low sun more than high air,
 * and once the sun dips below the horizon Earth's curved shadow rises from the ground upward while high clouds stay lit.
 */
vec3 cloudSunAt(float altitudeKm){
  float low=1.-smoothstep(.04,.26,sunDir.y);
  float dip=sunDir.y<0.?.5*EARTH_RADIUS*sunDir.y*sunDir.y:0.;
  float earthShadow=smoothstep(-CLOUD_EARTH_SHADOW_SOFT_KM,CLOUD_EARTH_SHADOW_SOFT_KM,altitudeKm-dip);
  float dAlt=clamp((altitudeKm-2.)*.22,-.35,1.);
  vec3 tint=mix(vec3(1),max(vec3(.45),vec3(1.+.10*dAlt,1.+.22*dAlt,1.+.34*dAlt)),low*.65);
  return sunColor*tint*earthShadow;
}

/** Cirrus: mare's-tail ice filaments in curved clusters along the wind, with clear sky between groups. */
float cirrusDepth(vec3 rd){
  if(cloudIce.x<=0.||rd.y<=0.)return 0.;
  float lift=domeLift(rd,CIRRUS_KM);
  vec2 streak=acrossWind(rd.xz/lift+cloudShift*.05);
  float fp=pixelAngle/(lift*lift);
  float group=planarNoise(streak*vec2(.009,.022)+vec2(1.7,4.3),1.,.19,fp*.05).r;
  vec2 q=streak*vec2(.024,.115);
  q+=(planarNoise(q*.36,1.,.41,fp*.1).rg-.5)*vec2(.14,.36);
  float wisp=planarNoise(q,1.,.83,fp*.08).r*.58+planarNoise(q*vec2(2.4,3.8),1.,.29,fp*.25).g*.42;
  float field=group*.45+wisp*.55;
  return skyCover(field,cloudIce.x)*smoothstep(.36,.78,wisp)*CIRRUS_TAU*veilSlant(rd)*smoothstep(0.,.16,rd.y);
}

/** Cirrocumulus: small mackerel-sky ripples in undulating bands, with open sky between patches. */
float cirrocumulusDepth(vec3 rd){
  if(cloudIce.y<=0.||rd.y<=0.)return 0.;
  float lift=domeLift(rd,CIRROCUMULUS_KM);
  vec2 dome=rd.xz/lift+cloudShift*.06;
  vec2 rows=acrossWind(dome)*vec2(.75,2.7);
  float fp=pixelAngle/(lift*lift);
  rows+=(planarNoise(rows*.12,1.,.27,fp*.1).rg-.5)*.45;
  float ripples=planarNoise(rows*.62,1.,.52,fp*.2).g*.58+planarNoise(rows*1.85+vec2(3.1,1.3),1.,.66,fp*.4).b*.42;
  float clump=planarNoise(dome*.038,1.,.35,fp*.1).r;
  return skyCover(clump,cloudIce.y)*smoothstep(.40,.67,ripples)*CIRROCUMULUS_TAU*veilSlant(rd)*smoothstep(0.,.16,rd.y);
}

/** Cirrostratus: a smooth veil of faint fibres. It thins into gaps while its cover is under 1 and never gets thicker than its optical depth. */
float cirrostratusDepth(vec3 rd){
  if(cloudIce.z<=0.||rd.y<=0.)return 0.;
  float lift=domeLift(rd,CIRROSTRATUS_KM);
  vec2 streak=acrossWind(rd.xz/lift+cloudShift*.045);
  float fp=pixelAngle/(lift*lift);
  float extent=planarNoise(streak*vec2(.012,.02),1.,.47,fp*.05).r;
  float fibre=planarNoise(streak*vec2(.05,.4),1.,.91,fp*.1).g;
  return skyCover(extent,cloudIce.z)*(.7+.3*fibre)*CIRROSTRATUS_TAU*veilSlant(rd)*smoothstep(0.,.1,rd.y);
}

/** Altocumulus: rows of rounded mid-level cells across the wind with clear lanes between them. */
float altocumulusDepth(vec3 rd){
  if(cloudMid.x<=0.||rd.y<=0.)return 0.;
  float lift=domeLift(rd,ALTOCUMULUS_KM);
  vec2 dome=rd.xz/lift+cloudShift*.12;
  vec2 rows=acrossWind(dome)*vec2(.52,1.65);
  float fp=pixelAngle/(lift*lift);
  vec2 cell=rows*.24;
  cell+=(planarNoise(cell*.45,1.,.57,fp*.1).rg-.5)*.22;
  float lumps=planarNoise(cell,1.,.12,fp*.1).g*.58+planarNoise(cell*2.6+vec2(3.1,1.3),1.,.66,fp*.3).b*.42;
  float gather=planarNoise(dome*.048,1.,.31,fp*.1).r;
  float cells=smoothstep(.44,.63,lumps)*skyCover(gather*.52+lumps*.48,cloudMid.x);
  return cells*(.55+.45*smoothstep(.48,.88,lumps))*ALTOCUMULUS_TAU*veilSlant(rd)*smoothstep(0.,.09,rd.y);
}

/** Altostratus: a grey sheet with soft fibrous swells in its thickness and a few thin spots. */
float altostratusDepth(vec3 rd){
  if(cloudMid.y<=0.||rd.y<=0.)return 0.;
  float lift=domeLift(rd,ALTOSTRATUS_KM);
  vec2 dome=rd.xz/lift+cloudShift*.1;
  vec2 streak=acrossWind(dome);
  float fp=pixelAngle/(lift*lift);
  float swell=planarNoise(dome*.03,1.,.23,fp*.05).r*.7+planarNoise(streak*vec2(.04,.16),1.,.61,fp*.1).g*.3;
  float thin=planarNoise(dome*.012+vec2(5.3,1.9),1.,.77,fp*.05).g;
  return skyCover(thin,cloudMid.y)*(.62+.38*swell)*ALTOSTRATUS_TAU*veilSlant(rd)*smoothstep(0.,.08,rd.y);
}

/**
 * Optical depth of the veils that shade the ground, in the direction of the sun (the ice veils of cirrus and
 * cirrocumulus are too thin to leave a shadow). The ground and the sun's disc in the sky read the same depth.
 */
float sunVeilDepth(){
  if(sunDir.y<=0.)return 0.;
  return cirrostratusDepth(sunDir)+altocumulusDepth(sunDir)+altostratusDepth(sunDir);
}

struct SkyVeil{vec3 scatter;float transmit;float sunSeen;};

SkyVeil withLayer(SkyVeil veil,float tau,vec3 lit){
  float seen=exp(-tau);
  veil.scatter+=veil.transmit*(1.-seen)*lit;
  veil.transmit*=seen;
  veil.sunSeen*=exp(-SUN_DISC_EXTINCTION*tau);
  return veil;
}

/** What the veils add to the sky behind them at a direction, and how much of that sky and of the sun they let through. */
SkyVeil skyVeils(vec3 rd,float a){
  SkyVeil veil=SkyVeil(vec3(0),1.,1.);
  float sunLit=smoothstep(-.09,.16,sunDir.y);
  float lowSun=1.-smoothstep(.1,.5,sunDir.y);
  // The cool fill is bluer when the sun has gone and the veil is lit only from the sky.
  vec3 fill=skyLight*mix(vec3(.42,.54,.84),vec3(.5),sunLit);
  vec3 midSun=cloudSunAt(ALTOCUMULUS_KM);
  vec3 highSun=cloudSunAt(CIRRUS_KM);
  vec3 midBeam=midSun*sunLit*(.045+.32*exp(-6.5*a))*mix(1.,1.18,lowSun);
  vec3 highBeam=highSun*sunLit*(.045+.30*exp(-7.*a))*mix(1.,1.15,lowSun);
  float tau=altostratusDepth(rd);
  if(tau>0.){
    // A thick sheet scatters the beam all over: the sun is a dim, wide watery glow, and the sheet's grey is skylight.
    vec3 lit=midSun*sunLit*(.045+.24*exp(-3.2*a))+fill*.88;
    veil=withLayer(veil,tau,lit);
  }
  tau=altocumulusDepth(rd);
  if(tau>0.){
    // Directional self-shading across each cell: sun-facing rims catch warm beam light, bellies drop into cool sky shade.
    float tauSun=altocumulusDepth(normalize(rd+vec3(sunDir.x,0.,sunDir.z)*.022));
    float sunEdge=sat(.55+(tau-tauSun)*1.1);
    float bellyShade=exp(-tau*.32);
    vec3 lit=midBeam*(.35+.85*sunEdge)*bellyShade+fill*(.38+.22*bellyShade);
    veil=withLayer(veil,tau,lit);
  }
  tau=cirrostratusDepth(rd);
  if(tau>0.){
    // Hexagonal ice crystals refract light into a 22-degree halo with subtle spectral dispersion (warm inner, cool outer).
    vec3 haloRing=vec3(
      exp(-pow((a-.0685)/.009,2.)),
      exp(-pow((a-.0728)/.011,2.)),
      exp(-pow((a-.0775)/.013,2.))
    )*sunLit;
    veil=withLayer(veil,tau,(highBeam+fill*.48+highSun*haloRing*.22)*ICE_SCATTER);
  }
  tau=cirrocumulusDepth(rd);
  if(tau>0.)veil=withLayer(veil,tau,(highBeam+fill*.48)*ICE_SCATTER);
  tau=cirrusDepth(rd);
  if(tau>0.)veil=withLayer(veil,tau,(highBeam+fill*.45)*ICE_SCATTER);
  return veil;
}

vec3 skyRadiance(vec3 rd,float mu,float coneAngle,out vec3 air){
  float y=rd.y+.035;
  float fall=sqrt(.0009+y*y);
  vec3 high=mix(zenith,horizon,exp(-9.1*fall));
  vec3 low=mix(below,horizon,exp(-6.5*fall));
  vec3 color=mix(low,high,smoothstep(-.09,.06,y));
  float a=max(0.,1.-mu);
  vec3 glow=sunColor*halo;
  color+=glow*(.028*exp(-4.9*a)+.152*exp(-30.*a));
  air=color;
  SkyVeil veil=SkyVeil(vec3(0),1.,1.);
  if(rd.y>0.)veil=skyVeils(rd,a);
  if(stars>0.&&rd.y>0.)color+=starField(rd,mu,color,coneAngle);
  float disk=smoothstep(.99996,.999985,mu);
  vec3 sun=glow*(.34*exp(-170.*a)+1.5*exp(-1470.*a)+7.*exp(-14500.*a))+sunColor*40.*disk;
  return color*veil.transmit+sun*veil.sunSeen+veil.scatter;
}

/** Air mass along the ray (km at ground density) for a density that falls off with height. */
float airPath(vec3 ro,vec3 rd,float t,float falloff){
  // Clamp the endpoint height to sea level (with Earth curvature) so downward rays from high altitude never explode underground.
  float endY=max(ro.y+rd.y*t+earthDrop(t),0.);
  float startY=max(ro.y,0.);
  float dy=(endY-startY)/max(t,1e-4);
  float k=dy*falloff;
  float path=abs(k)>1e-4?(1.-exp(-t*k))/k:t;
  return exp(-startY*falloff)*path;
}

/** Transmittance and in-scattered light of the air between the eye and a point. */
struct AirLayer{vec3 transmit;vec3 glow;};

// Samples along a view ray that test whether the air there is in the sun or in a mountain's shadow.
const int AIR_STEPS=6;
// Forward scatter of the sun in haze: a bright sun low behind a ridge must lift the air, not drown the ridge in a blob.
const float SUN_HAZE_GLOW=.016;

/** How much of the sun's disc is above the horizon: 0 once it has set, 1 when it is clearly up. */
float sunRise(){
  return smoothstep(-.06,.04,sunDir.y);
}

/** Distances (km) toward the sun at which a far range can still stand in front of a low sun. */
const float FAR_RIDGE_NEAR_KM=11.,FAR_RIDGE_FAR_KM=24.;

/**
 * Whether ranges far toward the sun leave it visible from a point: near taps stop at a few km, but a low sun
 * sits behind a range tens of km off, and the air and fog in front of that range are then in its shadow.
 * The shadow's edge widens with distance, as the sun's disc does.
 */
float farRidgeVisibility(vec3 p){
  if(length(p.xz)>LOCAL_PATCH_LIMIT_KM)return 1.;
  float vis=1.;
  for(int i=0;i<2;i++){
    float reach=i==0?FAR_RIDGE_NEAR_KM:FAR_RIDGE_FAR_KM;
    vec3 q=p+sunDir*reach;
    if(length(q.xz)>LOCAL_PATCH_LIMIT_KM)continue;
    vis*=smoothstep(-.02*reach,.04*reach,q.y-baseHeight(q.xz));
  }
  return vis;
}

/**
 * Share of the air along a ray that the sun reaches. Each sample looks toward the sun over
 * the heightfield, as the fog does, so that valleys in the lee of a range hold dark air and
 * the air between sunlit peaks glows: ridges separate into layers by their light, and
 * shafts stand out of the peaks. Samples are weighted by the aerosol density they see.
 */
float airSunShare(vec3 ro,vec3 rd,float t){
  if(sunRise()<=0.)return 1.;
  float lit=0.,total=0.;
  for(int i=0;i<AIR_STEPS;i++){
    float f=(float(i)+fract(lightJitter+float(i)*.618))/float(AIR_STEPS);
    // Nearer samples are denser in the sum, since the air there is thicker in effect.
    float s=t*f*f;
    vec3 p=ro+rd*s;
    float weight=exp(-max(p.y,0.)*MIE_FALLOFF)*f*exp(-s*.035);
    float vis=1.;
    if(length(p.xz)<=LOCAL_PATCH_LIMIT_KM){
      for(int j=0;j<3;j++){
        vec3 q=p+sunDir*(j==0?.3:j==1?1.3:4.5);
        if(length(q.xz)<=LOCAL_PATCH_LIMIT_KM){
          vis*=smoothstep(-.05,.12,q.y-baseHeight(q.xz));
        }
      }
      vis*=farRidgeVisibility(p);
    }
    lit+=weight*vis;total+=weight;
  }
  return total>1e-5?lit/total:1.;
}

/**
 * Molecules scatter blue most and thin out slowly with height; aerosols scatter
 * all colours, mostly forward, and stay in the valleys. Distant ranges turn
 * blue first, then pale, and the haze brightens toward the sun where the sun reaches it.
 */
AirLayer airBetween(vec3 ro,vec3 rd,float t,vec3 air){
  vec3 tauR=RAYLEIGH*haze*airPath(ro,rd,t,RAYLEIGH_FALLOFF);
  float tauM=MIE*haze*airPath(ro,rd,t,MIE_FALLOFF);
  vec3 transmit=exp(-tauR-tauM);
  float sunUp=sunRise();
  float share=airSunShare(ro,rd,t);
  vec3 grey=vec3(dot(air,vec3(.2126,.7152,.0722)));
  // In shadow only skylight scatters: the air is dimmer, and bluer, than in the beam.
  vec3 shade=mix(vec3(.62,.72,.95),vec3(1),share);
  vec3 aerosol=mix(air,grey,.45)*.9*mix(vec3(.55,.62,.8),vec3(1),share)
    +sunColor*(hg(dot(rd,sunDir),.76)*SUN_HAZE_GLOW+.006)*sunUp*share;
  vec3 scatter=(air*shade*tauR+aerosol*tauM)/max(tauR+tauM,vec3(1e-6));
  // Over a green land the far air leans slightly teal; fade this out in arid climates and at far horizons so skies stay band-free.
  float cool=sat((air.b-air.r)/max(air.b,1e-3)*5.)*(1.-aridity)*(1.-smoothstep(28.,95.,t));
  scatter*=mix(vec3(1),vec3(.92,1.03,.99),cool);
  // Ease distant horizon haze cleanly into the sky dome colour so the planet limb dissolves without a tinted band.
  scatter=mix(scatter,air,smoothstep(35.,120.,t));
  return AirLayer(transmit,scatter*(1.-transmit));
}

vec3 aerialPerspective(vec3 color,vec3 ro,vec3 rd,float t,vec3 air){
  AirLayer a=airBetween(ro,rd,t,air);
  return color*a.transmit+a.glow;
}

/** Light of a volume (premultiplied, transmittance in a), such as cloud or fog, seen through the air in front of it. */
vec3 hazedVolume(vec4 volume,vec3 ro,vec3 rd,float depth,vec3 air){
  AirLayer a=airBetween(ro,rd,depth,air);
  return volume.rgb*a.transmit+a.glow*(1.-volume.a);
}

/**
 * What shows through cloud of this transmittance. The march stops at 1 % and that residue times the sun's 40x
 * disc would still glow through a dense deck, so the disc itself is taken out of the sky first, fully where the
 * cloud is dense and only gradually where it thins.
 */
vec3 veiledBySky(vec3 sky,vec3 rd,float a){
  float disk=smoothstep(.99996,.999985,dot(rd,sunDir));
  vec3 beam=sunColor*40.*disk*(1.-smoothstep(.01,.25,a));
  return max(sky-beam,vec3(0))*a;
}

/** How wet the air is (0..1): high Haze and Fog lower and soften the condensation level and thicken the aerosol glow. */
float cloudHumidity(){return sat(max(haze-1.,0.)*.5+fog*.6);}

/**
 * Height (km) of a cloud point above the highest ground within reach of its walls, and how far a ridge below pushes
 * the layer up (0..1). Near the eye the walls are read on three more points, so cloud stays off the cliffs it stands beside.
 */
float cloudClearance(vec3 q,float footprint,out float ridge){
  vec2 at=q.xz-cloudShift;
  float ground=baseHeight(at);
  if(footprint<CLOUD_WALL_FOOTPRINT_KM){
    vec2 reach=vec2(CLOUD_WALL_REACH_KM,0);
    ground=max(ground,max(baseHeight(at+reach),max(baseHeight(at+reach*vec2(-.5,.866)),baseHeight(at+reach*vec2(-.5,-.866)))));
  }
  ridge=smoothstep(cloudBase-CLOUD_RIDGE_REACH_KM,cloudBase+.3,ground);
  return q.y-ground;
}
`;
