/**
 * The sea coast between the texels of the heightfield, which only holds a ramp there. One function gives the height of
 * the rock, how far the edge of the land is, and how hard the rock is. The march, the waves, the depth of the water,
 * the foam and the plants all read it, so they agree on where the shore runs. Lengths are in metres here.
 */
export const COAST = /* glsl */ `
struct Coast{
  float share;  // how far the coast shapes this place, 0 inland and out at sea
  float ground; // height of rock, sand or sea floor above the sea
  float inland; // height of the plain ramp here, bent into headlands and coves: 0 at the shore, below 0 at sea
  float reach;  // distance from the nearest dry rock or sand, below 0 on land
  float hard;   // 0 in a cove with a beach, 1 on a headland of solid rock
  float platform; // 0 where a cliff drops into the sea, 1 behind a broad shelf with fallen stones
  float clear;  // distance within which no rock face can stand: safe for a ray to cross
  float sediment; // 0 on bare rock of the sea floor, 1 on sand and gravel that lie in its low ground
};

/** Height above and depth below the sea within which waves and spray have shaped the land. */
const float COAST_BAND=46.;
/** Distance (km) up to which the coast is drawn in full, and where it has faded into the plain heightfield. */
const vec2 COAST_RANGE=vec2(7.,10.);
/** Half the span (km) over which the slope of a cliff is measured close up. */
const float LEAST_COAST_FORM_KM=.00022;
/** Which part of the noise lies at the middle of a patch (km). */
const vec2 COAST_SEAT=vec2(.18,2.);
/** The ramp height (m) behind which no cove reaches: noise alone would leave pools of sea inland. */
const float INMOST_COVE=11.;
/** Mean run of the plain ramp for each metre that it rises. */
const float SHORE_RUN=4.3;
/** No coast at all: the open sea, or land far from it. */
Coast noCoast(float ramp){return Coast(0.,ramp,ramp,-ramp*SHORE_RUN,0.,0.,1e3,0.);}
/** Height of a cliff above the ramp, in a cove and on a headland. */
const vec2 CLIFF_HEIGHT=vec2(1.5,17.);
/** Height (km) above the ramp that no cliff or stack passes. */
const float HIGHEST_COAST_FORM_KM=.046;
/** How far (metres of ramp) a ledge or buttress stands out from the broad form of a cliff. */
const float BUTTRESS_REACH=.35;
/** Rise of the ramp (m) below which ledges stand as the rock left them. */
const float LOW_LEDGE=1.3;
/** Rise of the ramp over which a cliff climbs from foot to brink, in a cove and on a headland. */
const vec2 CLIFF_WIDTH=vec2(11.,3.5);
/** Rise of the ramp (m) up to the foot of a cliff that drops straight into the sea, in a cove and on a headland. */
const vec2 CLIFF_FOOT=vec2(1.9,.9);
/** How much further back (m of ramp) the foot stands behind a broad platform of rock, and height (m) of the stones piled on it. */
const float PLATFORM_DEPTH=4.6,TALUS_HEIGHT=5.2;
/** Depth (m of ramp) out to which waves have cut a platform into the rock, in a cove and on a headland, and how much of the ramp's fall it keeps. */
const vec2 CUT_PLATFORM=vec2(6.5,4.);
const float PLATFORM_FALL=.24;
/** How many times deeper than its platform the sea floor meets the ramp again. */
const float PLATFORM_RUNOUT=6.;
/** Height (m) to which sand fills the low ground of the sea floor, over the mean of the rock: in a cove and off a headland. */
const vec2 SAND_FILL=vec2(.50,-1.35);
/** Thickness (m) of the thick beds and of the thin ones between them. */
const vec2 BED_METRES=vec2(5.6,1.55);
/** Fall of the beds (m per km), so that no ledge runs level. */
const vec2 BED_DIP=vec2(118.,-196.);

/** Height (m) of a point within the tilted, bent beds. The ledges and the bands of the rock both read it. */
float bedLevel(vec2 q,float metres,vec4 bite){return metres+dot(q,BED_DIP)+(bite.g-.48)*7.+(bite.b-.48)*1.6;}

/** The broad form of the coast at a place: hard and weak rock over hundreds of metres. */
vec4 coastForm(vec2 xz,float fp){return detailNoise(xz+waveOffset+COAST_SEAT,.94,.31,fp);}
/** How far (metres of ramp) that form pushes the land out into points, or lets the sea into coves. */
float coastPoints(vec4 form){return (form.g-.47)*74.+(form.b-.48)*21.;}

float coastShare(vec2 xz,vec2 bed){
  float rise=abs(bed.x-bed.y)*1000.;
  if(isOcean<.5||rise>COAST_BAND||abs(bed.y-waterLevel)>.0006)return 0.;
  float atSea=1.-smoothstep(.0002,.0006,abs(bed.y-waterLevel));
  float river=textureLod(flowTex,xz/tileSize,0.).z;
  return atSea*(1.-smoothstep(.5*COAST_BAND,COAST_BAND,rise))*(1.-smoothstep(.04,.35,river));
}

/** What shapes a cliff at a place. */
struct Cliff{
  float slope;    // the ramp without its small bends (m): the ground behind the brink follows it
  float hard;     // 0 weak rock, 1 hard rock
  float height;   // m above the ramp
  float platform; // 0 where the face drops into the sea, 1 behind a broad shelf of rock and fallen stones
  float bench;    // how far a ledge halfway up breaks the face
};

/** Rise of the ramp at the foot of a cliff. */
float cliffFoot(Cliff cliff){return mix(CLIFF_FOOT.x,CLIFF_FOOT.y,cliff.hard)+PLATFORM_DEPTH*cliff.platform;}

/**
 * Height of the land for a point of the bent ramp: a platform cut by the waves, a slope of fallen stones, a steep face,
 * and a brink. Behind it the small bends of the shore no longer count, or every notch would raise a hump inland.
 */
float cliffProfile(float u,Cliff cliff){
  float hard=cliff.hard;
  if(u<0.){
    // No coast drops away at its foot. The waves have cut a platform into it, and only past that the floor goes down. Where
    // the ramp itself is a wall, as in a fjord, all of this lies within a few metres.
    float cut=mix(CUT_PLATFORM.x,CUT_PLATFORM.y,hard)*(.75+.5*cliff.platform);
    return u*mix(PLATFORM_FALL,1.,smoothstep(cut,cut*PLATFORM_RUNOUT,-u));
  }
  float foot=cliffFoot(cliff);
  // Straight in the middle and rounded at foot and brink: steeper than this, small bumps stretch into columns.
  float up=sat((u-foot)/mix(CLIFF_WIDTH.x,CLIFF_WIDTH.y,hard));
  float climb=mix(up,up*up*(3.-2.*up),.45);
  climb=mix(climb,.52*smoothstep(0.,.40,up)+.48*smoothstep(.56,1.,up),cliff.bench);
  float gentle=mix(.45,.62,hard)*mix(1.,.55,cliff.platform);
  float rise=mix(u*mix(gentle,1.,smoothstep(foot,foot+9.,u)),max(cliff.slope,u*.35),smoothstep(foot+2.,foot+10.,u));
  float talus=TALUS_HEIGHT*cliff.platform*smoothstep(foot-2.7,foot+.3,u)*(1.-smoothstep(foot+1.,foot+9.,u));
  return rise+talus+cliff.height*climb*(1.-smoothstep(foot+8.,foot+40.,u));
}

/** Kinds of rock that stand apart from the land: stacks, shore rocks, blocks that fell from a face, and boulders of the sea floor. */
const int ROCK_KINDS=4;
/** Width of the cells that hold at most one rock each, least and greatest radius, and height as a share of the radius. */
const vec4 ROCK_KIND[4]=vec4[4](vec4(71.,5.,17.,.95),vec4(21.,1.6,6.5,.60),vec4(6.7,.6,2.7,.85),vec4(13.,1.5,4.6,.62));

/** Distance (m) to the nearest rock of each kind that the search of the neighbouring cells can miss. */
const vec4 ROCK_UNSEEN=vec4(48.,13.,3.5,7.);
/** Least true distance for each metre that the bent, stretched form of a rock reports. */
const float ROCK_CLEARANCE=.28;
/** Least run (m) of the bent ramp for each metre that it rises. */
const float LEAST_RUN=.85;
/** Rise of the ramp (m) behind which no face stands. */
const float LAST_FACE=20.;

/** Bays and points tens of metres wide, in metres of ramp. */
float coastBays(vec4 bite){return (bite.g-.48)*22.+(bite.b-.48)*11.;}
/** How far notches still shape the land: they belong to its edge, and further in they would only raise humps. */
float coastEdge(float bent){return 1.-smoothstep(5.,17.,bent);}

/**
 * Share of cells that hold a stack (x) and a shore rock (y), at the middle of a rock. Asked at every point of it instead,
 * the answer would change across the rock and cut it apart.
 */
vec2 rocksWanted(vec2 xz){
  vec2 bed=textureLod(heightTex,xz/tileSize,0.).rg;
  float share=coastShare(xz,bed);
  if(share<=0.)return vec2(0.);
  vec4 form=coastForm(xz,0.);
  vec4 bite=detailNoise(xz+waveOffset+COAST_SEAT,.23,.57,0.);
  float bent=(bed.x-bed.y)*1000.+coastPoints(form)*share;
  float offshore=-bent-coastBays(bite)*coastEdge(bent)*share;
  float cluster=smoothstep(.40,.60,form.b*.55+bite.g*.45);
  return vec2(
    .62*cluster*smoothstep(.35,.75,share)*smoothstep(3.,6.,offshore)*(1.-smoothstep(17.,27.,offshore)),
    (.16+.62*cluster)*smoothstep(-1.6,.6,offshore)*(1.-smoothstep(4.,11.,offshore)));
}

/** Greatest height of a rock as a share of the greatest radius and flatness of its kind. */
const float HIGHEST_ROCK=1.55;
/** Height (m) of a rock's head from which the sea foams round it. The worn sides of a lower one lie under water. */
const float DRY_HEAD=1.1;
/** Distance (m) by which the edge of dry land draws away for each metre that a rock lacks to that. */
const float AWASH_RUN=20.;
/** Clearance (m) over the highest rock from which a ray need not look for the rocks below it. */
const float OVER_ROCKS=1.5;
/**
 * Height (m) over the sea of the ray that asks coastAt. Rocks that it passes far above only limit its stride, and the
 * search for them is most of the cost of a coast. Whoever asks for the ground itself leaves it below everything.
 */
const float NO_RAY=-1e4;
float rayOverSea=NO_RAY;

/** Whether coastAt is asked for the floor under the water. Rays above it have no use for the stones that lie down there. */
bool underWater=false;

/**
 * Raises rocks out of the coast, broken along joints into tilted blocks. "wanted" is the greatest share of cells that
 * hold a rock of each kind near here, 0 where none can stand.
 */
void standRocks(inout Coast c,vec2 metres,vec4 wanted,vec3 bends,vec3 joints,vec3 chips){
  // D3D copies a function to every place that calls it, so all kinds share one loop.
  // Fallen blocks and boulders lie on the ground there, above the water or below it. The others are measured from the sea.
  float bed=c.ground;
  for(int kind=0;kind<ROCK_KINDS;kind++){
    float share=wanted[kind];
    if(share<=.01)continue;
    vec4 rock=ROCK_KIND[kind];
    // What stays under water stands in no ray's way above it.
    bool drowned=kind>1&&bed+rock.z*rock.w*1.7<0.;
    if(drowned&&!underWater)continue;
    float over=rayOverSea-(kind<2?0.:bed)-rock.z*rock.w*HIGHEST_ROCK;
    if(over>OVER_ROCKS){c.clear=min(c.clear,over);continue;}
    if(!drowned)c.clear=min(c.clear,ROCK_UNSEEN[kind]);
    vec3 broken=kind==0?bends:kind==2?chips:joints;
    vec2 home=floor(metres/rock.x);
    for(int k=0;k<9;k++){
      vec2 cell=home+vec2(k%3-1,k/3-1);
      vec3 r=hashCell(ivec3(ivec2(cell),31+kind),601u);
      if(r.z>share)continue;
      vec3 s=hashCell(ivec3(ivec2(cell),37+kind),613u);
      float radius=mix(rock.y,rock.z,s.x*s.x);
      vec2 d=metres-(cell+.12+.76*r.xy)*rock.x+(broken.xy-.48)*radius*(kind==0?1.9:1.3);
      float turn=s.y*TAU,co=cos(turn),si=sin(turn);
      d=vec2(co*d.x+si*d.y,(co*d.y-si*d.x)*mix(1.,1.75,s.z));
      // Flat sides along the joints, rounded a little by the waves.
      float block=max(max(abs(d.x)*.88,abs(d.y)),abs(d.x*.62+d.y*.71));
      float edge=mix(block,length(d),.35)/radius+(broken.z-.48)*.42;
      if(!drowned)c.clear=min(c.clear,max(0.,edge-1.15)*radius*ROCK_CLEARANCE);
      if(edge>2.6)continue;
      if(kind<2){
        vec2 there=rocksWanted((cell+.12+.76*r.xy)*rock.x*.001-waveOffset-COAST_SEAT);
        if(r.z>=(kind==0?there.x:there.y))continue;
      }
      // Where fallen blocks end, the last ones lie sunk. Cut off at the limit, they would stand as half a block.
      float height=radius*rock.w*mix(.55,1.35,s.z);
      float sunk=kind<2?0.:1.-smoothstep(0.,.14,share-r.z);
      float top=height*(.74+.55*dot(d/radius,vec2(s.x-.5,s.z-.5))+.30*(broken.y-.48));
      // Below the water the foot of a stack spreads, and runs down to the sea floor before its reach ends.
      float side=height*(1.-edge)*1.75-24.*smoothstep(1.9,2.6,edge);
      // The head is worn round where its sides meet.
      float worn=sat(.5+.5*(top-side)/(.30*height));
      float stands=(kind<2?0.:bed)+mix(top,side,worn)-.30*height*worn*(1.-worn)*step(edge,1.)-1.5*height*sunk;
      c.ground=max(c.ground,stands);
      // Only a rock that breaks the surface has an edge of dry land. The floor under it slopes, so this may not switch
      // within one rock: the sea would paint a part of it white.
      float awash=max(DRY_HEAD-((kind<2?0.:bed)+top-1.5*height*sunk),0.);
      // Its reach ends softly, or the foam round it would be cut off along a line.
      c.reach=min(c.reach,(edge-1.+.86*sunk)*radius/max(.001,1.-smoothstep(1.3,2.6,edge))+AWASH_RUN*awash);
    }
  }
}

/** The coast at a place whose plain heightfield has this bed and water level (km). "fp" is the pixel's footprint (km). */
Coast coastAt(vec2 xz,vec2 bed,float fp){
  float ramp=(bed.x-bed.y)*1000.;
  Coast c=noCoast(ramp);
  c.share=coastShare(xz,bed);
  if(c.share<=0.)return c;
  vec2 q=xz+waveOffset+COAST_SEAT;
  vec4 form=coastForm(xz,fp);
  vec4 bite=detailNoise(q,.23,.57,fp);
  vec4 crag=detailNoise(q,.052,.83,fp);
  // What resists the sea is left standing out in it, and stands high. Weak rock wears back into coves.
  float strength=form.g*.72+form.b*.28;
  c.hard=smoothstep(.37,.53,strength+.14*(bite.g-.48));
  float points=coastPoints(form);
  float edged=coastEdge(ramp+points);
  float bays=coastBays(bite)*edged;
  // Along faults the sea has cut clefts into the land.
  float cleft=(1.-smoothstep(.0,.085,abs(bite.b-.47)))*smoothstep(.40,.56,form.b*.4+bite.g*.6);
  float notches=bays+((crag.g-.48)*2.3+(crag.b-.48)*.8)*mix(.35,1.,c.hard)*edged-4.4*cleft*edged*c.hard*(1.-smoothstep(5.,10.,ramp+points+bays));
  float slope=ramp+(form.g-.47)*30.*c.share;
  c.inland=max(ramp+(points+notches)*c.share,(ramp-INMOST_COVE)*.7);
  float height=mix(CLIFF_HEIGHT.x,CLIFF_HEIGHT.y,c.hard)*(.66+.66*form.b);
  // An islet has the sea on every side, which wears it lower than the land.
  height*=mix(.30,1.,smoothstep(-9.,1.,ramp+(bite.b-.48)*8.));
  // Headlands take the waves head on and keep no stones. Platforms and stones gather in between.
  c.platform=c.share*smoothstep(.40,.60,bite.a*.35+form.a*.65-.10*smoothstep(4.,12.,points));
  Cliff cliff=Cliff(slope,c.hard,height,c.platform,.75*smoothstep(.44,.60,form.a*.5+bite.g*.5));
  float rough=cliffProfile(c.inland,cliff);
  float beds=bedLevel(q,rough,bite)/BED_METRES.x;
  // One bed is hard here and crumbles further along, so no two ledges are alike and none runs on for long.
  float resists=smoothstep(.36,.66,crag.a*.4+bite.b*.6+.34*(hashCell(ivec3(int(floor(beds)),7,41),659u).x-.5));
  float ledge=(smoothstep(.0,.22,fract(beds))-fract(beds)-.39)*resists;
  float thin=fract(beds*BED_METRES.x/BED_METRES.y+crag.b*1.3);
  ledge+=.30*(smoothstep(.0,.30,thin)-thin-.35)*smoothstep(.40,.62,crag.g*.5+bite.a*.5);
  // Noise that knows no height would run down a face in columns, like a curtain.
  vec4 broken=solidNoise(vec3(q.x,rough*.0016,q.y),.031,fp);
  float torn=(broken.g-.48)*1.9+(broken.b-.48)*.95+(broken.a-.48)*.34;
  // Rain cuts narrow gullies into the weak rock of a cove, one beside the other but none like the next.
  float flutes=(sat(abs(mix(crag.a,broken.b,.55)-.47)*5.)-.55)*(1.-c.hard)*1.1;
  float foot=cliffFoot(cliff);
  float onFace=smoothstep(.1,1.6,c.inland)*(1.-smoothstep(foot+1.6,foot+6.5,c.inland));
  float weathered=c.inland+(ledge*1.45*mix(.45,1.,c.hard)+flutes+torn*mix(.4,1.,c.hard))*onFace;
  // On a sheer brink every small bump would stand up as a needle. The sea breaks those down to the broad form of the land,
  // and leaves the low ledges and shelves.
  float worn=max(max(ramp+(points+bays)*c.share,(ramp-INMOST_COVE)*.7),LOW_LEDGE)+BUTTRESS_REACH;
  c.ground=cliffProfile(min(weathered,worn),cliff);
  float seaward=max(-c.inland,0.);
  // Reefs and channels cross the sea floor, so its depth does not grow in even bands from the shore.
  float floorRelief=(bite.g-.48)*15.+(form.b-.48)*26.+(crag.g-.48)*3.;
  c.ground=mix(c.ground,min(c.ground+floorRelief,min(c.ground*.45,-1.8)),smoothstep(2.5,12.,seaward));
  // Broken ground at the foot of a face, on the shelf before it and on down: the same beds, stepped by the waves.
  float lowRock=c.inland<0.?mix(max(c.hard,c.platform),1.,smoothstep(.5,4.,seaward))*(1.-.6*smoothstep(18.,46.,seaward))
    :max(c.hard,c.platform)*(1.-smoothstep(4.,16.,c.inland));
  float relief=(crag.b-.48)*2.4+(crag.a-.48)*1.5+(broken.a-.48)*1.1*c.platform;
  // Water wears the fine points off and leaves broad backs with channels between them.
  float drowned=smoothstep(0.,1.6,seaward);
  relief=mix(relief,(crag.g-.48)*4.6+(bite.b-.48)*3.6+(crag.b-.48)*1.15+(broken.g-.48)*.75+(broken.b-.48)*.30,drowned);
  float steps=ledge*.55*smoothstep(.3,3.,seaward)*smoothstep(.40,.60,crag.g*.4+form.a*.6);
  float bare=c.ground+(relief*mix(1.,1.35,smoothstep(1.,9.,seaward))+steps)*lowRock;
  // Sand and gravel fill the low ground level by level: whole coves where the sea is weak, only pockets off a headland.
  float fill=mix(SAND_FILL.x,SAND_FILL.y,c.hard)+(bite.a-.48)*3.2+(crag.r-.79)*.8;
  float sand=min(c.ground+fill,c.ground*.45-.05);
  float laid=smoothstep(.05,.9,seaward);
  c.sediment=smoothstep(-.16,.26,sand-bare)*laid;
  c.ground=mix(bare,max(bare,sand),laid);
  c.reach=-c.inland*SHORE_RUN;
  c.clear=LEAST_RUN*max(max(-c.inland,c.inland-LAST_FACE),0.);
  vec2 metres=q*1000.;
  float offshore=-(ramp+(points+bays)*c.share);
  float cluster=smoothstep(.36,.60,bite.g*.4+crag.g*.6);
  vec4 wanted=vec4(
    offshore>-14.&&offshore<46.?.62:0.,
    offshore>-9.&&offshore<20.?.78:0.,
    fp<.003?(.20+.34*c.hard+.42*c.platform)*(.45+1.1*crag.g)*smoothstep(-24.,-5.,c.inland)*mix(.25+.75*cluster,1.,smoothstep(-5.,-.6,c.inland))*(1.-smoothstep(foot-.3,foot+1.4,c.inland)):0.,
    fp<.004?(.10+.62*cluster)*(1.-.55*c.sediment)*smoothstep(.6,2.6,seaward)*(1.-smoothstep(24.,44.,seaward)):0.);
  float laidTo=c.ground;
  standRocks(c,metres,wanted,vec3(bite.b,bite.a,bite.a*.5+crag.g*.5),vec3(crag.g,crag.b,crag.a*.5+crag.g*.5),broken.gba);
  c.sediment*=1.-smoothstep(.02,.42,c.ground-laidTo);
  c.ground=mix(ramp,c.ground,smoothstep(0.,.35,c.share));
  return c;
}
`;
