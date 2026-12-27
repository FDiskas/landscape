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
  float moss=smoothstep(.54,.60,spread.g*.55+crust.g*.30+n.y*.12)*smoothstep(.55,.9,n.y)*damp;
  vec3 weathered=mix(rock,vec3(.34,.35,.3)*(.85+.3*crust.r),pale*.85);
  weathered=mix(weathered,vec3(.3,.33,.09),map*.8);
  weathered=mix(weathered,vec3(.42,.19,.04),orange*.75);
  weathered=mix(weathered,vec3(.046,.058,.024)*(.6+.8*crust.g),moss*.8);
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

/** Colour of scrub: each thicket leans to one kind, each bush stands a little off it. */
vec3 scrubColour(vec2 xz,float fp,float tone,float tips){
  float kind=sat((detailNoise(xz,.083,.59,fp).b-.48)*2.2+.5+(fract(tone*3.)-.5)*.55);
  float dry=smoothstep(.25,.75,aridity);
  vec3 old=mix(vec3(.026,.038,.020),vec3(.046,.050,.026),smoothstep(.2,.5,kind));
  vec3 fresh=mix(vec3(.066,.086,.036),vec3(.112,.112,.056),smoothstep(.2,.5,kind));
  // Sage and grey willow, then russet heather.
  old=mix(old,vec3(.055,.058,.040),smoothstep(.55,.68,kind));
  fresh=mix(fresh,vec3(.138,.142,.102),max(smoothstep(.55,.68,kind),dry));
  old=mix(old,vec3(.052,.034,.024),smoothstep(.80,.92,kind)*(1.-dry));
  fresh=mix(fresh,vec3(.132,.080,.050),smoothstep(.80,.92,kind)*(1.-dry));
  return mix(old,fresh,tips)*(.80+.42*tone);
}

/** Albedo of a plant surface. hit: material, share of the sky that the plant hides there, tone of the plant. */
vec3 plantAlbedo(vec4 hit,vec3 p,vec4 grain,float fp,float heightAboveGround,float woods){
  float material=hit.y,tone=hit.w,tips=sat(1.08-1.25*hit.z);
  if(isWoodMaterial(material)){
    vec3 bark=barkAlbedo(material,grain,fp,heightAboveGround,woods);
    // Spruce and pine are red-brown under the crown, and old cypress weathers to grey.
    float grey=material==MAT_BARK?tone<.334?.45:tone<.667?.25:.80:.35;
    return mix(bark,dot(bark,vec3(.3333))*vec3(1.12,1.02,.90),grey);
  }
  float alpine=smoothstep(treeLine-.05,treeLine+.3,p.y);
  if(material==MAT_HEAD&&(tone<.5||woods<.3)&&(tone<.5||flowers>0.))return headColour(p.xz,fp,tone);
  if(material>=MAT_GRASS){
    vec3 leaf=tuftColour(p.xz,fp,fract(tone*2.),tips,alpine);
    // Ferns and bilberry take the place of grass in the shade.
    return mix(leaf,mix(vec3(.026,.046,.016),vec3(.070,.098,.030),tips),smoothstep(.2,.6,woods));
  }
  // Clusters differ a little in age. Finer than that, leaves only blur into one tone.
  tips=sat(tips+(grain.g-.48)*.9);
  float cluster=1.+(grain.b-.48)*.7;
  if(material==MAT_SHRUB)return scrubColour(p.xz,fp,tone,tips)*cluster;
  float species=material==MAT_LARCH?LARCH:material==MAT_LEAVES?BROADLEAF:SPRUCE;
  return crownColour(species,tone,tips)*cluster*standTint(p.xz);
}

/** Tint of the light that fills the shade while the sun is low. */
const vec3 TWILIGHT_FILL=vec3(1.20,1.02,1.03);
/** Under a low sun the whole sky glows, the side away from the sun as well. Together that light is pale, not purple. */
vec3 lowSunSky(vec3 sky){
  float luma=dot(sky,vec3(.2126,.7152,.0722));
  return mix(sky,luma*TWILIGHT_FILL,.62*(1.-smoothstep(.10,.40,sunDir.y))*sunRise());
}

/** Share of a distant tuft that is shade between its blades. */
const float GAPS_BETWEEN_BLADES=.36;

/** Share of the sun that passes through a leaf: needles are thick, blades thin. */
float leafTransmission(float material){
  return material==MAT_NEEDLES?.36:material==MAT_SHRUB?.55:material>=MAT_GRASS?.60:.90;
}

/**
 * A modelled plant hit as a surface (with volume crowns, only wood and low plants). Leaves face every way, so the sun
 * wraps round a cluster, and against the sun its thin rim glows with the light that comes through. Deep inside only
 * sky light from the gaps arrives, and near the ground neither.
 */
vec3 shadeVegetation(vec3 p,vec3 rd,Plot plot,float woods,PlantProbe plants){
  vec4 hit=plants.hit;
  vec3 n=plants.normal;
  float fp=footprintAt(p);
  bool wood=isWoodMaterial(hit.y),grassy=hit.y>=MAT_GRASS;
  float heightAboveGround=p.y-plot.ground;
  vec4 grain=wood?solidNoise(p*vec3(1.,.14,1.),.0014,fp):solidNoise(p,.0023,fp);
  vec3 albedo=plantAlbedo(hit,p,grain,fp,heightAboveGround,woods);
  if(grassy){
    // Every blade turns its own way.
    vec3 lean=(solidNoise(p,.00031,fp).gba-.48)*2.2;
    n=normalize(n+lean-n*dot(lean,n));
    albedo*=1.+(solidNoise(p,.00052,fp).b-.48)*1.5;
    // A pixel that spans several blades sees the dark gaps between them too.
    albedo*=1.-GAPS_BETWEEN_BLADES*smoothstep(.000012,.00007,fp);
  }else{
    float relief=wood?.45:.62;
    vec3 lean=(grain.gba-.48)*relief*(1.-smoothstep(.0004,.0025,fp));
    if(!wood){
      // Up close a cluster breaks into single leaves, each with its own lean and its own shade.
      vec4 leaves=solidNoise(p,.00047,fp);
      lean+=(leaves.gba-.48)*1.5;
      albedo*=max(.35,1.+(leaves.g-.48)*1.9);
    }
    n=normalize(n+lean-n*dot(lean,n));
  }
  float cover=cloudShadow(p);
  float sunVis=sunShadow(ridgeLight(p.xz,fp))*cover*plants.shade;
  float lowSun=1.-smoothstep(.04,.45,sunDir.y);
  vec3 sky=lowSunSky(overcastSky(cover))*(1.+.3*lowSun);
  // Neighbours and the ground close off the sky low in a stand, the plant itself does deep in its crown.
  float lowness=1.-sat(heightAboveGround/TREE_HEIGHT);
  float open=surfaceAt(p.xz).z*(1.-.90*hit.z)*mix(1.,.55,woods*lowness);
  float facing=dot(n,sunDir);
  float sideways=1.-n.y*n.y;
  vec3 sunward=normalize(vec3(sunDir.x,0.,sunDir.z)+vec3(1e-4,0.,0.));
  vec3 fill=sky*open*(.62+.42*n.y)
    +horizon*open*sideways*(.03+.13*lowSun)*(.45+.55*sat(dot(n,sunward)*.5+.5))
    +bounce*open*(.6-.4*n.y);
  if(wood)return albedo*(sunColor*max(facing,0.)*sunVis*(1.-.24*lowSun)+fill);

  // Light that leaves pass on to each other fills a crown from within, and is greener for it.
  fill+=sunColor*cover*max(sunDir.y,.06)*open*vec3(.075,.085,.040);
  float front=sat(facing*.80+.20)*(1.-.35*hit.z);
  vec3 color=albedo*(sunColor*front*sunVis*(1.-.24*lowSun)+fill);
  float against=sat(dot(rd,sunDir));
  float glow=leafTransmission(hit.y)*sat(.62-.55*facing)*(.10+1.25*pow(against,3.));
  vec3 through=albedo*vec3(1.42,1.40,.60)*(1.-.45*hit.z);
  color+=through*sunColor*sunVis*glow;
  // Wax on the leaves: a faint sheen at a glancing angle, never a highlight on the whole crown.
  float sheen=pow(1.-max(dot(n,-rd),0.),4.)*.030*front*(1.-hit.z);
  return color+sunColor*sunVis*sheen*(1.-smoothstep(.0003,.002,fp));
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
