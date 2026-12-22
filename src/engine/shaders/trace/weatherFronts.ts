/** The weather of the whole planet, which decides where high views see cloud. Distances are in kilometres. */
export const WEATHER_FRONTS = /* glsl */ `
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
  vec2 dem=earthMap(uv);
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

/** Fronts show from here (km), and from here they no longer keep the weather that the settings give the place below. */
const vec2 FRONT_SHOWS_KM=vec2(22.,90.),FRONT_FREE_KM=vec2(120.,1200.);

/** How much more or less cloud than the settings ask for the planet's weather brings here, in units of the cloud field. */
float frontAt(vec3 ecef,float fp){
  vec3 km=ecef*EARTH_RADIUS+cloudSeed*200.;
  return (frontalMoisture(ecef,fp)+cloudOctave(CLOUD_ROT3*km,640.,fp)*.9)*6.5;
}

float cloudFrontAt(vec3 ecef,float fp){
  float shows=smoothstep(FRONT_SHOWS_KM.x,FRONT_SHOWS_KM.y,cameraAltitudeKm);
  if(shows<=0.)return 0.;
  float front=frontAt(ecef,fp);
  float held=1.-smoothstep(FRONT_FREE_KM.x,FRONT_FREE_KM.y,cameraAltitudeKm);
  if(held>0.)front-=held*frontAt(weatherPlaces[0].xyz,1.);
  return shows*front;
}
`;
