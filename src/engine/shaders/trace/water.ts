/** The material is evaluated in metres. Only the ray and terrain interfaces use km. */
export const WATER = /* glsl */ `
struct Medium {vec3 extinction;vec3 scatter;vec3 bubbles;};

Medium mediumAt(float fresh,float silt){
  vec4 a=mix(marineAbsorption,inlandAbsorption,fresh);
  vec4 clear=mix(marineScatter,inlandScatter,fresh);
  vec3 solids=mix(marineSolids,inlandSolids,fresh);
  float load=sat(clear.w*(1.+silt));
  // Mix the absorption and scattering coefficients in the water
  // column before evaluating transmission at the local optical depth.
  vec3 particles=load*load*load*a.w*vec3(1.,.95,.89);
  vec3 extinction=a.xyz+particles;
  vec3 albedo=mix(clear.xyz,solids,load);
  return Medium(extinction,albedo,mix(marineFoam,inlandFoam,fresh));
}

float schlickWater(float facing){return .02+.98*pow(1.-sat(facing),5.);}

// Sky reflection and the sun's finite glitter path are filtered by slope
// variance, including the part of the spectrum below the pixel footprint.
vec4 waterLight(Medium medium,vec3 rd,vec3 n,vec3 reflection,vec3 incident,vec3 sky,
                vec3 bed,float path,float sigma,float bubbles,float forwardLight){
  float facing=sat(dot(-rd,n));
  float theta=acos(facing);
  float fresnel=.25*schlickWater(cos(max(theta-sigma,0.)))+.5*schlickWater(facing)
               +.25*schlickWater(cos(min(theta+sigma,1.5707)));
  float nl=max(0.,dot(n,sunDir));
  vec3 beam=incident*nl;
  vec3 transmit=exp(-medium.extinction*path);
  vec3 downLight=exp(-medium.extinction*min(path*.31,12.));
  vec3 volume=medium.scatter*(sky*(.68+.46*downLight)+beam*(.17+.48*downLight));
  volume+=forwardLight*vec3(.022,.31,.33)*(sky+incident*.56);
  vec3 under=bed*transmit+volume*(1.-transmit);
  vec3 color=mix(under,reflection,fresnel);
  vec3 h=normalize(sunDir-rd+vec3(.00001));
  vec3 side=normalize(cross(rd,n)+vec3(.00001));
  vec3 axis=cross(side,n);
  float rough=sqrt(.000014+sigma*sigma*.81);
  vec2 width=rough*vec2(1.09,.94);
  vec2 spec=vec2(dot(h,axis),dot(h,side))/width;
  float hn=max(0.,dot(n,h));
  float q=dot(spec,spec)+hn*hn;
  float ggx=1./max(.00001,PI*width.x*width.y*q*q);
  float mask=nl/(nl+rough)*facing/(facing+rough);
  color+=incident*ggx*schlickWater(dot(h,sunDir))*mask*nl/(4.*nl*facing+.025);
  vec3 foamLight=medium.bubbles*(sky*(1.4+1.62*cloudSunDiffusion+.53*abs(n.y))+incident*(.15+.52*nl));
  return vec4(mix(color,foamLight,sat(bubbles)),fresnel*(1.-sat(bubbles)));
}

// At orbital footprints the same material sees the mean slope and the
// fractional area of actively breaking fronts, without tracing a crest.
vec3 distantWater(vec3 up,vec3 rd,float depth,float cloudVis,vec3 sunLit,vec3 ambient,float orbit,float fresh){
  vec3 ray=reflect(rd,up);
  vec3 air;
  vec3 sky=skyRadiance(normalize(vec3(ray.x,abs(ray.y)+.002,ray.z)),max(.004,pixelAngle),air);
  vec3 reflection=mix(sky,ambient*1.35,orbit);
  float slope=swell.w/swell.z+chop.w/chop.z;
  float variance=.009+.065*ripples+slope*.4;
  float meanFoam=smoothstep(.15,.36,slope)*smoothstep(8.,42.,windSpeed)*.12*(1.-fresh);
  return waterLight(mediumAt(fresh,0.),rd,up,reflection,sunLit*cloudVis,ambient,vec3(0),
                    depth*2000.,variance,meanFoam,0.).rgb;
}

// A broken front deposits a narrow collapsing line. The remnant trails
// behind the moving crest, stretching along the wind as it drains.
float crestWake(Wave wave,float lifetime){
  float age=mod(-wave.phase,TAU)/wave.omega;
  float crest=exp(-wave.phase*wave.phase*23.);
  float wash=smoothstep(0.,.48,age)*exp(-age/lifetime);
  return wave.breaking*(crest+.32*wash)*(1.-smoothstep(2.35,3.14,abs(wave.phase)));
}

// Integrate emissions along the upstream characteristic. Each source
// stays fixed to the bed. The residue travels with the surface velocity.
float riverWake(vec2 xz,vec2 flow,vec2 bed,float fp,float distanceKm){
  if(length(flow)<.24||currentRapids<=.001)return 0.;
  float foam=0.,age=0.;
  float stage=bed.y;
  float upstream=cascadeHeight(xz,stage,cascadeStrength(bed,length(flow)));
  vec2 q=xz;
  for(int i=0;i<9;i++){
    if(i>=5&&waterDetail<.7)break;
    float seconds=.25+.096*float(i);
    vec3 stream=textureLod(flowTex,q/tileSize,0.).xyz;
    vec2 velocity=mix(flow,stream.xy,.78);
    float speed=length(velocity);
    if(speed<.16)break;
    q-=velocity*seconds*.001;
    vec2 h=plainGroundSample(q,distanceKm);
    float depth=(h.y-h.x)*1000.;
    if(depth<.05)break;
    float stepHeight=cascadeHeight(q,h.y,cascadeStrength(h,speed));
    float fall=(h.y-stage)*1000.+stepHeight-upstream;
    upstream=stepHeight;
    float rock=0.;
    if(depth<3.&&distanceKm<.46)
      rock=obstruction(q,velocity/speed,fp)*smoothstep(.38,2.1,speed);
    float chute=smoothstep(.21,.56,fall/max(.32,seconds*speed))*stream.z;
    float riffle=smoothstep(.49,.74,detailNoise(q,.067,.71,fp).b);
    // A fast, shallow run over coarse gravel can aerate without a
    // waterfall. Only the broken tops survive into the next pool.
    float froude=speed*inversesqrt(9.81*max(.24,depth));
    float bar=smoothstep(.43,.91,froude)*smoothstep(.85,1.9,speed);
    float birth=max(chute*(.29+1.09*riffle),rock);
    birth=max(birth,.57*bar*riffle*(1.-smoothstep(1.3,2.4,depth)));
    foam+=birth*seconds*exp(-age*1.52);
    stage=h.y;
    age+=seconds;
  }
  return sat(foam*1.88)*currentRapids;
}

float foamAt(vec2 xz,vec2 velocity,float wake,float lip,float fp,float storm,float y){
  float energy=wake+lip;
  if(energy<.004)return 0.;
  float average=sat(.31*wake+.63*lip);
  if(fp>.005)return average;
  Transport transport=backtrace(xz,velocity);
  vec3 parcel=vec3(transport.a,y*.001);
  vec3 next=vec3(transport.b,y*.001+.017);
  vec4 swirls=mix(solidNoise(parcel,.026,fp),solidNoise(next,.026,fp),transport.blend);
  float streak=0.;
  if(storm>.01){
    vec2 across=vec2(-swell.y,swell.x);
    vec2 axis=vec2(dot(xz,swell.xy),dot(xz,across));
    axis.x-=cloudTime*dot(velocity,swell.xy)*.001;
    axis.y+=(swirls.g-.5)*.0042;
    float trails=detailNoise(axis*vec2(.17,1.68),.044,.36,fp).b;
    streak=smoothstep(.42,.71,trails)*storm;
  }
  float froth=swirls.a;
  float bubbles=0.;
  if(fp<.0017*waterDetail){
    vec3 warp=(swirls.gba-.48)*.0019;
    vec4 tuft=mix(solidNoise(parcel+warp,.011,fp),solidNoise(next+warp,.011,fp),transport.blend);
    vec4 fleck=mix(solidNoise(parcel+warp*.18,.0026,fp/waterDetail),solidNoise(next+warp*.18,.0026,fp/waterDetail),transport.blend);
    float detail=1.-smoothstep(.00022,.0017,fp/waterDetail);
    froth=mix(froth,.36*swirls.a+.38*tuft.a+.26*fleck.b,detail);
    bubbles=(fleck.a-.48)*detail;
  }
  // Patchiness modulates existing bubbles. Quiet banks never seed foam.
  float net=smoothstep(.37,.72,swirls.b+.65*(froth-.47));
  float film=wake*(.24+.78*net+.45*streak)+.74*lip;
  float textureGain=1.44*(.48-froth)+.68*(swirls.g-.48)+.68*bubbles;
  float density=film+textureGain*smoothstep(0.,.31,energy);
  float coverage=smoothstep(.22,.96,density)*sat(3.*energy);
  float white=mix(average,coverage,.92)*clamp(.85+.98*(.48-froth)+.41*bubbles,.39,1.);
  return mix(white,average,smoothstep(.00045,.005,fp));
}

vec3 shallowBed(vec2 xz,vec3 n,vec3 rd,float depth,float fp,vec3 light){
  vec3 ray=refract(rd,n,.75);
  vec2 q=xz+ray.xz*.001*depth/max(.35,-ray.y);
  vec4 shoal=detailNoise(q,.25,.89,fp);
  q+=(shoal.ba-.48)*.006;
  vec4 pebbles=detailNoise(q,.0031,.57,fp);
  vec4 gravel=detailNoise(q,.029,.23,fp);
  vec3 stone=mix(vec3(.065,.057,.044),vec3(.25,.207,.156),smoothstep(.23,.71,gravel.g));
  stone*=.43+.64*pebbles.b+.36*smoothstep(.31,.58,pebbles.a)+.43*shoal.r;
  if(depth<3.&&fp<.0007&&isOcean<.5){
    float rock=boulderHeight(q,plainGroundSample(q,0.).x,bakedNormal(surfaceAt(q)).y,fp);
    stone=mix(stone,vec3(.105,.096,.073)*(.44+gravel.g),smoothstep(.00002,.0004,rock));
  }
  if(waterDetail>.7&&fp<.0015){
    vec4 refracted=detailNoise(q+cloudTime*.00045*swell.xy,.016,.83,fp);
    float focus=(1.-smoothstep(.012,.097,abs(refracted.g-pebbles.g)))*(1.-smoothstep(.00004,.00042,fp));
    stone*=1.+focus*exp(-depth*.36);
  }
  // Beneath the surface only the light transmitted into the bed and
  // reflected diffusely back out contributes to the eye.
  float bars=smoothstep(.18,.95,suspendedLoad*dischargeScale);
  vec3 sand=vec3(.17,.143,.097)*(.66+.51*shoal.g+.21*pebbles.g);
  stone=mix(stone,sand,.64*bars);
  return stone*light*mix(.71,.32,smoothstep(.3,4.,depth));
}

// A ripple packet has a finite envelope moving at group velocity. Crests
// travel through it at phase velocity. Both vary across the spectrum.
vec2 rippleBand(vec2 metres,vec2 wind,float wavelength,int band){
  float k=TAU/wavelength;
  float omega=sqrt(9.81*k+.000074*k*k*k);
  float group=(9.81+.000222*k*k)/(2.*omega);
  float radius=wavelength*1.72;
  vec2 q=(metres-wind*(cloudTime*group))/radius;
  ivec2 origin=ivec2(floor(q));
  vec2 slope=vec2(0);
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
    ivec2 cell=origin+ivec2(i,j);
    for(int l=0;l<2;l++){
      vec3 seed=hashCell(ivec3(cell,2*band+l),277u);
      vec2 delta=q-vec2(cell)-seed.xy;
      float w=1.-dot(delta,delta);
      if(w<=0.)continue;
      vec3 spread=hashCell(ivec3(cell,2*band+l),179u);
      float angle=(spread.x+spread.y-1.)*1.32;
      vec2 d=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*wind;
      float freq=k*mix(.73,1.42,spread.z);
      float phaseSpeed=sqrt(9.81/freq+.000074*freq);
      float phase=freq*(dot(d,delta)*radius+(dot(d,wind)*group-phaseSpeed)*cloudTime)+TAU*seed.z;
      // Differentiate the window too, so both height and slope join smoothly.
      slope+=w*w*(d*w*(sin(phase)+.17*sin(2.*phase))+delta*(6./(radius*freq))*cos(phase));
    }
  }
  return slope;
}

vec2 windRipples(vec2 xz,float y,float fp,float strength,inout float variance){
  vec3 field=vec3(xz+waveOffset-swell.xy*cloudTime*.0008,y*.001);
  vec2 bend=solidNoise(field,.028,fp).gb-.48;
  vec2 fray=solidNoise(field+.001*vec3(bend,0),.0057,fp).ba-.48;
  vec2 p=xz*1000.+swell.xy*y*.42+.47*bend+.094*fray;
  vec2 slope=vec2(0.);
  float wavelength=1.48;
  float amplitude=.095*strength;
  // Rotate each packet distribution independently of the direction of travel.
  mat2 basis=mat2(.8,.6,-.6,.8);
  for(int i=0;i<8;i++){
    float keep=1.-smoothstep(.17,.61,fp*1000./wavelength);
    if(keep>.001){
      vec2 origin=basis*waveOffset*1000.;
      vec2 metres=basis*p+origin;
      slope+=(rippleBand(metres,basis*swell.xy,wavelength,i)*basis)*(keep*amplitude);
    }
    variance+=.25*amplitude*amplitude*(1.-keep*keep);
    wavelength*=.493;
    amplitude*=.86;
    basis*=mat2(-.28,.96,-.96,-.28);
  }
  return slope;
}

// Sample the suspended load over a short run of the river. Neighbouring
// parcels share a velocity but can have different optical depths.
float suspendedSediment(vec2 xz,vec2 flow,float fp,inout float fresh){
  float speed=length(flow);
  if(speed<.04)return 0.;
  float mixing=4.*fresh*(1.-fresh);
  // Shear rolls up an estuary plume on scales larger than the individual
  // streaks. Bend the entire streamline before sampling the smaller eddies.
  vec2 q=xz+flow*.002;
  if(mixing>.001){
    vec2 side=vec2(-flow.y,flow.x)/speed;
    vec4 billow=carriedNoise(q,flow,2.7,fp,.51);
    vec4 curl=carriedNoise(q+.24*(billow.ba-.48),flow,.73,fp,.82);
    float offset=.29*(billow.g-.48)+.09*(curl.g-.48)+.035*(curl.a-.48);
    q+=mixing*side*offset*smoothstep(.04,.44,speed);
  }
  vec2 sum=vec2(0.);
  for(int i=0;i<12;i++){
    vec2 v=textureLod(flowTex,q/tileSize,0.).xy;
    vec2 direction=v*inversesqrt(.22+dot(v,v));
    float stepKm=.0032+.00038*float(i)+.004*mixing;
    vec4 parcel=carriedNoise(q,v,.19,max(fp,stepKm*.56),.48);
    vec4 fine=carriedNoise(q+(.004*parcel.ba),v,.126,max(fp,stepKm*.48),.29);
    sum.x+=.48*parcel.g+.32*fine.b+.20*fine.g-.48;
    if(mixing>.001){
      // Integrate the turbulent displacement over the recent path of
      // the parcel. The current pulls the load into long folds.
      vec2 turbulence=carriedNoise(q,v,1.6,fp,.83).gb-.48;
      vec2 displaced=q+mixing*(turbulence*.54+(parcel.ba-.48)*.061);
      sum.y+=textureLod(flowTex,displaced/tileSize,0.).z;
    }
    vec2 side=vec2(-direction.y,direction.x);
    q-=direction*stepKm+side*(parcel.b-.48)*(.0046+.009*mixing);
  }
  sum/=12.;
  if(mixing>.001)fresh=sat(mix(fresh,sum.y,.78*mixing)+mixing*sum.x*.57);
  return sum.x*smoothstep(.04,.44,speed);
}

// Swell loses energy against the current. The shorter wind waves
// travel across the mixing layer and into the channel. Both contribute
// to the same distribution of reflecting facets.
vec2 windSlopes(vec2 xz,vec2 flow,float fp,float strength){
  // Gusts veer. Over a few hundred metres the short waves run one way and then another, and cross in between, so the
  // sea shows no even field of parallel ripples.
  vec4 veer=carriedNoise(xz,swell.xy*.6,.74,fp,.37);
  float turned=smoothstep(.36,.60,veer.g*.6+veer.b*.4);
  vec2 total=vec2(0.);
  for(int i=0;i<2;i++){
    float share=i==0?1.-turned:turned;
    if(share<.04)continue;
    float turn=isOcean*(i==0?-.52:.71);
    vec2 heading=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*swell.xy;
    mat2 basis=mat2(heading,vec2(-heading.y,heading.x));
    vec2 p=xz*basis;
    vec2 drift=flow*basis+vec2(.14*windSpeed,0.);
    vec4 gust=carriedNoise(p,drift,.55,fp,.45);
    vec4 crossSea=carriedNoise(p*vec2(1.37,.68),drift*.7,.091,fp,.91);
    vec2 q=p+.033*(gust.ba-.48)+.013*(crossSea.bg-.48);
    // Along-wind derivatives of the band-limited wave field retain short
    // glints without coherent interference patterns between wave trains.
    vec2 scale=mix(vec2(1.47,.62),vec2(1.24,.84),isOcean);
    vec2 uv=q*scale;
    vec2 stepKm=vec2(max(.0013,fp),0.);
    vec4 swellField=carriedNoise(uv,drift*scale,.132,fp,.23);
    float near=carriedNoise(uv-stepKm,drift*scale,.132,fp,.23).b;
    float far=carriedNoise(uv+stepKm,drift*scale,.132,fp,.23).b;
    float across=carriedNoise(uv+stepKm.yx,drift*scale,.132,fp,.23).b;
    vec2 slope=vec2(far-near,across-swellField.b)*.89;
    slope+=.5*(crossSea.gb-.48)+.22*(swellField.ga-.48);
    total+=basis*slope*(sqrt(share)*(.26+.78*gust.g));
  }
  return total*strength*mix(1.,.55+.95*veer.a,isOcean);
}

// Bend the surface coordinates across the current. In the slow shear
// layer the lateral part rolls into eddies. Faster runs pull it downstream.
vec2 riverSlopes(vec2 xz,vec2 flow,vec2 d,float fp,float shear,float shoal,out float ripple){
  vec2 across=vec2(-d.y,d.x);
  float speed=length(flow);
  vec4 swellField=carriedNoise(xz,flow,.36,fp,.67);
  float curl=(swellField.b-.48)*(1.1+shear*2.7);
  vec2 offset=across*curl*.009+d*(swellField.g-.48)*.018;
  vec4 boil=carriedNoise(xz+offset,flow,.115,fp,.37);
  ripple=sat(speed*.31+shear*.52)*(.16+.84*smoothstep(.22,.74,swellField.g+.43*(boil.b-.48)));
  ripple*=.58+.76*shoal;
  vec2 slope=across*((boil.a-.48)+curl*.21)+d*(boil.b-.48)*.83;
  return slope*ripple*.51;
}

vec3 shadeWater(vec3 p,vec3 rd,float t,float plantShade,out Reflection ray){
  vec2 xz=p.xz;
  float fp=t*pixelAngle*max(1.,.37/max(.016,-rd.y));
  vec2 bed=plainGroundSample(xz,t);
  Coast shoreline=Coast(0.,0.,0.,1e4,0.,0.,1e3);
  if(isOcean>.5&&t<COAST_RANGE.y){
    shoreline=coastAt(xz,bed,fp);
    bed.x=mix(bed.x,bed.y+shoreline.ground*.001,shoreline.share>0.?coastFade(t):0.);
  }
  float y=(p.y+earthDrop(length(xz))-bed.y)*1000.;
  float depth=(bed.y-bed.x)*1000.;
  vec4 transport=fp<.045?cubicSample(flowTex,xz/tileSize):textureLod(flowTex,xz/tileSize,max(0.,log2(fp*10.67)));
  vec3 stream=transport.xyz;
  vec4 coast=textureLod(coastTex,vec3(xz/tileSize,0.),0.);
  vec4 shelf=textureLod(coastTex,vec3(xz/tileSize,1.),0.);
  float fresh=max(1.-isOcean,sat(stream.z));
  // The flow grid is wider than the last chute. Resting lake water
  // sheds the remaining momentum at the foot of the inlet.
  float inlet=mix(smoothstep(.00055,.0033,bed.y-waterLevel),1.,isOcean);
  stream*=inlet;
  float speed=length(stream.xy);
  vec2 flow=stream.xy;
  vec2 d=normalize(flow+vec2(.00001));
  float rapid=rapidEnergy(stream,depth);
  if(rapid>.001){
    float riffle=detailNoise(xz,.13,.19,fp).b;
    rapid*=smoothstep(.43,.75,riffle);
  }
  float storm=smoothstep(20.,39.,windSpeed)*(1.-stream.z);
  if(speed>.12&&depth<3.&&t<.42){
    float eddy=obstruction(xz,d,fp)*sat(speed*.45);
    flow+=vec2(-d.y,d.x)*eddy*sin(dot(xz,d)*1250.+cloudTime*2.);
    rapid+=eddy*.39;
  }
  vec2 drift=mix(swell.xy*windSpeed*.036,flow,stream.z);
  Wave a=trainAt(swell,swellShape,xz*1000.,coast,stream,depth,cloudTime,0);
  coast.y=shelf.y;
  Wave b=trainAt(chop,chopShape,xz*1000.,coast,stream,depth,cloudTime,1);
  float range=cameraAltitudeKm<.48?waveRange(xz):0.;
  float lip=0.;
  vec3 n=vec3(0,1,0);
  // The deep-water wavelength overestimates the spacing of shoaled
  // fronts. Integrate their slope distribution once the crest narrows.
  float spacingA=swell.z*sqrt(clamp(TAU*depth/swell.z,.015,1.));
  float spacingB=chop.z*sqrt(clamp(TAU*depth/chop.z,.015,1.));
  float resolvedA=1.-smoothstep(.021,.19,fp*1000./spacingA);
  float resolvedB=1.-smoothstep(.021,.19,fp*1000./spacingB);
  float roughness=seaRoughness(xz,coast.x,fp);
  vec2 slope=a.slope*resolvedA+b.slope*resolvedB*roughness;
  // Lulls and gusts leave smooth water beside rough, in patches of every size.
  vec4 lulls=carriedNoise(xz,swell.xy*.5,1.7,fp,.29);
  slope*=mix(1.,.35+1.3*smoothstep(.34,.62,lulls.g*.5+lulls.b*.3+lulls.a*.2),isOcean);

  float fetch=smoothstep(.04,1.3,windSpeed)*(.32+.68*smoothstep(1.,18.,windSpeed));
  float lee=1.-.57*stream.z;
  float shortWaves=fetch*lee*smoothstep(.02,1.4,depth)*smoothstep(.0,.17,ripples)*(1.-range*isOcean)*roughness;
  vec2 shortSlope=vec2(0.);
  if(shortWaves>.001)shortSlope=windSlopes(xz,flow,fp,shortWaves);
  if(range>0.){
    vec4 section=breakerAt(xz);
    float delta=clamp(max(t*pixelAngle,t*.0029),.00009,.002);
    float ignore;
    surfaceGap(section,y,range,lip);
    vec2 e=vec2(delta,0.);
    float dx=surfaceGap(breakerAt(xz+e),y,range,ignore)-surfaceGap(breakerAt(xz-e),y,range,ignore);
    float dz=surfaceGap(breakerAt(xz+e.yx),y,range,ignore)-surfaceGap(breakerAt(xz-e.yx),y,range,ignore);
    float dy=surfaceGap(section,y+delta*1000.,range,ignore)-surfaceGap(section,y-delta*1000.,range,ignore);
    n=normalize(vec3(dx,dy+.0001,dz));
    slope*=1.-range;
  }
  slope+=shortSlope;
  // A face seen head-on has a much smaller footprint than the horizontal
  // surface behind it. Retain its spray and capillary waves.
  fp=mix(fp,t*pixelAngle*max(1.,.32/max(.035,abs(dot(n,rd)))),range);
  vec2 stageSlope=vec2(0);
  if(stream.z>.01){
    vec2 e=vec2(.016,0.);
    stageSlope=vec2(waterAt(xz+e)-waterAt(xz-e),waterAt(xz+e.yx)-waterAt(xz-e.yx))/(2.*e.x);
  }
  slope+=clamp(stageSlope,-.85,.85)*stream.z;
  vec2 transverse=vec2(-d.y,d.x);
  float shear=0.;
  float riffles=0.;
  float currentVariance=0.;
  float shallows=1.-smoothstep(.2,5.7,depth);
  if(speed>.08){
    vec2 neighbour=textureLod(flowTex,(xz+transverse*.055)/tileSize,0.).xy;
    shear=sat(length(flow-neighbour)*.84);
    vec2 current=riverSlopes(xz,flow,d,fp,shear,shallows,riffles)*(1.-.53*fetch);
    // At altitude one footprint contains many facets of a riffle.
    // Preserve their energy in the reflection cone as individual slopes fade.
    float unresolved=smoothstep(.00022,.0024,fp);
    slope+=current*(1.-.74*unresolved);
    currentVariance=unresolved*(.003*riffles+.0011*shear);
  }
  float wind=smoothstep(.04,1.3,windSpeed)*(.48+.52*smoothstep(1.,27.,windSpeed));
  float gust=smoothstep(.22,.71,carriedNoise(xz,drift,.061,fp,.27).g);
  float strength=wind*sqrt(ripples)*(1.61-.36*wind)*smoothstep(.06,3.8,windSpeed)*(1.-.52*stream.z);
  strength=(strength*mix(1.,roughness,.7)+rapid*.56+.32*riffles)*(.76+.64*gust);
  float rough=.0014+.013*strength+rapid*.042+.019*riffles;
  float variance=currentVariance;
  if(strength>.001)slope+=windRipples(xz,y,fp,strength,variance);
  float rain=rainAt(xz);
  slope+=rainSlope(xz,rain,fp);
  if(strength>.01&&fp<.00028){
    // Wind tears the surface even on vertical sheets. Sample in 3D
    // to avoid stretching glints over an entire overturning wall.
    vec3 film=vec3(xz+waveOffset-drift*cloudTime*.001,y*.001);
    vec3 lanes=solidNoise(film,.013,fp).gba-.48;
    vec3 facets=solidNoise(film+.00093*lanes,.0031,fp).gab-.48;
    vec3 micro=solidNoise(film+.00031*facets,.00117,fp).gab-.48;
    vec3 shift=(.25*lanes+.23*facets+.135*micro)*(1.+.47*storm);
    n=normalize(n+strength*shift*(1.-smoothstep(.00008,.00028,fp)));
  }
  variance+=rain*.00052*smoothstep(.000003,.000016,fp);
  float swellRms=.29*(swell.w/swell.z+chop.w/chop.z)*(1.-stream.z);
  float diffuseSlope=(.15*a.breaking+.092*b.breaking)*(1.-range);
  float sigma=sqrt(rough*rough+variance+swellRms*swellRms*(1.-resolvedB)+diffuseSlope*diffuseSlope);
  n=normalize(n+vec3(-slope.x,0.,-slope.y));
  if(dot(n,rd)>0.)n=normalize(n-rd*(dot(n,rd)+.02));
  vec3 r=reflect(rd,n);
  // Grazing facets see the neighbouring wall of water. Its silhouette
  // occludes both the reflected sky and the direct beam in a trough.
  float skyView=1.,sunView=1.,thickness=0.;
  if(range>.02&&a.amplitude>.08){
    float reach=.00052;
    for(int i=0;i<7;i++){
      float wall=breakerAt(xz+r.xz*reach).x*range;
      vec4 sunSection=breakerAt(xz+sunDir.xz*reach);
      float ignored;
      float sunGap=surfaceGap(sunSection,y+reach*sunDir.y*1000.,range,ignored);
      thickness+=reach*500.*(1.-smoothstep(-.13,.14,sunGap));
      float penumbra=.09+reach*90.;
      skyView=min(skyView,smoothstep(-penumbra,penumbra,y+reach*r.y*1000.-wall+.15));
      sunView=min(sunView,smoothstep(-penumbra,penumbra,sunGap+.13));
      reach*=1.98;
    }
  }
  r=normalize(vec3(r.x,abs(r.y)+.001,r.z));
  // Rotating the facet normal by one degree turns the reflected ray by two.
  ray=Reflection(r,vec3(1.),max(pixelAngle,2.*sigma));
  float gale=squallStrength();
  float trough=.5-.5*cos(a.phase)*resolvedA;
  float crestShade=1.-.83*trough*sat(a.amplitude*.43)*(1.-smoothstep(.12,.7,sunDir.y));
  float cover=cloudShadow(p);
  crestShade*=mix(1.,.09+.91*sunView,range);
  float visible=sunShadow(ridgeLight(xz,fp))*cover*crestShade;
  visible*=plantShade;
  vec3 incident=sunColor*visible;
  float diffuse=.57+.43*sat(n.y*.58+.42)+.45*max(dot(n,sunDir),0.);
  vec3 sky=overcastSky(cover)*mix(1.,diffuse*(1.-.37*trough),storm);
  sky*=1.+.37*cloudSunDiffusion;
  vec4 silt=carriedNoise(xz,drift,.49,fp,.45);
  vec4 eddies=carriedNoise(xz+(silt.ba-.47)*.034,drift,.96,fp,.74);
  float mixing=4.*fresh*(1.-fresh);
  float dye=suspendedSediment(xz,flow,fp,fresh);
  float channel=stream.z*smoothstep(.04,.46,speed);
  float jet=4.*fresh*(1.-fresh)*smoothstep(42.,231.,coast.x);
  float muddy=smoothstep(1.7,3.5,inlandAbsorption.w);
  float shoal=shallows*sat(.48+.69*silt.g+.46*dye);
  float mineral=shelf.x*(.18+.41*mixing)+suspendedLoad*(.72*jet+.23*fresh);
  Medium medium=mediumAt(fresh,mineral+.36*dye+.11*(silt.g-.47));
  // Clear runs absorb red with depth. A little suspended rock flour
  // catches the light on the shallow bars and at the heads of riffles.
  float suspension=sat(inlandScatter.w*(.8+.34*shoal+.19*riffles+3.36*dye));
  vec3 suspended=mix(inlandScatter.rgb,inlandSolids,suspension)*vec3(1.09,1.12,.73);
  medium.scatter=mix(medium.scatter,suspended,channel*(1.-muddy));
  // Turbid water carries a dilute base load. Buoyant sediment near
  // the surface travels farther across the salt wedge than the bed load.
  float solids=muddy*inlandScatter.w;
  float concentration=sat(.48+3.45*dye+.48*(eddies.a-.48)+.45*(silt.g-.48));
  float lens=solids*jet*smoothstep(.1,.62,fresh)*(.45+3.45*concentration);
  float bedLoad=solids*fresh*(.86+.14*shoal+.49*concentration);
  float sediment=1.-exp(-1.59*(lens+bedLoad));
  vec3 clearChannel=inlandScatter.rgb*vec3(.86,1.08,1.13);
  medium.scatter=mix(medium.scatter,clearChannel,muddy*fresh);
  vec3 sedimentLight=inlandSolids*mix(vec3(.83,1.18,1.04),vec3(1.12,1.04,.78),smoothstep(.13,.74,sediment));
  medium.scatter=mix(medium.scatter,sedimentLight,sediment);
  medium.extinction+=vec3(.31,.28,.22)*sediment;
  sky*=.90+.10*smoothstep(.0,1.9,depth);
  sky+=horizon*(1.-cover)*isOcean*(1.-storm)*(.014+.14*sediment);
  sky*=1.+.34*sediment;
  medium.scatter=mix(medium.scatter,medium.scatter*vec3(.71,.91,.52),storm);
  float surfLight=isOcean*(1.-stream.z)*(1.-storm)*exp(-max(depth,0.)*.095);
  medium.scatter+=vec3(.010,.029,.019)*surfLight;
  // Sand and torn weed cloud the water where the waves reach the bottom: green-grey there, blue only further out.
  float stirred=shoreline.share*exp(-max(depth,0.)*.16)*(.35+.65*silt.g);
  medium.scatter=mix(medium.scatter,vec3(dot(medium.scatter,vec3(.25,.55,.20)))*vec3(.90,1.12,1.02),.60*stirred);
  float view=mix(1.,.14+.86*skyView,range)*(1.-storm*(.03+.23*trough));
  vec3 reflected=medium.scatter*sky*1.35*(1.-view);
  ray.weight*=view;
  float column=max(.03,depth+y);
  if(column<4.&&t<DETAIL_FAR){
    float stone=detailHeight(xz,bed.x,bakedNormal(surfaceAt(xz)),t)*1000.;
    column=max(.03,column-stone*(1.-smoothstep(.85,3.4,column)));
  }
  float path=column*(1.+1./max(.45,-refract(rd,n,.75).y));
  vec3 bottom=vec3(0);
  if(column<18.)bottom=shallowBed(xz,n,rd,column,fp,sky+incident*max(.0,sunDir.y))*(1.-smoothstep(8.,18.,column));
  // Pale sand lies in the coves, dark weed and rock before the headlands.
  float reef=sat(shoreline.hard*.7+1.5*(silt.g-.42));
  bottom*=mix(vec3(1.),mix(vec3(1.80,1.62,1.32),vec3(.62,.58,.46),reef),shoreline.share);
  if(lip>.01){
    // A curled sheet transmits light over its thickness, not the full water column.
    path=mix(path,max(.06,.32*a.amplitude),lip);
    vec3 sheetLight=exp(-medium.extinction*5.)*(sky+incident*.48);
    bottom=mix(bottom,sheetLight*vec3(.13,.41,.42),lip);
  }
  float lifetime=1.25+storm*2.3;
  float wake=crestWake(a,lifetime)*mix(1.,.45,range);
  wake+=.57*crestWake(b,lifetime*.58);
  float cascade=cascadeStrength(bed,speed);
  float drop=smoothstep(.24,.63,dot(n.xz,d))*cascade;
  float pool=1.-smoothstep(.025,.19,dot(n.xz,d));
  float residue=riverWake(xz,flow,bed,fp,t)*smoothstep(.15,.83,depth)*inlet;
  float quiet=pool*(1.-residue)*smoothstep(.61,3.8,depth)*stream.z;
  medium.scatter*=1.-.13*quiet;
  ray.weight*=1.-.12*quiet;
  // The foot of a drop sees the ledge and boulders above it. Skylight
  // returns through the bubbles where the jet re-enters the water.
  float turbulence=cascade*(1.-residue);
  reflected=mix(reflected,sky*medium.scatter*1.44,.63*turbulence);
  ray.weight*=1.-.63*turbulence;
  sky*=1.-.34*turbulence;
  float exposure=isOcean*smoothstep(0.,.45,shoreline.share)*(1.-smoothstep(.015,.23,stream.z))*smoothstep(.31,2.1,swell.w)*(1.-storm);
  // Depth-limited waves collapse in short groups where the wind has
  // clear fetch. Outflow shelters the inside of the estuary.
  Surf surf=surfAt(xz,shoreline,a,b,depth,exposure,fp);
  float wash=sat(swell.w*.18)*(1.-stream.z)*(1.-smoothstep(.2,2.6,abs(depth)));
  float returnFlow=cos(a.phase+.6*sin(b.phase)-.57);
  wake+=wash*a.breaking*smoothstep(.34,.96,returnFlow)*sat(a.amplitude*1.7);
  wake*=mix(.05,1.,smoothstep(14.,33.,windSpeed));
  // Bursting bubbles gather where the hook turns and where the tip
  // impacts. The intervening sheet still transmits the light behind it.
  float turnover=smoothstep(.45,.98,n.y)+.93*(1.-smoothstep(-.41,.03,n.y));
  float aerated=lip*sat(turnover+.11)*smoothstep(.38,.72,silt.b);
  float patchiness=smoothstep(.32,.68,.67*silt.b+.33*eddies.a);
  float crestHeight=smoothstep(.53,1.18,y/max(a.amplitude,.1));
  wake*=mix(.24,1.06,patchiness)*mix(1.,.27,lip)*mix(1.,.09+.91*crestHeight,range);
  if(lip>.01){
    // Shear the bubble field over the overturning crest. The underside
    // remains in shadow even in an overcast sky.
    drift+=lip*swell.xy*sqrt(9.81*swell.z/TAU)*.41;
    float back=smoothstep(-.66,.73,n.y);
    sky*=mix(1.,.28+.86*back,lip);
    ray.weight*=mix(1.,.23+.72*back,lip);
    aerated=max(aerated,lip*smoothstep(.06,.91,n.y)*.41);
  }
  float riverFoam=max(residue*.92,drop*.68);
  float foam=foamAt(xz,drift,wake,aerated,fp,storm,y);
  if(riverFoam>.001){
    float trail=0.;
    vec2 q=xz;
    for(int i=0;i<6;i++){
      vec4 bubbles=carriedNoise(q,flow,.023,fp,.62);
      trail+=bubbles.b+.41*(bubbles.a-.48);
      q-=d*.00084+transverse*(bubbles.g-.48)*.00048;
    }
    float white=smoothstep(.34,.66,trail/6.);
    float streak=carriedNoise(xz+flow*.002,flow,.086,fp,.74).b;
    float braid=carriedNoise(xz,flow,.27,fp,.51).b;
    float trails=(.03+.87*white)*(.26+.83*streak)*smoothstep(.18,.61,braid);
    foam=max(foam,riverFoam*trails);
  }
  if(storm>.01){
    // Air is entrained at the rolling rim and where the jet lands.
    // Carry the residue down the face in streaks, leaving the deep
    // trough and the underside of the overhang optically clear.
    vec3 sheet=vec3(xz-swell.xy*windSpeed*.000036*cloudTime,y*.001);
    vec4 whirl=solidNoise(sheet,.046,fp);
    vec4 froth=solidNoise(sheet+.003*whirl.gba,.006,fp);
    vec4 sprayFilm=solidNoise(sheet+.0005*froth.gba,.00155,fp);
    float foamPatch=smoothstep(.35,.8,froth.b+.56*(whirl.g-.48)+.74*(sprayFilm.a-.48));
    float frothCover=smoothstep(.33,.69,whirl.b*.47+whirl.g*.28+froth.g*.25);
    float whitecap=max(a.breaking*crestHeight,b.breaking*exp(-6.*b.phase*b.phase));
    whitecap*=smoothstep(.17,.62,silt.b+.29*(whirl.g-.48));
    float bubbles=whitecap*(.10+.90*frothCover)*(.069+.54*foamPatch);
    float remnant=crestWake(b,2.8)+.53*crestWake(a,4.2);
    bubbles+=remnant*(.04+.26*foamPatch)*smoothstep(.27,.75,whirl.b);
    vec2 axis=vec2(dot(sheet.xy,swell.xy),dot(sheet.xy,vec2(-swell.y,swell.x)));
    vec4 foamField=detailNoise(axis*vec2(.46,1.56)+.004*whirl.ba,.036,.69,fp);
    float ribbon=smoothstep(.47,.67,foamField.b+.25*(sprayFilm.b-.46));
    float washAge=mod(-b.phase,TAU)/b.omega;
    float trailing=b.breaking*exp(-washAge*.72)+.49*a.breaking*(1.-crestHeight);
    bubbles+=trailing*smoothstep(.27,.67,whirl.g)*(.021+.22*ribbon*(.19+foamPatch));
    if(range>.02){
      vec4 breaker=breakerAt(xz);
      vec2 arc=vec2(breaker.y,y-breaker.w*range)/max(.16,breaker.z*range);
      float breaking=smoothstep(.22,1.23,breaker.z*range);
      float falling=smoothstep(.56,.94,arc.x)*(1.-smoothstep(1.01,1.39,arc.x))*smoothstep(-.24,.32,arc.y);
      float impact=exp(-abs(arc.x-1.42)*2.12)*(1.-smoothstep(-.57,.14,arc.y));
      float rim=smoothstep(.56,1.12,arc.y)*(1.-smoothstep(1.12,1.75,abs(arc.x)));
      float roll=sat(max(rim,falling)*lip+impact*.76)*breaking;
      float cavity=smoothstep(-.81,.06,arc.y)*(1.-smoothstep(.13,.74,arc.y));
      float shade=breaking*cavity*(1.-smoothstep(1.06,1.41,abs(arc.x)));
      sky*=1.-.77*shade;
      ray.weight*=1.-.88*shade;
      incident*=1.-.87*shade;
      bubbles=max(bubbles,roll*(.26+.54*frothCover+.47*foamPatch));
      float wash=exp(-abs(arc.x-1.62)*1.12)*smoothstep(.17,1.24,-arc.y)*breaking;
      bubbles+=wash*(.07+.45*foamPatch)*frothCover;
    }
    foam=max(foam,bubbles)*mix(1.,.77+.52*(froth.a-.42)+.45*sprayFilm.g,storm);
    foam*=mix(1.,.25+.75*sat(n.y+.51),storm);
  }
  float wrack=0.;
  if(mixing>.04){
    float flotsam=carriedNoise(xz,drift,.083,fp,.87).b;
    float convergence=smoothstep(.5,.71,silt.b*.42+eddies.a*.18+.4*flotsam);
    wrack=convergence*(.3+.7*shear)*jet*(1.-fresh);
  }
  // By the shore the surf stands for the crests of the wave trains, which know nothing of its rocks.
  foam=max(foam*(1.-.85*surf.zone),sat(wrack*.105));
  float unresolved=1.-resolvedA;
  foam=mix(foam,.043*storm,unresolved*(1.-stream.z)*(1.-surf.zone));
  foam=max(foam,surf.foam);
  medium.bubbles*=mix(1.,SURF_WHITE,sat(surf.foam*3.));
  // Bubbles below the surface scatter light before the water can swallow it.
  medium.scatter+=vec3(.040,.082,.078)*surf.aerated;
  // A footprint can contain several small crests. Tilt their reflection
  // towards the horizon even when the average surface faces the zenith.
  float aerial=smoothstep(.00046,.0017,fp)*(1.-smoothstep(.007,.03,fp));
  float wavelets=aerial*sat(shortWaves+riffles*1.28)*(1.-storm);
  float grazing=smoothstep(.02,.39,1.-dot(-rd,n));
  float roughFacet=smoothstep(.03,.34,length(slope));
  reflected+=wavelets*roughFacet*(horizon+sky)*(.25-.17*grazing);
  float face=pow(sat(.48+.52*cos(a.phase)),2.)*(.44+.56*sat(dot(rd,sunDir)+.25));
  face=mix(face,.12,unresolved);
  float crestLight=face*sat(a.amplitude*.27)*(.21+.37*sat(y*.15))*(.36+.64*skyView);
  float through=(crestLight*.32+lip*(.018+.046*abs(n.y))+rapid*.12)*sat(1.-.42*medium.extinction.g);
  vec4 light=waterLight(medium,rd,n,reflected,incident,sky,bottom,path,sigma,foam,max(0.,through));
  vec3 result=light.rgb;
  ray.weight*=light.a;
  float tilted=smoothstep(-.058,.20,dot(shortSlope,rd.xz));
  result+=aerial*(1.-storm)*tilted*shortWaves*(sky+.57*horizon)*.022;
  if(channel>.01){
    // Fast water overtaking slack shoals stirs up patches of glint.
    // View the unresolved wavelets as a spread of reflecting normals.
    float flash=carriedNoise(xz+.006*(silt.gb-.48),flow,.078,fp,.31).b;
    float boil=smoothstep(.31,.77,.58*flash+.42*eddies.a);
    float cap=smoothstep(.28,.71,flash+.39*(silt.b-.48));
    float streak=smoothstep(-.023,.095,dye);
    float run=smoothstep(.37,1.79,speed)*(1.-smoothstep(3.,6.,speed));
    float spread=riffles*(.09+.53*cap)+shear*streak*.43;
    float glint=spread*.028+.026*boil*streak+run*streak*(.017+.082*cap*cap);
    result+=aerial*channel*glint*(sky+reflected*.38)*(1.-.89*fetch);
  }
  if(gale>.001){
    float facing=pow(sat(dot(rd,sunDir)),4.);
    float ridge=smoothstep(.02,1.24,y/max(.2,a.amplitude));
    float exposure=sat(dot(-n,sunDir)+.22);
    // Beer attenuation along the solar chord through the crest. The
    // green-blue transmission is strongest through the thin upper lip.
    vec3 beam=exp(-medium.extinction*thickness)*sunColor*(.17+.83*cover);
    float translucency=(.05+.95*exposure)*(.14+.86*facing)*max(ridge,lip)*sunRise();
    vec3 transmission=beam*vec3(.014,.24,.21)*translucency*(1.-sat(foam));
    float sparkle=pow(sat(dot(r,sunDir)),84.);
    vec3 gleam=sunColor*vec3(1.,.88,.69)*sunView*skyView*sunRise()*(.15+.85*cover);
    float rimLight=smoothstep(.58,1.18,y/max(.2,a.amplitude));
    result+=gale*(transmission+gleam*(.027*sparkle+foam*ridge*facing*.85));
    result+=gale*vec3(1.,.79,.52)*rimLight*facing*sunRise()*foam*.18*(.26+.74*cover);
    vec3 fill=vec3(.006,.018,.019)*(.46+.54*skyView)*(.61+.39*sat(n.y+.13));
    result+=gale*fill*(.4+.6*sat(dot(n,sunDir)+.31));
    result*=1.-.12*gale*(1.-ridge);
  }
  float ice=max(frozenBanks,snow*smoothstep(snowLine-.05,snowLine+.02,bed.y))*fresh*(1.-smoothstep(.07,.82,column+.53*(silt.b-.46)))*(1.-sat(speed*.25));
  float debris=stream.z*suspendedLoad*smoothstep(.83,.94,silt.a)*(1.-smoothstep(.0002,.001,fp));
  result=mix(result,vec3(.13,.08,.04)*(sky+incident),sat(debris*.57+wrack*.19));
  ray.weight*=(1.-ice)*(1.-sat(debris*.57+wrack*.19));
  return mix(result,vec3(.71,.86,.93)*(sky+incident*.65),ice);
}
`;
