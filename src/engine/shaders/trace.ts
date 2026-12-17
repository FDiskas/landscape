import { COMMON } from "./common";

/**
 * Camera pass. Marches the baked heightfield (with near-field rock detail and
 * conifer canopies), shades rock, meadow, forest, snow and water, traces
 * reflections, integrates a volumetric cloud layer and aerial perspective.
 * Each call adds one jittered sample to the running average in `history`.
 */
export const TRACE = /* glsl */ `
${COMMON}
uniform sampler2D heightTex, surfaceTex, shadowTex, history;
uniform sampler3D noiseTex;
uniform vec2 resolution, subpixel;
uniform float sequence, blend;
uniform vec3 eye, camForward, camRight, camUp;
uniform float tanHalfFov;
uniform vec3 sunDir, sunColor, zenith, horizon, below, skyLight, bounce;
uniform float halo, stars, cirrus;
uniform float tileSize, maxHeight, waterLevel, snowLine, treeLine;
uniform float snow, greenery, forest, flowers, ripples, haze;
uniform vec3 waterAbsorb, waterScatter;
uniform float cloudCoverage, cloudBase, cloudTop;
uniform vec2 cloudShift;
uniform int quality;
out vec4 frag;

const float MAX_DIST=110.;
const float DETAIL_NEAR=1.1, DETAIL_FAR=2.4;
const float TREE_CELL=.0105, TREE_HEIGHT=.021;
// Close-up trees read as cones, so the foreground stays an open meadow (km).
const vec2 TREE_CLEARING=vec2(.08,.3);
const float LEAF_CLUMP_KM=.03;
const float FLOWER_TILE_KM=.045;
const vec3 FLOWER_GOLD=vec3(.7,.5,.04), FLOWER_VIOLET=vec3(.36,.14,.55), FLOWER_WHITE=vec3(.78);
const float CLOUD_EXTINCTION=95.;
const float CLOUD_FAR=70.;
const float VOLUME_TEXELS=128.;

float pixelAngle;

float hg(float mu,float g){float d=1.+g*g-2.*g*mu;return (1.-g*g)/(d*sqrt(d));}

vec4 planarNoise(vec2 xz,float tileKm,float layer,float footprint){
  return textureLod(noiseTex,vec3(xz/tileKm,layer),log2(max(footprint*VOLUME_TEXELS/tileKm,1.)));
}
vec4 volumeNoise(vec3 p,float tileKm,float footprint){
  return textureLod(noiseTex,p/tileKm,log2(max(footprint*VOLUME_TEXELS/tileKm,1.)));
}

// ---------------------------------------------------------------- terrain
float baseHeight(vec2 xz){return textureLod(heightTex,xz/tileSize,0.).r;}
vec4 surfaceAt(vec2 xz){return textureLod(surfaceTex,xz/tileSize,0.);}
vec3 bakedNormal(vec4 s){return vec3(s.x,sqrt(max(1.-dot(s.xy,s.xy),0.)),s.y);}
float detailFade(float t){return 1.-smoothstep(DETAIL_NEAR,DETAIL_FAR,t);}

float forestDensity(vec2 xz,float ground,float upness){
  if(forest<=0.)return 0.;
  float above=smoothstep(waterLevel+.004,waterLevel+.018,ground);
  float under=1.-smoothstep(treeLine-.14,treeLine,ground);
  float level=smoothstep(.78,.92,upness);
  float patches=planarNoise(xz,4.2,.27,0.).g*.75+planarNoise(xz,1.1,.61,0.).r*.25;
  float threshold=1.-forest*.42;
  float clearing=smoothstep(TREE_CLEARING.x,TREE_CLEARING.y,length(xz-eye.xz));
  return smoothstep(threshold-.06,threshold+.06,patches)*above*under*level*clearing;
}

vec3 treeHash(vec2 cell){return hashCell(ivec3(ivec2(cell)+ivec2(1<<20),3),71u);}

/** Broadleaf share of the woods: valley floors are deciduous, slopes are conifer. */
float broadleafShare(float ground){
  return .75*(1.-smoothstep(waterLevel+.04,waterLevel+.3,ground));
}

/** Crown height above ground (x) and broadleaf weight of the tallest crown (y). */
vec2 treeCanopy(vec2 xz,float density,float broadleaf){
  if(density<.02)return vec2(0);
  vec2 g=xz/TREE_CELL;
  vec2 i=floor(g),f=g-i;
  vec2 top=vec2(0);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec2 o=vec2(x,y);
    vec3 r=treeHash(i+o);
    // Density is sampled at the shading point, not the trunk: a hard cut would
    // slice crowns along its contours, so trees shrink smoothly instead.
    float presence=sat((density-r.z)*6.);
    if(presence<=0.)continue;
    vec2 d=(o+.2+.6*r.xy-f)*TREE_CELL;
    float height=TREE_HEIGHT*(.6+.8*r.x)*sqrt(presence);
    float leafy=step(r.y,broadleaf);
    float radius=height*mix(.3,.5,leafy);
    float q=length(d)/radius;
    if(q>=1.)continue;
    float conifer=pow(1.-q,1.15);
    float dome=(1.-q*q*sqrt(q))*mix(.7,.85,r.x);
    float crown=height*mix(conifer,dome,leafy);
    if(crown>top.x)top=vec2(crown,leafy);
  }
  return top;
}

float rockDetail(vec2 xz,float upness){
  float n=planarNoise(xz,.38,.13,0.).r*.65+planarNoise(xz,.11,.37,0.).g*.35;
  return (n-.62)*.014*(1.2-upness);
}

float detailHeight(vec2 xz,float ground,vec3 nBase,float fade){
  float canopy=treeCanopy(xz,forestDensity(xz,ground,nBase.y),broadleafShare(ground)).x;
  if(canopy>0.)canopy*=1.+(planarNoise(xz,LEAF_CLUMP_KM,.5,0.).r-.5)*.25;
  return (rockDetail(xz,nBase.y)+canopy)*fade;
}

float terrainHeight(vec2 xz,float t){
  float h=baseHeight(xz);
  float fade=detailFade(t);
  if(fade<=0.)return h;
  return h+detailHeight(xz,h,bakedNormal(surfaceAt(xz)),fade);
}

float traceTerrain(vec3 ro,vec3 rd,float tMax,int maxSteps,bool detailed){
  float top=maxHeight+TREE_HEIGHT*1.6+.01;
  float t=0.;
  if(ro.y>top){
    if(rd.y>=0.)return -1.;
    t=(top-ro.y)/rd.y;
  }
  if(rd.y>0.)tMax=min(tMax,(top-ro.y)/rd.y);
  float previous=t;
  for(int i=0;i<720;i++){
    if(i>=maxSteps||t>tMax)break;
    vec3 p=ro+rd*t;
    float gap=p.y-(detailed?terrainHeight(p.xz,t):baseHeight(p.xz));
    if(gap<.00022*t+.00003){
      float lo=previous,hi=t;
      for(int j=0;j<6;j++){
        float mid=.5*(lo+hi);
        vec3 q=ro+rd*mid;
        float g=q.y-(detailed?terrainHeight(q.xz,mid):baseHeight(q.xz));
        if(g<0.)hi=mid;else lo=mid;
      }
      return hi;
    }
    previous=t;
    t+=max(gap*.42,.0004+t*.0016);
  }
  return t<tMax?t:-1.;
}

vec3 terrainNormal(vec2 xz,float t,vec3 nBase,float ground){
  float fade=detailFade(t);
  if(fade<=0.)return nBase;
  float e=max(.0009,t*pixelAngle*1.5);
  float d0=detailHeight(xz,ground,nBase,fade);
  float dx=detailHeight(xz+vec2(e,0),ground,nBase,fade);
  float dz=detailHeight(xz+vec2(0,e),ground,nBase,fade);
  vec3 g=nBase/nBase.y;
  return normalize(vec3(g.x-(dx-d0)/e,1.,g.z-(dz-d0)/e));
}

// ---------------------------------------------------------------- sky
vec3 starField(vec3 rd){
  vec3 g=rd*420.;
  vec3 h=hashCell(ivec3(floor(g))+ivec3(1<<16),97u);
  vec3 d=fract(g)-(.25+.5*h.zxy);
  float core=exp(-dot(d,d)*90.);
  return vec3(.85,.92,1.)*step(.982,h.x)*core*pow(h.y,5.)*7.*smoothstep(0.,.2,rd.y);
}

vec3 skyRadiance(vec3 rd,float mu,out vec3 air){
  float y=rd.y+.035;
  float fall=sqrt(.0009+y*y);
  vec3 high=mix(zenith,horizon,exp(-9.1*fall));
  vec3 low=mix(below,horizon,exp(-6.5*fall));
  vec3 color=mix(low,high,smoothstep(-.09,.06,y));
  float a=max(0.,1.-mu);
  vec3 glow=sunColor*halo;
  color+=glow*(.028*exp(-4.9*a)+.152*exp(-30.*a));
  air=color;
  if(rd.y>0.&&cirrus>0.){
    float lift=rd.y+.09;
    vec2 dome=rd.xz/lift;
    vec2 q=vec2(dome.x*.08+dome.y*.03,dome.y*.028-dome.x*.01)+cloudShift*.004;
    float fp=pixelAngle/(lift*lift);
    float wisp=planarNoise(q,1.,.83,fp*.08).r*.6+planarNoise(q*3.1,1.,.29,fp*.25).g*.4;
    float veil=smoothstep(.6,.88,wisp)*cirrus*smoothstep(0.,.18,rd.y);
    color+=veil*(sunColor*(.04+.3*exp(-7.*a))+skyLight*.5);
  }
  if(stars>0.&&rd.y>0.)color+=starField(rd)*stars;
  color+=glow*(.34*exp(-170.*a)+1.5*exp(-1470.*a)+7.*exp(-14500.*a));
  float disk=smoothstep(.99996,.999985,mu);
  return color+sunColor*40.*disk;
}

float fogAmount(vec3 ro,vec3 rd,float t){
  const float FALLOFF=.42;
  float k=rd.y*FALLOFF;
  float path=abs(k)>1e-4?(1.-exp(-t*k))/k:t;
  return 1.-exp(-haze*.026*exp(-ro.y*FALLOFF)*path);
}

// ---------------------------------------------------------------- clouds
float cloudDensity(vec3 p,float footprint,bool detailed){
  float h=(p.y-cloudBase)/(cloudTop-cloudBase);
  if(h<=0.||h>=1.)return 0.;
  vec3 q=vec3(p.x+cloudShift.x,p.y,p.z+cloudShift.y);
  float weather=sat((planarNoise(q.xz,38.,.31,0.).r-.62)/.33);
  vec4 shape=volumeNoise(q,9.5,footprint);
  float cells=shape.g*.625+shape.b*.25+shape.a*.125;
  float field=sat((shape.r-.68)/.3)*.6+sat((cells-.25)/.45)*.4;
  float profile=smoothstep(0.,.12,h)*smoothstep(1.,.4,h);
  float coverage=sat(cloudCoverage*(.55+.9*weather));
  float threshold=1.-coverage;
  float raw=field*mix(.55,1.,profile)*profile;
  if(raw<threshold-.25)return 0.;
  // Carve billows (worley spheres) before thresholding; the mean carve is
  // added back so the undetailed shadow lookup keeps the same coverage.
  const float MEAN_CARVE=.2;
  if(detailed){
    vec4 mid=volumeNoise(q+vec3(0,-shape.g*.3,0),2.4,footprint);
    vec4 fine=volumeNoise(q,.75,footprint);
    float billow=mid.g*.6+mid.b*.3+mid.a*.1;
    float wisp=fine.g*.6+fine.b*.4;
    raw-=(1.-billow)*.3+(1.-wisp)*.12*(1.-h*.7)-MEAN_CARVE;
  }
  return sat((raw-threshold)/max(coverage,.2)*1.8);
}

float sunOpticalDepth(vec3 p){
  float depth=0.,len=.06;
  vec3 q=p;
  for(int i=0;i<6;i++){
    q+=sunDir*len;
    depth+=cloudDensity(q,len,false)*len;
    len*=1.7;
  }
  return depth*CLOUD_EXTINCTION;
}

vec4 traceClouds(vec3 ro,vec3 rd,float tEnd,float jitter,int steps,out float depth){
  depth=tEnd;
  if(cloudCoverage<=.001)return vec4(0,0,0,1);
  float t0,t1;
  if(abs(rd.y)<1e-5){
    if(ro.y<=cloudBase||ro.y>=cloudTop)return vec4(0,0,0,1);
    t0=0.;t1=CLOUD_FAR;
  }else{
    float a=(cloudBase-ro.y)/rd.y,b=(cloudTop-ro.y)/rd.y;
    t0=max(min(a,b),0.);t1=max(a,b);
  }
  t1=min(t1,min(tEnd,CLOUD_FAR));
  if(t1<=t0)return vec4(0,0,0,1);
  float ds=(t1-t0)/float(steps);
  float mu=dot(rd,sunDir);
  // Phase lobes and scattering orders follow Cloud Lab (github.com/lovisdotio/cloud-lab, MIT).
  float phase=.22+.335*hg(mu,.64)+.043*hg(mu,.89)+.13*hg(mu,-.28);
  float backlit=smoothstep(.03,.91,-mu);
  float transmittance=1.;
  vec3 light=vec3(0);
  float weight=0.,weightedT=0.;
  for(int i=0;i<160;i++){
    if(i>=steps)break;
    float t=t0+(float(i)+jitter)*ds;
    vec3 p=ro+rd*t;
    float d=cloudDensity(p,max(t*pixelAngle,ds*.25),true);
    if(d<=.002)continue;
    float sigma=d*CLOUD_EXTINCTION;
    float tau=sunOpticalDepth(p)*.6;
    float h=(p.y-cloudBase)/(cloudTop-cloudBase);
    float open=sat(h*1.15);
    // Successive orders: shorter effective optical paths and broader lobes.
    float multiple=(.406+.103*mu)*exp(-.32*tau)+(.221+.02*mu)*exp(-.094*tau)+.068*exp(-.034*tau);
    vec3 fill=skyLight*(.038+.095*h+(.16+.34*h)*open)+bounce*(.245+.19*(1.-h));
    float shoulder=mix(1.,.49*mix(.42,1.,open)+.06,backlit);
    vec3 radiance=(sunColor*(phase*exp(-tau)+multiple)+fill)*shoulder;
    float stepT=exp(-sigma*ds);
    float absorbed=transmittance*(1.-stepT);
    light+=radiance*absorbed;
    weight+=absorbed;weightedT+=absorbed*t;
    transmittance*=stepT;
    if(transmittance<.01)break;
  }
  if(weight>0.)depth=weightedT/weight;
  return vec4(light,transmittance);
}

float cloudShadow(vec3 p){
  if(cloudCoverage<=.001||sunDir.y<=.01)return 1.;
  float t=((cloudBase+cloudTop)*.5-p.y)/sunDir.y;
  if(t<0.)return 1.;
  vec3 q=p+sunDir*t;
  float d=cloudDensity(q,.3,false)+cloudDensity(q+sunDir*.3,.3,false);
  return mix(.1,1.,exp(-d*5.));
}

// ---------------------------------------------------------------- shading
// Bump detail stretched downhill so rock reads as gullies and scree, filtered by footprint.
// Returns the perturbed normal and a cavity term in w.
vec4 rockRelief(vec2 xz,vec3 n,float fp){
  vec2 down=normalize(n.xz+vec2(1e-5,0));
  vec2 across=vec2(-down.y,down.x);
  vec2 q=vec2(dot(xz,across),dot(xz,down)*.6);
  vec2 slope=vec2(0);
  float cavity=0.;
  float tile=.35,amp=.045;
  for(int i=0;i<3;i++){
    float e=max(tile/VOLUME_TEXELS,fp);
    float layer=.11+float(i)*.21;
    float lod=log2(max(fp*VOLUME_TEXELS/tile,1.));
    float h0=textureLod(noiseTex,vec3(q/tile,layer),lod).r;
    float ha=textureLod(noiseTex,vec3((q+vec2(e,0))/tile,layer),lod).r;
    float hd=textureLod(noiseTex,vec3((q+vec2(0,e))/tile,layer),lod).r;
    slope+=vec2(ha-h0,hd-h0)/e*amp;
    cavity+=(h0-.8)*(i==0?.6:.4);
    tile*=.3;amp*=.3;
  }
  vec2 world=across*slope.x+down*slope.y*.6;
  return vec4(normalize(n+vec3(-world.x,0,-world.y)),cavity);
}

/**
 * Share of the ground covered by blossom. Single flowers only resolve up close,
 * so beyond that the speckle fades to its mean and patches read as a colour wash.
 */
float flowerCover(vec2 xz,float fp,vec4 broad,float ground){
  if(flowers<=0.)return 0.;
  float field=smoothstep(.42,.72,planarNoise(xz,.9,.53,fp).b)*smoothstep(.35,.65,broad.b);
  float lowland=1.-smoothstep(treeLine-.1,treeLine+.1,ground);
  float speck=smoothstep(.55,.78,planarNoise(xz,FLOWER_TILE_KM,.53,fp).g);
  float resolved=1.-smoothstep(.0005,.004,fp);
  return sat(flowers*field*lowland)*mix(.32,speck,resolved)*.9;
}

vec3 petalField(vec2 xz,float fp,vec4 broad,vec4 fine){
  float hue=planarNoise(xz,.6,.71,fp).r;
  vec3 petal=mix(FLOWER_GOLD,FLOWER_VIOLET,smoothstep(.45,.6,hue));
  return mix(petal,FLOWER_WHITE,step(.82,fine.a)*.7);
}

vec3 shadeTerrain(vec3 p,vec3 rd,float footprintDistance,bool detailed){
  vec2 xz=p.xz;
  vec4 s=surfaceAt(xz);
  vec3 nBase=bakedNormal(s);
  float ao=s.z,convex=s.w;
  vec2 hf=textureLod(heightTex,xz/tileSize,0.).rg;
  float ground=hf.x,carve=hf.y;
  float fp=footprintDistance*pixelAngle;
  float fade=detailed?detailFade(footprintDistance):0.;
  float woods=forestDensity(xz,ground,nBase.y);
  vec2 crown=fade>0.?treeCanopy(xz,woods,broadleafShare(ground)):vec2(0);
  float canopy=crown.x*fade;
  vec3 n=fade>0.?terrainNormal(xz,footprintDistance,nBase,ground):nBase;
  vec4 broad=planarNoise(xz,1.9,.43,fp);
  vec4 fine=planarNoise(xz,.21,.77,fp);
  float rel=ground-waterLevel;

  float strata=.5+.5*sin(ground*70.+broad.r*9.+fine.g*3.);
  vec3 rock=mix(vec3(.085,.08,.075),vec3(.25,.235,.21),sat(fine.r*.9+strata*.12-.2));
  rock=mix(rock,rock*vec3(.92,.97,1.08),broad.b);
  rock=mix(rock,rock*vec3(1.12,.94,.78),sat(-carve*1.6));

  vec3 lush=vec3(.048,.085,.026),dry=vec3(.16,.14,.075),alpine=vec3(.085,.09,.052);
  float pasture=planarNoise(xz,7.3,.19,fp).g;
  vec3 grass=mix(dry,lush,sat(.2+greenery*.45+(broad.g*.5+pasture*.5-.55)*1.6));
  grass=mix(grass,alpine,smoothstep(treeLine-.05,treeLine+.3,ground));
  grass*=.7+.6*fine.g*broad.a;
  grass=mix(grass,petalField(xz,fp,broad,fine),flowerCover(xz,fp,broad,ground));

  float grassCover=smoothstep(.7,.84,nBase.y+(broad.r-.6)*.25-convex*.1)*smoothstep(0.,.003,rel);
  float sand=(1.-smoothstep(.0003,.0025,rel))*smoothstep(.72,.9,nBase.y);
  float snowCover=smoothstep(snowLine-.12,snowLine+.12,ground+(broad.r-.6)*.35+convex*.06)
    *smoothstep(.4,.66,n.y)*snow;

  vec4 relief=rockRelief(xz,n,fp);
  float rockiness=(1.-grassCover*.75)*(1.-snowCover*.6)*(1.-sand);
  n=normalize(mix(n,relief.xyz,rockiness));
  rock*=sat(1.+relief.w*1.6);

  vec3 albedo=mix(rock,grass,grassCover);
  albedo=mix(albedo,vec3(.34,.31,.25),sand);
  albedo*=mix(.55,1.,smoothstep(0.,.0015,rel));

  vec3 needles=vec3(.02,.04,.019)*(.75+.5*fine.g);
  vec3 leaves=vec3(.028,.054,.021)*(.8+.4*fine.b);
  float lift=p.y-ground;
  float tree=smoothstep(.0015,.004,canopy)*smoothstep(.0002,.001,lift);
  vec3 foliage=mix(needles,leaves,crown.y);
  float within=sat(lift/max(canopy,.001));
  float distantWoods=woods*(1.-fade);
  albedo=mix(albedo,needles*.85,distantWoods);
  ao*=mix(1.,.62,distantWoods);
  albedo=mix(albedo,foliage*mix(.7,1.25,within),tree);
  float occlusion=ao*mix(1.,mix(.3,1.,within),tree);
  albedo=mix(albedo,vec3(.8,.84,.9),snowCover*(1.-tree)*(1.-distantWoods*.7));

  float sunVis=textureLod(shadowTex,xz/tileSize,0.).r*cloudShadow(p);
  float ndl=max(dot(n,sunDir),0.);
  vec3 light=sunColor*ndl*sunVis*mix(1.,.6+.4*within,tree)
    +skyLight*occlusion*(.62+.6*n.y)
    +bounce*occlusion*(.6-.4*n.y);
  float backlit=pow(sat(dot(rd,sunDir)),4.)*sunVis;
  vec3 color=albedo*light+albedo*sunColor*backlit*(grassCover*.35+tree*.25)*(1.-snowCover);
  vec3 hv=normalize(sunDir-rd);
  color+=sunColor*sunVis*snowCover*pow(max(dot(n,hv),0.),48.)*.18;
  return color;
}

vec3 waterNormal(vec2 xz,float t){
  float strength=ripples*(.25+.75*exp(-t*.08));
  float fp=t*pixelAngle;
  vec2 slope=vec2(0);
  float tile=.11,amp=1.;
  for(int i=0;i<3;i++){
    vec2 q=xz*vec2(1.,1.9);
    float e=tile/VOLUME_TEXELS;
    float lod=log2(max(fp*VOLUME_TEXELS/tile,1.));
    float layer=.52+float(i)*.17;
    float h0=textureLod(noiseTex,vec3(q/tile,layer),lod).r;
    float hx=textureLod(noiseTex,vec3((q+vec2(e,0))/tile,layer),lod).r;
    float hz=textureLod(noiseTex,vec3((q+vec2(0,e))/tile,layer),lod).r;
    slope+=vec2(hx-h0,hz-h0)*VOLUME_TEXELS*.045*amp;
    tile*=.41;amp*=.8;
  }
  return normalize(vec3(-slope.x*strength,1.,-slope.y*strength));
}

vec3 traceReflection(vec3 p,vec3 r,float travelled,float jitter){
  vec3 air;
  vec3 color=skyRadiance(r,dot(r,sunDir),air);
  float tHit=traceTerrain(p+r*.001,r,MAX_DIST,quality==2?220:130,false);
  float tEnd=MAX_DIST;
  if(tHit>0.){
    color=shadeTerrain(p+r*tHit,r,travelled+tHit,false);
    color=mix(color,air,fogAmount(p,r,tHit));
    tEnd=tHit;
  }
  float depth;
  vec4 cloud=traceClouds(p,r,tEnd,jitter,quality==2?40:18,depth);
  cloud.rgb=mix(cloud.rgb,air*(1.-cloud.a),fogAmount(p,r,depth));
  return color*cloud.a+cloud.rgb;
}

vec3 shadeWater(vec3 p,vec3 rd,float t,float jitter){
  vec3 n=waterNormal(p.xz,t);
  float facing=max(dot(-rd,n),0.);
  float fresnel=.02+.98*pow(1.-facing,5.);
  vec3 r=reflect(rd,n);
  r=normalize(vec3(r.x,abs(r.y)+.002,r.z));
  vec3 reflected=traceReflection(p,r,t,jitter);

  vec3 refracted=refract(rd,n,.75);
  float down=max(-refracted.y,.2);
  float depth=max(waterLevel-baseHeight(p.xz),0.);
  vec2 bedXZ=p.xz+refracted.xz*(depth/down);
  float bedDepth=max(waterLevel-baseHeight(bedXZ),0.);
  float path=bedDepth/down+bedDepth;
  vec3 bedAlbedo=mix(vec3(.3,.27,.2),vec3(.11,.1,.085),smoothstep(.002,.02,bedDepth));
  float sunVis=textureLod(shadowTex,p.xz/tileSize,0.).r*cloudShadow(p);
  float sunHeight=max(sunDir.y,0.);
  vec3 bedLight=sunColor*sunHeight*sunVis+skyLight*.6;
  vec3 transmit=exp(-waterAbsorb*path);
  vec3 body=waterScatter*(skyLight*.8+sunColor*sunHeight*sunVis*.4);
  vec3 under=bedAlbedo*bedLight*transmit+body*(1.-exp(-path*90.));
  vec3 color=mix(under,reflected,fresnel);

  vec3 hv=normalize(sunDir-rd);
  float rough=.012+.1*ripples;
  float a2=rough*rough;
  float nh=max(dot(n,hv),0.);
  float lobe=a2/(PI*pow(nh*nh*(a2-1.)+1.,2.));
  color+=sunColor*lobe*.02*sunVis*step(0.,sunDir.y);

  float foam=(1.-smoothstep(0.,.0012,depth))*smoothstep(.55,.85,planarNoise(p.xz,.06,.2,t*pixelAngle).g)*ripples;
  return mix(color,(sunColor*sunHeight*sunVis+skyLight)*.6,foam*.6);
}

// ---------------------------------------------------------------- frame
vec4 renderView(vec3 ro,vec3 rd,float jitter){
  vec3 air;
  vec3 color=skyRadiance(rd,dot(rd,sunDir),air);
  float tWater=rd.y<0.?(waterLevel-ro.y)/rd.y:1e9;
  int steps=quality==0?220:quality==1?360:560;
  float tHit=traceTerrain(ro,rd,min(tWater,MAX_DIST),steps,true);
  float tEnd=MAX_DIST;
  float open=0.;
  if(tHit>0.){
    color=mix(shadeTerrain(ro+rd*tHit,rd,tHit,true),air,fogAmount(ro,rd,tHit));
    tEnd=tHit;
  }else if(tWater<MAX_DIST){
    color=mix(shadeWater(ro+rd*tWater,rd,tWater,jitter),air,fogAmount(ro,rd,tWater));
    tEnd=tWater;
  }else{
    open=1.;
  }
  float depth;
  vec4 cloud=traceClouds(ro,rd,tEnd,jitter,quality==0?36:quality==1?56:96,depth);
  cloud.rgb=mix(cloud.rgb,air*(1.-cloud.a),fogAmount(ro,rd,depth));
  return vec4(color*cloud.a+cloud.rgb,open*cloud.a);
}

void main(){
  pixelAngle=2.*tanHalfFov/resolution.y;
  vec2 uv=(2.*(gl_FragCoord.xy+subpixel)-resolution)/resolution.y;
  vec3 rd=normalize(camForward+tanHalfFov*(uv.x*camRight+uv.y*camUp));
  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+sequence);
  vec4 result=renderView(eye,rd,jitter);
  result.rgb=min(result.rgb,vec3(64.));
  vec4 previous=texelFetch(history,ivec2(gl_FragCoord.xy),0);
  frag=mix(result,previous,blend);
}
`;
