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
  vec4 fine=solidNoise(p,.07,fp);
  vec4 grain=solidNoise(p,.006,fp);
  // Water stains run down the faces: noise squashed along the vertical.
  float stain=solidNoise(p*vec3(1,.2,1),.09,fp).g;
  float tone=coarse.r*.45+fine.g*.35+grain.b*.2;
  vec3 rock=mix(ROCK_DARK,ROCK_LIGHT,smoothstep(.3,.85,tone))*rockTint;
  rock*=mix(.7,1.25,beds.y);
  rock=mix(rock,rock*vec3(1.12,1.,.84),smoothstep(.55,.8,coarse.b)*.6);
  rock*=1.-.4*smoothstep(.55,.8,stain);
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

// Joints in rock run mostly vertical, so the relief is stretched along the fall line.
vec4 rockBump(vec3 p,vec3 n,float fp){return noiseBump(p*vec3(1,.4,1),n,fp,.25,.13);}

// Foliage clumps a few metres across, deep enough to self-shade.
vec4 foliageBump(vec3 p,vec3 n,float fp){return noiseBump(p,n,fp,.022,.35);}

/** Sun light left after neighbouring crowns drawn as height: a short march toward the sun through the canopy. */
float canopyShadow(vec3 p,float density){
  if(sunDir.y<=0.||distance(p,eye)<TREE_MODEL_RANGE.x-.08)return 1.;
  float lit=1.;
  for(int i=1;i<=CANOPY_SHADOW_STEPS;i++){
    vec3 q=p+sunDir*(float(i)*CANOPY_SHADOW_STEP);
    float ground=baseHeight(q.xz);
    float top=ground+treeCanopy(vec3(q.x,ground,q.z),density).x;
    lit=min(lit,sat((q.y-top)/CANOPY_SHADOW_SOFTNESS+.5));
  }
  return lit;
}

#ifndef FOLIAGE_VOLUME
/** Albedo of a modelled plant by material and its own tone. */
#else
/** Albedo of a solid plant (wood or shrub) by material and its own tone. */
#endif
vec3 plantAlbedo(vec4 hit,vec3 p,float fp){
  float material=hit.y,tone=hit.w;
#ifndef FOLIAGE_VOLUME
  if(material==MAT_BARK||material==MAT_DEADWOOD){
    float furrows=solidNoise(p*vec3(1,.12,1),.0012,fp).g;
    vec3 bark=material==MAT_DEADWOOD?vec3(.2,.19,.175):vec3(.085,.07,.058);
    return bark*(.6+.6*furrows);
  }
  // Sprays of needles and leaves a hand or two across.
  float sprayNoise=solidNoise(p,.0011,fp).b;
  float spray=.75+.5*sprayNoise;
#endif /* ! FOLIAGE_VOLUME */
  if(material==MAT_SHRUB){
#ifndef FOLIAGE_VOLUME
    // Dark dwarf pine, brighter green alder, bluish juniper.
#else
    // Sprays of needles and leaves a hand or two across: dark dwarf pine, brighter green alder, bluish juniper.
    float spray=.75+.5*solidNoise(p,.0011,fp).b;
#endif
    // Hawthorn, willow-olive, grey juniper, russet heather; sunlit sprays blend naturally with meadow and forest edge.
    vec3 bush=tone<.35?vec3(.032,.048,.024):tone<.6?vec3(.048,.064,.028):tone<.82?vec3(.042,.054,.034):vec3(.062,.048,.034);
    return bush*spray*(.75+.5*sat(1.-hit.z));
  }
#ifndef FOLIAGE_VOLUME
  float species=material==MAT_LARCH?LARCH:material==MAT_LEAVES?BROADLEAF:SPRUCE;
  float tips=sat(smoothstep(.3,.75,sprayNoise)+.4*(1.-hit.z))*(1.-.7*hit.z);
  return crownColour(species,tone,tips)*spray*standTint(p.xz);
#else
  float furrows=solidNoise(p*vec3(1,.12,1),.0012,fp).g;
  vec3 bark=material==MAT_DEADWOOD?vec3(.2,.19,.175):vec3(.085,.07,.058);
  return bark*(.6+.6*furrows);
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
  vec3 albedo=plantAlbedo(hit,p,footprintAt(p));
  bool wood=hit.y==MAT_BARK||hit.y==MAT_DEADWOOD;
  float cover=cloudShadow(p);
  float sunVis=sunShadow(textureLod(shadowTex,p.xz/tileSize,0.).r)*cover*plants.shade;
  vec3 sky=overcastSky(cover);
  float lowness=1.-sat((p.y-plot.ground)/TREE_HEIGHT);
  float woods=forestDensity(p.xz,plot.ground,plot.normal.y);
  float occlusion=surfaceAt(p.xz).z*mix(1.,.3,hit.z)*mix(1.,.5,woods*lowness);
  float wrap=wood?0.:.2;
  float ndl=sat((dot(n,sunDir)+wrap)/(1.+wrap));
  vec3 light=sunColor*ndl*sunVis
    +sky*occlusion*(.62+.6*n.y)
    +bounce*occlusion*(.6-.4*n.y);
  vec3 color=albedo*light;
#ifndef FOLIAGE_VOLUME
  if(!wood){
    float through=hit.y==MAT_NEEDLES?.15:hit.y==MAT_SHRUB?.25:.6;
    color+=albedo*sunColor*sunVis*pow(sat(dot(rd,sunDir)),3.)*through*(1.-.5*hit.z);
  }
#else
  if(!wood)color+=albedo*sunColor*sunVis*pow(sat(dot(rd,sunDir)),3.)*.25*(1.-.5*hit.z);
#endif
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
  vec3 light=sunColor*sunVis*(view.reflects*(1.25-.5*mu)+view.glows*pow(sat(mu),3.))
    +view.skyLit*occlusion*(sky*1.1+bounce*.4);
  AirLayer a=airBetween(ro,rd,d,air);
  return light*a.transmit+a.glow*(1.-view.transmittance);
}

#endif
`;
