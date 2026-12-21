/** Precipitation uses the same cloud columns for the view, reflections and surface response. */
export const PRECIPITATION = /* glsl */ `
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

// Scattering peaks on cones about the antisolar direction. The broader
// secondary has reversed dispersion, with less light between the bows.
vec3 rainbows(float mu){
  float angle=acos(clamp(-mu,-1.,1.));
  vec3 primary=(angle-radians(vec3(42.25,41.55,40.65)))/.010;
  vec3 secondary=(angle-radians(vec3(50.85,52.,53.3)))/.018;
  vec3 spectrum=exp(-primary*primary)+.22*exp(-secondary*secondary);
  float inside=1.-smoothstep(.69,.74,angle);
  return spectrum*vec3(.86,.95,1.12)+inside*.11;
}

// A deterministic flash and return stroke in storm light. Keep the
// source fixed in world space while the camera turns through the scene.
vec4 lightningSource(){
  if(stormLight<.5||cloudCb.x<.08)return vec4(0);
  float interval=cloudTime/9.;
  ivec3 eventId=ivec3(int(interval),int(cloudSeed.z*65536.),9);
  vec3 event=hashCell(eventId,577u);
  float age=9.*fract(interval)-(.65+event.z*7.4);
  if(age<0.||age>.58)return vec4(0);
  float pulse=exp(-age*12.)+.64*exp(-abs(age-.17)*33.);
  vec2 center=vec2(0);
  float rain=0.;
  for(int i=0;i<8;i++){
    vec2 candidate=(hashCell(eventId+i,971u).xy-.5)*24.;
    float intensity=rainAt(candidate);
    if(intensity>rain){rain=intensity;center=candidate;}
  }
  return vec4(center.x,cloudCb.y,center.y,pulse*rain);
}

vec3 lightning(vec3 origin,vec3 rd,float reach,vec4 source,float cone){
  if(source.w<.001)return vec3(0);
  vec3 delta=source.xyz-origin;
  float t=dot(delta.xz,rd.xz)/max(.001,dot(rd.xz,rd.xz));
  if(t<=0.)return vec3(0);
  float glow=exp(-length(delta-rd*t)*1.3)*smoothstep(.1,1.,reach/t);
  float flash=.6*glow;
  if(t<reach){
    vec3 point=origin+rd*t;
    float base=max(waterAt(point.xz),baseHeight(point.xz));
    float h=(point.y-base)/max(.01,source.y-base);
    if(h>0.&&h<1.17){
      vec2 channel=source.xz;
      float scale=.43;
      for(int i=0;i<7;i++){
        float f=h/scale;
        vec2 a=hashCell(ivec3(int(f),i,int(cloudTime/9.)),811u).xy;
        vec2 b=hashCell(ivec3(int(f)+1,i,int(cloudTime/9.)),811u).xy;
        channel+=(mix(a,b,fract(f))-.5)*scale;
        scale*=.49;
      }
      float dist=abs(dot(point.xz-channel,normalize(vec2(-rd.z,rd.x)+.00001)));
      float width=max(.002,t*max(pixelAngle,cone));
      flash+=(10.*exp(-dist/width)*.003/width+.28*exp(-dist/.055))*(1.-smoothstep(.86,1.17,h));
    }
  }
  return vec3(.73,.81,1.)*source.w*flash;
}

// A rising fragment under a rain deck. Its leading edge sees the sun
// only when the upwind, sunward side is clear of the rest of the bank.
float scudField(vec3 v,float fp){
  vec4 mass=solidNoise(v,11.,fp);
  vec4 wisp=solidNoise(v+.46*(mass.gba-.48),2.2,fp);
  vec4 tuft=solidNoise(v+.18*(wisp.gba-.48),.43,fp);
  return .54*mass.g+.24*wisp.g+.12*wisp.b+.10*tuft.g;
}

// Integrate wind-sheared showers below their source. A break in the
// cloud deck illuminates the suspended drops, even over shaded land.
vec4 rainVolume(vec3 ro,vec3 rd,float endKm,float cone,float jitter){
  float reach=min(endKm,22.);
  vec4 source=lightningSource();
  vec3 flash=lightning(ro,rd,endKm,source,cone);
  float spindrift=isOcean*smoothstep(18.,39.,windSpeed)*smoothstep(.16,2.,swell.w+chop.w);
  if((max(cloudNs.x,cloudCb.x)<=.004&&spindrift<=.001)||reach<.003)return vec4(flash,1.);
  float base=mix(cloudNs.y,cloudCb.y,cloudCb.x/max(.001,cloudNs.x+cloudCb.x));
  base=max(.05,base);
  if(ro.y>base+.4&&rd.y>=0.)return vec4(flash,1.);
  if(rd.y>.001)reach=min(reach,(base+.4-ro.y)/rd.y);
  float mu=dot(rd,sunDir);
  vec3 bow=rainbows(mu)*sunRise()*(1.-stars);
  vec3 scatter=vec3(0);
  float transmit=1.;
  float strength=smoothstep(.04,.69,max(cloudNs.x,cloudCb.x));
  float scud=smoothstep(.29,.64,max(cloudNs.x,cloudCb.x))*sat(max(cloudNs.x*cloudNs.w,cloudCb.x*cloudCb.w)*1.6);
  int steps=quality==0?12:scud>.01&&reach>1.?72:24;
  vec2 drift=rainDrift();
  vec3 diffuse=mix(skyLight,vec3(dot(skyLight,vec3(.21,.72,.07))),.68*strength);
  // Low fragments of cloud form under the rain deck. Their bases
  // approach the surface in the humid downdraft of a heavy shower.
  float forward=hg(mu,.71);
  for(int i=0;i<72;i++){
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
    if(column<.001&&scud<.001&&blown<.001)continue;
    float fp=max(cone*t,.047*stride);
    vec2 u=q+waveOffset-drift*cloudTime*.032;
    vec4 bank=detailNoise(u,6.7,.41,fp);
    float fibres=detailNoise(u+(bank.ba-.48)*.17,.77,.71,fp).b;
    float density=column*smoothstep(.23,.79,bank.g*.62+bank.b*.15+fibres*.23);
    density*=1.-smoothstep(base,base+.4,y);
    float rain=density*(.036+.19*strength);
    float salt=blown*(.39+3.46*bank.b);
    float rag=0.;
    float sunward=0.;
    if(scud>.001&&y>.02&&y<base+.17){
      vec3 v=vec3(p.xz+waveOffset-drift*cloudTime*.041,y*2.7);
      float level=sat(y/max(.12,base));
      float threshold=.644+.154*exp(-y*5.)-column*.11-.147*level;
      float field=scudField(v,fp)-threshold;
      rag=scud*smoothstep(-.039,.056,field)*8.3*smoothstep(.02,.23,y);
      rag*=1.-smoothstep(base*.81,base+.17,y);
      if(rag>.001){
        vec3 lightDir=vec3(sunDir.xz,sunDir.y*2.7);
        float blocker=scudField(v+.28*lightDir,max(fp,.026))-threshold;
        float shadow=smoothstep(-.061,.12,blocker+.48*field);
        sunward=(1.-.86*shadow)*(1.-.89*smoothstep(-.032,.105,field));
      }
    }
    float extinction=rain+rag+salt;
    if(extinction<.0001)continue;
    float dt=exp(-extinction*stride);
    float sun=cloudBeam(p)*farRidgeVisibility(p)*sunRise();
    vec3 ambient=diffuse*(.69+.66*bank.g)+.12*horizon;
    vec3 beam=sunColor*sun*(.16+.043*forward+bow);
    vec3 silver=diffuse*(.21+.89*sunward)+sunColor*(.014+.063*forward)*sunward*sunRise();
    vec3 seaHaze=.41*diffuse+.083*horizon+sunColor*(.002+.004*forward)*sunRise();
    vec3 light=(rain*(ambient+beam)+rag*silver+salt*seaHaze)/extinction;
    scatter+=transmit*(1.-dt)*(light+flash*.38);
    transmit*=dt;
  }
  return vec4(scatter+flash*sqrt(transmit),transmit);
}
`;
