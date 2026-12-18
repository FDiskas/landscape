/** Sky, stars, aerial perspective and the air the light crosses. */
export const SKY = /* glsl */ `
// ---------------------------------------------------------------- sky
vec3 starField(vec3 rd){
  vec3 g=rd*420.;
  vec3 h=hashCell(ivec3(floor(g))+ivec3(1<<16),97u);
  vec3 d=fract(g)-(.25+.5*h.zxy);
  float core=exp(-dot(d,d)*90.);
  return vec3(.85,.92,1.)*step(.982,h.x)*core*pow(h.y,5.)*7.*smoothstep(0.,.2,rd.y);
}

vec3 skyRadiance(vec3 rd,float mu,out vec3 air){
  float y=rd.y+.035;
  float fall=sqrt(.0009+y*y);
  vec3 high=mix(zenith,horizon,exp(-9.1*fall));
  vec3 low=mix(below,horizon,exp(-6.5*fall));
  vec3 color=mix(low,high,smoothstep(-.09,.06,y));
  float a=max(0.,1.-mu);
  vec3 glow=sunColor*halo;
  color+=glow*(.028*exp(-4.9*a)+.152*exp(-30.*a));
  air=color;
  if(rd.y>0.&&cirrus>0.){
    float lift=rd.y+.09;
    // Ice streaks: long along the wind, narrow across it, bent into hooks by a slow warp.
    vec2 dome=rd.xz/lift+cloudShift*.05;
    vec2 streak=vec2(dot(dome,CLOUD_WIND),dot(dome,vec2(-CLOUD_WIND.y,CLOUD_WIND.x)));
    float fp=pixelAngle/(lift*lift);
    vec2 q=streak*vec2(.03,.11);
    q+=(planarNoise(q*.4,1.,.41,fp*.1).rg-.5)*vec2(.05,.22);
    float wisp=planarNoise(q,1.,.83,fp*.08).r*.6+planarNoise(q*vec2(2.2,3.4),1.,.29,fp*.25).g*.4;
    float veil=smoothstep(.6,.88,wisp)*cirrus*smoothstep(0.,.18,rd.y);
    color+=veil*(sunColor*(.04+.3*exp(-7.*a))+skyLight*.5);
  }
  if(stars>0.&&rd.y>0.)color+=starField(rd)*stars;
  color+=glow*(.34*exp(-170.*a)+1.5*exp(-1470.*a)+7.*exp(-14500.*a));
  float disk=smoothstep(.99996,.999985,mu);
  return color+sunColor*40.*disk;
}

/** Air mass along the ray (km at ground density) for a density that falls off with height. */
float airPath(vec3 ro,vec3 rd,float t,float falloff){
  float k=rd.y*falloff;
  float path=abs(k)>1e-4?(1.-exp(-t*k))/k:t;
  return exp(-ro.y*falloff)*path;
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
  float vis=1.;
  for(int i=0;i<2;i++){
    float reach=i==0?FAR_RIDGE_NEAR_KM:FAR_RIDGE_FAR_KM;
    vec3 q=p+sunDir*reach;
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
    for(int j=0;j<3;j++){
      vec3 q=p+sunDir*(j==0?.3:j==1?1.3:4.5);
      vis*=smoothstep(-.05,.12,q.y-baseHeight(q.xz));
    }
    vis*=farRidgeVisibility(p);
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
  // Over a green land the far air is not neutral blue: ranges go blue-green with distance. The in-scatter leans teal
  // (less red, a little more green), and only as much as the air is already cool, so warm dusk air keeps its colour.
  // It is the glow that carries it, so near ground is untouched and the tint grows as the air thickens.
  float cool=sat((air.b-air.r)/max(air.b,1e-3)*5.);
  scatter*=mix(vec3(1),vec3(.8,1.07,.96),cool);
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
 * Cloud form follows the sky cover. A sparse sky holds small broken fair-weather puffs, a middling one tall sculpted
 * cumulus, a heavy one an interconnected stratocumulus deck with dark thick bases. The presets' own type still counts.
 */
float cloudLayerAmount(){return max(cloudLayer,.85*smoothstep(.62,.9,cloudCoverage));}
float cloudDarkAmount(){return max(cloudDark,.55*smoothstep(.65,.95,cloudCoverage));}
float cloudTowerShift(){
  float sculpted=smoothstep(.25,.45,cloudCoverage)*(1.-smoothstep(.65,.85,cloudCoverage));
  return .22*sculpted-.25*(1.-smoothstep(.12,.32,cloudCoverage))-.3*smoothstep(.7,.95,cloudCoverage);
}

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
