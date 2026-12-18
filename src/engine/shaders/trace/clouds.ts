/** The cumulus layer: body, detail, light march and the cloud trace. */
export const CLOUDS = /* glsl */ `
// ---------------------------------------------------------------- clouds
/** Cloud body before fine detail: density (x) and height within the layer (y). */
vec2 cloudBody(vec3 q,float footprint){
  float h=(q.y-cloudBase)/(cloudTop-cloudBase);
  if(h<=0.||h>=1.)return vec2(0,h);
  float layer=cloudLayerAmount();
  vec4 broad=planarNoise(q.xz,WEATHER_KM,.31,0.);
  vec2 alongWind=vec2(dot(q.xz,CLOUD_WIND)/STREET_STRETCH,dot(q.xz,vec2(-CLOUD_WIND.y,CLOUD_WIND.x)));
  vec4 local=planarNoise(alongWind,WEATHER_KM*.29,.47,0.);
  // Clear gaps and cloud streets: a contrasty weather map, not an even sprinkle.
  float weather=smoothstep(.3,.75,broad.r*.55+local.g*.45);
  // A sheet (stratocumulus, stratus) is not a sprinkle of puffs: the weather map only thins it, so gaps are few and broken.
  float coverage=sat(cloudCoverage*mix(.15+1.7*weather,.7+.8*weather,layer));
  if(coverage<=.01)return vec2(0,h);
  // Flat bases at the condensation level; towers grow where the air is most unstable.
  float tower=sat((broad.b*.5+local.r*.5-.3)/.45)*mix(.55,1.,coverage);
  tower=sat(tower+(cloudTower-FAIR_WEATHER_TOWER)*.9+cloudTowerShift());
  float ridge;
  float clearance=cloudClearance(q,footprint,ridge);
  // A sheet is some hundred metres deep, its top rising and falling in broad swells; puffs grow from a flat base to their own tops.
  float top=mix(mix(.22,.5,layer)+layer*(local.r-.5)*.25,1.,tower);
  // Air flowing over a ridge is lifted, and so is the cloud's top.
  top=min(top*(1.+.25*ridge),1.);
  // The condensation level is not a ruler line: it undulates at three scales, rises over ridges and sinks, softer, in humid air.
  float humid=cloudHumidity();
  float undulation=((local.b-.5)*.06+(local.a-.5)*.04+(broad.a-.5)*.05)*mix(1.,.5,layer);
  float base=max(CLOUD_BASE_RISE+undulation+ridge*CLOUD_RIDGE_LIFT-humid*.03,0.);
  float fade=.06+.05*humid;
  // Virga: where the cloud is thick, columns of its bottom hang down toward the shell's floor.
  float virga=0.;
  if(h<base+fade){
    float streak=planarNoise(q.xz,CLOUD_VIRGA_KM,.73,footprint).g;
    virga=smoothstep(.6,.88,streak)*sat(.3+.7*tower+cloudDarkAmount())*(1.-.6*layer);
  }
  float lower=base*(1.-virga);
  // Walls and the ground thin the cloud, raggedly, instead of cutting it off along the cliff.
  float wall=smoothstep(0.,CLOUD_WALL_CLEARANCE_KM*(.6+.8*local.g),clearance);
  float gradient=smoothstep(lower,lower+fade,h)*(1.-smoothstep(top*mix(.4,.2,layer),top,h))*wall;
  if(gradient<=0.)return vec2(0,h);
  // One noise tile puts one cloud to a cell, repeated every 10 km: from above, rows of identical clouds. A second
  // lattice, turned and at an unrelated spacing, is blended in, so cells never line up and nothing repeats in view.
  vec4 shape=ditheredNoise(q+vec3(0,cloudEvolve,0),CLOUD_SHAPE_KM,footprint);
  vec3 turned=vec3(q.x*.8+q.z*.6+7.3,q.y+.9-cloudEvolve*.8,q.z*.8-q.x*.6+3.1);
  vec4 other=ditheredNoise(turned,CLOUD_SHAPE_KM*1.37,footprint);
  float cells=shape.g*.625+shape.b*.25+shape.a*.125;
  float cellsOther=other.g*.625+other.b*.25+other.a*.125;
  float puffs=(sat((shape.r-.66)/.32)*.35+sat((other.r-.66)/.32)*.25)+(sat((cells-.25)/.45)*.22+sat((cellsOther-.25)/.45)*.18);
  float sheet=sat((cells*.6+cellsOther*.4-.28)/.32);
  float body=mix(puffs,sheet,layer);
  return vec2(sat(remap(body*gradient,1.-coverage,1.,0.,1.)),h);
}

/**
 * Cumulus after the Nubis model: billows carve rounded cauliflower lobes into
 * the upper cloud, inverted billows tear the base into ragged wisps, and a fine
 * octave erodes the thin edges into tendrils and micro-billows.
 */
float cloudDetail(vec3 q,vec2 body,float footprint,out float cavity){
  float layer=cloudLayerAmount();
  vec4 b=ditheredNoise(q+vec3(0,-body.y*.3+cloudEvolve*2.5,0),CLOUD_BILLOW_KM,footprint);
  float billow=b.g*.625+b.b*.25+b.a*.125;
  float upper=sat(body.y*5.);
  // A sheet has soft swells and not cauliflower lobes.
  float carve=mix(billow*.4,1.-billow,upper)*(1.-.3*layer);
  // The billow field stands in for self-shadow: lobes catch light, the creases between them are shaded.
  cavity=mix(.5,billow,upper*(1.-.5*layer));
  float d=sat(remap(body.x,carve*.6,1.,0.,1.));
  if(d<=0.)return 0.;
  vec4 w=ditheredNoise(q+(b.gba-.5)*.35+vec3(0,cloudEvolve*6.,0),CLOUD_WISP_KM,footprint);
  float wisp=w.g*.6+w.b*.4;
  float finest=1.-smoothstep(CLOUD_MICRO_FADE_NEAR,CLOUD_MICRO_FADE_FAR,footprint);
  if(finest>0.){
    vec4 m=ditheredNoise(q.zyx*vec3(1.,1.15,1.)+(w.gba-.5)*.12+vec3(7.7,0,3.1),CLOUD_MICRO_KM,footprint);
    float micro=m.g*.6+m.b*.4;
    // Subtracted, not multiplied: where the body is thin the bite splits it into separate shreds. Sparse skies are most broken, sheets least.
    float broken=1.-smoothstep(.1,.4,cloudCoverage);
    float edge=1.-smoothstep(0.,.55,body.x);
    float bite=(.7+.3*upper)*(1.+.6*broken)*(1.-.4*layer)*finest;
    d-=CLOUD_EDGE_ERODE*bite*edge*sat((.62-micro)*3.);
    cavity=sat(cavity+(micro-.5)*.9*finest*upper);
    if(d<=0.)return 0.;
  }
  // A steep ramp past the carved edge gives the crisp rims of a growing cumulus;
  // the base, seen edge-on, stays smooth instead of streaked.
  return min(sat(remap(d,(1.-wisp)*mix(.08,.22,upper)*(1.-.3*layer),1.,0.,1.))*mix(2.2,1.8,layer),1.);
}

vec3 cloudSpace(vec3 p){return vec3(p.x+cloudShift.x,p.y,p.z+cloudShift.y);}

/** Undetailed density, for shadows and light paths; a fixed carve stands in for the billows. */
float cloudCoarse(vec3 p,float footprint){
  return sat(remap(cloudBody(cloudSpace(p),footprint).x,.18,1.,0.,1.));
}

/**
 * Optical depth toward the sun. Trilinear noise has creases at every voxel; a
 * jittered start spreads them over the accumulated samples, so they do not
 * print as bands of light and shade.
 */
float sunOpticalDepth(vec3 p,float jitter){
  float depth=0.,len=.06*(.7+.6*jitter);
  vec3 q=p;
  for(int i=0;i<7;i++){
    q+=sunDir*len;
    depth+=cloudCoarse(q,len)*len;
    len*=1.6;
  }
  return depth*CLOUD_EXTINCTION;
}

/**
 * Where a ray lies at a height (km) above the round Earth: the roots of
 * ro.y + rd.y*t + t*t/(2R) = level, nearer first. False when the ray never reaches it.
 */
bool curvedLevel(vec3 ro,vec3 rd,float level,out vec2 roots){
  float k=.5/EARTH_RADIUS;
  float c=ro.y-level;
  float disc=rd.y*rd.y-4.*k*c;
  roots=vec2(0);
  if(disc<0.)return false;
  float q=-.5*(rd.y+(rd.y>=0.?1.:-1.)*sqrt(disc));
  roots=abs(q)<1e-9?vec2(0):vec2(q/k,c/q);
  roots=vec2(min(roots.x,roots.y),max(roots.x,roots.y));
  return true;
}

vec3 overcastSky(float cover);

vec4 traceClouds(vec3 ro,vec3 rd,float tEnd,float jitter,float stepScale,float cone,out float depth){
  depth=tEnd;
  if(cloudCoverage<=.001)return vec4(0,0,0,1);
  // The layer is a shell around the Earth, so far off it sinks toward the horizon.
  vec2 top,base;
  if(!curvedLevel(ro,rd,cloudTop,top))return vec4(0,0,0,1);
  float t0=max(top.x,0.),t1=top.y;
  if(curvedLevel(ro,rd,cloudBase,base)){
    // Under the base the ray is out of the layer between its two crossings: start after the far one.
    if(base.x<=t0)t0=max(t0,base.y);
  }
  t1=min(t1,min(tEnd,CLOUD_FAR));
  if(t1<=t0)return vec4(0,0,0,1);
  float mu=dot(rd,sunDir);
  // Phase lobes and scattering orders follow Cloud Lab (github.com/lovisdotio/cloud-lab, MIT).
  float humid=cloudHumidity();
  // Humid air carries aerosol, which scatters forward: a wider glow about the sun.
  float phase=.22+.335*hg(mu,.64)+.043*hg(mu,.89)+.13*hg(mu,-.28)+humid*.05*hg(mu,.8);
  float backlit=smoothstep(.03,.91,-mu);
  // Silver lining: a low sun lights the thin rims toward it warmly.
  float lowSun=1.-smoothstep(.08,.5,sunDir.y);
  float liningPhase=hg(mu,.93)*(.012+.04*lowSun);
  vec3 liningColour=sunColor*mix(vec3(1),vec3(1.1,.88,.68),lowSun);
  // Under the deck the light is the overcast dome, a slate blue; a base near a lake also sees the water's sky.
  float dark=cloudDarkAmount();
  vec3 slate=mix(skyLight,overcastSky(1.),.5)*vec3(.85,.97,1.12);
  float nearWater=1.-smoothstep(.2,1.6,cloudBase-waterLevel);
  vec3 groundLight=bounce*mix(vec3(1),vec3(.8,.94,1.14),.7*nearWater);
  float transmittance=1.;
  vec3 light=vec3(0);
  float weight=0.,weightedT=0.;
  // Steps grow with distance, so near clouds keep their billows; empty air is crossed in longer strides.
  // The jitter spans a whole empty stride, or the samples clump into bands.
  float t=t0+cloudStep(t0,stepScale)*CLOUD_EMPTY_STRIDE*jitter;
  for(int i=0;i<CLOUD_MAX_STEPS;i++){
    if(t>=t1)break;
    float ds=cloudStep(t,stepScale);
    vec3 p=ro+rd*t;
    p.y+=earthDrop(t);
    vec3 q=cloudSpace(p);
    // Filter by the pixel, not the step: jittered steps average out across samples.
    float fp=max(t*cone,ds*.03);
    vec2 body=cloudBody(q,fp);
    if(body.x<=0.){t+=ds*CLOUD_EMPTY_STRIDE;continue;}
    float cavity;
    float d=cloudDetail(q,body,fp,cavity);
    if(d>.002){
      // Cloud lost in the haze is not drawn: far banks thin out to the haze colour of the horizon.
      float seen=exp(-(RAYLEIGH.g*airPath(ro,rd,t,RAYLEIGH_FALLOFF)+MIE*airPath(ro,rd,t,MIE_FALLOFF))*haze);
      float h=body.y;
      float under=1.-smoothstep(0.,.22,h);
      // Heavy decks are thicker toward their bases.
      float sigma=d*CLOUD_EXTINCTION*smoothstep(.04,.45,seen)*(1.+.4*dark*under);
      // A hashed start, not the screen-space jitter: that one is correlated between
      // rows, and the light march is noisy enough at low sun to print it as stripes.
      float tau=sunOpticalDepth(p,fract(lightJitter+float(i)*.618))*.75;
      float open=sat(h*1.15);
      // Successive orders: shorter effective optical paths and broader lobes.
      float multiple=(.406+.103*mu)*exp(-.32*tau)+(.221+.02*mu)*exp(-.094*tau)+.068*exp(-.034*tau);
      // Sky light reaches the tops; the bases see mostly the darker ground.
      vec3 fill=skyLight*(.03+.08*h+(.14+.36*h)*open)+groundLight*(.2+.16*(1.-h));
      float shoulder=mix(1.,.49*mix(.42,1.,open)+.06,backlit);
      // Lobes face the sun and the sky; the creases between them are shaded, most in the cloud's upper half.
      float cavityContrast=sat((cavity-.5)*1.5+.5);
      float lobe=mix(1.,.3+1.4*cavityContrast,smoothstep(.08,.4,h)*(1.-.4*cloudLayerAmount()));
      // Powder (Beer-Powder): thin sun-facing edges scatter little, so they are darker than the thicker cloud behind them.
      float powder=mix(1.,sat(1.-exp(-d*7.)),.75*(1.-backlit));
      // The cloud's own multiple scatter is paler than the beam, and a base is shaded blue-grey by the sky, not lit orange by it.
      vec3 multipleColour=mix(sunColor,vec3(dot(sunColor,vec3(.3333))),.45);
      float baseShade=1.-under*(.3+.35*dark);
      vec3 coolFill=slate*under*(.12+.14*dark);
      float rim=1.-sat(d*1.3);
      vec3 lining=liningColour*liningPhase*rim*exp(-tau*.5);
      vec3 radiance=(sunColor*phase*exp(-tau)*powder+multipleColour*multiple*baseShade+fill+coolFill)*shoulder*lobe+lining;
      float stepT=exp(-sigma*ds);
      float absorbed=transmittance*(1.-stepT);
      light+=radiance*absorbed;
      weight+=absorbed;weightedT+=absorbed*t;
      transmittance*=stepT;
      if(transmittance<.01)break;
    }
    t+=ds;
  }
  if(weight>0.)depth=weightedT/weight;
  return vec4(light,transmittance);
}
`;
