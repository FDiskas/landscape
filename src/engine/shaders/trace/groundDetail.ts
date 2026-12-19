/** Relief finer than the heightfield: outcrops, boulders, rock beds and ledges. */
export const GROUND_DETAIL = /* glsl */ `
/** Outcrops and knolls below the heightfield's 23 m texel, strongest on steep ground. */
float rockDetail(vec2 xz,float upness,float t){
  float steep=1.-smoothstep(.72,.95,upness);
  // On flat plains past CANOPY_RANGE.y, sub-metre knolls are sub-pixel; keep full outcrops on steeper slopes to DETAIL_FAR.
  if(steep<.02&&t>CANOPY_RANGE.y)return 0.;
  float ridged=1.-abs(detailNoise(xz,.42,.13,0.).r*2.-1.);
  float knolls=detailNoise(xz,.13,.37,0.).g;
  float grit=(steep>.05||t<MICRO_FAR)?(detailNoise(xz,.045,.61,0.).b-.5)*.0018:0.;
  return ((ridged-.62)*.011+(knolls-.5)*.006+grit)*(.3+.7*steep);
}

float nearFade(float t){return 1.-smoothstep(MICRO_FAR*.5,MICRO_FAR,t);}

/** Knolls, tussocks and clods a walker sees: relief from metres down to a hand's width (km). */
float microRelief(vec2 xz,float upness,float fp){
  float rough=1.-smoothstep(.75,.95,upness);
  vec4 knolls=detailNoise(xz,.026,.21,fp);
  vec4 tussocks=detailNoise(xz,.0065,.43,fp);
  vec4 clods=detailNoise(xz,.0017,.59,fp);
  float soft=(knolls.r-.55)*.0012+(tussocks.g-.48)*.00045+(clods.b-.5)*.00009;
  float broken=(1.-abs(knolls.g*2.-1.)-.6)*.0016;
  return soft+broken*rough;
}

/** Share of ground cells that hold a boulder: stony slopes, alpine moraine/scree, and rocky banks, never flat lowland lawns. */
float boulderDensity(vec2 xz,float ground,float upness){
  float steep=1.-smoothstep(.66,.84,upness);
  float alpine=smoothstep(treeLine-.15,treeLine+.1,ground);
  float rockyBank=(1.-smoothstep(.002,.009,ground-waterLevel))*(1.-smoothstep(.80,.92,upness));
  float geology=sat(steep*.55+alpine*.30+rockyBank*.35);
  if(geology<=.02)return 0.;
  float patches=detailNoise(xz,.38,.83,0.).g;
  float dry=smoothstep(waterLevel+.002,waterLevel+.01,ground);
  float woods=forestDensity(xz,ground,upness);
  return sat(geology*smoothstep(.42,.82,patches))*dry*(1.-woods)*(1.-smoothstep(snowLine-.05,snowLine+.1,ground));
}

/** Height above the ground of the tallest boulder (x) and its random tone (y). */
vec2 boulderField(vec2 xz,float density){
  if(density<.01)return vec2(0);
  vec2 g=xz/BOULDER_CELL;
  vec2 i=floor(g),f=g-i;
  vec2 top=vec2(0);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec2 o=vec2(x,y);
    vec3 r=hashCell(ivec3(ivec2(i+o)+ivec2(1<<20),9),131u);
    if(r.z>density)continue;
    float angle=r.x*TAU*7.;
    vec2 d=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*((o+.25+.5*r.xy-f)*BOULDER_CELL);
    d.y*=1.+r.y*.9;
    // Most stones are small; a few are blocks the size of a hut.
    float radius=BOULDER_CELL*(.04+.34*r.y*r.y*r.x);
    // Broken outline: a few lobes and flat sides around the stone.
    float a=atan(d.y,d.x);
    float outline=1.+.16*sin(3.*a+r.x*31.)+.09*sin(5.*a+r.y*17.)+.05*sin(9.*a+r.z*41.);
    float q=length(d)/(radius*outline);
    if(q>=1.)continue;
    // A flat-topped block, half buried in the turf, with a tilted top face.
    float slab=1.+dot(d/radius,vec2(r.y-.5,r.x-.5))*.5;
    float h=radius*mix(.35,.75,r.x)*slab*(min(pow(1.-q*q,.3)*1.25,1.)-.3)/.7;
    if(h>top.x)top=vec2(h,r.y);
  }
  return top;
}

float boulderHeight(vec2 xz,float ground,float upness,float fp){
  vec2 stone=boulderField(xz,boulderDensity(xz,ground,upness));
  if(stone.x<=0.)return 0.;
  // Facets and cracks on the stone surface.
  float facets=detailNoise(xz,.0045,.67,fp).g;
  return stone.x*(.8+.4*facets);
}

/** Position within the rock bed (fract) for the ground height: beds are tilted and warped. */
float bedCoordinate(vec2 xz,float ground){
  float warp=planarNoise(xz,.8,.9,0.).r;
  // Beds follow the height smoothed over several texels (the heightmap's second mip, cubic): the raw height holds
  // texel-scale ripple that an 11 m sawtooth turns into regular bricks with a joint at every texel.
  float bed=cubicSampleLod(heightTex,xz/tileSize,BED_MIP).r;
  return (bed+dot(xz,vec2(.11,-.06))+(warp-.5)*.05)/STRATA_KM;
}

/**
 * How far one bed weathers back (0 to 1). Beds differ: some are hard and stand out as a ledge, most barely mark the
 * face, and a ledge fades out along its length where the rock changes, so no two beds repeat and the face does not
 * read as a staircase of equal steps.
 */
float bedResistance(vec2 xz,float bed){
  vec3 r=hashCell(ivec3(int(bed),7,3),5u);
  float along=detailNoise(xz,.19,fract(r.y*7.3)*.9+.05,0.).g;
  return smoothstep(.25,.85,r.x*.55+along*.7-.12);
}

/**
 * Steep rock breaks into ledges along its beds: each bed weathers back to a
 * sloping tread under a short vertical riser.
 */
float rockLedges(vec2 xz,float ground,float upness){
  float steep=1.-smoothstep(.55,.85,upness);
  if(steep<=0.)return 0.;
  float s=bedCoordinate(xz,ground);
  float f=fract(s);
  return (smoothstep(.78,1.,f)-f)*STRATA_KM*.65*steep*bedResistance(xz,floor(s));
}

/** Relief of bare ground below the heightfield texel: outcrops, ledges, hummocks and boulders. */
float groundDetail(vec2 xz,float ground,float upness,float t){
  float h=rockDetail(xz,upness,t)+rockLedges(xz,ground,upness);
  float near=nearFade(t);
  if(near>0.){
    float fp=t*pixelAngle;
    h+=(microRelief(xz,upness,fp)+boulderHeight(xz,ground,upness,fp))*near;
  }
  return h;
}

float detailHeight(vec2 xz,float ground,vec3 nBase,float cover,float t){
  float cFade=canopyFade(t);
  float canopy=(cFade>0.&&cover>=.02)?treeCanopy(vec3(xz.x,ground,xz.y),cover).x:0.;
  if(canopy>0.)canopy*=(1.+(planarNoise(xz,LEAF_CLUMP_KM,.5,0.).r-.5)*.42)*cFade;
  return groundDetail(xz,ground,nBase.y,t)*detailFade(t)+canopy;
}
`;
