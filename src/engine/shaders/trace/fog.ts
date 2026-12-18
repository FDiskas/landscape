/** Valley fog and slope mist. */
export const FOG = /* glsl */ `
// ---------------------------------------------------------------- valley fog
/**
 * Fog density (x) at a point and its height in the bank (y: 0 on the valley floor,
 * 1 at the nominal top). Not a cloud: cold air pools in the hollows and thins smoothly
 * upward with no crest, in flat translucent sheets that hills and tree-lines stand out of.
 * Detail is stratified: the noise is stretched along the ground and squeezed vertically,
 * so veils lie in layers. The plan is warped and turned per octave, so that no tile repeats.
 */
// The warp of the plan at the point being sampled; it varies over kilometres, so the sun's path reuses it.
vec2 fogWarp;

/**
 * Thickness (km) of the fog layer. Thin fog is a film on the water, almost a line, and thickens to the
 * Fog height setting as the fog value rises; moderate and heavy fog keep the setting as it is.
 */
float fogLayer(){return fogHeight*mix(FOG_FILM,1.,smoothstep(0.,FOG_FILM_FULL,fog));}

/** Contrast about the middle of a noise value: the fog's patches and tops need wide swings, not the noise's narrow bell. */
float fogContrast(float n){return sat((n-.5)*2.4+.5);}

/** Share of the plan the fog covers at a density: it fills in with the slider but never to a solid slab, so patches stay at any value. */
float fogCoverage(){return .3+.4*(1.-exp(-1.1*fog));}

/**
 * Vertical profile (x) and gaps (y) of the bank at a plan point q and relative height u, with the noise they share.
 * Two lattices, turned against each other at an unrelated angle and at scales whose ratio is not a whole number,
 * set where the fog is thick and how high its top lies, so valleys fill first and ridges of air stand clear.
 */
vec2 fogBody(vec2 q,float u,float footprint,out vec4 bank,out vec2 turned,out float swell){
  bank=planarNoise(q,FOG_BANK_KM,.63,footprint);
  swell=smoothstep(.25,.75,planarNoise(q+vec2(11.3,4.7),FOG_SWELL_KM,.91,footprint*.3).g);
  turned=vec2(q.x*.8+q.y*.6,q.y*.8-q.x*.6);
  vec4 mid=planarNoise(turned+vec2(3.3,1.9),FOG_BANK_KM*.33,.21,footprint);
  float top=(.42+.62*fogContrast(bank.g)+.3*fogContrast(mid.g))*mix(.55,1.12,swell);
  float x=sat(1.-u/top);
  float coverage=fogCoverage();
  float field=bank.r*.5+bank.g*.2+mid.g*.3;
  return vec2(pow(x,1.4),sat(remap(field,.95-coverage*.9,1.1-coverage*.55,0.,1.)));
}

vec2 fogDensity(vec3 p,float footprint){
  float h=p.y-fogFloor;
  if(h<=0.||h>=fogLayer()*FOG_CEILING)return vec2(0);
  vec2 q=p.xz+cloudShift*.3;
  fogWarp=(planarNoise(q+vec2(5.1,9.7),FOG_BANK_KM*2.3,.17,footprint*.3).gb-.5)*1.9;
  q+=fogWarp;
  float u=h/fogLayer();
  vec4 bank;vec2 turned;float swell;
  vec2 shape=fogBody(q,u,footprint,bank,turned,swell);
  float body=shape.x*shape.y;
  if(body<=0.)return vec2(0);
  // Layers: a few thin veils with clearer air between, never evenly spaced and never level. The height the noise is
  // cut at is bent by the bank's own plan noise: the spacing varies by a third from place to place, and a whole veil
  // rises or falls by several of its periods across the bank. Veils also fade in and out, so none runs the whole bank,
  // and their edges are wide: a stripe is a soft swell of density, not a line.
  float spacing=mix(.7,1.35,bank.b);
  float lift=(bank.g-.5)*9.+(bank.a-.5)*4.;
  vec4 fine=ditheredNoise(vec3(turned.x*.3,p.y*FOG_LAYERS*spacing+lift,turned.y*.3),FOG_WISP_KM,footprint);
  float strength=mix(.3,1.,smoothstep(.3,.7,fine.a));
  float layers=smoothstep(.1,.9,mix(.55,fine.g*.75+fine.b*.25,strength));
  float d=body*mix(.25,1.1,layers);
  // Fog lies on the ground, not on a plane: over a slope it thins with height above the slope as well as above
  // the lake, so hills come out of it gradually instead of being cut along one horizontal line.
  float ground=max(baseHeight(p.xz),fogFloor);
  float above=max(p.y-ground,0.);
  d*=mix(.3,1.,exp(-above/(fogLayer()*.7)));
  // Cold air pools over the lake and thins out over the warmer slopes; streaks of it creep up the land and
  // across the water, long in one direction and narrow in the other, so the bank ends in tendrils, not in an edge.
  float slope=smoothstep(0.,.6,(ground-fogFloor)/fogLayer());
  float streaks=planarNoise(vec2(turned.x*.45,turned.y*1.7),FOG_STREAK_KM,.27,footprint).g;
  d*=mix(1.,.5,slope)*mix(1.,mix(.35,1.35,smoothstep(.25,.75,streaks)),mix(.45,1.,slope));
  // Slow, very large swells in density (tens of kilometres), so the bank is never one even cream.
  d*=mix(.45,1.3,swell);
  // Breathing: patches swell and thin in turn over tens of seconds, each at its own phase.
  d*=1.+FOG_BREATH*sin(fogPhase+bank.r*6.2832+bank.g*3.1);
  // Far banks thin out: the sight line through a layer is the whole sight line, and would end in a wall.
  float reach=distance(p,eye);
  d*=mix(1.,.28,smoothstep(.8,8.,reach))*mix(.55,1.,smoothstep(.1,1.4,reach));
  // A film is optically thin for its height, so it needs more density per metre to stay a visible line of mist.
  return vec2(sat(d)*(.5+.5*fog)*mix(FOG_FILM_BOOST,1.,smoothstep(0.,FOG_FILM_FULL,fog)),u);
}

/** The bank without its fine carving, which is all that the sun's path through the fog needs. */
float fogCoarse(vec3 p){
  float h=p.y-fogFloor;
  if(h<=0.||h>=fogLayer()*FOG_CEILING)return 0.;
  vec4 bank;vec2 turned;float swell;
  vec2 shape=fogBody(p.xz+cloudShift*.3+fogWarp,h/fogLayer(),.04,bank,turned,swell);
  return shape.x*shape.y;
}

/** Fog in the way of the sun: banks shade each other, so that their tops stand out in light and shadow. */
float fogShadow(vec3 p){
  float depth=fogCoarse(p+sunDir*.1)*.1+fogCoarse(p+sunDir*.4)*.3;
  return exp(-depth*FOG_EXTINCTION*.6);
}

/**
 * Share of the sun that reaches a point of the fog: ridges shade it, which cuts shafts and shadows into the banks.
 * A ridge's shadow in fog is a soft glow-and-dim, never a wedge: the edge widens with the distance to the ridge,
 * is smeared sideways by a different jitter for every sample, and the shade is never black, since the fog around
 * it scatters light in.
 */
float fogSunlight(vec3 p){
  float up=sunRise();
  if(up<=0.)return 0.;
  float vis=1.;
  for(int i=0;i<3;i++){
    float reach=i==0?.2:i==1?.7:2.1;
    vec3 smear=vec3(fract(lightJitter*7.31+float(i)*.382)-.5,0.,fract(lightJitter*3.77+float(i)*.618)-.5)*reach*FOG_SHADOW_SMEAR;
    vec3 q=p+sunDir*reach+smear;
    vis*=smoothstep(-.04*reach,.1*reach,q.y-baseHeight(q.xz));
  }
  vis*=farRidgeVisibility(p);
  return mix(FOG_SHADOW_FLOOR,1.,vis)*up;
}

/**
 * Sky colour at the horizon toward a ray: warm around the sun, as the sky is. Fog is lit by the air around it,
 * so a ray that looks down at the water must not take the colour of the dark ground below the horizon.
 */
vec3 fogHorizonAir(vec3 rd){
  vec3 along=normalize(vec3(rd.x,0.,rd.z)+vec3(1e-4,0.,0.));
  float a=max(0.,1.-dot(along,sunDir));
  return horizon+sunColor*halo*(.028*exp(-4.9*a)+.152*exp(-30.*a));
}

/**
 * Light of the fog: the beam scattered all round and strongly forward, so that fog
 * glows toward the sun, over pale skylight that is bluer in shade.
 */
vec3 fogLight(vec3 rd,vec3 air,float sunVis,float u){
  float mu=dot(rd,sunDir);
  vec3 beam=sunColor*sunVis*(.1+.15*hg(mu,.7)+.04*hg(mu,-.25));
  vec3 grey=vec3(dot(air,vec3(.2126,.7152,.0722)));
  vec3 ambient=mix(grey,air,.55)*.5+skyLight*.25+bounce*.25;
  return (beam+ambient*(.55+.45*u))*FOG_LIGHT_SCALE;
}

float cloudShadow(vec3 p);

/**
 * Valley fog in front of the eye up to tEnd: light (premultiplied) and
 * transmittance, and its mean depth (km). Steps grow with the square of
 * the distance, so near wisps keep their shape and far banks are still met.
 */
vec4 traceFog(vec3 ro,vec3 rd,float tEnd,vec3 air,out float depth){
  depth=tEnd;
  if(fog<=0.)return vec4(0,0,0,1);
  float ceiling=fogFloor+fogLayer()*FOG_CEILING;
  float t0=0.,t1=min(tEnd,FOG_FAR);
  if(abs(rd.y)>1e-5){
    float a=(fogFloor-ro.y)/rd.y,b=(ceiling-ro.y)/rd.y;
    t0=max(min(a,b),0.);t1=min(t1,max(a,b));
  }else if(ro.y<=fogFloor||ro.y>=ceiling)return vec4(0,0,0,1);
  if(t1<=t0)return vec4(0,0,0,1);
  float start=fract(lightJitter*7.13+.29);
  float transmittance=1.,weight=0.,weightedT=0.;
  vec3 gathered=vec3(0);
  vec3 fogAir=mix(air,fogHorizonAir(rd),.7);
  float cloudShade=-1.;
  // Fewer steps while the camera moves: the picture is rough anyway, and the fog is the costliest layer.
  int steps=quality==0?FOG_STEPS_MOTION:FOG_STEPS;
  for(int i=0;i<FOG_STEPS;i++){
    if(i>=steps)break;
    float u0=(float(i)+start)/float(steps),u1=(float(i)+1.+start)/float(steps);
    float t=mix(t0,t1,u0*u0);
    float ds=(t1-t0)*(u1*u1-u0*u0);
    vec3 p=ro+rd*t;
    vec2 fogHere=fogDensity(p,max(t*pixelAngle,ds*.05));
    float d=fogHere.x;
    if(d<=.001)continue;
    float stepT=exp(-d*FOG_EXTINCTION*ds);
    float absorbed=transmittance*(1.-stepT);
    float beam=0.;
    if(d>.02){
      // Cloud shade varies over kilometres, so it is read once per ray, at the first lit point of the fog.
      if(cloudShade<0.)cloudShade=mix(FOG_CLOUD_SHADE,1.,cloudShadow(p));
      beam=fogSunlight(p)*fogShadow(p)*cloudShade;
    }
    gathered+=fogLight(rd,fogAir,beam,fogHere.y)*absorbed;
    weight+=absorbed;weightedT+=absorbed*t;
    transmittance*=stepT;
    if(transmittance<.01)break;
  }
  if(weight>0.)depth=weightedT/weight;
  return vec4(gathered,transmittance);
}

/**
 * Mist that clings to the ground on the slopes above the lake: patches and wisps among the trees, thickest low on
 * the slope and gone above a few layers' height. It is a thin skin on the surface, so its optical depth is
 * closed-form at the point the ray ends (longer at a grazing view), with no steps of its own. Returns its light
 * (premultiplied) and transmittance. It uses the bank's own plan noise, warped the same way, so slope patches
 * and valley fog belong together.
 */
vec4 slopeMist(vec3 p,vec3 rd,float distance,vec3 air){
  if(fog<=0.)return vec4(0,0,0,1);
  float climb=(p.y-fogFloor)/(fogLayer()*SLOPE_MIST_REACH);
  float band=1.-smoothstep(.25,1.,climb);
  if(band<=0.||climb<0.)return vec4(0,0,0,1);
  float footprint=distance*pixelAngle;
  vec2 q=p.xz+cloudShift*.3;
  q+=(planarNoise(q+vec2(5.1,9.7),FOG_BANK_KM*2.3,.17,footprint*.3).gb-.5)*.7;
  // Wisps are drawn out in one direction, like the streaks of the bank; one fixed direction, so nothing swims
  // from pixel to pixel the way a direction taken from the surface normal does.
  vec3 n=bakedNormal(surfaceAt(p.xz));
  vec2 plan=vec2(q.x*.6,q.y*1.5);
  vec2 turned=vec2(plan.x*.8+plan.y*.6,plan.y*.8-plan.x*.6);
  float field=planarNoise(plan,SLOPE_MIST_KM,.71,footprint).g*.55+planarNoise(turned+vec2(1.7,6.1),SLOPE_MIST_KM*.37,.43,footprint).g*.45;
  float coverage=fogCoverage();
  float edge=.92-coverage*.9;
  float patches=smoothstep(edge,edge+.6,field);
  patches*=patches;
  // Thin skin of density: fades with fog, and thins at the top of its reach and over the sunlit upper slope.
  // Bare cliffs hold no mist: it gathers on slopes that trees and grass can stand on. (A plan-only pattern would also
  // run unbroken up a steep face as vertical streaks.)
  float gentle=smoothstep(.5,.85,n.y);
  float skin=patches*band*gentle*sat(fog*2.)*SLOPE_MIST_DENSITY;
  float pathLength=min(1./max(abs(dot(rd,n)),.05),3.);
  float transmittance=exp(-skin*pathLength);
  float sunVis=textureLod(shadowTex,p.xz/tileSize,0.).r*sunRise();
  vec3 light=fogLight(rd,mix(air,fogHorizonAir(rd),.7),sunVis,.35);
  return vec4(light*(1.-transmittance),transmittance);
}
`;
