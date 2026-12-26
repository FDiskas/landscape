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

uniform sampler2D cloudShadowTex;

// Horizontal displacement per kilometre of fall, shared by the rain
// source at cloud base and the slant of the shaft below it.
vec2 rainDrift(){
  vec2 wind=cloudNsGeom.yz*cloudNs.x+cloudCbGeom.yz*cloudCb.x;
  return wind*(.19+.016*min(windSpeed,28.))/max(.001,cloudNs.x+cloudCb.x);
}
float rainAt(vec2 xz){
  if(max(cloudNs.x,cloudCb.x)<=.004)return 0.;
  vec2 uv=xz/tileSize;
  // The map ends here: let the rain thin out before it does.
  float inside=1.-smoothstep(.38,.49,max(abs(uv.x),abs(uv.y)));
  return inside>0.?textureLod(cloudShadowTex,uv+.5,0.).g*inside:0.;
}
float cloudShadow(vec3 p){
  if(cloudGlobalCover<=.004||sunDir.y<=.01)return 1.;
  return textureLod(cloudShadowTex,p.xz/tileSize+.5,0.).r;
}
// Follow the light down to its footprint before looking up the shadow.
float cloudBeam(vec3 p){
  if(cloudGlobalCover<=.004||sunDir.y<=.01)return 1.;
  float height=pointAltitudeKm(p);
  float floorKm=max(waterAt(p.xz),baseHeight(p.xz));
  vec3 foot=p-sunDir*(max(0.,height-floorKm)/sunDir.y);
  float visibility=cloudShadow(foot);
  float top=max(cloudTop,cloudBase+.5);
  return mix(visibility,1.,smoothstep(top,top+1.,height));
}
float squallStrength(){
  return isOcean*smoothstep(16.,36.,windSpeed)*smoothstep(.42,.85,cloudGlobalCover)
    *(1.-smoothstep(.06,.68,cameraAltitudeKm));
}

/** Strength of the pale band between blue and orange when the sun is low. */
const float PALE_BAND=.48;
/** Diffuse sky and stars. The direct beam is added only after testing terrain and clouds. */
vec3 skyRadiance(vec3 rd,float coneAngle,out vec3 air){
  float mu=dot(rd,sunDir);
  float y=rd.y+.035;
  float fall=sqrt(.0009+y*y);
  // At grazing sun angles the warm aerosol layer reaches higher into the sky.
  float twilight=(1.-smoothstep(.02,.38,sunDir.y))*smoothstep(-.15,.04,sunDir.y)*(1.-stars);
  float nearHorizon=exp(-(9.1-3.1*twilight)*fall);
  vec3 high=mix(zenith,horizon,nearHorizon);
  // Between a blue zenith and a warm horizon the real sky turns pale, not purple: light scattered twice fills in the green.
  float warmHorizon=twilight*sat((horizon.r-horizon.b)/max(horizon.r,.01));
  high.g+=PALE_BAND*warmHorizon*nearHorizon*(1.-nearHorizon)*max(horizon.g,zenith.g*2.);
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
  // Measured up from the lower end: down from space the exponential would overflow.
  float k=abs(endY-startY)/max(t,1e-4)*falloff;
  float path=k>1e-4?(1.-exp(-t*k))/k:t;
  return exp(-min(startY,endY)*falloff)*path;
}

/** Transmittance and in-scattered light of the air between the eye and a point. */
struct AirLayer{vec3 transmit;vec3 glow;};

// Samples along a view ray that test whether the air there is in the sun or in a mountain's shadow.
const int AIR_STEPS=6;
// Forward scatter of the sun in haze: a bright sun low behind a ridge must lift the air, not drown the ridge in a blob.
const float SUN_HAZE_GLOW=.016;

// Glow of the air under a view from above: how far it leaves the sky model's colour, and how blue it is.
const float AIR_BELOW_GLOW=.62,AIR_BELOW_ZENITH_SHARE=.42;

/** How much of the sun's disc is above the horizon: 0 once it has set, 1 when it is clearly up. */
float sunRise(){
  return smoothstep(-.06,.04,sunDir.y);
}

/** Distance (km) from which the air of a whole range counts, and its extinction per km. */
const float FAR_AIR_START_KM=14.,FAR_AIR=.0125;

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
  if(cloudGlobalCover<=.004&&minEndY+sunDir.y*.3>maxHeight+.15)return 1.;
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
      if(vis>0.)vis*=farRidgeVisibility(p);
    }
    total+=weight;
    if(vis>0.)lit+=weight*vis*cloudBeam(p);
  }
  return total>1e-5?lit/total:1.;
}

/**
 * Molecules scatter blue most and thin out slowly with height; aerosols scatter
 * all colours, mostly forward, and stay in the valleys. Distant ranges turn
 * blue first, then pale, and the haze brightens toward the sun where the sun reaches it.
 */
AirLayer airBetween(vec3 ro,vec3 rd,float t,vec3 air){
  // Air glows with the light that crosses it, not with the dark colour the sky model has under the horizon.
  // With that colour, land seen from above turned deep blue instead of pale (iquilezles.org/articles/fog).
  air=mix(air,mix(horizon,zenith,AIR_BELOW_ZENITH_SHARE),AIR_BELOW_GLOW*smoothstep(.02,-.22,rd.y));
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
  float blTau=grazing*.86*min(haze,2.);
  tauR+=RAYLEIGH*blTau*3.6;
  tauM+=blTau;
  // Over many tens of km even clear mountain air fades a range, so that far peaks never outshine the near ones.
  float farAir=max(t-FAR_AIR_START_KM,0.)*FAR_AIR*haze*exp(-min(startY,endY)*.22)*(1.-smoothstep(6.,14.,cameraAltitudeKm));
  tauR+=vec3(.55,.8,1.15)*farAir;
  tauM+=farAir*.45;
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

/** Light of a volume (premultiplied, transmittance in a), such as cloud or fog, seen through the air in front of it. */
vec3 hazedVolume(vec4 volume,vec3 ro,vec3 rd,float depth,vec3 air){
  AirLayer a=airBetween(ro,rd,depth,air);
  return volume.rgb*a.transmit+a.glow*(1.-volume.a);
}

/**
 * Height (km) of a cloud point above the highest ground within reach of its walls. Near the eye the walls are read
 * on three more points, so cloud stays off the cliffs it stands beside.
 */
float cloudClearance(vec3 p,float altKm,float footprint){
  vec2 at=p.xz;
  if(length(at)>LOCAL_PATCH_LIMIT_KM)return 10.;
  float ground=baseHeight(at);
  if(footprint<CLOUD_WALL_FOOTPRINT_KM){
    vec2 reach=vec2(CLOUD_WALL_REACH_KM,0);
    ground=max(ground,max(baseHeight(at+reach),max(baseHeight(at+reach*vec2(-.5,.866)),baseHeight(at+reach*vec2(-.5,-.866)))));
  }
  return altKm-ground;
}
`;
