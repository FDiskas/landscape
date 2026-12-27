/** The motion of the sea and of rapids. Distances are in metres where not said otherwise, phases in radians. */
export const WAVES = /* glsl */ `
/** Longest delay (s) of the swell in shallow water. It turns the fronts round headlands and into coves. */
const float SWELL_REFRACTION=3.4;
/** How many waves make up the swell, and the swell with the chop: see seaSpectrum.ts. */
const int SWELL_WAVES=12,SEA_WAVES=26;
/** Rounds that search the parcel of water which the waves have moved to a place. */
const int PARCEL_ROUNDS=3;
/** Height of a breaking wave as a share of the depth, and what is left of it where the sea runs out. */
const float BREAKER_DEPTH=.62,SWASH=.25;

/** 1 on a sea below gale force, where gusts and shelter decide how rough the water is. */
float calmSea(){return isOcean*(1.-smoothstep(16.,24.,windSpeed));}
/** 1 where the wind is strong enough to tear water off the crests. */
float tearingWind(){return smoothstep(13.,30.,windSpeed);}
/** How the wind and the waves carry what floats, foam above all (m/s). */
vec2 surfaceDrift(){return swell.xy*(.12+.019*windSpeed);}

/**
 * Height of the short waves here as a share of their mean: rough under gusts, smooth in the lulls between them and in the
 * lee of the land. An even field of ripples everywhere would read as corduroy.
 */
float seaRoughness(vec2 xz,float openWater,float fp){
  float calm=calmSea();
  if(calm<=0.)return 1.;
  vec2 q=xz+waveOffset-swell.xy*cloudTime*.0012;
  vec4 gusts=detailNoise(q,1.30,.33,fp),cats=detailNoise(q,.31,.87,fp);
  float gusty=smoothstep(.36,.62,gusts.g*.45+gusts.b*.25+cats.g*.30);
  return mix(1.,(.12+1.02*gusty)*mix(.30,1.,smoothstep(30.,520.,openWater)),calm);
}

/** What a place does to the swell (x) and the chop (y) that pass it. */
struct SeaPlace{
  vec2 share;  // height as a share of that at sea
  vec2 delay;  // how much later (s) they arrive than over deep water
  vec2 pinch;  // how far the water moves back and forth: more in shallow water
  float surf;  // 0 in deep water, 1 where the bottom breaks the waves
};

/**
 * "coast" holds the distance to the shore and the delay of the swell (coastTex), "chopDelay" that of the chop, "lee" how
 * far rocks upstream take the swell away. The depth is that under a whole wave, not of a single hollow.
 */
SeaPlace seaPlace(vec4 coast,float chopDelay,vec3 stream,float depth,float lee){
  float still=1.-sat(stream.z);
  float open=mix(.65,1.,smoothstep(0.,760.,coast.x))*still*still;
  vec2 opposed=vec2(max(-dot(stream.xy,swell.xy),0.),max(-dot(stream.xy,chop.xy),0.));
  // Wind needs open water to raise its waves; swell comes from far away and runs up to the shore whole.
  vec2 share=vec2(mix(open,still*still,isOcean),open)*exp(-.65*opposed)*vec2(1.-.72*lee,1.-.86*lee);
  // The bottom takes the height out of a wave that has grown too high for the water under it.
  float room=BREAKER_DEPTH*max(depth,0.)+SWASH;
  vec2 height=vec2(swell.w,chop.w)*share;
  vec2 over=height/room;
  over*=over;
  SeaPlace p;
  p.share=share*inversesqrt(sqrt(1.+over*over));
  p.surf=isOcean*smoothstep(.62,1.45,height.x/room);
  vec2 slow=vec2(tanh(coast.y*.30),tanh(chopDelay*.30));
  p.delay=mix(2.1,SWELL_REFRACTION,calmSea())*slow+stream.z*(2.5+.65*opposed);
  vec2 deep=TAU*max(depth,.4)/vec2(swell.z,chop.z);
  p.pinch=seaPinch*min(vec2(1.7),1./tanh(deep));
  return p;
}

/** How the long waves move one parcel of water. */
struct SeaMotion{
  vec2 shift;    // m from where it rests
  float height;  // m over the mean level
  float fold;    // how far the surface is pressed together: 0 on the mean, about 1 where it would fold over
  vec2 slope;
  float rough;   // variance of the slopes too fine for the asked detail
};

/** The long waves at a parcel that rests at "a", "ago" seconds before now. "finest" is the least length that still shows. */
SeaMotion seaMotion(vec2 a,SeaPlace place,float ago,float finest){
  SeaMotion s=SeaMotion(vec2(0),0.,0.,vec2(0),0.);
  for(int i=0;i<SEA_WAVES;i++){
    vec4 wave=seaWaves[i];
    float share=i<SWELL_WAVES?place.share.x:place.share.y;
    float amplitude=wave.z*share;
    if(amplitude<.0004)continue;
    float k=length(wave.xy);
    float late=i<SWELL_WAVES?place.delay.x:place.delay.y;
    float pinch=i<SWELL_WAVES?place.pinch.x:place.pinch.y;
    float phase=dot(wave.xy,a)+wave.w+sqrt(9.81*k)*(ago+late);
    float shown=1.-smoothstep(.16,.44,finest*k/TAU);
    float c=cos(phase),t=sin(phase);
    vec2 heading=wave.xy/k;
    s.shift-=heading*(pinch*amplitude*t);
    s.height+=amplitude*shown*c;
    s.fold+=pinch*amplitude*k*c;
    s.slope-=wave.xy*(amplitude*shown*t);
    s.rough+=.5*amplitude*amplitude*k*k*(1.-shown*shown);
  }
  return s;
}

/** The parcel (m) that the waves have moved to a place. */
vec2 parcelAt(vec2 metres,SeaPlace place){
  vec2 a=metres;
  for(int i=0;i<PARCEL_ROUNDS;i++)a=metres-seaMotion(a,place,0.,0.).shift;
  return a;
}

/** Time (s) over which the speed of the water is measured. */
const float SPEED_STEP=.05;
/** How fast (m/s) the water at a place moves, with the foam on it. */
vec3 seaVelocity(vec2 xz){
  vec4 coast=textureLod(coastTex,vec3(xz/tileSize,0.),0.);
  float chopDelay=textureLod(coastTex,vec3(xz/tileSize,1.),0.).y;
  vec2 bed=plainGroundSample(xz,0.);
  SeaPlace place=seaPlace(coast,chopDelay,textureLod(flowTex,xz/tileSize,0.).xyz,(bed.y-bed.x)*1000.,0.);
  vec2 parcel=parcelAt(xz*1000.,place);
  SeaMotion now=seaMotion(parcel,place,0.,0.),before=seaMotion(parcel,place,SPEED_STEP,0.);
  vec2 along=(now.shift-before.shift)/SPEED_STEP+surfaceDrift();
  return vec3(along.x,(now.height-before.height)/SPEED_STEP,along.y);
}

/** How hard the surface breaks where it is pressed together this far. In a light wind only the small waves on a crest do. */
float breaksAt(float fold){
  float strong=smoothstep(7.,30.,windSpeed);
  return isOcean*smoothstep(mix(.25,.20,strong),mix(.44,.43,strong),fold)*smoothstep(5.,9.,windSpeed+3.*swell.w);
}

float rapidEnergy(vec3 stream,float depth){
  float speed=length(stream.xy);
  float froude=speed*inversesqrt(9.81*max(.47,depth));
  return stream.z*currentRapids*smoothstep(.67,1.56,froude)*smoothstep(.02,.84,depth);
}

// Backtrace a pair of finite advection intervals. A parcel resets only
// when its weight is zero, even in the shear behind an obstruction.
struct Transport {vec2 a;vec2 b;float blend;};
Transport backtrace(vec2 xz,vec2 velocity){
  float t=cloudTime/6.;
  vec2 drift=.006*velocity;
  return Transport(xz-drift*fract(t),xz-drift*fract(t+.5),abs(2.*fract(t)-1.));
}
vec4 carriedNoise(vec2 xz,vec2 velocity,float tile,float fp,float layer){
  Transport q=backtrace(xz,velocity);
  return mix(detailNoise(q.a,tile,layer,fp),detailNoise(q.b,tile,layer+.13,fp),q.blend);
}

float obstruction(vec2 xz,vec2 d,float fp){
  vec2 q=xz-d*.0022;
  float bed=plainGroundSample(q,0.).x;
  float rock=boulderHeight(q,bed,bakedNormal(surfaceAt(q)).y,fp);
  return sat(rock*1450.)*smoothstep(-.0012,.0002,bed+rock-waterAt(q));
}

// The calm water between steps gives up part of its continuous
// gradient to a steep chute. No head remains at the lake surface.
float cascadeStrength(vec2 bed,float speed){
  float depth=(bed.y-bed.x)*1000.;
  float head=smoothstep(.0007,.003,bed.y-waterLevel);
  // A submerged ledge in a deep run cannot sustain a hydraulic jump.
  return currentRapids*head*smoothstep(3.2,6.7,speed)*(1.-smoothstep(2.6,5.6,depth));
}
float cascadeHeight(vec2 xz,float stage,float strength){
  if(strength<.001)return 0.;
  float phase=ledgePhase(xz,(stage-waterLevel)*1000.);
  float shelf=smoothstep(.24,.56,detailNoise(xz,.76,.71,0.).b);
  return strength*(.74+2.93*shelf)*(smoothstep(.425,.535,phase)-phase);
}

float rapidHeight(vec2 xz,vec3 stream,vec2 bed){
  float depth=(bed.y-bed.x)*1000.;
  float speed=length(stream.xy);
  if(speed<.12||depth<0.||bed.y-waterLevel<.00004)return 0.;
  vec2 d=stream.xy/speed;
  float strength=cascadeStrength(bed,speed);
  float fall=cascadeHeight(xz,bed.y,strength);
  float energy=rapidEnergy(stream,depth)*smoothstep(.0001,.0012,bed.y-waterLevel);
  float rock=depth<4.?obstruction(xz,d,waveSpacing):0.;
  float bow=depth<4.?obstruction(xz,-d,waveSpacing):0.;
  float shoal=detailNoise(xz,.12,.87,waveSpacing).b;
  float standing=detailNoise(xz,.04,.68,waveSpacing).b
                -detailNoise(xz-d*.0024,.04,.68,waveSpacing).b;
  vec4 riffles=carriedNoise(xz,stream.xy,.026,waveSpacing,.36);
  float surge=.32+.14*sin(cloudTime*4.8+riffles.g*3.);
  float impact=1.-smoothstep(.14,.43,abs(ledgePhase(xz,(bed.y-waterLevel)*1000.)-.34));
  float wake=energy*(.06+.94*impact)*smoothstep(.32,.68,shoal);
  float chopHeight=dot(riffles.ba-.48,vec2(.73,.38))+.78*standing;
  float dam=(.48*bow+rock*(surge+standing*.5))*strength;
  return smoothstep(.05,1.6,depth)*(fall+dam+chopHeight*wake);
}
`;

/**
 * Draws the depth of the sea and its rocks around the camera. They stand still, so this map lasts while the waves play:
 * x depth, y distance to the nearest dry rock or sand (both m), z how far this is a coast.
 */
export const BAKE_SHORE = /* glsl */ `
/** Distance (m) that stands for no rock anywhere near. */
const float NO_SHORE=400.;
void main(){
  vec2 xz=waveCentre+(gl_FragCoord.xy-.5*resolution)*waveSpacing;
  Coast c=coastAt(xz,plainGroundSample(xz,0.),0.);
  frag=vec4(clamp(-c.ground,-60.,NO_SHORE),c.share>0.?clamp(c.reach,-60.,NO_SHORE):NO_SHORE,c.share,0.);
}
`;

/** Draws the surface around the camera at the time of the scene, and what the waves have thrown on it and over it. */
export const BAKE_WAVES = /* glsl */ `
uniform highp sampler2DArray shoreTex;
/** Edge (km) of the map on each layer, and the layer being drawn. */
const vec4 WAVE_SPANS=vec4(3.072,.768,.256,.064);
uniform float waveLayer;
uniform vec4 windWaves[18];
const int WIND_WAVES=18;

/** The map of the shore at a place, from the finest layer at or above this one that holds it. */
vec4 shoreAt(vec2 xz){
  vec2 q=xz-waveCentre;
  float away=max(abs(q.x),abs(q.y))*2.03;
  float layer=waveLayer;
  if(layer>2.5&&away>WAVE_SPANS.w)layer=2.;
  if(layer>1.5&&away>WAVE_SPANS.z)layer=1.;
  if(layer>.5&&away>WAVE_SPANS.y)layer=0.;
  float span=layer>2.5?WAVE_SPANS.w:layer>1.5?WAVE_SPANS.z:layer>.5?WAVE_SPANS.y:WAVE_SPANS.x;
  return textureLod(shoreTex,vec3(.5+q/span,layer),0.);
}

/** How the rocks nearby stand to the swell. */
struct Rocks{
  float reach;   // m to the nearest one, below 0 inside it
  vec2 away;     // direction from it, shorter halfway between two rocks and 0 where none is near
  float exposed; // 1 where the swell runs straight at it, -1 behind it
  float lee;     // how far rocks upstream shelter this place
  float depth;   // m under a whole wave
};

/** Taps up the way of the swell for rocks that shelter a place, the nearest (m) and how much further each next one lies. */
const int LEE_TAPS=9;
const vec2 LEE_REACH=vec2(1.4,1.58);
/**
 * How far (km) to each side the lie of the rocks is measured. Waves do not pile up on anything smaller, and halfway
 * between two rocks, where the nearest one changes, the direction turns over this way instead of at once.
 */
const float ROCK_TAP=.005;

Rocks rocksNear(vec2 xz,vec4 shore){
  Rocks r=Rocks(shore.y,vec2(0),0.,0.,0.);
  for(int i=0;i<4;i++){
    vec2 way=i<2?vec2(1,0):vec2(0,1);
    if((i&1)==1)way=-way;
    vec4 broad=shoreAt(xz+way*ROCK_TAP);
    r.away+=way*broad.y/(2000.*ROCK_TAP);
    r.depth+=.19*clamp(broad.x,0.,60.);
  }
  r.depth+=.24*max(shore.x,0.);
  float run=length(r.away);
  r.away*=smoothstep(.15,.75,run)/max(run,.0001);
  r.exposed=-dot(r.away,swell.xy);
  float far=LEE_REACH.x;
  vec2 across=vec2(-swell.y,swell.x);
  for(int i=0;i<LEE_TAPS;i++){
    // Waves close in again behind a rock, so its shelter grows soft with distance and ends.
    float soft=1.4+.34*far;
    float rock=shoreAt(xz-(swell.xy+across*.10*float((i&1)*2-1))*far*.001).y;
    r.lee=max(r.lee,(1.-smoothstep(-.7*soft,soft,rock))*exp(-far/34.));
    far*=LEE_REACH.y;
  }
  return r;
}

/** The last crest of a train at a parcel: how long ago (x, s) it passed, its period (y, s) and height as a share of the mean (z). */
vec3 lastCrest(vec2 a,SeaPlace place,int from,int to){
  vec2 sum=vec2(0),turning=vec2(0);
  float power=0.;
  float late=from==0?place.delay.x:place.delay.y;
  for(int i=from;i<to;i++){
    vec4 wave=seaWaves[i];
    float omega=sqrt(9.81*length(wave.xy));
    float phase=dot(wave.xy,a)+wave.w+omega*late;
    vec2 v=wave.z*vec2(cos(phase),sin(phase));
    sum+=v;
    turning+=omega*v;
    power+=wave.z*wave.z;
  }
  float mean=sqrt(9.81*TAU/(from==0?swell.z:chop.z));
  float omega=clamp(dot(turning,sum)/max(dot(sum,sum),1e-6),.62*mean,1.5*mean);
  float phase=atan(-sum.y,sum.x+1e-7);
  return vec3((phase<0.?phase+TAU:phase)/omega,TAU/omega,length(sum)*inversesqrt(max(power,1e-9)));
}

/** Short gravity waves, which ride on the long ones. Each leaves before it grows finer than the texels. */
float windSea(vec2 a){
  float h=0.;
  for(int i=0;i<WIND_WAVES;i++){
    vec4 wave=windWaves[i];
    float k=length(wave.xy);
    float shown=1.-smoothstep(.16,.44,waveSpacing*1000.*k/TAU);
    if(shown<=0.)break;
    float phase=dot(wave.xy,a)+wave.w;
    h+=wave.z*shown*(cos(phase)+.24*cos(2.*phase));
  }
  return h;
}

/** Standard deviation (m) of the height of those that this layer can show. */
float windSeaDeviation(){
  float power=0.;
  for(int i=0;i<WIND_WAVES;i++){
    float shown=1.-smoothstep(.16,.44,waveSpacing*1000.*length(windWaves[i].xy)/TAU);
    power+=.5*windWaves[i].z*windWaves[i].z*shown*shown;
  }
  return sqrt(power)+.02;
}

/** Adds foam to foam: two thin covers never sum to more than a whole one. */
float over(float cover,float more){return cover+sat(more)*(1.-cover);}

/** Lifetime (s) of foam behind a breaker on a light sea and in a storm, and round rocks. */
const vec3 FOAM_LIFE=vec3(5.2,9.5,8.);
/** How long (s) before its crest the roller of a breaker arrives. */
const float ROLLER_LEAD=.55;
/** Greatest height (m) that a wave throws water up a rock. */
const float HIGHEST_SPLASH=7.;

void main(){
  vec2 xz=waveCentre+(gl_FragCoord.xy-.5*resolution)*waveSpacing;
  vec4 shore=shoreAt(xz);
  if(shore.x<-9.){frag=vec4(0);return;}
  vec2 metres=xz*1000.;
  float finest=waveSpacing*1000.;
  vec4 coast=textureLod(coastTex,vec3(xz/tileSize,0.),0.);
  float chopDelay=textureLod(coastTex,vec3(xz/tileSize,1.),0.).y;
  vec3 flow=textureLod(flowTex,xz/tileSize,0.).xyz;
  bool byRocks=shore.z>0.;
  Rocks rocks=Rocks(400.,vec2(0),0.,0.,max(shore.x,0.));
  if(byRocks)rocks=rocksNear(xz,shore);
  SeaPlace place=seaPlace(coast,chopDelay,flow,rocks.depth,rocks.lee);
  float swellHeight=swell.w*place.share.x,chopHeight=chop.w*place.share.y;
  float tall=swellHeight+.6*chopHeight;

  // Where the parcel here rests, and how it moves now. One loop: the last round is the motion itself.
  vec2 a=metres;
  SeaMotion now;
  for(int i=0;i<=PARCEL_ROUNDS;i++){
    now=seaMotion(a,place,0.,finest);
    if(i<PARCEL_ROUNDS)a=metres-now.shift;
  }

  vec2 drift=surfaceDrift();
  vec2 floating=(a-drift*cloudTime)*.001+waveOffset;
  vec4 broad=detailNoise(floating,.071,.31,waveSpacing);
  vec4 torn=detailNoise(floating+(broad.gb-.48)*.004,.0163,.74,waveSpacing);
  // No crest breaks along its whole length: gusts and cross seas pick the pieces.
  float ragged=(broad.g-.48)*.55+(torn.g-.48)*.26;
  float windy=tearingWind();

  // Every crest leaves foam where it broke, and the foam stays with its parcel while the crest runs on.
  vec3 swellCrest=lastCrest(a,place,0,SWELL_WAVES);
  vec3 chopCrest=lastCrest(a,place,SWELL_WAVES,SEA_WAVES);
  float life=mix(FOAM_LIFE.x,FOAM_LIFE.y,smoothstep(12.,34.,windSpeed));
  float breaking=max(breaksAt(now.fold+ragged),place.surf*smoothstep(.35,1.35,now.height/max(.30*swellHeight,.05)+2.2*ragged)*smoothstep(.45,1.1,swellCrest.z));
  float foam=breaking;
  for(int i=0;i<4;i++){
    vec3 crest=i<2?swellCrest:chopCrest;
    float age=crest.x+((i&1)==1?crest.y:0.);
    float fold=seaMotion(a-drift*age,place,age,0.).fold;
    float broke=breaksAt(fold+ragged);
    float rolls=i<2?place.surf*smoothstep(.55,1.30,crest.z+2.4*ragged):0.;
    broke=max(broke,rolls);
    // The thick bubbles burst at once. What stays is a thin cover, which tears into lace.
    float left=broke*(.34*exp(-age/.9)+mix(.52,.68,windy)*exp(-age/life));
    // The next crest pushes its roller ahead of it, so foam is there before it and never starts at a line.
    float front=(crest.y-crest.x)/ROLLER_LEAD;
    if(i==0)left=max(left,rolls*.86*exp(-front*front));
    foam=max(foam,left*(.55+.9*torn.b));
  }

  float height=now.height;
  float splashTop=0.,splash=0.;
  if(byRocks&&rocks.reach<60.){
    float near=max(rocks.reach,0.);
    // Water that runs at a rock piles up on it and draws down behind it, and the other way round as the wave drains.
    height+=.62*now.height*rocks.exposed*exp(-near/3.6)*smoothstep(-8.,0.,rocks.reach);
    // The rock throws the wave back: the same sea, seen in the rock as in a mirror.
    float thrown=.50*sat(rocks.exposed+.25)*exp(-near/9.)*dot(rocks.away,rocks.away);
    if(thrown>.02)height+=thrown*seaMotion(a-2.*rocks.away*near,place,0.,finest).height;

    float hit=smoothstep(.15,1.6,tall);
    float side=.40+.60*sat(rocks.exposed);
    for(int i=0;i<4;i++){
      vec3 crest=i<2?swellCrest:chopCrest;
      float age=crest.x+((i&1)==1?crest.y:0.);
      // Even the low waves between two groups wash round a rock.
      float strength=hit*(.35+.65*min(crest.z,1.5))*(i<2?1.:.6);
      // Foam boils up at the foot of the rock, and spreads and thins as the wave runs off it again.
      float ring=near/(1.+(.6+2.2*side)*(1.-exp(-age*.8))*(1.+1.7*broad.b+1.2*torn.b));
      foam=over(foam,1.7*strength*side*(1.-exp(-3.*age))*exp(-age/FOAM_LIFE.z)*exp(-ring*ring));
      if((i&1)==1)continue;
      // Drops fly up and fall as thrown. Each wave meets another part of the rock, so no two splashes are alike.
      vec4 part=solidNoise(vec3(xz+waveOffset,(cloudTime-age)*.0011),.0127,waveSpacing);
      float throwUp=smoothstep(.36,.66,part.g*.62+part.b*.38);
      float highest=min(HIGHEST_SPLASH,(i<2?1.75*swellHeight:1.2*chopHeight)*crest.z*(.12+1.25*throwUp))*sat(rocks.exposed*1.5);
      float up=sqrt(19.62*highest)*age-4.905*age*age;
      if(up<=.02)continue;
      float lands=(rocks.reach-.3-1.1*age)/(.55+1.05*age);
      float dense=strength*throwUp*exp(-.75*age)*exp(-lands*lands);
      splashTop=max(splashTop,up*smoothstep(0.,.55,dense));
      splash=over(splash,dense);
    }
    // Behind the rock its broken water drifts off as a wake.
    foam=over(foam,.62*rocks.lee*hit*(.35+.65*max(exp(-swellCrest.x/6.),exp(swellCrest.x-swellCrest.y)))*smoothstep(-.10,.16,broad.b-.48+.7*(torn.b-.48)+.10*rocks.lee));
  }

  float roughness=seaRoughness(xz,coast.x,waveSpacing)*(1.-.55*rocks.lee)*(1.-sat(flow.z));
  // Long waves press the short ones together on their crests and smooth them out in their troughs.
  float ride=clamp(1.+1.9*now.fold,.35,1.9)*roughness*smoothstep(-.2,1.2,rocks.depth);
  float raisedByWind=windSea(a);
  height+=raisedByWind*ride;
  // In a gale these break as well, all over the backs of the long ones.
  foam=max(foam,windy*.86*smoothstep(.75,1.9,raisedByWind/windSeaDeviation()+2.4*ragged+.8*now.fold));
  // The front of a breaker tumbles in lumps.
  height+=breaking*min(tall,6.)*(.030+.17*(torn.b-.48)+.12*(torn.a-.48));
  height+=rapidHeight(xz,flow,vec2(waterAt(xz)-shore.x*.001,waterAt(xz)));

  // The wind tears the tops off breaking crests and carries the drops ahead of them.
  float ahead=chopCrest.y-chopCrest.x;
  float speed=sqrt(9.81*chop.z/TAU);
  SeaMotion next=seaMotion(a,place,-ahead,0.);
  float flown=ahead*speed,behind=chopCrest.x*speed;
  float reach=2.5+.34*windSpeed;
  float ripped=breaksAt(next.fold+ragged)*exp(-flown/reach);
  float last=max(breaking,0.)*exp(-behind/2.2);
  float source=max(ripped,last);
  float drops=source*(.10+.70*windy)*smoothstep(.8,3.,tall);
  float crestTop=mix(now.height,max(next.height,now.height),smoothstep(0.,.2,ripped-last+.1));
  float sprayTop=crestTop+(.30+.10*tall*windy)*(.30+1.5*torn.b)-.09*flown;

  splashTop+=height;
  float spray=over(drops,splash);
  frag=vec4(height,foam*isOcean,mix(sprayTop,max(splashTop,sprayTop*step(.02,drops)),smoothstep(0.,.05,splash)),spray*isOcean);
}
`;

export const WATER_GEOMETRY = /* glsl */ `
uniform highp sampler2DArray waveTex;
const float WAVE_LIMIT_KM=1.46;
/** Least height (m) of a lens over the waves right below it, and how much more they may rise with each metre further off. */
const vec2 LENS_CLEARANCE=vec2(.9,.22);
float waveRange(vec2 xz){
  float range=1.-smoothstep(.86,WAVE_LIMIT_KM,distance(xz,eye.xz));
  return range*(1.-smoothstep(.34,.48,cameraAltitudeKm));
}

/** The sea around the camera: height (x) and cover of foam (y) of its surface, top (z) and density (w) of the spray over it. Heights in m. */
vec4 seaAt(vec2 xz){
  vec2 q=xz-waveCentre;
  float radius=distance(xz,eye.xz);
  vec4 sea=textureLod(waveTex,vec3(.5+q/3.072,0.),0.);
  if(radius<.374)sea=mix(textureLod(waveTex,vec3(.5+q/.768,1.),0.),sea,smoothstep(.26,.374,radius));
  if(radius<.124&&cameraAltitudeKm<.16){
    float blend=(1.-smoothstep(.091,.124,radius))*(1.-smoothstep(.115,.16,cameraAltitudeKm));
    sea=mix(sea,textureLod(waveTex,vec3(.5+q/.256,2.),0.),blend);
    if(waterDetail>.7&&radius<.027&&cameraAltitudeKm<.06){
      float fine=(1.-smoothstep(.019,.027,radius))*(1.-smoothstep(.037,.06,cameraAltitudeKm));
      sea=mix(sea,textureLod(waveTex,vec3(.5+q/.064,3.),0.),fine);
    }
  }
  // The camera rides over a crest that would swallow it.
  float most=cameraAltitudeKm*1000.-LENS_CLEARANCE.x+radius*1000.*LENS_CLEARANCE.y;
  float dip=max(sea.x-most+.6,0.);
  sea.x-=dip*dip/(dip+.6);
  return sea;
}
`;
