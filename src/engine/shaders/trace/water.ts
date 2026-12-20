/** Lake waves, reflection and water shading. */
export const WATER = /* glsl */ `
// One wind for the whole lake (the clouds' drift): waves run before it, crests across it.
const vec2 WIND=vec2(.914,.406);
// Rms slope of the water's finest roughness, always there however calm the surface looks.
const float WATER_MICRO_SLOPE=.015;
// The same with no wind at all: a mirror, as a sheltered lake at dawn.
const float WATER_CALM_MICRO_SLOPE=.004;
// The Ripples setting is the wind. At and above this value the waves run at full height; below it they die away to a mirror.
const float FULL_WAVES_AT_RIPPLES=.3;
/**
 * Open water upwind of a point (km), from the heightfield: waves grow with the distance wind has run over water, so
 * a pond is ripples and a big lake or fjord is ripples on chop on swell. Taps thicken near the point, and each counts
 * only while every tap before it was water, with a soft edge so the fetch eases across a shore instead of stepping.
 */
float lakeFetch(vec2 xz){
  float fetch=0.,alive=1.,last=0.;
  for(int i=0;i<10;i++){
    float d=.04*pow(1.55,float(i));
    vec2 tap=xz-WIND*d;
    float wet=length(tap)<=LOCAL_PATCH_LIMIT_KM?sat((waterLevel-baseHeight(tap))/.01):isOcean;
    alive*=wet;
    fetch+=(d-last)*alive;
    last=d;
    if(alive<.01)break;
  }
  // Inland lakes have shorter wave fetch than open ocean so a lake keeps chop and ripples instead of ocean swell.
  return isOcean>.5?fetch:min(fetch,1.1);
}

/** Slope of the wind-driven waves: chop tens of metres long and swell a few hundred, crests across the wind. */
vec2 waveSlope(vec2 xz,float fp,float fetch,float gust,out float resolved){
  // Wave height grows about with the square root of the fetch, and the sea is never all one height.
  float grown=sqrt(sat(fetch/4.));
  vec2 across=vec2(-WIND.y,WIND.x);
  vec2 base=vec2(dot(xz,WIND),dot(xz,across));
  vec2 slope=vec2(0);
  resolved=1.;
  for(int i=0;i<2;i++){
    float tile=i==0?.07:.38;
    float gain=i==0?1.5:1.0;
    // Stretched across the wind: a crest is longer than the distance between crests.
    vec2 q=base*vec2(1.,i==0?.5:.4);
    float e=tile/VOLUME_TEXELS;
    float lod=log2(max(fp*VOLUME_TEXELS/tile,1.));
    if(i==0)resolved=exp2(-lod);
    float layer=i==0?.33:.74;
    float h0=textureLod(noiseTex,vec3(q/tile,layer),lod).r;
    float hx=textureLod(noiseTex,vec3((q+vec2(e,0))/tile,layer),lod).r;
    float hz=textureLod(noiseTex,vec3((q+vec2(0,e))/tile,layer),lod).r;
    // Measured in the wind's frame (x along the wind, y across, scaled): back to the world's.
    vec2 g=vec2(hx-h0,(hz-h0)*(i==0?.5:.4))*VOLUME_TEXELS*.045*gain;
    slope+=g.x*WIND+g.y*across;
  }
  return slope*grown*mix(.7,1.25,gust);
}

/**
 * How much longer than wide a pixel's footprint on the water is, past what the foreground needs. The footprint is
 * t*pixelAngle across the view but 1/sin(grazing angle) times that along it: 17 times at a few hundred metres, over a
 * hundred near the horizon. Every ripple there is averaged along the view, so fading ripples by the across footprint
 * alone leaves them to alias into speckle. Beginning only where the stretch passes 3 (a viewer standing at the
 * water's edge looks down steeper than that), the foreground keeps its detail.
 */
float waterStretch(vec3 rd){return max(1.,.33/max(-rd.y,.004));}

vec3 waterNormal(vec2 xz,float t,float stretch,out float sigma,out float lostSlope){
  float fp=t*pixelAngle*stretch;
  // Wind is neither constant nor everywhere. Each ripple scale runs along its own direction, and slowly varying
  // weights decide which one dominates where, so the direction wanders across the lake without the phase
  // swirls that a position-dependent rotation would cause. The surface also alternates between calm and gusty
  // patches a few hundred metres across.
  float gust=smoothstep(.25,.65,planarNoise(xz,.7,.93,fp*.4).g);
  // Far off, ripples this fine only alias into speckle: the surface calms toward the horizon.
  float strength=ripples*(.25+.75*exp(-t*.08))*mix(.6,1.3,gust)*mix(1.,.5,smoothstep(.6,4.,t));
  float decay=(.25+.75*exp(-t*.08))*mix(1.,.5,smoothstep(.6,4.,t));
  float resolvedRipple=0.;
  vec2 slope=vec2(0);
  float tile=.11,amp=1.;
  for(int i=0;i<3;i++){
    float a=(float(i)-1.)*.65;
    mat2 turn=mat2(cos(a),-sin(a),sin(a),cos(a));
    float weight=.35+1.3*smoothstep(.3,.65,planarNoise(xz,1.6+.5*float(i),.19+.23*float(i),fp*.2).g);
    vec2 q=turn*xz*vec2(1.,1.9);
    float e=tile/VOLUME_TEXELS;
    float lod=log2(max(fp*VOLUME_TEXELS/tile,1.));
    resolvedRipple+=exp2(-lod)/3.;
    float layer=.52+float(i)*.17;
    float h0=textureLod(noiseTex,vec3(q/tile,layer),lod).r;
    float hx=textureLod(noiseTex,vec3((q+vec2(e,0))/tile,layer),lod).r;
    float hz=textureLod(noiseTex,vec3((q+vec2(0,e))/tile,layer),lod).r;
    // The slope is measured in the turned frame; turn it back to the world's.
    slope+=(vec2(hx-h0,hz-h0)*turn)*VOLUME_TEXELS*.045*amp*weight;
    tile*=.41;amp*=.8;
  }
  // Long swell: crests hundreds of metres long, so the surface is not one scale of fine grain.
  {
    float a=-.4;
    mat2 turn=mat2(cos(a),-sin(a),sin(a),cos(a));
    vec2 q=turn*xz*vec2(1.,2.6);
    float tileSwell=.62;
    float e=tileSwell/VOLUME_TEXELS;
    float lod=log2(max(fp*VOLUME_TEXELS/tileSwell,1.));
    float h0=textureLod(noiseTex,vec3(q/tileSwell,.97),lod).r;
    float hx=textureLod(noiseTex,vec3((q+vec2(e,0))/tileSwell,.97),lod).r;
    float hz=textureLod(noiseTex,vec3((q+vec2(0,e))/tileSwell,.97),lod).r;
    slope+=(vec2(hx-h0,hz-h0)*turn)*VOLUME_TEXELS*.045*.85;
  }
  float fetch=lakeFetch(xz);
  float resolvedWave;
  float seaFade=mix(1.,.45,smoothstep(1.5,8.,t));
  float wind=smoothstep(0.,FULL_WAVES_AT_RIPPLES,ripples);
  vec2 sea=waveSlope(xz,fp,fetch,gust,resolvedWave)*seaFade*wind;
  vec2 tilt=slope*strength+sea;
  // What the normal no longer carries at this distance is not flat water: it is slopes too fine for the pixel (and
  // the ripples and waves faded out above), so it goes into the roughness of the surface. Mean squares add. A calm
  // patch keeps only a little of it, so it reflects sharper than a gusty one.
  float rmsRipple=.054*ripples*mix(.6,1.3,gust);
  float rmsWave=.056*sqrt(sat(fetch/4.))*mix(.7,1.25,gust)*wind;
  float keptRipple=decay*resolvedRipple,keptWave=seaFade*resolvedWave;
  float micro=mix(WATER_CALM_MICRO_SLOPE,WATER_MICRO_SLOPE,wind)+.05*ripples*mix(.4,1.3,gust);
  float lost2=rmsRipple*rmsRipple*(1.-keptRipple*keptRipple)+rmsWave*rmsWave*(1.-keptWave*keptWave);
  lostSlope=sqrt(lost2);
  sigma=sqrt(micro*micro+lost2);
  return normalize(vec3(-tilt.x,1.,-tilt.y));
}

vec3 traceReflection(vec3 p,vec3 r,float travelled,float cone,float jitter){
  vec3 air;
  vec3 color=skyRadiance(r,cone,air);
  PlantProbe plants;
  // The visible waterline is where the detailed ground (outcrops and ledges, mostly below the bilinear heightfield)
  // meets the water, so beside a bank the water lies under the heightfield the reflection is traced against. Started
  // there, the ray hit the bank at once and showed it, sunlit, as a thin bright line along every steep shore.
  vec3 start=vec3(p.x,max(waterLevel+.0004,baseHeight(p.xz)+.0004)-earthDrop(length(p.xz)),p.z)+r*.001;
  float tHit=traceTerrain(start,r,MAX_DIST,quality==2?220:130,false,plants);
  if(tHit>0.&&length((start+r*tHit).xz)>LOCAL_PATCH_LIMIT_KM)tHit=-1.;
  float tEnd=MAX_DIST;
  if(tHit>0.){
    vec3 reflHit=start+r*tHit;
    vec3 reflFlat=vec3(reflHit.x,reflHit.y+earthDrop(length(reflHit.xz)),reflHit.z);
    color=aerialPerspective(shadeTerrain(reflFlat,r,(travelled+tHit)*cone/pixelAngle,false,plants),start,r,tHit,air);
    tEnd=tHit;
  }
  float depth,sunSeen;
  vec4 cloud=traceClouds(p,r,tEnd,jitter,quality==2?2.5:5.,cone,depth,sunSeen);
  color=color*cloud.a+hazedVolume(cloud,p,r,depth,air);
  if(tHit<=0.)color+=solarDisc(r,sunSeen);
  return color;
}

float schlickWater(float cosTheta){return .02+.98*pow(1.-cosTheta,5.);}

vec3 shadeWater(vec3 p,vec3 rd,float t,float jitter){
  float sigma,lostSlope;
  vec3 n=waterNormal(p.xz,t,waterStretch(rd),sigma,lostSlope);
  float facing=max(dot(-rd,n),0.);
  // Fresnel over the slopes the normal does not resolve: Schlick averaged at the view angle tilted by +-sigma (weights
  // 1:2:1, in the plane of the view). From above that lifts the reflection a little off 2%; at grazing, where Schlick
  // runs to 1, it keeps rough water from mirroring completely.
  float theta=acos(min(facing,1.)),lean2=1.2*sigma;
  float fresnel=.25*schlickWater(cos(max(theta-lean2,0.)))+.5*schlickWater(facing)+.25*schlickWater(cos(min(theta+lean2,1.5707)));
  // The reflection ray goes through a normal leaning by the unresolved slopes (Gaussian, more along the view than
  // across it, since waves are steeper along the wind and the reflection of a tilt grows with the grazing angle):
  // one tilt per accumulated sample, so the samples average to a blur that widens with the reflected distance.
  float u1=max(jitter,.002),u2=fract(jitter*37.7+.37);
  vec2 gauss=clamp(sqrt(-2.*log(u1))*vec2(cos(TAU*u2),sin(TAU*u2)),-2.5,2.5);
  vec2 along=normalize(rd.xz+vec2(1e-4)),across=vec2(-along.y,along.x);
  vec2 lean=.7*sigma*(gauss.x*along+.55*gauss.y*across);
  lean*=min(1.,.09/max(length(lean),1e-4));
  // A facet turned away from the eye is hidden behind the one in front of it (Smith masking): skip those tilts, or
  // at grazing angles half the samples would fold below the horizon and the far water would speckle.
  vec3 leaned=normalize(n+vec3(lean.x,0.,lean.y));
  leaned=dot(-rd,leaned)>.12?leaned:n;
  vec3 r=reflect(rd,leaned);
  r=normalize(vec3(r.x,abs(r.y)+.002,r.z));
  // Ripples finer than the footprint scatter the reflection over a cone, not along one ray: what the surface no longer
  // resolves widens the cone the reflected clouds and ground are filtered by (as the pixel's own cone does for the
  // view), so rough far water reflects a smooth image and not a crisp one that the random tilts then speckle.
  float cone=max(pixelAngle,1.6*lostSlope);
  vec3 reflected=traceReflection(p,r,t,cone,jitter);

  vec3 refracted=refract(rd,n,.75);
  float down=max(-refracted.y,.1);
  // 1 for clear lake water; a landscape's absorption relative to it. Murky water loses its bed and fills with body colour sooner.
  float turbidity=clamp(waterAbsorb.g/WATER_CLEAR_ABSORB.g,.4,2.5);
  float depth=max(waterLevel-baseHeight(p.xz),0.);
  vec2 bedXZ=p.xz+refracted.xz*(depth/down);
  // The bed seen through water is soft: light scatters in the water between the bed and the eye, so the bed is
  // averaged over a patch that widens with depth. Flat shelves just under the surface then fade with depth
  // instead of ending in a crisp bright polygon.
  float spread=.0015+depth*2.5;
  float bedDepth=0.;
  for(int k=0;k<4;k++){
    float a=float(k)*1.5708+.6;
    bedDepth+=max(waterLevel-baseHeight(bedXZ+vec2(cos(a),sin(a))*spread),0.);
  }
  bedDepth=.5*bedDepth*.5+.5*max(waterLevel-baseHeight(bedXZ),0.);
  float path=bedDepth/down+bedDepth;
  float sunVis=sunShadow(textureLod(shadowTex,p.xz/tileSize,0.).r)*cloudShadow(p);
  float sunHeight=max(sunDir.y,0.);
  // The bed is the ground itself, shaded like the shore (rock, turf, gravel from the same masks), seen through water.
  // A lake bed is not a beach: silt, weed and a film of algae make it dark and brown-green, so the ground colour is
  // darkened and pulled toward that. Past a few metres the water has taken all of it, so it is not shaded at all.
  vec3 bed=vec3(0);
  float bedSeen=1.-smoothstep(.005,.008,bedDepth);
  if(bedSeen>0.){
    vec3 bedPoint=vec3(bedXZ.x,baseHeight(bedXZ),bedXZ.y);
    PlantProbe none=noPlants();
    bed=shadeTerrain(bedPoint,refracted,t+depth/down,false,none);
    float lum=dot(bed,vec3(.2126,.7152,.0722));
    bed=mix(bed,lum*LAKE_BED_TINT,.6)*.55*bedSeen;
  }
  vec3 transmit=exp(-waterAbsorb*path);
  // A lake is not one colour from above: algae and silt gather in drifts hundreds of metres across, glacial flour and
  // depth run bluer. Two patch sizes at unrelated scales tint the body colour between green-olive and blue-teal;
  // the patches blur to their mean with distance, and average to 1, so the lake keeps its brightness.
  float bodyFp=t*pixelAngle;
  float drift=detailNoise(p.xz,.9,.87,bodyFp).g*.6+detailNoise(p.xz,3.4,.91,bodyFp).g*.4;
  vec3 bodyTint=mix(vec3(.74,.93,1.28),vec3(1.28,1.14,.64),smoothstep(.32,.68,drift));
  vec3 body=waterScatter*bodyTint*(skyLight*.8+sunColor*sunHeight*sunVis*.4);
  vec3 under=bed*transmit+body*(1.-exp(-path*WATER_CLEAR_SCATTER_RATE*turbidity));
  vec3 color=mix(under,reflected,fresnel);

  // Sun glitter: a GGX lobe on the perturbed normal (microfacets finer than a pixel), with Schlick's Fresnel and
  // Smith shadowing, times the cosine to the sun. The waves tilt the normal, so the lobe breaks into the
  // glints of the wave faces that turn toward the sun, not one smooth patch.
  if(sunDir.y>0.){
    vec3 hv=normalize(sunDir-rd);
    // Rougher along the view than across it, so the glitter path stretches toward the viewer; the roughness is the
    // unresolved slope of the surface (waves finer than the pixel), not a fixed number.
    float alpha=sqrt(.03*.03+2.*sigma*sigma+.01*ripples);
    float ax=alpha*1.35,ay=alpha*.75;
    vec3 aheadH=vec3(along.x,0.,along.y);
    vec3 tangent=normalize(aheadH-n*dot(n,aheadH));
    vec3 bitangent=cross(n,tangent);
    float hn=max(dot(n,hv),0.),ht=dot(tangent,hv),hb=dot(bitangent,hv);
    float nl=max(dot(n,sunDir),0.),nv=max(facing,.02);
    float q=ht*ht/(ax*ax)+hb*hb/(ay*ay)+hn*hn;
    float d=1./(PI*ax*ay*q*q);
    float a2=ax*ay;
    float gl=2.*nl/(nl+sqrt(a2+(1.-a2)*nl*nl)),gv=2.*nv/(nv+sqrt(a2+(1.-a2)*nv*nv));
    float f=schlickWater(max(dot(hv,sunDir),0.));
    color+=sunColor*sunVis*d*gl*gv*f/(4.*nl*nv+.02)*nl;
  }

  // A lake has no surf. Foam is only what a gust pushes against the bank: thin, scattered streaks right at the
  // waterline, on gentle banks, in the rougher patches of the lake, and translucent so the dark water shows through.
  float foam=0.;
  if(depth<.004){
    float fp=t*pixelAngle;
    float e=tileSize/float(textureSize(heightTex,0).x)*1.5;
    vec2 bed=vec2(baseHeight(p.xz+vec2(e,0))-baseHeight(p.xz-vec2(e,0)),baseHeight(p.xz+vec2(0,e))-baseHeight(p.xz-vec2(0,e)))/(2.*e);
    float gentle=1.-smoothstep(.15,.5,length(bed));
    float run=depth/max(length(bed),.03);
    float ragged=(planarNoise(p.xz,.03,.55,fp).g-.47)*.012+(planarNoise(p.xz,.008,.77,fp).b-.45)*.004;
    float edge=run+ragged;
    float windy=smoothstep(.45,.75,planarNoise(p.xz,.7,.93,fp*.4).g);
    float streaks=smoothstep(.5,.72,planarNoise(p.xz*vec2(1.,2.4),.012,.41,fp).g+(planarNoise(p.xz,.004,.33,fp).b-.45)*.5);
    float rim=(1.-smoothstep(.0002,.0016,edge))*streaks;
    foam=rim*windy*gentle*sat(.25+ripples*2.5)*smoothstep(-.0004,.0002,edge);
    // A steep bank is lapped, not beached: a thin ribbon of scattered foam where the water is a metre or so deep at
    // most (the bank's own slope sets its width), broken into streaks and patchy along the shore, never a line.
    float lap=(1.-smoothstep(.0002,.001+ragged*.4,depth))*smoothstep(.42,.66,planarNoise(p.xz*vec2(1.,2.4),.012,.41,fp).g+(planarNoise(p.xz,.004,.33,fp).b-.45)*.5);
    foam=max(foam,lap*mix(.2,1.,windy)*(1.-gentle)*sat(.4+ripples*2.));
  }
  return mix(color,(sunColor*sunHeight*sunVis+skyLight)*.35*vec3(.94,.97,1.),foam*.55);
}
`;
