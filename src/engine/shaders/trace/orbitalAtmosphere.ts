/** Sun and view paths through the spherical atmosphere, in kilometres. */
export const ORBITAL_ATMOSPHERE = /* glsl */ `
// Sea-level extinction and density profiles from Hillaire (2020), table 1.
// Haze controls the boundary layer. Even very clear air scatters blue light.
const vec3 MOLECULAR=vec3(.005802,.013558,.0331);
// Reduce the RGB approximation's magenta cast after the photographic grade.
const vec3 OZONE=vec3(.000650,.001881,.000085)*.67;
const float MOLECULAR_HEIGHT=8.,AEROSOL_HEIGHT=1.2;
const float OZONE_CENTER=25.,OZONE_WIDTH=15.;

float aerosolExtinction(){return .0044*clamp(haze,.0,4.);}

// Above the weather, the light hasn't crossed the reddening air in the preset yet.
vec3 incidentSun(){
  float moon=smoothstep(.8,1.,stars);
  return mix(vec3(3.35,3.22,3.12),sunColor,moon);
}

// Approximate the slant column of an exponential atmosphere on a sphere.
// A setting sun crosses the tangent point and then the far half of the column.
float sunColumn(float h,float mu,float scale){
  float tangent=EARTH_RADIUS*.5*mu*mu;
  float curvature=2.*scale/(PI*EARTH_RADIUS);
  float nearColumn=scale*exp(-h/scale)*inversesqrt(mu*mu+curvature);
  if(mu>=0.)return nearColumn;
  float halfColumn=scale*exp(-max(0.,h-tangent)/scale)*inversesqrt(curvature);
  return max(0.,2.*halfColumn-nearColumn);
}

vec3 sunTransmission(float h,float mu){
  float horizonDip=sqrt(2.*h/EARTH_RADIUS);
  float lit=smoothstep(-SUN_RADIUS,SUN_RADIUS,mu+horizonDip);
  if(lit<=0.)return vec3(0);
  float molecules=sunColumn(h,mu,MOLECULAR_HEIGHT);
  float dust=sunColumn(h,mu,AEROSOL_HEIGHT);
  float ozone=OZONE_WIDTH*(1.-smoothstep(OZONE_CENTER-OZONE_WIDTH,OZONE_CENTER+OZONE_WIDTH,h))
    *inversesqrt(mu*mu+2.*max(OZONE_CENTER-h,5.)/EARTH_RADIUS);
  return exp(-MOLECULAR*molecules-aerosolExtinction()*dust-OZONE*ozone)*lit;
}

// One opacity-weighted depth per cloud column. Integrate the air on both sides
// in the same pass so cloud tops hide the haze and terrain underneath them.
struct CloudColumn{vec3 light;float transmit;float depth;};

vec3 globeAtmosphere(vec3 ro,vec3 rd,float t0,float t1,CloudColumn cloud,vec3 background){
  float mu=dot(rd,sunDir);
  float phaseR=.75*(1.+mu*mu);
  float phaseM=hg(mu,.78);
  vec3 sunlight=incidentSun()*.195;
  vec3 light=vec3(0),through=vec3(1);
  // Concentrate samples at the low end of a ground ray, or around the
  // tangent point on rays that cross the limb and escape back to space.
  float closest=clamp(-dot(ro-EARTH_CENTER,rd),t0,t1);
  float u0=-sqrt(closest-t0),u1=sqrt(t1-closest);
  const int STEPS=16;
  float t=t0;
  for(int i=1;i<=STEPS;i++){
    float u=mix(u0,u1,float(i)/float(STEPS));
    float nextT=i==STEPS?t1:clamp(closest+u*abs(u),t,t1);
    float ds=nextT-t;
    vec3 v=ro+rd*(t+.5*ds)-EARTH_CENTER;
    float radius=length(v);
    float h=max(radius-EARTH_RADIUS,0.);
    float sunElev=dot(v,sunDir)/radius;
    vec3 rayleigh=MOLECULAR*exp(-h/MOLECULAR_HEIGHT);
    float mie=aerosolExtinction()*exp(-h/AEROSOL_HEIGHT);
    vec3 absorption=OZONE*max(0.,1.-abs(h-OZONE_CENTER)/OZONE_WIDTH);
    vec3 sigma=rayleigh+mie+absorption;
    vec3 direct=sunTransmission(h,sunElev);
    vec3 diffuse=vec3(.054,.096,.18)*smoothstep(-.14,.18,sunElev);
    vec3 source=sunlight*((rayleigh*phaseR+mie*.9*phaseM)*direct+(rayleigh+mie)*diffuse)/max(sigma,vec3(1e-8));
    if(cloud.depth>=t&&cloud.depth<nextT){
      vec3 front=exp(-sigma*(cloud.depth-t));
      light+=through*(source*(1.-front)+front*cloud.light);
      through*=front*cloud.transmit;
      ds=nextT-cloud.depth;
    }
    vec3 transmit=exp(-sigma*ds);
    light+=through*source*(1.-transmit);
    through*=transmit;
    if(max(through.r,max(through.g,through.b))<.001)break;
    t=nextT;
  }
  return light+through*background;
}
`;
