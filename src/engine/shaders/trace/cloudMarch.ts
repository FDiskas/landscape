import { CLOUD_FIELD } from "./cloudField";

/** How sunlight and skylight pass through the low clouds, and the walk of a view ray through them. */
export const CLOUD_MARCH = /* glsl */ `
${CLOUD_FIELD}
// ---------------------------------------------------------------- light in the low clouds
/** What a cloud point sees toward the sun. */
struct SunView{
  float depth;  // optical depth of the cloud in between
  float facing; // cosine of the angle between the cloud's surface and the sun, below 0 on the far side
};

/**
 * Optical depth from a point toward the sun. The steps lengthen, because light deep in a cloud no longer
 * depends on small shapes. The field is a distance, so how fast it falls along the first steps is the cosine
 * of the sun's angle to the surface: a directional derivative (iquilezles.org/articles/derivative), which
 * needs no normal and no extra reading of the field.
 */
SunView sunView(vec3 p,float inside,Weather weather,float jitter,float fp,int steps){
  float depth=0.,from=0.,facing=0.,len=CLOUD_SUN_STEP_KM*1.4;
  for(int i=0;i<CLOUD_SUN_STEPS;i++){
    if(i>=steps)break;
    // Each sample falls anywhere in its stretch. At set distances the shadow of an anvil would come down in stripes.
    float gone=from+len*(.12+.88*fract(jitter+float(i)*.618));
    vec3 q=p+sunDir*gone;
    float alt=pointAltitudeKm(q);
    if(alt>cloudShellTop+.05)break;
    CloudPoint c=cloudAt(q,alt,weather,max(fp,len*CLOUD_SUN_BLUR),i<2);
    // The first sample feels the small billows, the second the large ones.
    if(i<2)facing+=clamp((inside-c.inside)/gone*CLOUD_FACING_GAIN,-1.,1.)*(i==0?.45:.55);
    depth+=c.density*c.extinction*len*CLOUD_LIGHT_EXTINCTION;
    if(depth>CLOUD_SUN_DEPTH_CAP)break;
    from+=len;
    len*=3.;
  }
  return SunView(depth,facing);
}

vec3 overcastSky(float cover);

/** Everything about a view ray that the light of its cloud points shares. */
struct CloudLight{
  float forward,broad,mu;
  vec3 dome,horizonGlow,ground;
};

CloudLight cloudLight(vec3 rd){
  float mu=dot(rd,sunDir);
  const vec3 LUMA=vec3(.2126,.7152,.0722);
  // Droplets scatter all colours alike, so light that has crossed the cloud loses the blue of the sky.
  vec3 dome=mix(skyLight,vec3(dot(skyLight,LUMA)),.14);
  vec3 rim=mix(horizon,vec3(dot(horizon,LUMA)),.35);
  float nearWater=1.-smoothstep(.2,1.6,cloudBase-waterLevel);
  vec3 ground=bounce*mix(vec3(1),vec3(.78,.94,1.16),.6*nearWater);
  return CloudLight(min(.50*hg(mu,.65),.85)+.32*hg(mu,.30)+.13*hg(mu,-.35),.55*hg(mu,.42)+.45,mu,dome,rim,ground);
}

/** How much of the sky's light is left at this elevation (sine) of the sun: none on the night side of the planet. */
float daylight(float sunElev){return smoothstep(-.20,.15,sunElev);}

/** Light a cloud point sends to the eye, from what it sees of the sun and the cloud above it. */
vec3 cloudRadiance(CloudLight l,CloudPoint c,vec3 sun,SunView view,float sunElev){
  const vec3 LUMA=vec3(.2126,.7152,.0722);
  float tau=view.depth;
  float roof=c.column*c.extinction*CLOUD_LIGHT_EXTINCTION*.55;
  // Light that has scattered many times leaves a cloud as from a matt wall: by the angle of the surface to the sun.
  // Half of it wraps past the edge of the light, because it travels through the cloud.
  float wrapped=sat(.5+.5*view.facing);
  float matt=wrapped*wrapped;
  // Each further order of scattering reaches deeper, spreads wider and weighs less.
  // A thin rim holds too few droplets to glow, except close to the sun, where it is the silver lining.
  float powder=1.-.78*exp(-c.density*5.2-tau*1.6)*(1.-smoothstep(.72,.98,l.mu));
  float first=.60*l.forward*exp(-tau)*powder;
  float second=.54*l.broad*exp(-.26*tau)*matt;
  float third=.10*exp(-.07*tau)*(.25+.75*matt);
  // What is left diffuses through the whole cloud. It is what lights a thick base, and it is grey.
  float diffuse=.055/(1.+.06*(min(tau,CLOUD_SUN_DEPTH_CAP)*.5+roof));
  vec3 grey=vec3(dot(sun,LUMA));
  vec3 direct=sun*(first+second)+mix(sun,grey,.35)*third+mix(sun,grey,.62)*diffuse*(.35+.65*smoothstep(-.05,.4,sunElev));
  float fromAbove=1./(1.+.16*roof);
  float openSide=.40+.60*c.cavity;
  // The far side of a cloud looks at the open sky, which is what makes its shade blue.
  float skySide=.12*(1.-wrapped);
  vec3 ambient=l.dome*(.05+.34*fromAbove+skySide)*openSide+l.horizonGlow*.075*openSide+l.ground*.22*(1.-.75*c.h);
  ambient*=min(1.,daylight(sunElev)/max(daylight(sunDir.y),.05));
  float crease=mix(.56,1.08,c.cavity);
  return (direct*crease+ambient)*mix(vec3(1),vec3(.90,.97,1.05),.5*c.ice);
}

/** Where a ray is inside the shell that holds the low clouds: from and to (km), empty when to<=from. */
vec2 cloudShellSpan(vec3 ro,vec3 rd,float tEnd){
  vec2 top=sphereHit(ro,rd,EARTH_CENTER,EARTH_RADIUS+cloudShellTop);
  if(top.y<=0.)return vec2(1.,0.);
  vec2 span=vec2(max(top.x,0.),min(min(top.y,tEnd),max(top.x,0.)+CLOUD_FAR_KM));
  float bottom=max(cloudShellBase-.35,0.);
  vec2 base=sphereHit(ro,rd,EARTH_CENTER,EARTH_RADIUS+bottom);
  if(pointAltitudeKm(ro)<bottom){
    if(base.y<=0.)return vec2(1.,0.);
    span.x=max(span.x,base.y);
  }else if(base.x>span.x){
    span.y=min(span.y,base.x);
  }
  return span;
}

/**
 * Walks a view ray through all low and towering clouds. In clear air it steps as far as the field allows, at a
 * cloud's surface it takes steps of a few pixels. Returns light and transmittance, before the air in front.
 */
vec4 traceLowClouds(vec3 ro,vec3 rd,float tEnd,float jitter,float stepScale,float cone,out float depth){
  depth=tEnd;
  if(cloudShellTop<=cloudShellBase+.01)return vec4(0,0,0,1);
  vec2 span=cloudShellSpan(ro,rd,tEnd);
  if(span.y<=span.x)return vec4(0,0,0,1);

  CloudLight scene=cloudLight(rd);
  bool inMotion=quality==0;
  int maxSteps=inMotion?28:quality==1?44:quality==2?60:CLOUD_MAX_STEPS;
  int sunSteps=inMotion?2:quality==1?3:quality==2?4:CLOUD_SUN_STEPS;
  float start=inMotion?jitter:fract(voxelDither.x+.5-blueSequence.x+sequence);

  float transmittance=1.;
  vec3 light=vec3(0);
  float weight=0.,weightedT=0.;
  float midShadow=1.,midAt=-1e9;
  float stride=0.;
  int returns=0;
  SunView sunward=SunView(1.5,0.);
  // From far above, a step of a few pixels would pass the whole layer.
  float longest=max((span.y-span.x)/CLOUD_LEAST_STEPS,CLOUD_MIN_STEP);
  float t=span.x+start*min(longest,max(CLOUD_MIN_STEP,span.x*CLOUD_STEP_GROWTH)*stepScale*2.);

  for(int i=0;i<CLOUD_MAX_STEPS+CLOUD_RETURNS;i++){
    // A return is extra. Paid from the budget, it would leave distant clouds half drawn.
    int taken=i-returns;
    if(taken>=maxSteps||t>=span.y)break;
    vec3 p=ro+rd*t;
    float altKm=pointAltitudeKm(p);
    float seen=exp(-(RAYLEIGH.g*airPath(ro,rd,t,RAYLEIGH_FALLOFF)+MIE*airPath(ro,rd,t,MIE_FALLOFF))*haze);
    if(seen<CLOUD_HAZED_OUT)break;
    Weather weather=weatherAt(pointEcef(p),t*cone,cloudFront);
    float pixels=max(CLOUD_MIN_STEP,t*CLOUD_STEP_GROWTH)*stepScale;
    float fine=min(longest,pixels);
    // Spread what is left of the budget over what is left of the way, so no cloud is cut off in the distance.
    float left=float(maxSteps-taken);
    float even=max(t,1.5)*(pow(max(span.y/max(t,1.5),1.),1./left)-1.);
    float spent=float(taken)/float(maxSteps);
    fine=max(fine,even*smoothstep(.25,1.,spent));

    CloudPoint c=cloudAt(p,altKm,weather,max(t*cone,fine*.10),true);
    // Long strides all end at the same depth under the surface, so every step needs its own random part.
    float share=fract(start+float(i)*.618);
    float stagger=.45+1.1*share;
    if(c.density<=.003){
      stride=c.clear*(.62+.38*share)+fine*stagger;
      t+=stride;
      continue;
    }
    // Under a steep anvil the field promises more room than there is, and far out the budget makes the steps long.
    // Light read that deep is too dark and shows the steps as stripes, so a long stride that ended inside goes back.
    if(stride>pixels*2.&&returns<CLOUD_RETURNS){
      float back=stride*(.45+.3*share);
      stride-=back;
      t-=back;
      returns++;
      continue;
    }
    stride=0.;
    float ds=fine*stagger;
    if(!inMotion&&(cloudAc.x>.004||cloudAs.x>.004)&&t<95.&&t-midAt>max(16.,t*.20)){
      midShadow=midLayerShadow(p);
      midAt=t;
    }
    // The first steps into a cloud make its face. Behind them the light changes slowly, so every second step reads it.
    bool face=transmittance>(inMotion?.85:.5);
    if(face||(transmittance>.12&&(i&1)==0))sunward=sunView(p,c.inside,weather,fract(lightJitter+float(i)*.618),max(t*cone,.004),sunSteps);
    float faded=smoothstep(CLOUD_HAZED_OUT,.30,seen)*(1.-smoothstep(CLOUD_FAR_KM*.7,CLOUD_FAR_KM,t-span.x));
    float sigma=c.density*c.extinction*CLOUD_EXTINCTION*faded;
    float sunElev=mix(sunDir.y,dot(normalize(p-EARTH_CENTER),sunDir),smoothstep(18.,80.,t+cameraAltitudeKm));
    vec3 sun=cloudSunAtElev(altKm,sunElev)*midShadow;
    vec3 radiance=cloudRadiance(scene,c,sun,SunView(sunward.depth+min(sigma*ds*.25,1.),sunward.facing),sunElev);
    float stepT=exp(-sigma*ds);
    float absorbed=transmittance*(1.-stepT);
    light+=radiance*absorbed;
    weight+=absorbed;weightedT+=absorbed*t;
    transmittance*=stepT;
    if(transmittance<CLOUD_OPAQUE)break;
    t+=ds;
  }
  if(weight>0.)depth=weightedT/weight;
  return vec4(light,transmittance);
}
`;
