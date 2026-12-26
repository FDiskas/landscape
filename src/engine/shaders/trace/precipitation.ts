import { RAINBOW_ARCS } from "../rainbow";

/** Precipitation uses the same cloud columns for the view, reflections and surface response. */
export const PRECIPITATION = /* glsl */ `
/** How far (km) showers are followed, and in how many steps. */
const float RAIN_REACH_KM=42.;
const int RAIN_STEPS=22;

// Impacts have independent positions, birth times and lifetimes. Filter
// the damped capillary wake before its rings become thinner than a pixel.
vec2 rainSlope(vec2 xz,float rain,float fp){
  if(rain<.001||fp>=.000016)return vec2(0);
  vec2 q=(xz+waveOffset)*5000.;
  ivec2 origin=ivec2(floor(q));
  vec2 slope=vec2(0);
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
    ivec2 cell=origin+ivec2(i,j);
    vec3 drop=hashCell(ivec3(cell,7),619u);
    float time=cloudTime*(1.55+.87*drop.z)+drop.x;
    vec3 traits=hashCell(ivec3(cell,int(floor(time))),389u);
    if(traits.z>rain)continue;
    float age=fract(time);
    vec2 delta=q-vec2(cell)-traits.xy;
    float radius=length(delta);
    float offset=radius-age*(.63+.21*drop.y);
    float envelope=exp(-92.*offset*offset)*smoothstep(0.,.09,age)*(1.-smoothstep(.2,.94,age));
    slope+=delta/max(.012,radius)*envelope*sin(offset*(52.+24.*drop.y));
  }
  return .095*slope*(1.-smoothstep(.000003,.000016,fp));
}

${RAINBOW_ARCS}
/** Whether VR moves and draws over this picture what does not stand still, so that it must not be painted in. */
uniform bool stillPicture;
/** The sky is brighter inside the first bow than between the two. */
vec3 rainbows(float mu){
  float inside=1.-smoothstep(.69,.74,antisolarAngle(mu));
  return (stillPicture?vec3(0):rainbowArcs(mu))+inside*.11;
}
/** How much sunlight the drops along the last ray scatter towards the eye: a bow is as bright as this. */
float sunlitRain=0.;

// Integrate wind-sheared showers below their source. A break in the
// cloud deck illuminates the suspended drops, even over shaded land.
vec4 rainVolume(vec3 ro,vec3 rd,float endKm,float cone,float jitter){
  sunlitRain=0.;
  float reach=min(endKm,RAIN_REACH_KM);
  float spindrift=isOcean*smoothstep(18.,39.,windSpeed)*smoothstep(.16,2.,swell.w+chop.w);
  if((max(cloudNs.x,cloudCb.x)<=.004&&spindrift<=.001)||reach<.003)return vec4(0,0,0,1);
  float base=mix(cloudNs.y,cloudCb.y,cloudCb.x/max(.001,cloudNs.x+cloudCb.x));
  base=max(.05,base);
  if(ro.y>base+.4&&rd.y>=0.)return vec4(0,0,0,1);
  if(rd.y>.001)reach=min(reach,(base+.4-ro.y)/rd.y);
  float mu=dot(rd,sunDir);
  float bowShare=sunRise()*(1.-stars);
  vec3 bow=rainbows(mu)*bowShare;
  vec3 scatter=vec3(0);
  float transmit=1.;
  float strength=smoothstep(.04,.69,max(cloudNs.x,cloudCb.x));
  int steps=quality==0?12:RAIN_STEPS;
  vec2 drift=rainDrift();
  vec3 diffuse=mix(skyLight,vec3(dot(skyLight,vec3(.21,.72,.07))),.68*strength);
  float forward=hg(mu,.71);
  for(int i=0;i<RAIN_STEPS;i++){
    if(i>=steps||transmit<.006)break;
    float f=(float(i)+jitter)/float(steps);
    float t=reach*f*f;
    float stride=2.*reach*f/float(steps);
    vec3 p=ro+rd*t;
    float y=pointAltitudeKm(p);
    if(y>base+.4)continue;
    float ground=baseHeight(p.xz);
    float above=max(0.,y-max(waterAt(p.xz),ground));
    vec2 q=p.xz+drift*above;
    float column=rainAt(q);
    // Spray remains suspended over the sea between breaking crests.
    float blown=spindrift*exp(-above*43.)*(1.-smoothstep(.0,.004,ground-waterLevel));
    if(column<.001&&blown<.001)continue;
    float fp=max(cone*t,.047*stride);
    vec2 u=q+waveOffset-drift*cloudTime*.032;
    vec4 bank=detailNoise(u,6.7,.41,fp);
    float fibres=detailNoise(u+(bank.ba-.48)*.17,.77,.71,fp).b;
    float density=column*smoothstep(.30,.72,bank.g*.62+bank.b*.15+fibres*.23);
    density*=1.-smoothstep(base-.1,base+.25,y);
    float rain=density*density*(.05+.44*strength);
    float salt=blown*(.39+3.46*bank.b);
    float extinction=rain+salt;
    if(extinction<.0001)continue;
    float dt=exp(-extinction*stride);
    float sun=cloudBeam(p)*sunRise();
    if(sunDir.y<.25)sun*=farRidgeVisibility(p);
    vec3 ambient=diffuse*(.69+.66*bank.g)+.12*horizon;
    vec3 beam=sunColor*sun*(.16+.043*forward+bow);
    vec3 seaHaze=.41*diffuse+.083*horizon+sunColor*(.002+.004*forward)*sunRise();
    vec3 light=(rain*(ambient+beam)+salt*seaHaze)/extinction;
    scatter+=transmit*(1.-dt)*light;
    sunlitRain+=transmit*(1.-dt)*rain/extinction*sun*bowShare;
    transmit*=dt;
  }
  return vec4(scatter,transmit);
}
`;
