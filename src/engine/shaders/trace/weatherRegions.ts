import { MOST_WEATHER_PLACES, PLACE_WEATHER_KM } from "../../weatherRegion";

const glslFloat = (value: number) => value.toFixed(3);

/**
 * The weather of a place. The user sets the clouds of a few regions, around weatherPlaces. Every other region has
 * weather of its own: clear here, scattered cumuli there, a deck or a storm further on.
 */
export const WEATHER_REGIONS = /* glsl */ `
// ---------------------------------------------------------------- weather regions
/** Tile (km) of the regions: wet and dry ones change over about 300 km, decks over 150 km, storms over 75 km. */
const float WEATHER_REGION_KM=1200.;
/** Tile (km) of the groups that clouds gather in, and of the lanes between them. */
const float CLOUD_BANK_KM=150.;
const vec2 PLACE_WEATHER_KM=vec2(${glslFloat(PLACE_WEATHER_KM.full)},${glslFloat(PLACE_WEATHER_KM.gone)});
const int MOST_WEATHER_PLACES=${MOST_WEATHER_PLACES};
/** How far (km) the edge of a region that the user set wanders, and how far the groups bend the rows of cells. */
const float PLACE_EDGE_KM=9.,CELL_BEND_KM=11.;
/** What is added to the threshold of a cloud where its weather does not reach. */
const float ELSEWHERE=5.;

struct Weather{
  vec4 places; // how much the clouds that the user set at each place count here
  float bank;  // more (+) or less (-) cloud than the average around
  vec3 bend;   // displacement (km) of the cells
  float grain; // 0 for large cells, 1 for small ones
  float squat; // how much lower than wide the cumuli stay here
  float mass;  // how much rising air there is for a whole storm cell
  vec3 wild;   // thresholds of the region's own cumuli, decks and storms
};

/** Independent and normal fields from the three octaves of one noise lookup. */
vec3 noiseTraits(vec4 n){
  return vec3((n.g-.4*n.b-.29)/.107,(n.b-.4*n.a-.289)/.107,(n.a-.48)/.118);
}

/** What makes the weather of a region: moisture (x), calm layered air (y) and rising air (z). Normal fields. */
vec3 regionTraits(vec3 ecef,float fp){
  vec3 t=noiseTraits(textureLod(noiseTex,ecef*(EARTH_RADIUS/WEATHER_REGION_KM)+cloudSeed.zxy*2.3+.17,log2(max(fp*VOLUME_TEXELS/WEATHER_REGION_KM,1.))));
  t.x-=1.7*weatherDryness;
  return t;
}

/** How much the clouds of each place count at a point. The same rule as placeShares() in weatherRegion.ts. */
vec4 placeShares(vec3 ecef,float wander){
  vec4 reach=vec4(0);
  for(int i=0;i<MOST_WEATHER_PLACES;i++){
    if(i>=weatherPlaceCount)break;
    float away=length(ecef-weatherPlaces[i].xyz)*EARTH_RADIUS+wander*PLACE_EDGE_KM;
    reach[i]=1.-smoothstep(PLACE_WEATHER_KM.x,PLACE_WEATHER_KM.y,away);
  }
  float total=dot(reach,reach);
  if(total<=0.)return reach;
  float most=max(max(reach.x,reach.y),max(reach.z,reach.w));
  return reach*reach*(most/total);
}

/** Share of a thin high layer that the weather of a place leaves of what the user set. */
float regionalShell(vec3 ecef,float fp){
  float home=dot(placeShares(ecef,0.),vec4(1));
  if(home>=1.)return 1.;
  vec3 t=regionTraits(ecef,fp);
  return mix(1.9*smoothstep(-1.1,1.5,t.x*.8+t.y*.6),1.,home);
}

/** A wind (east, north) as a direction in space at a point of the Earth, whose axis is y. It does not depend on where the view is. */
vec3 windAt(vec3 up,vec2 wind){
  float across=max(length(up.xz),.02);
  vec3 east=vec3(-up.z,0.,up.x)/across;
  vec3 north=vec3(-up.x*up.y/across,across,-up.z*up.y/across);
  return wind.x*east+wind.y*north;
}

/** "front" is what the planet's weather adds, see cloudFrontAt(). */
Weather weatherAt(vec3 ecef,float fp,float front){
  vec4 n=textureLod(noiseTex,(CLOUD_ROT3*ecef*EARTH_RADIUS-windAt(ecef,vec2(.8,.6))*cloudTime*.030)/CLOUD_BANK_KM+cloudSeed*3.,
    log2(max(fp*VOLUME_TEXELS/CLOUD_BANK_KM,1.)));
  vec3 group=noiseTraits(n);
  vec3 region=regionTraits(ecef,fp);
  Weather w;
  w.places=placeShares(ecef,group.x);
  // From space the groups shrink to dots, and what the eye sees are the weather systems.
  float dots=smoothstep(5.,24.,fp);
  w.bank=(n.g*.5+n.b*.3+n.a*.2-.481)/.090*(1.-.62*dots)+front*(1.+.9*dots)+.35*dots;
  w.mass=group.x+front;
  w.bend=CLOUD_ROT3*vec3(group.y,group.z,group.x)*(CELL_BEND_KM*.107);
  w.grain=sat(.42+.24*group.z+.16*region.y);
  w.squat=clamp(exp2(1.05-.62*group.y-.35*region.z),.7,5.);
  float unstable=.55*region.x+.80*region.z;
  float layered=smoothstep(.6,1.6,region.y);
  w.wild=vec3(
    .98-.85*region.x+.9*layered,
    2.45-1.65*region.y-.70*region.x,
    4.5-1.65*unstable
  )+ELSEWHERE*dot(w.places,vec4(1));
  return w;
}
`;
