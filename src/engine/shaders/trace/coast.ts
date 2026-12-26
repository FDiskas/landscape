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
  float clear;  // distance within which no rock face can stand: safe for a ray to cross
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

/**
 * Height of the land for a point of the bent ramp: a foot of ledges, a steep face, and a brink. Behind the brink the
 * ground follows "slope", which is the ramp without its small bends, or every notch of the shore would raise a hump inland.
 */
float cliffProfile(float u,float slope,float hard,float height){
  if(u<0.){
    // Rock drops off under water. A beach runs out as a shallow shelf before it reaches the depth of the ramp.
    float shelf=mix(.34,1.,smoothstep(5.,34.,-u));
    return u*mix(shelf,1.,hard)-2.6*hard*smoothstep(0.,2.2,-u);
  }
  float foot=mix(.5,1.9,hard);
  // Straight in the middle and rounded at foot and brink: steeper than this, small bumps stretch into columns.
  float up=sat((u-foot)/mix(CLIFF_WIDTH.x,CLIFF_WIDTH.y,hard));
  float climb=mix(up,up*up*(3.-2.*up),.45);
  float rise=mix(u*mix(mix(.45,1.,smoothstep(2.,12.,u)),1.,hard),max(slope,u*.35),smoothstep(3.,11.,u));
  return rise+height*climb*(1.-smoothstep(9.,42.,u));
}

/** Kinds of rock that stand apart from the land: stacks, shore rocks, and blocks that fell from a face. */
const int ROCK_KINDS=3;
/** Width of the cells that hold at most one rock each, least and greatest radius, and height as a share of the radius. */
const vec4 ROCK_KIND[3]=vec4[3](vec4(71.,5.,17.,.95),vec4(21.,1.6,6.5,.60),vec4(6.7,.6,2.7,.85));

/** Distance (m) to the nearest rock of each kind that the search of the neighbouring cells can miss. */
const vec3 ROCK_UNSEEN=vec3(48.,13.,3.5);
/** Least true distance for each metre that the bent, stretched form of a rock reports. */
const float ROCK_CLEARANCE=.28;
/** Least run (m) of the bent ramp for each metre that it rises. */
const float LEAST_RUN=1.1;
/** Rise of the ramp (m) behind which no face stands. */
const float LAST_FACE=16.;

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

/**
 * Raises rocks out of the coast, broken along joints into tilted blocks. "wanted" is the greatest share of cells that
 * hold a rock of each kind near here, 0 where none can stand.
 */
void standRocks(inout Coast c,vec2 metres,vec3 wanted,vec3 bends,vec3 joints,vec3 chips){
  // D3D copies a function to every place that calls it, so all kinds share one loop.
  for(int kind=0;kind<ROCK_KINDS;kind++){
    float share=kind==0?wanted.x:kind==1?wanted.y:wanted.z;
    if(share<=.01)continue;
    c.clear=min(c.clear,ROCK_UNSEEN[kind]);
    vec4 rock=ROCK_KIND[kind];
    vec3 broken=kind==0?bends:kind==1?joints:chips;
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
      c.clear=min(c.clear,max(0.,edge-1.15)*radius*ROCK_CLEARANCE);
      if(edge>2.6)continue;
      if(kind<2){
        vec2 there=rocksWanted((cell+.12+.76*r.xy)*rock.x*.001-waveOffset-COAST_SEAT);
        if(r.z>=(kind==0?there.x:there.y))continue;
      }
      // Where fallen blocks end, the last ones lie sunk. Cut off at the limit, they would stand as half a block.
      float height=radius*rock.w*mix(.55,1.35,s.z);
      float sunk=kind<2?0.:1.-smoothstep(0.,.14,share-r.z);
      float top=height*(.74+.55*dot(d/radius,vec2(s.x-.5,s.z-.5))+.30*(broken.y-.48));
      float side=height*(1.-edge)*1.75;
      // The head is worn round where its sides meet.
      float worn=sat(.5+.5*(top-side)/(.30*height));
      c.ground=max(c.ground,mix(top,side,worn)-.30*height*worn*(1.-worn)*step(edge,1.)-1.5*height*sunk);
      // Its reach ends softly, or the foam round it would be cut off along a line.
      c.reach=min(c.reach,(edge-1.+.86*sunk)*radius/max(.001,1.-smoothstep(1.3,2.6,edge)));
    }
  }
}

/** The coast at a place whose plain heightfield has this bed and water level (km). "fp" is the pixel's footprint (km). */
Coast coastAt(vec2 xz,vec2 bed,float fp){
  float ramp=(bed.x-bed.y)*1000.;
  Coast c=Coast(coastShare(xz,bed),ramp,ramp,-ramp*SHORE_RUN,0.,1e3);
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
  float notches=bays+((crag.g-.48)*2.3+(crag.b-.48)*.8)*mix(.35,1.,c.hard)*edged;
  float slope=ramp+(form.g-.47)*30.*c.share;
  c.inland=max(ramp+(points+notches)*c.share,(ramp-INMOST_COVE)*.7);
  float height=mix(CLIFF_HEIGHT.x,CLIFF_HEIGHT.y,c.hard)*(.66+.66*form.b);
  // An islet has the sea on every side, which wears it lower than the land.
  height*=mix(.30,1.,smoothstep(-9.,1.,ramp+(bite.b-.48)*8.));
  float rough=cliffProfile(c.inland,slope,c.hard,height);
  // Hard beds stand out as ledges and soft ones weather back. The beds dip, so no ledge runs level.
  float dip=dot(q,vec2(38.,-61.))+(bite.a-.48)*16.+(crag.g-.48)*5.;
  float beds=(rough+dip)/5.2;
  // One bed is hard here and crumbles further along, so no two ledges are alike and none runs on for long.
  float resists=smoothstep(.36,.66,crag.a*.4+bite.b*.6+.34*(hashCell(ivec3(int(floor(beds)),7,41),659u).x-.5));
  float ledge=(smoothstep(.0,.22,fract(beds))-fract(beds)-.39)*resists;
  // Noise that knows no height would run down a face in columns, like a curtain.
  vec4 broken=solidNoise(vec3(q.x,rough*.0016,q.y),.031,fp);
  float torn=(broken.g-.48)*2.3+(broken.b-.48)*.95+(broken.a-.48)*.34;
  float weathered=c.inland+(ledge*1.25*c.hard+torn*mix(.4,1.,c.hard))*smoothstep(.1,1.6,c.inland)*(1.-smoothstep(7.,16.,c.inland));
  // On a sheer brink every small bump would stand up as a needle. The sea breaks those down to the broad form of the land,
  // and leaves the low ledges and shelves.
  float worn=max(max(ramp+(points+bays)*c.share,(ramp-INMOST_COVE)*.7),LOW_LEDGE)+BUTTRESS_REACH;
  c.ground=cliffProfile(min(weathered,worn),slope,c.hard,height);
  // Broken ground at the foot of a face and on the shelf before it.
  float lowRock=c.hard*(1.-smoothstep(4.,16.,abs(c.inland)));
  c.ground+=((crag.b-.48)*2.4+(crag.a-.48)*1.5)*lowRock;
  c.reach=-c.inland*SHORE_RUN;
  c.clear=LEAST_RUN*max(max(-c.inland,c.inland-LAST_FACE),0.);
  vec2 metres=q*1000.;
  float offshore=-(ramp+(points+bays)*c.share);
  vec3 wanted=vec3(
    offshore>-14.&&offshore<46.?.62:0.,
    offshore>-9.&&offshore<20.?.78:0.,
    fp<.003?(.24+.62*c.hard)*smoothstep(-2.8,-.6,c.inland)*(1.-smoothstep(1.8,3.6,c.inland)):0.);
  standRocks(c,metres,wanted,vec3(bite.b,bite.a,bite.a*.5+crag.g*.5),vec3(crag.g,crag.b,crag.a*.5+crag.g*.5),broken.gba);
  c.ground=mix(ramp,c.ground,smoothstep(0.,.35,c.share));
  return c;
}
`;
