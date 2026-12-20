/** Albedo and light of rock and plants. */
export const SURFACE_SHADING = /* glsl */ `
// ---------------------------------------------------------------- shading
// Rock is textured in world space (3D noise), so cliffs do not stretch a ground projection.
const vec3 ROCK_DARK=vec3(.068,.065,.060), ROCK_LIGHT=vec3(.22,.21,.192);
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

vec3 rockAlbedo(vec3 p,float fp,float drainage,vec2 beds){
  vec4 coarse=solidNoise(p,.6,fp);
  vec4 fine=solidNoise(p,.052,fp*.45);
  vec4 grain=solidNoise(p,.006,fp);
  // Water stains run down the faces: noise squashed along the vertical.
  vec3 jointCoord=p*vec3(1,.18,1)+vec3(p.y*.08,0.,p.y*.05);
  vec4 joints=solidNoise(jointCoord,.16,fp*.55);
  float seam=abs(joints.g-.46+(fine.b-.47)*.22);
  float fracture=(1.-smoothstep(.006,.041,seam))*(1.-smoothstep(.003,.016,fp));
  float tone=coarse.g*.26+joints.b*.26+fine.g*.36+grain.b*.12;
  vec3 rock=mix(ROCK_DARK,ROCK_LIGHT,smoothstep(.28,.65,tone))*rockTint;
  rock*=mix(.76,1.18,beds.y);
  rock=mix(rock,rock*vec3(1.12,1.,.84),smoothstep(.55,.8,coarse.b)*.6);
  rock*=1.-.44*smoothstep(.47,.71,joints.g)-.36*fracture;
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

/** Worley relief, rotated and mildly warped per octave so flat ground never shows a repeating lattice. */
vec4 noiseBump(vec3 p,vec3 n,float fp,float tile,float amp){
  vec3 slope=vec3(0);
  float cavity=0.;
  for(int i=0;i<6;i++){
    if(i>=3&&tile<fp*6.)break;
    float fade=1.-smoothstep(tile*.08,tile*.28,fp);
    if(fade>.005){
      float a=float(i)*1.17+tile*7.3;
      float c=cos(a),s=sin(a);
      vec3 q=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);
      vec2 u=q.xz/tile;
      q.xz+=tile*.48*vec2(sin(u.y*.61+a),sin(u.x*.53+a*1.7));
      float e=max(tile/VOLUME_TEXELS,fp);
      float lod=log2(max(fp*VOLUME_TEXELS/tile,1.));
      float h0=textureLod(noiseTex,q/tile,lod).g;
      vec3 dq=vec3(textureLod(noiseTex,(q+vec3(e,0,0))/tile,lod).g,
                   textureLod(noiseTex,(q+vec3(0,e,0))/tile,lod).g,
                   textureLod(noiseTex,(q+vec3(0,0,e))/tile,lod).g)-h0;
      vec3 g=vec3(c*dq.x-s*dq.z,dq.y,s*dq.x+c*dq.z);
      slope+=g/e*tile*amp*fade;
      if(i==0)cavity=(h0-.6)*fade;
    }
    tile*=.31;amp*=.8;
  }
  slope-=n*dot(slope,n);
  return vec4(normalize(n-slope),cavity);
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
  float tile=.173;
  float amplitude=.126;
  for(int i=0;i<4;i++){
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
    gradient+=(da*across+db*along)*keep*amplitude/stepSize;
    cavity+=clamp((h-.12)*1.4,-.14,.095)*keep;
    tile*=.31;
    amplitude*=.76;
  }
  return vec4(normalize(n-gradient),cavity);
}

// Foliage clumps a few metres across, deep enough to self-shade.
vec4 foliageBump(vec3 p,vec3 n,float fp){return noiseBump(p,n,fp,.022,.35);}

/** Sun light left after neighbouring crowns drawn as height: a short march toward the sun through the canopy. */
float canopyShadow(vec3 p,float density){
  if(sunDir.y<=0.||distance(p,eye)<TREE_MODEL_RANGE.x-.055)return 1.;
  float lit=1.;
  for(int i=1;i<=CANOPY_SHADOW_STEPS;i++){
    vec3 q=p+sunDir*(float(i)*CANOPY_SHADOW_STEP);
    float ground=baseHeight(q.xz);
    float top=ground+treeCanopy(vec3(q.x,ground,q.z),density).x;
    lit=min(lit,sat((q.y-top)/CANOPY_SHADOW_SOFTNESS+.5));
  }
  return lit;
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
  float sprayNoise=microNoise.b;
  float spray=.75+.5*sprayNoise;
  if(material==MAT_SHRUB){
    // Hawthorn, willow-olive, grey juniper, russet heather; sunlit sprays blend naturally with meadow and forest edge.
    vec3 bush=tone<.35?vec3(.032,.048,.024):tone<.6?vec3(.048,.064,.028):tone<.82?vec3(.042,.054,.034):vec3(.062,.048,.034);
    return bush*spray*(.75+.5*sat(1.-hit.z));
  }
#ifndef FOLIAGE_VOLUME
  float species=material==MAT_LARCH?LARCH:material==MAT_LEAVES?BROADLEAF:SPRUCE;
  float tips=sat(smoothstep(.3,.75,sprayNoise)+.4*(1.-hit.z))*(1.-.7*hit.z);
  return crownColour(species,tone,tips)*spray*standTint(p.xz);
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
  vec4 microNoise=wood?solidNoise(p*vec3(1.,.14,1.),.0014,fp):solidNoise(p,.0012,fp);
  vec3 albedo=plantAlbedo(hit,p,microNoise,fp,heightAboveGround,woods);
  if(wood&&fp<.0025){
    float barkFade=1.-smoothstep(.0005,.0025,fp);
    vec3 furrowPerturb=vec3((microNoise.g-.5)*.45,0.,(microNoise.b-.5)*.45)*barkFade;
    n=normalize(n+furrowPerturb-n*dot(furrowPerturb,n));
  }else if(!wood&&fp<.0042){
    float leafFade=1.-smoothstep(.0004,.0042,fp);
    vec3 tuftPerturb=(microNoise.rgb-.5)*(.46*leafFade);
    n=normalize(n+tuftPerturb-n*dot(tuftPerturb,n));
  }
  float cover=cloudShadow(p);
  float sunVis=sunShadow(textureLod(shadowTex,p.xz/tileSize,0.).r)*cover*plants.shade;
  vec3 sky=overcastSky(cover);
  float lowness=1.-sat(heightAboveGround/TREE_HEIGHT);
  float occlusion=surfaceAt(p.xz).z*mix(1.,.3,hit.z)*mix(1.,.5,woods*lowness);
  float wrap=wood?0.:.2;
  float ndl=sat((dot(n,sunDir)+wrap)/(1.+wrap));
  vec3 light=sunColor*ndl*sunVis
    +sky*occlusion*(.62+.6*n.y)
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
    color+=sunColor*sunVis*cuticle;
#ifndef FOLIAGE_VOLUME
    float through=hit.y==MAT_NEEDLES?.15:hit.y==MAT_SHRUB?.25:.6;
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
