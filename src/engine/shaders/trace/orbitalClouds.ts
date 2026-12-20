/** Cloud fields above the weather. Distances and filter widths are in kilometres. */
export const ORBITAL_CLOUDS = /* glsl */ `
// Warp only the weather systems with the prevailing flow. Carrying this
// displacement into individual billows stretches them into parallel streaks.
float frontalMoisture(vec3 ecef,float fp){
  float latitude=abs(ecef.y);
  float stormTrack=smoothstep(.35,.68,latitude)*(1.-smoothstep(.80,.98,latitude));
  float tropics=1.-smoothstep(.04,.31,latitude);
  vec3 gradient;
  vec3 wind=spinY(ecef,-cloudTime*.000008);
  float pressure=rossbyPressure(wind,gradient);
  vec3 current=cross(gradient,wind)*smoothstep(.02,.38,latitude)*sign(ecef.y);
  vec3 flow=normalize(wind-current*(.026+.046*stormTrack));
  vec3 q=flow*1.72+cloudSeed;
  vec3 warp=vec3(textureLod(noiseTex,q,0.).g,
    textureLod(noiseTex,CLOUD_ROT3*q+.37,0.).g,
    textureLod(noiseTex,q.zxy*1.42+.71,0.).g)-.48;
  q+=warp*.55;
  float lod=log2(max(fp*VOLUME_TEXELS/1400.,1.));
  vec4 front=textureLod(noiseTex,q*1.37,lod);
  vec4 belt=textureLod(noiseTex,CLOUD_ROT3*q*3.1,lod+1.);
  float moisture=(front.g-.48)*.82+(belt.g-.48)*.54+(belt.b-.48)*.28;
  float dry=1.-smoothstep(.02,.22,abs(latitude-.43));
  vec2 uv=ecefToEarthUv(ecef);
  vec2 dem=textureLod(earthDemTex,uv,0.).rg;
  float arid=globeAridity(ecef,90.-uv.y*180.,uv.x*360.-180.,dem.x,dem.y);
  return moisture-.09*pressure+.020*stormTrack+.05*tropics-.09*dry-.26*arid*smoothstep(-.02,.08,dem.x);
}

// Centred, mip-filtered noise in world space. Different octave rotations
// keep the repeating texture from forming a lattice across the hemisphere.
float cloudOctave(vec3 km,float tile,float fp){
  float lod=log2(max(fp*VOLUME_TEXELS/tile,1.));
  vec4 n=textureLod(noiseTex,km/tile,lod);
  return (n.g-.48)*.73+(n.b-.48)*.27;
}

float cloudBank(vec3 km,float fp){
  km+=cloudSeed*200.;
  float region=cloudOctave(CLOUD_ROT3*km,440.,fp);
  float bank=cloudOctave(km,141.,fp);
  float tuft=cloudOctave(CLOUD_ROT3*km,47.,fp);
  return region*.83+bank*.82+tuft*.61;
}

struct CloudBand{
  float cover;
  float base;
  float thickness;
  float extinction;
  float scale;
  vec2 wind;
  float convection;
};

CloudBand waterCloud(vec4 layer,vec3 geometry,float convection){
  return CloudBand(layer.x,layer.y,layer.z,layer.w,geometry.x,geometry.yz,convection);
}

CloudBand waterBand(int i){
  if(i==0)return waterCloud(cloudCu,cloudCuGeom,1.);
  if(i==1)return waterCloud(cloudSc,cloudScGeom,.55);
  if(i==2)return waterCloud(cloudSt,cloudStGeom,.10);
  if(i==3)return waterCloud(cloudNs,cloudNsGeom,.28);
  return waterCloud(cloudCb,cloudCbGeom,1.);
}

float cloudThreshold(float cover){
  return .47-.76*pow(cover,.86)-.28*smoothstep(.85,1.,cover);
}

// The coarse field sets a bank's vertical extent. Smaller 3D octaves break
// the top into turrets and erode their edges at sub-kilometre scales.
float waterContent(CloudBand band,vec3 p,float h,float moisture,float fp){
  if(h<=0.||h>=1.)return 0.;
  float rough=band.convection;
  vec3 ecef=pointEcef(p);
  float anvil=smoothstep(.66,.84,h)*smoothstep(4.,7.,band.thickness)*rough;
  float shear=h*.42+anvil*1.1;
  vec3 wind=band.wind.x*earthEast+band.wind.y*earthNorth;
  vec3 km=ecef*EARTH_RADIUS-wind*(cloudTime*.030+shear);
  float bank=cloudBank(km,fp);
  float field=moisture+bank-cloudThreshold(band.cover);
  field=min(field,.16)+.20*max(0.,field-.16);
  field+=bank*.22*smoothstep(.04,.18,field);
  vec3 cell=(km+ecef*(h*band.thickness+cloudEvolve))/band.scale;
  cell=spinY(cell,band.wind.y*.65);
  float size=mix(29.,12.,rough);
  cell+=bank*vec3(2.4,-1.7,1.9);
  float filterKm=fp/band.scale;
  float detail=cloudOctave(cell,size,filterKm);
  if(filterKm<.85)detail+=.74*cloudOctave(CLOUD_ROT3*cell,3.8,filterKm)*(1.-smoothstep(.42,.85,filterKm));
  if(filterKm<.23)detail+=.54*cloudOctave(cell,1.13,filterKm)*(1.-smoothstep(.12,.23,filterKm));
  if(filterKm<.08)detail+=.32*cloudOctave(CLOUD_ROT3*cell,.36,filterKm)*(1.-smoothstep(.04,.08,filterKm));
  field+=detail*mix(.40,.92,rough)*(1.-.42*anvil);
  field+=anvil*.036;
  float heightCut=mix(.47,.32,rough)*h*h*(1.-.29*anvil)+.16*smoothstep(.71,1.,h);
  float feather=.20*smoothstep(1.,18.,fp);
  float liquid=smoothstep(-.065-feather,.13+feather,field-heightCut)*smoothstep(.01,.13,h)*(1.-smoothstep(.88,1.,h));
  return liquid*band.extinction;
}

struct ThinBand{vec4 layer;vec2 wind;float opticalDepth;};

ThinBand thinBand(int i){
  if(i==0)return ThinBand(cloudAc,cloudAcWind,ALTOCUMULUS_TAU);
  if(i==1)return ThinBand(cloudAs,cloudAsWind,ALTOSTRATUS_TAU);
  if(i==2)return ThinBand(cloudCi,cloudCiWind,CIRRUS_TAU);
  if(i==3)return ThinBand(cloudCc,cloudCcWind,CIRROCUMULUS_TAU);
  return ThinBand(cloudCs,cloudCsWind,CIRROSTRATUS_TAU);
}

float thinOpticalDepth(ThinBand band,int i,vec3 ecef,float fp){
  vec4 layer=band.layer;
  vec3 km=windAlignedCoord(ecef,layer.y,layer.w,band.wind,cloudTime*(i<2?.032:.05));
  float body=frontalMoisture(ecef,fp)+cloudBank(ecef*EARTH_RADIUS,fp)*.7;
  km.y+=cloudOctave(km,95.,fp)*5.;
  km.x*=i==2?.14:.56;
  float detail=cloudOctave(km,17.,fp)+.55*cloudOctave(CLOUD_ROT3*km,4.7,fp);
  float field=body+detail*.86-cloudThreshold(layer.x)+(i==2?.21:.025);
  return layer.z*band.opticalDepth*smoothstep(-.06,.32,field);
}

// Approximate projected shadows at the densest height in each water cloud.
// The camera and sun rays use the same fields, including moving shadows.
float orbitalCloudShadow(vec3 p,float fp){
  if(cloudGlobalCover<=.004||dot(normalize(p-EARTH_CENTER),sunDir)<=0.)return 1.;
  float tau=0.;
  for(int i=0;i<5;i++){
    CloudBand band=waterBand(i);
    if(band.cover<=.004)continue;
    float t=hitCloudShell(p,sunDir,band.base+.32*band.thickness,1e6);
    if(t<0.)continue;
    vec3 q=p+sunDir*t;
    float moisture=frontalMoisture(pointEcef(q),fp);
    tau+=waterContent(band,q,.32,moisture,max(.20,fp))*2.8;
  }
  for(int i=0;i<2;i++){
    ThinBand band=thinBand(i);
    if(band.layer.x<=.004)continue;
    float t=hitCloudShell(p,sunDir,band.layer.y,1e6);
    if(t>0.)tau+=thinOpticalDepth(band,i,pointEcef(p+sunDir*t),max(.25,fp));
  }
  return .12+.88*exp(-tau);
}

CloudColumn waterColumn(vec3 ro,vec3 rd,float tEnd,CloudBand band,float jitter){
  CloudColumn empty=CloudColumn(vec3(0),1.,-1.);
  vec2 top=sphereHit(ro,rd,EARTH_CENTER,EARTH_RADIUS+band.base+band.thickness);
  float t0=max(top.x,0.),t1=min(top.y,tEnd);
  if(t0>=t1)return empty;
  vec2 base=sphereHit(ro,rd,EARTH_CENTER,EARTH_RADIUS+band.base);
  if(base.x>t0)t1=min(t1,base.x);
  if(t0>=t1)return empty;
  float mid=.5*(t0+t1);
  vec3 center=ro+rd*mid;
  float fp=max(mid*pixelAngle,.006);
  float moisture=frontalMoisture(pointEcef(center),fp);
  vec3 up=normalize(center-EARTH_CENTER);
  float elevation=dot(up,sunDir);
  float mu=dot(rd,sunDir);
  vec3 direct=incidentSun()*sunTransmission(band.base+band.thickness*.65,elevation);
  vec3 ambient=skyLight*(.08+.45*smoothstep(-.12,.28,elevation));
  float forward=.021*hg(mu,.75);
  float distant=smoothstep(140.,1430.,mid);
  float tower=smoothstep(3.,7.,band.thickness);
  // A fixed budget covers the whole shell even when it is thinner than a pixel.
  float samples=mix(quality==0?6.+4.*tower:15.+21.*tower,3.,distant);
  float ds=(t1-t0)/samples;
  float t=t0+ds*jitter;
  float transmit=1.,depth=0.;
  vec3 light=vec3(0);
  for(int i=0;i<36;i++){
    if(t>=t1||transmit<.025)break;
    vec3 p=ro+rd*t;
    float h=(pointAltitudeKm(p)-band.base)/band.thickness;
    float d=waterContent(band,p,h,moisture,max(fp,ds*(.075+.13*tower)));
    if(d>.001){
      float tau=0.;
      if(distant<1.){
        float reach=.13+.11*lightJitter;
        for(int j=0;j<3;j++){
          vec3 q=p+sunDir*reach;
          float sunH=(pointAltitudeKm(q)-band.base)/band.thickness;
          if(sunH>1.)break;
          tau+=waterContent(band,q,sunH,moisture,max(fp,reach*.16))*reach*5.;
          if(tau>9.)break;
          reach*=3.2;
        }
      }
      float clear=exp(-tau*.72);
      float scatter=(.021+.074*exp(-tau*.15)+(.34+forward)*clear)*(.20+.74*h);
      float albedo=mix(scatter,(.045+.37*max(elevation,0.)+.12*h)*(.60+.5*d),distant);
      vec3 lit=direct*albedo+ambient*(.24+.68*h)*vec3(.76,.90,1.14);
      float extinction=mix(7.,.85,distant);
      float opacity=1.-exp(-d*extinction*min(ds,band.thickness*1.4));
      light+=lit*transmit*opacity;
      depth+=t*transmit*opacity;
      transmit*=1.-opacity;
    }
    t+=ds;
  }
  return CloudColumn(light,transmit,clamp(depth/max(1.-transmit,1e-6),t0,t1));
}

CloudColumn thinColumn(vec3 ro,vec3 rd,float tEnd,int i){
  CloudColumn empty=CloudColumn(vec3(0),1.,-1.);
  ThinBand band=thinBand(i);
  vec4 layer=band.layer;
  if(layer.x<=.004)return empty;
  float t=hitCloudShell(ro,rd,layer.y,tEnd);
  if(t<=0.)return empty;
  vec3 p=ro+rd*t;
  vec3 ecef=pointEcef(p);
  float fp=t*pixelAngle;
  vec3 up=normalize(p-EARTH_CENTER);
  float incidence=abs(dot(rd,up));
  float tau=thinOpticalDepth(band,i,ecef,fp)*smoothstep(0.,.08,incidence)/(.35+.65*incidence);
  float elevation=dot(up,sunDir);
  vec3 sun=incidentSun()*sunTransmission(layer.y,elevation);
  vec3 lit=sun*(.094+.24*max(0.,elevation)+.008*hg(dot(rd,sunDir),.78))+
    skyLight*.36*smoothstep(-.14,.24,elevation);
  float tr=exp(-tau);
  return CloudColumn(lit*(1.-tr),tr,t);
}

CloudColumn orbitalClouds(vec3 ro,vec3 rd,float tEnd){
  CloudColumn total=CloudColumn(vec3(0),1.,-1.);
  if(tEnd<=0.||cloudGlobalCover<=.004)return total;
  float jitter=fract(voxelDither.x+.5-blueSequence.x+sequence);
  for(int i=0;i<10;i++){
    CloudColumn layer;
    if(i<5){
      CloudBand band=waterBand(i);
      if(band.cover<=.004)continue;
      layer=waterColumn(ro,rd,tEnd,band,jitter);
    }else{
      layer=thinColumn(ro,rd,tEnd,i-5);
    }
    if(layer.transmit>=.9999)continue;
    CloudColumn front=total,back=layer;
    if(layer.depth<total.depth){front=layer;back=total;}
    float tr=front.transmit*back.transmit;
    float depth=mix(front.depth,back.depth,front.transmit*(1.-back.transmit)/(1.-tr));
    total=CloudColumn(front.light+front.transmit*back.light,tr,depth);
  }
  return total;
}
`;
