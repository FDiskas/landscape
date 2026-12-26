/** Shared wave kinematics. Distances below are metres, phase is in radians. */
export const WAVES = /* glsl */ `
struct Wave{
  float height;
  float phase;
  float amplitude;
  float breaking;
  float omega;
  vec2 slope;
};

/** Longest delay (s) of the swell in shallow water. It turns the fronts round headlands and into coves. */
const float SWELL_REFRACTION=3.4;
/** 1 on a sea below gale force, where gusts and shelter decide how rough the water is. */
float calmSea(){return isOcean*(1.-smoothstep(16.,24.,windSpeed));}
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

// The complex sum gives both the local set envelope and the distance to
// its crest. Each component disperses at its own deep-water frequency.
// The two spectra use independent phases, including when headings coincide.
Wave trainAt(vec4 train,vec3 shape,vec2 m,vec4 coast,vec3 stream,float depth,float seconds,int band){
  float k=TAU/train.z;
  float omega=sqrt(9.81*k);
  if(train.w<.0001||stream.z>=.9999)return Wave(0.,0.,0.,0.,omega,vec2(0));
  m+=waveOffset*1000.;
  float shallow=1.-smoothstep(.2,2.4,depth*k);
  float opposed=max(-dot(stream.xy,train.xy),0.);
  float shelter=pow(1.-sat(stream.z),2.)*exp(-.65*opposed);
  // The shallow travel-time solver is coarser than individual waves.
  // Limit its phase lag to prevent a single shore cell from packing
  // dozens of fronts into one wavelength.
  float delay=mix(2.1*tanh(coast.y*.42),SWELL_REFRACTION*tanh(coast.y*.30),calmSea())+stream.z*(2.5+.65*opposed);
  vec2 crosswind=vec2(-train.y,train.x);
  vec2 position=k*vec2(dot(m,train.xy),dot(m,crosswind));
  // Short seas on an open coast come from several quarters at once.
  float crossing=band==1?.7*calmSea():0.;
  float spread=(1.95*shape.y+.12)*(1.+(.8+crossing)*(1.-smoothstep(20.,36.,windSpeed)));
  // A changing current distorts the incident wavefront even beyond the
  // breaker zone. Use the same refraction for the geometry and far slopes.
  // Swell from many quarters of an ocean never arrives in straight fronts either.
  float bend=shallow*(.4+.6*length(coast.zw))+stream.z*1.2+.95*isOcean*(1.-shallow);
  if(bend>.01){
    vec2 q=(m-train.xy*seconds*1.45)*.001;
    position+=bend*(detailNoise(q,train.z*.009,.41,.0001).gb-.48)*2.8;
  }
  vec2 phasor=vec2(0),gradient=vec2(0);
  float variance=0.;
  for(int i=0;i<24;i++){
    vec3 r=hashCell(ivec3(i,band,17),113u);
    float octave=(float(i)+r.x)/12.-1.;
    float ratio=exp2(octave*(.54+.64*shape.z));
    float angle=(r.y-.5)*spread*sqrt(ratio);
    vec2 ray=vec2(cos(angle),sin(angle));
    float phase=dot(position,ray)*ratio+omega*sqrt(ratio)*(delay-seconds)+TAU*r.z;
    float weight=exp(-1.26*octave*octave);
    vec2 wave=weight*vec2(cos(phase),sin(phase));
    phasor+=wave;
    gradient-=ray*ratio*wave.y;
    variance+=weight*weight;
  }
  float envelope=max(.0001,length(phasor));
  float phase=atan(phasor.y,phasor.x+.00001);
  float fetch=mix(.65,1.,smoothstep(0.,760.,coast.x));
  float shoal=1.+.42*shallow;
  float height=train.w*shoal*fetch*shelter*envelope*inversesqrt(2.*variance);
  float steepness=k*height*.5*(.66+.64*shape.x);
  float breaking=max(smoothstep(.32,.54,steepness),smoothstep(.55,.95,height/max(.18,depth)));
  breaking*=smoothstep(-.4,.22,depth)*smoothstep(.02,.24,height);
  float limit=min(train.z*.19,.82*max(depth,0.)+min(.75,height*.23));
  float a=.5*limit*tanh(height/max(limit,.01));
  // Bound harmonics lean into the wind. Compression increases continuously
  // with the envelope, leaving long shallow troughs between steep faces.
  float sharp=shape.x*smoothstep(.015,.42,k*a)*.84;
  float front=phase+sharp*(sin(phase)+.61*(1.-cos(phase)));
  float h=a*(cos(front)+sharp*.42);
  vec2 slope=(train.xy*gradient.x+crosswind*gradient.y)/envelope;
  slope+=train.xy*(sin(phase)-sin(front)*(1.+sharp*(cos(phase)+.61*sin(phase))));
  slope=mix(slope,coast.zw*dot(slope,train.xy),.71*shallow*length(coast.zw));
  return Wave(h,phase,a,breaking,omega,k*a*slope);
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

// Short gravity waves travel in several overlapping bands. A band
// disappears before its shortest wavelength reaches the mesh Nyquist limit.
float windSea(vec2 m,float gust){
  vec2 p=vec2(dot(m,swell.xy),dot(m,vec2(-swell.y,swell.x)));
  float h=0.;
  for(int i=0;i<24;i++){
    vec3 r=hashCell(ivec3(i,32,1),53u);
    float lengthM=exp2(4.14-.217*(float(i)+r.x));
    float k=TAU/lengthM;
    float keep=1.-smoothstep(.16,.44,waveSpacing*1000./lengthM);
    float a=mix(2.1,3.6,calmSea())*(r.y-.5);
    float phase=k*dot(p,vec2(cos(a),sin(a)))-cloudTime*sqrt(9.81*k)+TAU*r.z+gust*1.6;
    h+=keep*lengthM*.012*(sin(phase)-.19*cos(2.*phase));
  }
  return h;
}

// Store surface height, signed distance along the breaker, curl radius
// and centre elevation. An open arc above the face can have three hits
// along a vertical ray, unlike a displaced height map.
vec4 waveSection(vec2 xz){
  vec2 m=xz*1000.;
  vec2 bed=groundSample(xz,0.);
  float depth=(bed.y-bed.x)*1000.;
  if(depth< -2.)return vec4(0);
  vec4 coast=textureLod(coastTex,vec3(xz/tileSize,0.),0.);
  vec3 flow=textureLod(flowTex,xz/tileSize,0.).xyz;
  Wave a=trainAt(swell,swellShape,m,coast,flow,depth,cloudTime,0);
  coast.y=textureLod(coastTex,vec3(xz/tileSize,1.),0.).y;
  Wave b=trainAt(chop,chopShape,m,coast,flow,depth,cloudTime,1);
  float roughness=seaRoughness(xz,coast.x,waveSpacing);
  b.height*=roughness;
  b.amplitude*=roughness;
  vec2 q=xz+waveOffset-swell.xy*cloudTime*.004;
  float gust=detailNoise(q,.29,.12,waveSpacing).g-.48;
  float flank=detailNoise(q,.134,.74,waveSpacing).b-.48;
  float torn=detailNoise(q,.044,.31,waveSpacing).a-.48;
  float energy=sat(.33*(a.amplitude+b.amplitude));
  float shortWaves=energy*roughness*windSea(m+waveOffset*1000.,gust);
  // The long wave sets the radius. Cross seas modulate the plunge, but
  // only centimetre-scale disturbances ride on the free end of the sheet.
  float turbulence=energy*(.69*flank+.36*torn+.78*gust);
  vec2 axis=vec2(dot(q,swell.xy),dot(q,vec2(-swell.y,swell.x)));
  float tear=detailNoise(axis*vec2(.24,1.),.24,.39,waveSpacing).b-.48;
  float surge=smoothstep(-.11,2.1,b.height+.05*b.amplitude+1.56*gust+1.9*tear);
  float peel=smoothstep(.22,.62,detailNoise(axis*vec2(.24,1.),.156,.39,waveSpacing).b);
  surge*=.61+.39*peel;
  float plunge=a.breaking*surge*(1.-smoothstep(.72,1.55,abs(a.phase)));
  // Below gale force waves topple only where the bottom slows them.
  plunge*=1.-calmSea()*smoothstep(3.5,7.,depth);
  float turn=smoothstep(-.8,.78,sin(.7*cloudTime+2.2*gust+.16*b.height));
  float radius=plunge*a.amplitude*(.34+.16*turn+.37*tear+.24*flank);
  float shear=detailNoise(axis*vec2(.26,1.),.084,.07,waveSpacing).b-.48;
  float lift=plunge*a.amplitude*(.61+.62*shear+.24*flank)*exp(-2.4*a.phase*a.phase);
  float base=rapidHeight(xz,flow,bed)+lift+b.height*(1.-plunge*.19)
            +(shortWaves+turbulence)*(1.-.43*plunge);
  float centre=base+a.amplitude*1.14-radius*(.12+.32*turn+.88*shear-.36*tear);
  float along=a.phase*swell.z/TAU-radius*(1.04+.26*turn+.24*shear)+energy*(.38*flank+.62*tear);
  float freeEdge=smoothstep(-.42,.84,along/max(radius,.05))*plunge;
  vec2 fringe=detailNoise(axis*vec2(.28,1.),.024,.61,waveSpacing).gb-.48;
  centre+=freeEdge*(2.15*fringe.x+1.53*torn);
  along+=freeEdge*(2.08*fringe.y+1.26*torn);
  float wash=sat(swell.w*.21)*(1.-flow.z)*(1.-smoothstep(0.,1.4,abs(depth)));
  return vec4(base+a.height+wash*.27*sat(cos(a.phase)),along,radius,centre);
}
`;

export const BAKE_WAVES = /* glsl */ `
void main(){
  vec2 xz=waveCentre+(gl_FragCoord.xy-.5*resolution)*waveSpacing;
  frag=waveSection(xz);
}
`;

export const WATER_GEOMETRY = /* glsl */ `
uniform highp sampler2DArray waveTex;
const float WAVE_LIMIT_KM=1.46;
float waveRange(vec2 xz){
  float range=1.-smoothstep(.86,WAVE_LIMIT_KM,distance(xz,eye.xz));
  return range*(1.-smoothstep(.34,.48,cameraAltitudeKm));
}

float surfaceGap(vec4 section,float y,float range,out float lip){
  float reach=smoothstep(0.,1.7*(1.-waterDetail)+.015,range);
  float radius=section.z*range*reach;
  float gap=y-section.x*range;
  lip=0.;
  if(radius>.045){
    vec2 p=vec2(section.y,y-section.w*range)/radius;
    // In the plane of travel the sheet is an arc with a rounded free
    // end. It tapers from a thick root to the thin falling tip.
    vec2 left=normalize(vec2(-.91,.42));
    // A small forming curl projects almost horizontally. Only the
    // fully developed parts of a crest throw the lip down the face.
    float fall=smoothstep(.72,4.8,radius);
    vec2 tip=normalize(vec2(.84,.72-.64*fall));
    float arc=abs(length(p)-1.);
    if(p.x<0.&&p.y<left.y*p.x/left.x)arc=distance(p,left);
    if(p.x>0.&&p.y<tip.y*p.x/tip.x)arc=distance(p,tip);
    float thickness=mix(.334,.071,smoothstep(-.9,1.,p.x));
    float shell=(arc-thickness)*radius;

    // A concave face drops away from the back of the hook, then
    // rejoins the trough. Leave the underside open to crossing rays.
    float turn=smoothstep(-1.52,.62,p.x);
    float wall=radius*(p.y-1.08+turn*2.63+.06*max(0.,p.x-1.));
    float connected=smoothstep(-1.6,-1.18,p.x)*(1.-smoothstep(1.48,3.8,p.x));
    gap=mix(gap,max(gap,wall),connected);
    gap=max(gap,(.72-length(p))*radius);
    // Round the root where the sheet leaves the face.
    float join=sat(1.-abs(shell-gap)/(.23*radius));
    gap=min(gap,shell)-.0575*radius*join*join;
    lip=(1.-smoothstep(thickness,thickness+.14,arc))*smoothstep(-.66,.47,p.x);
  }
  return gap;
}

vec4 breakerAt(vec2 xz){
  vec2 q=xz-waveCentre;
  float radius=distance(xz,eye.xz);
  vec4 section=textureLod(waveTex,vec3(.5+q/.768,1.),0.);
  if(radius>.26){
    // Retain the swell silhouette beyond the range of individual lips.
    float far=smoothstep(.26,.374,radius);
    section.x=mix(section.x,textureLod(waveTex,vec3(.5+q/3.072,0.),0.).x,far);
    section.z*=1.-far;
  }
  section.z*=1.-smoothstep(.115,.26,radius)*(1.-waterDetail)*2.;
  if(radius<.124&&cameraAltitudeKm<.16){
    float blend=(1.-smoothstep(.091,.124,radius))*(1.-smoothstep(.115,.16,cameraAltitudeKm));
    section=mix(section,textureLod(waveTex,vec3(.5+q/.256,2.),0.),blend);
    if(waterDetail>.7&&radius<.027&&cameraAltitudeKm<.06){
      float fine=(1.-smoothstep(.019,.027,radius))*(1.-smoothstep(.037,.06,cameraAltitudeKm));
      section=mix(section,textureLod(waveTex,vec3(.5+q/.064,3.),0.),fine);
    }
  }
  return section;
}
`;
