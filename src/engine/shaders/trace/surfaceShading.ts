/** Albedo and light of rock and plants. */
export const SURFACE_SHADING = /* glsl */ `
// The surface supplies the secondary ray. The camera path attenuates
// its throughput as it crosses air, spray, foliage, clouds and fog.
struct Reflection {
  vec3 direction;
  vec3 weight;
  float cone;
};
Reflection noReflection(){return Reflection(vec3(0,1,0),vec3(0),0.);}

// Rock is textured in world space (3D noise), so cliffs do not stretch a ground projection.
const vec3 ROCK_DARK=vec3(.075,.073,.069), ROCK_LIGHT=vec3(.27,.260,.240);
const vec3 SCREE=vec3(.2,.195,.185);

/**
 * Sedimentary beds, the same ones the ledges follow. Returns the position
 * within the bed (x, 0 at its base) and the bed's own tone (y), both faded to
 * their mean once a pixel spans several beds.
 */
vec2 rockBeds(vec2 xz,float ground,float fp){
  float s=bedCoordinate(xz,ground);
  float tone=hashCell(ivec3(int(floor(s)),7,3),5u).x;
  float resolved=1.-smoothstep(.15,.6,fp/STRATA_KM);
  return mix(vec2(.5),vec2(fract(s),tone),resolved);
}

/**
 * What the rock of a whole mountain side is made of: series of beds 30 to 90 m thick, each with a tone of its own,
 * and kinds of rock that change over a few km. These are the largest marks on a face, the ones seen from afar.
 */
vec3 rockSeries(vec3 p,float ground,float fp){
  vec4 kind=solidNoise(p,3.1,fp);
  vec4 fold=solidNoise(p,.9,fp);
  float seat=cubicSampleLod(heightTex,p.xz/tileSize,BED_MIP).r+dot(p.xz,vec2(.13,-.08))+(fold.g-.48)*.16;
  float tone=0.,weight=.62,thick=.088;
  for(int i=0;i<2;i++){
    float s=seat/thick+float(i)*3.7;
    float at=floor(s),f=s-at;
    float here=hashCell(ivec3(int(at),i,5),811u).x,above=hashCell(ivec3(int(at)+1,i,5),811u).x;
    float edge=clamp(fp/thick,.10,.5);
    tone+=(mix(here,above,smoothstep(1.-edge*2.,1.,f))-.5)*weight*(1.-smoothstep(.3,.9,fp/thick));
    thick*=.37;weight*=.6;
  }
  float shown=mix(.30,1.,smoothstep(.05,.5,bedding))*mix(.45,1.,smoothstep(.38,.6,kind.b));
  float light=1.+1.15*tone*shown+.9*(kind.g-.48);
  vec3 warm=vec3(1.08,1.,.87),cool=vec3(.95,1.,1.02);
  return clamp(light,.5,1.6)*mix(cool,warm,smoothstep(.34,.64,kind.a*.5+fold.b*.5+tone*.35));
}

vec3 rockAlbedo(vec3 p,float fp,float drainage,vec2 beds,float carved){
  vec4 coarse=solidNoise(p,.6,fp);
  vec4 fine=solidNoise(p,.052,fp*.45);
  vec4 grain=solidNoise(p,.006,fp);
  // Water stains run down the faces: noise squashed along the vertical.
  vec3 jointCoord=p*vec3(1,.18,1)+vec3(p.y*.08,0.,p.y*.05);
  vec4 joints=solidNoise(jointCoord,.16,fp*.55);
  float seam=abs(joints.g-.46+(fine.b-.47)*.22);
  float fracture=(1.-smoothstep(.006,.041,seam))*(1.-smoothstep(.003,.016,fp));
  float tone=coarse.g*.26+joints.b*.26+fine.g*.36+grain.b*.12;
  // Limestone and dolomite are pale all over. Stains and joints mark them less than they do dark rock.
  float marked=mix(1.,.42,smoothstep(.1,.5,bedding));
  vec3 rock=mix(ROCK_DARK,ROCK_LIGHT,1.-(1.-smoothstep(.28,.65,tone))*marked)*rockTint;
  rock*=mix(.91,1.09,beds.y);
  // Frost keeps the crests of ribs fresh. Water stains the gullies.
  rock*=1.-.24*marked*max(carved,0.)+.14*max(-carved,0.);
  rock=mix(rock,rock*vec3(1.12,1.,.84),smoothstep(.55,.8,coarse.b)*.6);
  rock*=1.-(.44*smoothstep(.47,.71,joints.g)+.36*fracture)*(.35+.65*marked);
  // Crusts of lichen on the lower, damper rock.
  float lichen=smoothstep(.6,.8,fine.a)*(1.-smoothstep(treeLine,treeLine+.4,p.y));
  rock=mix(rock,vec3(.16,.15,.085),lichen*.45);
  return rock*mix(1.,.75,drainage);
}

/**
 * Lichen and moss that resolve only up close: pale grey-green crusts and
 * yellow-green map lichen in sharp-edged rosettes, orange crusts on the tops,
 * and moss on damp, upward faces below the tree line. Far away the rock keeps
 * its tone.
 */
vec3 weatheredRock(vec3 rock,vec3 p,vec3 n,float drainage){
  float fp=footprintAt(p);
  float resolved=1.-smoothstep(.0004,.004,fp);
  if(resolved<=0.)return rock;
  vec4 crust=solidNoise(p,.0018,fp);
  vec4 spread=solidNoise(p,.011,fp);
  float colonised=smoothstep(.35,.6,spread.g);
  float pale=smoothstep(.62,.68,crust.b)*colonised;
  float map=smoothstep(.7,.74,crust.a)*(1.-pale)*smoothstep(.3,.5,spread.b);
  float orange=smoothstep(.76,.8,crust.g)*smoothstep(.55,.85,n.y)*(1.-pale);
  float damp=sat(drainage*1.5+.2)*(1.-smoothstep(treeLine-.1,treeLine+.15,p.y));
  float moss=smoothstep(.5,.62,spread.r+n.y*.25-.1)*smoothstep(.35,.8,n.y)*damp;
  vec3 weathered=mix(rock,vec3(.34,.35,.3)*(.85+.3*crust.r),pale*.85);
  weathered=mix(weathered,vec3(.3,.33,.09),map*.8);
  weathered=mix(weathered,vec3(.42,.19,.04),orange*.75);
  weathered=mix(weathered,vec3(.04,.065,.018)*(.7+.6*crust.g),moss);
  return mix(rock,weathered,resolved);
}

// A pair of tilted fracture planes. Fold the distance to the joint to leave a
// sharp, shaded crack between slabs instead of rounded bumps on a steep face.
float slabHeight(vec3 q,float lod){
  vec4 v=textureLod(noiseTex,q,lod);
  return abs(v.g-.46+.22*(v.b-.48));
}
vec4 rockBump(vec3 p,vec3 n,float fp){
  vec3 across=n.y>.9999?vec3(1,0,0):normalize(vec3(-n.z,0.,n.x));
  vec3 along=cross(across,n);
  vec3 gradient=vec3(0);
  float cavity=0.;
  // Larger forms are gullies and ribs. Noise that knows no downhill would crumple the face like paper.
  float tile=.058;
  float amplitude=.10;
  for(int i=0;i<3;i++){
    float keep=1.-smoothstep(.045,.15,fp/tile);
    if(keep<.01)break;
    float tilt=i%2==0?.23:-.42;
    mat3 fault=mat3(1.,.04,0.,tilt,.32,-tilt*.57,0.,.09,1.);
    vec3 q=fault*p/tile;
    q+=.34*sin(q.zxy*.8+float(i));
    float stepSize=max(1./VOLUME_TEXELS,fp*.52/tile);
    float lod=log2(stepSize*VOLUME_TEXELS);
    float h=slabHeight(q,lod);
    float da=slabHeight(q+fault*across*stepSize,lod)-h;
    float db=slabHeight(q+fault*along*stepSize,lod)-h;
    gradient+=(da*across+db*along)*keep*amplitude*mix(1.,.62,smoothstep(.1,.5,bedding))/stepSize;
    cavity+=clamp((h-.12)*1.4,-.14,.095)*keep;
    tile*=.31;
    amplitude*=.76;
  }
  return vec4(normalize(n-gradient),cavity);
}

vec3 barkAlbedo(float material,vec4 bn,float fp,float heightAboveGround,float woods){
  float furrows=bn.g;
  float plates=bn.b;
  vec3 bark;
  if(material==MAT_DEADWOOD){
    bark=vec3(.21,.20,.185)*(.68+.54*furrows);
  }else if(material==MAT_BARK_BROAD){
    bark=mix(vec3(.058,.056,.051),vec3(.112,.106,.096),smoothstep(.26,.76,furrows*.7+plates*.3));
  }else{
    bark=mix(vec3(.058,.038,.026),vec3(.126,.078,.052),smoothstep(.24,.78,plates*.58+furrows*.42));
  }
  float microFade=1.-smoothstep(.0005,.0025,fp);
  if(microFade>.01&&material!=MAT_DEADWOOD){
    float humid=1.-smoothstep(.35,.78,aridity);
    float lowerTrunk=1.-smoothstep(.0003,.0022,max(heightAboveGround,0.));
    float mossPatch=smoothstep(.46,.72,bn.r*.65+plates*.35)*lowerTrunk*humid*(.35+.65*woods);
    bark=mix(bark,vec3(.032,.056,.019)*(.75+.5*bn.a),mossPatch*.72*microFade);
    float lichen=smoothstep(.74,.84,bn.a)*smoothstep(.0008,.003,max(heightAboveGround,0.))*humid;
    bark=mix(bark,vec3(.20,.21,.17),lichen*.42*microFade);
  }
  return bark;
}

#ifndef FOLIAGE_VOLUME
/** Albedo of a modelled plant by material and its own tone. */
#else
/** Albedo of a solid plant (wood or shrub) by material and its own tone. */
#endif
vec3 plantAlbedo(vec4 hit,vec3 p,vec4 microNoise,float fp,float heightAboveGround,float woods){
  float material=hit.y,tone=hit.w;
  if(isWoodMaterial(material))return barkAlbedo(material,microNoise,fp,heightAboveGround,woods);
  // Sprays of needles and leaves a hand or two across (reuses the single microNoise tap).
  float sprayNoise=smoothstep(.30,.64,dot(microNoise.ba,vec2(.42,.58)));
  float spray=.56+.85*sprayNoise;
  if(material==MAT_SHRUB){
    // Hawthorn, willow-olive, grey juniper, russet heather; sunlit sprays blend naturally with meadow and forest edge.
    vec3 bush=tone<.35?vec3(.032,.048,.024):tone<.6?vec3(.048,.064,.028):tone<.82?vec3(.042,.054,.034):vec3(.062,.048,.034);
    return bush*spray*(.75+.5*sat(1.-hit.z));
  }
#ifndef FOLIAGE_VOLUME
  float species=material==MAT_LARCH?LARCH:material==MAT_LEAVES?BROADLEAF:SPRUCE;
  float tips=sat(smoothstep(.3,.75,sprayNoise)+.4*(1.-hit.z))*(1.-.7*hit.z);
  vec3 crown=crownColour(species,tone,tips)*spray;
  float canopy=smoothstep(.00024,.0018,fp);
  return mix(crown,foliageColour(species,tone),.66*canopy)*standTint(p.xz);
#else
  return barkAlbedo(material,microNoise,fp,heightAboveGround,woods);
#endif
}

/**
 * A modelled tree or shrub hit as a surface (with volume crowns, only wood and
 * shrubs). Needles face every way, so the sun wraps around the crown; deep
 * inside it only sky light from the gaps arrives, and larch and leaves glow
 * when the sun is behind them.
 */
vec3 shadeVegetation(vec3 p,vec3 rd,Plot plot,PlantProbe plants){
  vec4 hit=plants.hit;
  vec3 n=plants.normal;
  float fp=footprintAt(p);
  bool wood=isWoodMaterial(hit.y);
  float woods=forestDensity(p.xz,plot.ground,plot.normal.y);
  float heightAboveGround=p.y-plot.ground;
  // One shared 3D noise fetch powers both albedo detail and close-up micro-normal relief.
  vec4 microNoise=wood?solidNoise(p*vec3(1.,.14,1.),.0014,fp):solidNoise(p,.00072,fp);
  vec3 albedo=plantAlbedo(hit,p,microNoise,fp,heightAboveGround,woods);
  if(wood&&fp<.0025){
    float barkFade=1.-smoothstep(.0005,.0025,fp);
    vec3 furrowPerturb=vec3((microNoise.g-.5)*.45,0.,(microNoise.b-.5)*.45)*barkFade;
    n=normalize(n+furrowPerturb-n*dot(furrowPerturb,n));
  }else if(!wood&&fp<.0042){
    float leafFade=1.-smoothstep(.0004,.0042,fp);
    vec3 tuftPerturb=(microNoise.rgb-.5)*(1.48*leafFade);
    n=normalize(n+tuftPerturb-n*dot(tuftPerturb,n));
  }
  float cover=cloudShadow(p);
  float sunVis=sunShadow(textureLod(shadowTex,p.xz/tileSize,0.).r)*cover*plants.shade;
  vec3 sky=overcastSky(cover);
  float lowness=1.-sat(heightAboveGround/TREE_HEIGHT);
  sunVis*=1.-woods*lowness*lowness*.68;
  float occlusion=surfaceAt(p.xz).z*mix(1.,.48,hit.z)*mix(1.,.64,woods*lowness);
  float wrap=wood?0.:.46;
  float ndl=sat((dot(n,sunDir)+wrap)/(1.+wrap));
  if(!wood){
    // As the footprint grows from needles to boughs, average toward
    // the irradiance of the crown, retaining neighbouring tree shadows.
    float cluster=smoothstep(.00013,.0014,fp);
    ndl=mix(ndl,.32+.33*max(sunDir.y,0.),.24+.52*cluster)*(1.-.48*hit.z);
    occlusion*=.83+.56*smoothstep(.004,.023,heightAboveGround);
    // Light scattered from neighbouring leaves fills gaps in a stand.
    float tucked=woods*(.46+.54*lowness);
    sky+=sunColor*cover*(.045+.085*tucked)*max(sunDir.y,0.);
    ndl*=1.-.09*cluster;
  }
  vec3 light=sunColor*ndl*sunVis
    +sky*occlusion*(.93+.49*n.y+.37*cloudSunDiffusion)
    +bounce*occlusion*(.6-.4*n.y);
  vec3 color=albedo*light;
  if(!wood){
    // Subtle waxy cuticle specular and grazing Fresnel sheen on sunlit foliage (suppressed inside crown).
    vec3 hv=normalize(sunDir-rd);
    float isNeedles=(hit.y==MAT_NEEDLES||hit.y==MAT_LARCH)?1.:0.;
    float specExp=mix(22.,34.,isNeedles);
    float specGain=mix(.065,.048,isNeedles);
    float fresnel=pow(1.-max(dot(n,-rd),0.),4.);
    float cuticle=(pow(max(dot(n,hv),0.),specExp)*specGain+fresnel*.026*ndl)*(1.-hit.z);
    color+=sunColor*sunVis*cuticle*(1.-smoothstep(.00023,.0012,fp));
#ifndef FOLIAGE_VOLUME
    float through=hit.y==MAT_NEEDLES?.45:hit.y==MAT_SHRUB?.25:.62;
    color+=albedo*sunColor*sunVis*pow(sat(dot(rd,sunDir)),3.)*through*(1.-.5*hit.z);
#else
    color+=albedo*sunColor*sunVis*pow(sat(dot(rd,sunDir)),3.)*.25*(1.-.5*hit.z);
#endif
  }
  return color;
}

#ifdef FOLIAGE_VOLUME
/**
 * Light of the foliage a camera ray passed through, seen through the air in
 * front of it (premultiplied by the foliage opacity). The plants' shadow march
 * started in the foliage, so it holds the shade of the crown itself: the side
 * toward the sun is lit, and light glows through larch and leaves against it.
 */
vec3 foliageLight(vec3 ro,vec3 rd,PlantProbe plants,vec3 air){
  FoliageView view=plants.view;
  float d=foliageDistance(view);
  vec3 p=ro+rd*d;
  float ground=groundHeight(p.xz,d);
  // Same sky as the solid crowns and the ground: under cloud the whole overcast dome is the light, not the
  // clear zenith's skylight alone, which left volume crowns near-black against the lit slopes behind them.
  float cover=cloudShadow(p);
  float sunVis=sunShadow(textureLod(shadowTex,p.xz/tileSize,0.).r)*cover*plants.shade;
  vec3 sky=overcastSky(cover);
  float lowness=1.-sat((p.y-ground)/TREE_HEIGHT);
  float occlusion=surfaceAt(p.xz).z*mix(1.,.6,lowness);
  float mu=dot(rd,sunDir);
  // Subtle waxy cuticle grazing sheen on exposed sunlit volume tips, faded smoothly with distance.
  float cuticleSheen=pow(1.-abs(mu),2.)*.038*(1.-smoothstep(.001,.005,d*pixelAngle));
  vec3 light=sunColor*sunVis*(view.reflects*(1.25-.5*mu+cuticleSheen)+view.glows*pow(sat(mu),3.))
    +view.skyLit*occlusion*(sky*1.1+bounce*.4);
  AirLayer a=airBetween(ro,rd,d,air);
  return light*a.transmit+a.glow*(1.-view.transmittance);
}

#endif
`;
