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

/** Smooth sun color transition from atmospheric lighting preset to clean orbital sunlight while preserving night/dusk moods. */
vec3 orbitalSunColor(){
  float spaceBlend=smoothstep(18.,95.,cameraAltitudeKm);
  float sunLuma=dot(sunColor,vec3(.2126,.7152,.0722));
  vec3 spaceWhite=vec3(3.1,2.95,2.75)*clamp(sunLuma/2.1,.18,1.15);
  return mix(sunColor,spaceWhite,spaceBlend);
}

/**
 * Direct sunlight reaching a cloud at altitudeKm and local solar elevation sunElev:
 * lower air reddens and dims a low sun more than high air, and once the sun dips below the horizon
 * Earth's curved shadow rises from the ground upward while high clouds stay lit.
 */
vec3 cloudSunAtElev(float altitudeKm,float sunElev){
  float low=1.-smoothstep(.04,.26,sunElev);
  float dip=sunElev<0.?.5*EARTH_RADIUS*sunElev*sunElev:0.;
  float earthShadow=smoothstep(-CLOUD_EARTH_SHADOW_SOFT_KM,CLOUD_EARTH_SHADOW_SOFT_KM,altitudeKm-dip);
  float dAlt=clamp((altitudeKm-2.)*.22,-.35,1.);
  vec3 tint=mix(vec3(1),max(vec3(.45),vec3(1.+.10*dAlt,1.+.22*dAlt,1.+.34*dAlt)),low*.65);
  float termWarm=exp(-pow((sunElev-.01)/.13,2.))*.5*smoothstep(12.,60.,cameraAltitudeKm);
  vec3 base=mix(orbitalSunColor(),orbitalSunColor()*vec3(1.22,.56,.26),termWarm);
  return base*tint*earthShadow;
}

vec3 cloudSunAt(float altitudeKm){
  return cloudSunAtElev(altitudeKm,sunDir.y);
}

// Near the sun, the chord between unit vectors resolves the angle more precisely than acos(dot).
const float SUN_RADIUS=radians(.266);

/** The cloud march leaves residual transmission when it stops. Only a thinning veil reveals the disc. */
vec3 solarDisc(vec3 rd,float sunSeen){
  float radius=length(rd-sunDir);
  float edge=.5*pixelAngle;
  float coverage=1.-smoothstep(SUN_RADIUS-edge,SUN_RADIUS+edge,radius);
  float beam=sunSeen*smoothstep(CLOUD_OPAQUE,.25,sunSeen);
  return orbitalSunColor()*(40.*coverage*beam);
}

// The ragged lower edge of a rain squall is closer than the cloud base.
// Project falling rain through the same moving layer for the sky, distant
// haze and rough reflections. Low-angle light leaks through thinner veils.
float squallStrength(){
  return isOcean*smoothstep(16.,36.,windSpeed)*smoothstep(.42,.85,cloudGlobalCover)
    *(1.-smoothstep(.06,.68,cameraAltitudeKm));
}
vec3 squallLight(vec3 rd,float footprint){
  vec3 direction=normalize(vec3(rd.x,rd.y*1.19,rd.z));
  vec3 q=direction*1.9+vec3(eye.x,0.,eye.z)*.18-vec3(cloudShift.x,.0,cloudShift.y)*.18;
  vec3 roll=solidNoise(q,4.7,footprint).gba-.48;
  q+=roll*.14;
  float column=.72*solidNoise(q,4.1,footprint).g+.22*solidNoise(q,1.84,footprint).g
              +.06*solidNoise(q,.44,footprint).b;
  float rain=smoothstep(.12,.74,column-.42*rd.y+.06*roll.x);
  float veil=smoothstep(.12,.81,column+1.32*rd.y+.25*roll.y);
  float opening=pow(sat(dot(rd,sunDir)*.5+.5),7.)*(1.-.73*rain)*(1.-.91*veil);
  float scud=smoothstep(.31,.69,solidNoise(q+roll*.23,.78,footprint).g);
  vec3 wisps=q*vec3(1.,1.4,1.)+roll*.037;
  float silver=solidNoise(wisps,.28,footprint).g*.67+solidNoise(wisps,.087,footprint).b*.33;
  scud=sat(scud+.43*(silver-.48));
  opening*=.41+.19*scud;
  vec3 slate=mix(horizon*vec3(.69,.75,.81),zenith*1.4,sat(veil*.9+rain*.37));
  return slate*(.66+.21*scud)+sunColor*vec3(1.,.83,.66)*(.51*opening+.032*rain*opening);
}

/** Diffuse sky and stars. The direct beam is added only after testing terrain and clouds. */
vec3 skyRadiance(vec3 rd,float coneAngle,out vec3 air){
  float mu=dot(rd,sunDir);
  float y=rd.y+.035;
  float fall=sqrt(.0009+y*y);
  // At grazing sun angles the warm aerosol layer reaches higher into the sky.
  float twilight=(1.-smoothstep(.02,.38,sunDir.y))*smoothstep(-.15,.04,sunDir.y)*(1.-stars);
  vec3 high=mix(zenith,horizon,exp(-(9.1-3.1*twilight)*fall));
  high=mix(high,vec3(dot(high,vec3(.2126,.7152,.0722))),.095*twilight);
  vec3 low=mix(below,horizon,exp(-6.5*fall));
  vec3 color=mix(low,high,smoothstep(-.09,.06,y));
  float a=max(0.,1.-mu);
  float sunClear=1.-cloudSunDiffusion*.86;
  vec3 glow=sunColor*halo*sunClear;
  color+=glow*(.028*exp(-4.9*a)+.152*exp(-30.*a));
  air=color;
  if(stars>0.&&rd.y>0.)color+=starField(rd,mu,color,coneAngle)*(1.-smoothstep(.61,.86,cloudGlobalCover));
  return color+glow*(.34*exp(-170.*a)+1.5*exp(-1470.*a)+7.*exp(-14500.*a));
}

/** Air mass along the ray (km at ground density) for a density that falls off with height. */
float airPath(vec3 ro,vec3 rd,float t,float falloff){
  // Clamp the endpoint height to sea level (with Earth curvature) so downward rays from high altitude never explode underground.
  float endY=max(pointAltitudeKm(ro+rd*t),0.);
  float startY=max(pointAltitudeKm(ro),0.);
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
  if(length(p.xz)>LOCAL_PATCH_LIMIT_KM||p.y+sunDir.y*FAR_RIDGE_NEAR_KM>maxHeight+.04*FAR_RIDGE_NEAR_KM)return 1.;
  float vis=1.;
  for(int i=0;i<2;i++){
    float reach=i==0?FAR_RIDGE_NEAR_KM:FAR_RIDGE_FAR_KM;
    vec3 q=p+sunDir*reach;
    if(q.y>maxHeight+.04*reach||length(q.xz)>LOCAL_PATCH_LIMIT_KM)continue;
    vis*=smoothstep(-.02*reach,.04*reach,q.y-baseHeight(q.xz));
  }
  return vis;
}

float airSunShare(vec3 ro,vec3 rd,float t){
  if(sunRise()<=0.)return 1.;
  // When even the lowest point along the ray clears maxHeight along the shortest sun tap, the whole ray is sunlit.
  float minEndY=min(ro.y,ro.y+rd.y*t);
  if(minEndY+sunDir.y*.3>maxHeight+.15)return 1.;
  float lit=0.,total=0.;
  for(int i=0;i<AIR_STEPS;i++){
    float f=(float(i)+fract(lightJitter+float(i)*.618))/float(AIR_STEPS);
    // Nearer samples are denser in the sum, since the air there is thicker in effect.
    float s=t*f*f;
    vec3 p=ro+rd*s;
    float weight=exp(-max(p.y,0.)*MIE_FALLOFF)*f*exp(-s*.035);
    float vis=1.;
    if(length(p.xz)<=LOCAL_PATCH_LIMIT_KM&&p.y+sunDir.y*.3<=maxHeight+.15){
      for(int j=0;j<3;j++){
        vec3 q=p+sunDir*(j==0?.3:j==1?1.3:4.5);
        if(q.y<=maxHeight+.15&&length(q.xz)<=LOCAL_PATCH_LIMIT_KM){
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
  // Grazing rays through the low surface boundary layer accumulate extra humidity/aerosol airmass,
  // softening the distant plain and dissolving the horizon gently into pale horizon air instead of a hard edge.
  float baseFloor=max(waterLevel,0.);
  float startY=max(pointAltitudeKm(ro)-baseFloor,0.);
  float endY=max(pointAltitudeKm(ro+rd*t)-baseFloor,0.);
  // Integrate an exponential layer along the segment. An angle mask alone
  // leaves a bright stripe across a lake even where the shore is close.
  float heightSpan=abs(endY-startY)*5.;
  float lowLayer=exp(-min(startY,endY)*5.)*
    (heightSpan<.001?1.:(1.-exp(-heightSpan))/heightSpan);
  float nearGroundCam=1.-smoothstep(2.,8.,cameraAltitudeKm);
  float grazing=lowLayer*nearGroundCam*(1.-exp(-t*.042));
  float blTau=grazing*.42*min(haze,2.);
  tauR+=RAYLEIGH*blTau*3.6;
  tauM+=blTau;
  vec3 transmit=exp(-tauR-tauM);
  float sunUp=sunRise();
  float share=airSunShare(ro,rd,t);
  float sunClear=1.-cloudSunDiffusion*.82;
  vec3 grey=vec3(dot(air,vec3(.2126,.7152,.0722)));
  // In shadow only skylight scatters: the air is dimmer, and bluer, than in the beam.
  vec3 shade=mix(vec3(.64,.75,.98),vec3(1),share);
  vec3 aerosol=mix(air,grey,.38)*.92*mix(vec3(.58,.66,.86),vec3(1),share)
    +sunColor*(hg(dot(rd,sunDir),.76)*SUN_HAZE_GLOW+.005)*sunUp*share*sunClear;
  vec3 scatter=(air*shade*tauR+aerosol*tauM)/max(tauR+tauM,vec3(1e-6));
  // Match the pale misty horizon sky right at the geometric horizon so land dissolves into air with zero dark rim.
  vec3 horizonAir=mix(air,horizon*(1.-cloudAmbientCut*.36),grazing);
  float horizonMerge=max(smoothstep(15.,60.,t),grazing*.52);
  scatter=mix(scatter,horizonAir,horizonMerge);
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

/** How wet the air is (0..1): high Haze and Fog lower and soften the condensation level and thicken the aerosol glow. */
float cloudHumidity(){return sat(max(haze-1.,0.)*.5+fog*.6);}

/**
 * Height (km) of a cloud point above the highest ground within reach of its walls, and how far a ridge below pushes
 * the layer up (0..1). Near the eye the walls are read on three more points, so cloud stays off the cliffs it stands beside.
 */
float cloudClearance(vec3 p,float altKm,float footprint,out float ridge){
  if(length(p.xz)>LOCAL_PATCH_LIMIT_KM||altKm>maxHeight+CLOUD_RIDGE_REACH_KM+.5){
    ridge=0.;
    return 10.;
  }
  vec2 at=p.xz;
  float ground=baseHeight(at);
  if(footprint<CLOUD_WALL_FOOTPRINT_KM){
    vec2 reach=vec2(CLOUD_WALL_REACH_KM,0);
    ground=max(ground,max(baseHeight(at+reach),max(baseHeight(at+reach*vec2(-.5,.866)),baseHeight(at+reach*vec2(-.5,-.866)))));
  }
  ridge=smoothstep(cloudBase-CLOUD_RIDGE_REACH_KM,cloudBase+.3,ground);
  return altKm-ground;
}
`;
