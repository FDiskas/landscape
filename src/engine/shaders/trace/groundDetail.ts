/** Relief finer than the heightfield: outcrops, boulders, rock beds and ledges. */
export const GROUND_DETAIL = /* glsl */ `
/** Outcrops and knolls below the heightfield's 47 m texel, strongest on steep ground. */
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

/** Share of cells with a boulder below which the ground has none. */
const float LEAST_BOULDERS=.01;

/** Share of ground cells that hold a boulder: stony slopes, alpine moraine/scree, and rocky banks, never flat lowland lawns. */
float boulderDensity(vec2 xz,float ground,float upness){
  float steep=1.-smoothstep(.66,.84,upness);
  float alpine=smoothstep(treeLine-.15,treeLine+.1,ground);
  float bank=ground-waterAt(xz);
  float rockyBank=(1.-smoothstep(.002,.009,abs(bank)))*(.6+.4*(1.-upness));
  float geology=sat(steep*.55+alpine*.30+rockyBank*.9);
  if(geology<=.02)return 0.;
  float patches=detailNoise(xz,.38,.83,0.).g;
  float dry=smoothstep(-.003,-.00015,bank);
  float stony=sat(geology*smoothstep(.42,.82,patches))*dry*(1.-smoothstep(snowLine-.05,snowLine+.1,ground));
  // The woods are the costly part, and could only take from what is left.
  if(stony<LEAST_BOULDERS)return 0.;
  return stony*(1.-forestDensity(xz,ground,upness));
}

/** Height above the ground of the tallest boulder (x) and its random tone (y). */
vec2 boulderField(vec2 xz,float density){
  if(density<LEAST_BOULDERS)return vec2(0);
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

// Jointed bedrock partitions the head loss into ledges and pools.
// The drop follows the hydraulic elevation, with a ragged crest line.
float ledgePhase(vec2 xz,float head){
  vec4 rock=detailNoise(xz,.48,.28,0.);
  float fault=(rock.g-.48)+.37*(rock.b-.48);
  float seam=detailNoise(xz,.193,.71,0.).g-.48;
  return fract(head*.247+.13*sin(head*.57)+1.39*fault+.38*seam);
}

/** Depth and height (km) around the water within which a torrent piles up rock. */
const float CHANNEL_REACH=.008;
// Exposed talus partitions shallow mountain water into chutes and pools.
// The march, the standing waves and the upstream foam probes share this bed.
float channelRock(vec2 xz,float ground,float fp){
  float stage=waterAt(xz);
  float bank=ground-stage;
  if(abs(bank)>CHANNEL_REACH)return 0.;
  vec3 flow=textureLod(flowTex,xz/tileSize,0.).xyz;
  float head=(stage-waterLevel)*1000.;
  float torrent=flow.z*smoothstep(2.4,6.6,length(flow.xy))*currentRapids*smoothstep(.04,1.3,head);
  if(torrent<.015)return 0.;
  vec4 rubble=detailNoise(xz,.093,.37,fp);
  vec2 q=xz+.0025*(rubble.ba-.48);
  float pile=detailNoise(q,.154,.84,fp).b;
  float facets=detailNoise(q,.027,.32,fp).b;
  float slab=smoothstep(.43,.88,.6*pile+.22*rubble.a+.18*facets);
  // Tilted, jointed rock fragments. The stream can separate either
  // side of the block, then meet again behind the downstream face.
  vec2 cell=(q+.0045*(rubble.gb-.48))/.014;
  vec3 block=hashCell(ivec3(floor(cell),21),91u);
  vec2 offset=fract(cell)-.5-(block.xy-.5)*.23;
  float angle=block.z*TAU;
  vec2 local=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*offset;
  float edge=max(max(abs(local.x)*.83,abs(local.y)*1.26),abs(local.x+.6*local.y));
  float radius=.074+.211*block.x;
  float ledge=(1.-smoothstep(radius*.55,radius,edge+.041*(facets-.49)))
             *smoothstep(.48,.89,block.z)*(.55+block.x*.37+.7*local.y);
  ledge+=smoothstep(.63,.86,rubble.g)*.38;
  float ridge=1.-smoothstep(.04,.31,abs(ledgePhase(xz,head)-.54));
  float cluster=smoothstep(.36,.72,detailNoise(q,.47,.86,fp).b+.36*ridge);
  float relief=.0064*slab+.0048*ledge+.0011*(facets-.42);
  return relief*mix(.24,1.33,cluster)*torrent*(1.-smoothstep(.004,CHANNEL_REACH,abs(bank)));
}

float stoneHeight(vec2 xz,float ground,float upness,float fp){
  vec2 stone=boulderField(xz,boulderDensity(xz,ground,upness));
  if(stone.x<=0.)return 0.;
  // Facets and cracks on the stone surface.
  float facets=detailNoise(xz,.0045,.67,fp).g;
  return stone.x*(.8+.4*facets);
}

float boulderHeight(vec2 xz,float ground,float upness,float fp){
  return channelRock(xz,ground,fp)+stoneHeight(xz,ground,upness,fp);
}

/** Position within the rock bed (fract) for the ground height: beds are tilted and warped. */
float bedCoordinate(vec2 xz,float ground){
  float warp=detailNoise(xz,.53,.9,0.).g;
  // Beds follow the height smoothed over several texels (the heightmap's second mip, cubic): the raw height holds
  // texel-scale ripple that an 11 m sawtooth turns into regular bricks with a joint at every texel.
  float bed=cubicSampleLod(heightTex,xz/tileSize,BED_MIP).r;
  return (bed+dot(xz,vec2(.11,-.06))+(warp-.48)*.092)/STRATA_KM;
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
  return (smoothstep(.78,1.,f)-f)*STRATA_KM*.11*steep*bedResistance(xz,floor(s));
}

/** Relief of bare ground below the heightfield texel, but for what only a walker sees: outcrops, ledges and bars. */
float outcropRelief(vec2 xz,float ground,float upness,float t){
  float h=rockDetail(xz,upness,t)+rockLedges(xz,ground,upness);
  // Sediment fills hollows in the underlying rock. An alluvial bar
  // inherits the coarse channel slope and only a little of its relief.
  float bank=ground-waterAt(xz);
  float fill=smoothstep(.18,.95,dischargeScale*suspendedLoad)*smoothstep(.88,.996,upness);
  float bed=fill*(1.-smoothstep(.002,.009,abs(bank)));
  h*=1.-.81*bed;
  if(abs(bank)<.004&&fill>.01){
    vec4 bankSoil=detailNoise(xz,.27,.39,t*pixelAngle);
    vec4 cobble=detailNoise(xz,.067,.75,t*pixelAngle);
    float bar=((bankSoil.b-.48)*.0028+(cobble.g-.48)*.0011)*(1.-isOcean*.68);
    h+=fill*bar*(1.-smoothstep(.0003,.004,abs(bank)));
  }
  if(t<1.9)h+=channelRock(xz,ground,t*pixelAngle)*(1.-smoothstep(.95,1.9,t));
  return h;
}

/** Stones, tussocks and clods close to the camera. */
float walkersRelief(vec2 xz,float ground,float upness,float t){
  float near=nearFade(t);
  if(near<=0.)return 0.;
  float fp=t*pixelAngle;
  return (microRelief(xz,upness,fp)+stoneHeight(xz,ground,upness,fp))*near;
}

/** No relief stands higher (km) than this above the filtered ground: a wall with its outcrops and gullies. */
const float HIGHEST_RELIEF=.018;
/** Most (km) that outcrops add, on flat ground and more on a wall, and the gullies of a slope, stones and clods, and bars. */
const vec2 HIGHEST_OUTCROP=vec2(.0025,.0057);
const float HIGHEST_GULLY_RIB=.0135,HIGHEST_STONE=.0051,HIGHEST_BAR=.003;

/** How high (km) the relief can stand here above the filtered ground: rays that pass over it need not look at it. */
float reliefReach(vec3 normal,float rise,float t){
  float reach=HIGHEST_OUTCROP.x+HIGHEST_OUTCROP.y*(1.-smoothstep(.72,.95,normal.y));
  reach+=HIGHEST_GULLY_RIB*smoothstep(.16,.75,length(normal.xz)/max(normal.y,.2));
  reach+=HIGHEST_STONE*nearFade(t);
  if(abs(rise)<CHANNEL_REACH)reach+=currentRapids>0.?HIGHEST_RELIEF:HIGHEST_BAR;
  return min(reach,HIGHEST_RELIEF);
}

float detailHeight(vec2 xz,float ground,vec3 nBase,float t){
  return (outcropRelief(xz,ground,nBase.y,t)+walkersRelief(xz,ground,nBase.y,t))*detailFade(t);
}
`;
