/** Foam and spray as volumes: drops and bubbles in the air over the sea, thin at their edges, that light scatters through. */
export const SPRAY = /* glsl */ `
/** How far (km) spray is followed, and in how many steps at most. */
const float SPRAY_RANGE=.95;
const int SPRAY_STEPS=112;
/** Extinction (per m) of the densest spray and of foam that tumbles on a breaker. */
const float SPRAY_EXTINCTION=.62,FOAM_EXTINCTION=3.2;
/** Cover of foam from which it stands up from the water, and how high (m) it does on a sea without and with waves. */
const float STANDING_FOAM=.80;
const vec2 FOAM_HEIGHT=vec2(.05,.24);
/** Depth (m) of the sheet of drops that the wind tears off a crest. */
const float SPUME_DEPTH=1.1;
/** Distances (m) toward the sun at which the drops in its way are counted. */
const vec2 SPRAY_SUN_TAPS=vec2(.4,2.1);
/** Distances (km) over which spray right before the lens clears. */
const vec2 LENS_CLEARS=vec2(.007,.045);

/** Extinction (per m) at a height (m) over the mean level, before the wind has torn the cloud of drops. */
float sprayAt(vec4 sea,float y,float foamHeight){
  float over=y-sea.x;
  if(over<-.05)return 0.;
  float up=over/max(sea.z-sea.x,.25);
  // Drops thrown up a rock are dense below. Those that the wind tears off a crest fly over the trough.
  float thin=sat(1.-up);
  float thrown=thin*sqrt(thin);
  // The wind carries a sheet of drops off the crest at its own height, with clear air under it.
  float under=max(sea.z-y,0.);
  float blown=smoothstep(0.,.35,under)*exp(-under/SPUME_DEPTH);
  float drops=sea.w*mix(thrown,.25*thrown+.75*blown,tearingWind());
  float standing=smoothstep(STANDING_FOAM,1.,sea.y)*exp(-over/foamHeight);
  return SPRAY_EXTINCTION*drops+FOAM_EXTINCTION*standing*(1.-smoothstep(2.*foamHeight,4.*foamHeight,over));
}

/** Light (premultiplied) of the spray that a ray crosses before tEnd (km), and how much passes through it. */
vec4 seaSpray(vec3 ro,vec3 rd,float tEnd,float jitter){
  float waves=swell.w+.6*chop.w;
  if(isOcean<.5||cameraAltitudeKm>.3||waves<.15)return vec4(0,0,0,1);
  float ceiling=.75*waves+min(2.4*waves,8.)+1.2;
  float eyeY=(ro.y-waterLevel)*1000.;
  float t=.0008*(.4+jitter);
  float last=min(tEnd,SPRAY_RANGE);
  if(eyeY>ceiling){
    if(rd.y>=-.0001)return vec4(0,0,0,1);
    t=max(t,(eyeY-ceiling)*.001/-rd.y);
  }else if(rd.y>.0001)last=min(last,(ceiling-eyeY)*.001/rd.y);
  if(t>=last)return vec4(0,0,0,1);
  float foamHeight=mix(FOAM_HEIGHT.x,FOAM_HEIGHT.y,smoothstep(.4,7.,waves));
  float windy=tearingWind();
  float mu=dot(rd,sunDir);
  // Drops send light on ahead, and light that has met many of them goes every way.
  float ahead=.24*min(hg(mu,.55),2.4)+.12;
  vec2 across=vec2(-swell.y,swell.x);
  vec3 light=vec3(0),sky=vec3(0),beam=vec3(0);
  float through=1.;
  bool lit=false;
  for(int i=0;i<SPRAY_STEPS;i++){
    if(t>=last||through<.012)break;
    vec3 p=ro+rd*t;
    float y=(p.y+earthDrop(length(p.xz))-waterLevel)*1000.;
    vec4 sea=seaAt(p.xz);
    float range=waveRange(p.xz);
    sea.x*=range;
    float over=max(y-sea.x,0.);
    float stride=.001*min(.35*over+.10+t*8.,.4+t*42.)*(.75+.5*fract(jitter+float(i)*.618));
    stride=min(stride,last-t+.00002);
    float density=sprayAt(sea,y,foamHeight)*range*smoothstep(LENS_CLEARS.x,LENS_CLEARS.y,t);
    if(density>.002){
      float fp=max(t*pixelAngle,stride*.25);
      // The drops move with the wind, not with the crest: a sheet tears off and stays behind or runs ahead as it thins.
      vec3 q=vec3(p.xz+waveOffset-swell.xy*(cloudTime*.001*(1.+.42*windSpeed)),y*.001).xzy;
      vec3 combed=vec3(dot(q.xz,swell.xy)*mix(.8,.24,windy),q.y,dot(q.xz,across));
      vec4 billow=solidNoise(combed,.0135,fp);
      vec4 shred=solidNoise(combed+(billow.gba-.48)*.0022,.0034,fp);
      float body=billow.g*.30+billow.b*.20+shred.g*.30+shred.a*.20;
      // Thin spray is torn into shreds, dense foam only pitted.
      float solid=sat(density/(SPRAY_EXTINCTION*1.1));
      density*=smoothstep(mix(.47,.41,solid),mix(.62,.60,solid),body)*1.35;
      if(density>.002){
        if(!lit){
          float cover=cloudShadow(p);
          sky=overcastSky(cover);
          beam=sunColor*sunShadow(ridgeLight(p.xz,fp))*cover;
          lit=true;
        }
        float shade=0.;
        for(int k=0;k<2;k++){
          float reach=k==0?SPRAY_SUN_TAPS.x:SPRAY_SUN_TAPS.y;
          vec4 there=seaAt(p.xz+sunDir.xz*reach*.001);
          float height=y+sunDir.y*reach;
          shade+=sprayAt(there,height,foamHeight)*(k==0?.7:2.4)+4.*smoothstep(0.,.8,there.x-height);
        }
        float up=sat(over/max(sea.z-sea.x,.25));
        vec3 glow=beam*(ahead*exp(-shade)+.13*exp(-.3*shade))+sky*(.90+.95*cloudSunDiffusion)*(.74+.26*up)+horizon*.05;
        float passed=exp(-density*stride*1000.);
        light+=through*(1.-passed)*glow;
        through*=passed;
      }
    }
    t+=stride;
  }
  return vec4(light,through);
}
`;
