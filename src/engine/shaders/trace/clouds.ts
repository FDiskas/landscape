/** The low cloud layer (cumulus to cumulonimbus, stratocumulus to nimbostratus): body, detail, light march and the cloud trace. */
export const CLOUDS = /* glsl */ `
// ---------------------------------------------------------------- clouds
/** Size of the cloud elements against the usual: a layer lifted to altocumulus height is made of small cells. */
float cloudSize(){return mix(1.,CLOUD_HIGH_SCALE,cloudHigh);}

/** Cloud body before fine detail: density (x) and height within the layer (y). */
vec2 cloudBody(vec3 q,float footprint){
  float h=(q.y-cloudBase)/(cloudTop-cloudBase);
  if(h<=0.||h>=1.)return vec2(0,h);
  float layer=cloudLayer;
  // Warped, incommensurate weather lattices prevent visible periodic grids across wide horizons.
  vec4 broadA=detailNoise(q.xz,WEATHER_KM*1.15,.31,0.);
  vec4 broadB=detailNoise(q.xz+vec2(19.3,7.1),WEATHER_KM*1.87,.67,0.);
  vec4 broad=broadA*.62+broadB*.38;
  vec2 alongWind=vec2(dot(q.xz,CLOUD_WIND)/STREET_STRETCH,dot(q.xz,vec2(-CLOUD_WIND.y,CLOUD_WIND.x)));
  vec4 local=detailNoise(alongWind+(broad.rg-.5)*5.5,WEATHER_KM*.37,.47,0.);
  // Clear gaps and cloud streets: a contrasty weather map, not an even sprinkle.
  float weather=smoothstep(.3,.75,broad.r*.55+local.g*.45);
  // A sheet (stratocumulus, stratus) is not a sprinkle of puffs: the weather map only thins it, so gaps are few and broken.
  // A broken sheet (stratocumulus) still has its gaps: its cover follows the weather map nearly as much as puffs do.
  float coverage=sat(cloudCoverage*mix(.15+1.7*weather,.5+1.1*weather,layer)*mix(1.,CLOUD_HIGH_COVER,cloudHigh));
  // Stratus and nimbostratus have no gaps: the weather map does not thin them.
  coverage=mix(coverage,1.,cloudSolid);
  if(coverage<=.01)return vec2(0,h);
  // A cumulonimbus shell is several times deeper than the others; the base and its softness keep their height in km.
  float tall=min(1.,CLOUD_STANDARD_SHELL_KM/(cloudTop-cloudBase));
  // Flat bases at the condensation level; towers grow where the air is most unstable.
  float tower=sat((broad.b*.5+local.r*.5-.3)/.45)*mix(.55,1.,coverage);
  // In a cumulonimbus sky the towers differ in height: the preset's tower bias lifts them less, so the noise still tells a tall one from a low one.
  tower=sat(tower+(cloudTower-FAIR_WEATHER_TOWER)*mix(.9,.5,cloudAnvil)+cloudTowerShift)*(1.-cloudHigh);
  float ridge;
  float clearance=cloudClearance(q,footprint,ridge);
  // A sheet is some hundred metres deep, its top rising and falling in broad swells; puffs grow from a flat base to their own tops.
  float top=mix(mix(.22,.5,layer)+layer*(local.r-.5)*.25*(1.-.8*cloudSolid),1.,tower);
  // Air flowing over a ridge is lifted, and so is the cloud's top.
  top=min(top*(1.+.25*ridge),1.);
  // The condensation level is not a ruler line: it undulates at three scales, rises over ridges and sinks, softer, in humid air.
  float humid=cloudHumidity();
  float undulation=((local.b-.5)*.06+(local.a-.5)*.04+(broad.a-.5)*.05)*mix(1.,.5,layer);
  float base=max(CLOUD_BASE_RISE+undulation+ridge*CLOUD_RIDGE_LIFT-humid*.03,0.)*tall;
  float fade=(.06+.05*humid)*tall;
  // Virga and rain curtains: under thick towers or nimbostratus, soft precipitation veils hang below the base.
  float virga=0.;
  if(h<base+fade){
    float streak=planarNoise(q.xz,CLOUD_VIRGA_KM,.73,footprint).g;
    float rainStrength=sat(.2+.55*tower+cloudDark*.45+cloudAnvil*.25);
    virga=smoothstep(.62,.92,streak)*rainStrength*(1.-.45*layer*(1.-cloudSolid))*.65;
  }
  float lower=base*(1.-virga);
  float baseFade=fade*(1.+1.4*virga);
  // Walls and the ground thin the cloud, raggedly, instead of cutting it off along the cliff.
  float wall=smoothstep(0.,CLOUD_WALL_CLEARANCE_KM*(.6+.8*local.g),clearance);
  float topSoft=mix(.48,.22,layer);
  float gradient=smoothstep(lower,lower+baseFade,h)*(1.-smoothstep(top*topSoft,top,h))*wall;
  // The anvil: the glaciated top of a cumulonimbus spreads downwind into a fibrous ice slab near the tropopause.
  float slab=cloudAnvil*smoothstep(CLOUD_ANVIL_FROM,CLOUD_ANVIL_FROM+.08,h)*(1.-smoothstep(CLOUD_ANVIL_TO-.08,CLOUD_ANVIL_TO,h));
  if(gradient<=0.&&slab<=0.)return vec2(0,h);
  // Wind shear tilts rising turrets gently downwind and pulls a cumulonimbus anvil far ahead of its tower.
  vec2 windOffset=CLOUD_WIND*(h*CLOUD_WIND_SHEAR_KM*(1.-.5*layer)+max(h-CLOUD_ANVIL_FROM,0.)*CLOUD_ANVIL_SHEAR_KM*cloudAnvil);
  vec3 sheared=vec3(q.x-windOffset.x,q.y,q.z-windOffset.y);
  // Domain-warp and rotate two incommensurate lattices so cumulus rows never repeat across clear horizons.
  float size=cloudSize();
  vec2 shapeWarp=(broad.rg-.5)*3.8+(local.ba-.5)*1.6;
  vec3 warped=vec3(sheared.x+shapeWarp.x,sheared.y,sheared.z+shapeWarp.y);
  vec4 shape=ditheredNoise(warped+vec3(0,cloudEvolve,0),CLOUD_SHAPE_KM*size,footprint);
  vec3 turned=vec3(warped.x*.4266+warped.z*.9044+7.3,warped.y+.9-cloudEvolve*.8,warped.z*.4266-warped.x*.9044+3.1);
  vec4 other=ditheredNoise(turned,CLOUD_SHAPE_KM*1.47*size,footprint);
  float cells=shape.g*.625+shape.b*.25+shape.a*.125;
  float cellsOther=other.g*.625+other.b*.25+other.a*.125;
  // Mix multi-lobed convective clusters with smaller broken cells so clouds build turrets instead of smooth single loaves.
  float smallRegion=smoothstep(.3,.68,broad.g*.55+local.a*.45);
  float lobes=mix(.62,.22,smallRegion);
  float puffs=lobes*(sat((shape.r-.64)/.34)*.58+sat((other.r-.64)/.34)*.42)+(1.-lobes)*(sat((cells-.24)/.46)*.55+sat((cellsOther-.24)/.46)*.45);
  // A sheet with less than full cover is broken: its cells are cut higher, so the sky shows between them.
  float sheetCut=.28+.3*(1.-cloudCoverage)*(1.-cloudSolid);
  float sheet=sat((cells*.6+cellsOther*.4-sheetCut)/.32);
  float body=mix(mix(puffs,sheet,layer),.85+.15*sheet,cloudSolid);
  float density=sat(remap(body*gradient,1.-coverage,1.,0.,1.));
  float anvilDensity=slab*sat(coverage*1.35)*(.48+.52*sheet);
  return vec2(max(density,anvilDensity),h);
}

/**
 * Multi-scale cumulus detail: continuous Worley cauliflower carving rises smoothly from the flat
 * condensation base into crisp stacked turrets (no mid-cloud sign-flip seam), curling wisps add
 * entrainment folds, and fine rim turbulence sculpts edges without detaching noisy specks.
 */
float cloudDetail(vec3 q,vec2 body,float footprint,out float cavity){
  float layer=cloudLayer;
  float size=cloudSize();
  vec4 b=ditheredNoise(q+vec3(0,-body.y*.28+cloudEvolve*2.5,0),CLOUD_BILLOW_KM*size,footprint);
  float billow=b.g*.625+b.b*.25+b.a*.125;
  float upper=smoothstep(.03,.28,body.y);
  // Continuous convex carving from subtle base turbulence up to bold cauliflower turrets; sheets stay broader and softer.
  float carveWeight=mix(.22,.62,upper)*(1.-.26*layer)*(1.-.78*cloudSolid);
  float carve=(1.-billow)*carveWeight;
  // Billow convexity drives local ambient occlusion and crease contrast on sunlit turrets.
  cavity=mix(.46,billow,smoothstep(.02,.24,body.y)*(1.-.42*layer)*(1.-.6*cloudSolid));
  float d=sat(remap(body.x,carve,1.,0.,1.));
  if(d<=0.)return 0.;
  vec4 w=ditheredNoise(q+(b.gba-.5)*.28+vec3(0,cloudEvolve*5.5,0),CLOUD_WISP_KM*size,footprint);
  float wisp=w.g*.62+w.b*.38;
  float wispCut=(1.-wisp)*mix(.10,.26,upper)*(1.-.28*layer)*(1.-.78*cloudSolid);
  d=sat(remap(d,wispCut,1.,0.,1.));
  if(d<=0.)return 0.;
  cavity=sat(cavity+(wisp-.5)*.45*upper*(1.-.4*layer));
  float finest=1.-smoothstep(CLOUD_MICRO_FADE_NEAR,CLOUD_MICRO_FADE_FAR,footprint);
  if(finest>0.){
    vec4 m=ditheredNoise(q.zyx*vec3(1.,1.15,1.)+(w.gba-.5)*.10+vec3(7.7,0,3.1),CLOUD_MICRO_KM,footprint);
    float micro=m.g*.6+m.b*.4;
    // Sculpt only the true rim band so edges stay crisp without breaking into isolated stipple specks.
    float rimBand=smoothstep(.02,.22,d)*(1.-smoothstep(.24,.68,d));
    float bite=(.65+.35*upper)*(1.-.35*layer)*(1.-cloudSolid)*finest;
    d-=CLOUD_EDGE_ERODE*bite*rimBand*sat((.58-micro)*2.4);
    cavity=sat(cavity+(micro-.5)*.55*finest*upper);
    if(d<=0.)return 0.;
  }
  // Preserve internal optical density gradients while letting cores reach opacity promptly.
  return sat(d*mix(1.72,1.45,layer));
}

vec3 cloudSpace(vec3 p){return vec3(p.x+cloudShift.x,p.y,p.z+cloudShift.y);}

/**
 * Optical depth toward the sun. One call site of cloudBody keeps shader compile time low on D3D/ANGLE:
 * the first step resolves billow-scale self-shadowing between turrets, while the outer five stretch
 * out to ~4.4 km to catch whole-cloud bulk and neighbouring towers or anvil overhang.
 */
float sunOpticalDepth(vec3 p,float jitter){
  float depth=0.,len=.075*(.7+.6*jitter);
  float extinction=CLOUD_EXTINCTION*cloudDensity;
  float size=cloudSize();
  vec3 q=p;
  for(int i=0;i<CLOUD_SUN_STEPS;i++){
    q+=sunDir*len;
    vec3 sq=cloudSpace(q);
    vec2 body=cloudBody(sq,len);
    if(body.x>0.){
      float carve=.18;
      if(i==0){
        vec4 b=volumeNoise(sq+vec3(0,-body.y*.28+cloudEvolve*2.5,0),CLOUD_BILLOW_KM*size,len);
        float billow=b.g*.625+b.b*.25+b.a*.125;
        carve=(1.-billow)*mix(.22,.56,smoothstep(.03,.28,body.y))*(1.-.26*cloudLayer)*(1.-.78*cloudSolid);
      }
      depth+=sat(remap(body.x,carve,1.,0.,1.))*len;
      if(depth*extinction>CLOUD_SUN_DEPTH_CAP)break;
    }
    len*=1.82;
  }
  return depth*extinction;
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
  // Four-octave multiple-scattering lobes (dual-lobe Mie single scatter broadening into isotropic deep scatter).
  float humid=cloudHumidity();
  float phase0=.18+.32*hg(mu,.68)+.045*hg(mu,.89)+.14*hg(mu,-.30)+humid*.05*hg(mu,.80);
  float phase1=.24+.22*hg(mu,.38);
  float phase2=.22+.06*mu;
  float phase3=.075;
  float backlit=smoothstep(.03,.91,-mu);
  // Silver lining: strong Mie diffraction along translucent sun-facing cloud rims, warming at low sun.
  float lowSun=1.-smoothstep(.08,.5,sunDir.y);
  float liningPhase=hg(mu,.91)*(.016+.048*lowSun);
  vec3 sunAtBase=cloudSunAt(cloudBase);
  vec3 sunAtTop=cloudSunAt(cloudTop);
  vec3 liningColour=mix(sunAtBase,sunAtTop,.6)*mix(vec3(1),vec3(1.12,.88,.66),lowSun);
  // Under the deck the light is the overcast dome, a slate blue; a base near a lake also sees the water's sky.
  float dark=cloudDark;
  vec3 slate=mix(skyLight,overcastSky(1.),.5)*vec3(.84,.96,1.14);
  float nearWater=1.-smoothstep(.2,1.6,cloudBase-waterLevel);
  vec3 groundLight=bounce*mix(vec3(1),vec3(.8,.94,1.14),.7*nearWater);
  // Lighting formulas are written for a standard shell: in a tower they read the height in its units.
  float shellScale=max(1.,(cloudTop-cloudBase)/CLOUD_STANDARD_SHELL_KM);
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
    // Cloud lost in the haze is not drawn: far banks thin out to the haze colour of the horizon, and nothing past that point is worth a step.
    float seen=exp(-(RAYLEIGH.g*airPath(ro,rd,t,RAYLEIGH_FALLOFF)+MIE*airPath(ro,rd,t,MIE_FALLOFF))*haze);
    if(seen<CLOUD_HAZED_OUT)break;
    vec3 q=cloudSpace(p);
    // Filter by the pixel, not the step: jittered steps average out across samples.
    float fp=max(t*cone,ds*.03);
    vec2 body=cloudBody(q,fp);
    if(body.x<=0.){t+=ds*CLOUD_EMPTY_STRIDE;continue;}
    float cavity;
    float d=cloudDetail(q,body,fp,cavity);
    if(d>.002){
      float h=sat(body.y*shellScale);
      float under=1.-smoothstep(0.,.24,h);
      // Heavy decks are thicker toward their bases; fade gently before CLOUD_FAR to avoid a horizon cutoff band.
      float farFade=1.-smoothstep(CLOUD_FAR*.62,CLOUD_FAR,t);
      float sigma=d*CLOUD_EXTINCTION*cloudDensity*smoothstep(CLOUD_HAZED_OUT,.45,seen)*farFade*(1.+.4*dark*under);
      // A hashed start, not the screen-space jitter: that one is correlated between
      // rows, and the light march is noisy enough at low sun to print it as stripes.
      float tau=sunOpticalDepth(p,fract(lightJitter+float(i)*.618))*.78;
      float open=sat(h*1.15);
      // Altitude-dependent direct sunlight: tops catch cleaner, brighter dusk light; bases sit deeper in atmospheric glow or Earth shadow.
      vec3 localSun=mix(sunAtBase,sunAtTop,body.y);
      float iceTop=cloudAnvil*smoothstep(CLOUD_ANVIL_FROM,CLOUD_ANVIL_TO,body.y);
      // Multi-octave scattering: direct Mie beam + three broadening multiple-scatter orders.
      float powder=mix(1.,sat(1.-exp(-d*6.5)),.72*(1.-backlit));
      float single=phase0*exp(-tau)*powder;
      float multiple=phase1*exp(-tau*.36)+phase2*exp(-tau*.12)+phase3*exp(-tau*.038);
      // Deep multiple-scattered light desaturates slightly and cools toward skylight; glaciated anvil tops stay crisper.
      vec3 multiNeutral=vec3(dot(localSun,vec3(.2126,.7152,.0722)));
      vec3 multipleColour=mix(localSun,multiNeutral*mix(vec3(.96,.98,1.03),vec3(.94,.98,1.08),iceTop),.46);
      float baseShade=1.-under*(.32+.34*dark);
      // Ambient skylight is occluded inside dense bellies and crevices, while ground bounce lifts the flat underside.
      float skyOcc=exp(-d*(1.-h)*1.25)*(.62+.38*cavity);
      vec3 fill=skyLight*(.03+.08*h+(.15+.36*h)*open)*skyOcc+groundLight*(.18+.2*(1.-h));
      float shoulder=mix(1.,.50*mix(.44,1.,open)+.06,backlit);
      // Lobes face the sun and the sky; the creases between them are shaded, most in the cloud's upper half.
      float cavityContrast=sat((cavity-.5)*1.45+.5);
      float lobe=mix(1.,.38+1.24*cavityContrast,smoothstep(.06,.36,h)*(1.-.38*cloudLayer));
      vec3 coolFill=slate*under*(.12+.14*dark);
      float rim=smoothstep(.01,.22,d)*(1.-smoothstep(.20,.76,d));
      vec3 lining=liningColour*liningPhase*rim*exp(-tau*.55);
      vec3 radiance=(localSun*single+multipleColour*multiple*baseShade+fill+coolFill)*shoulder*lobe+lining;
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
`;
