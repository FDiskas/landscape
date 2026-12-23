/**
 * Where the low and towering clouds are (Cumulus, Stratocumulus, Stratus, Nimbostratus, Cumulonimbus).
 * Noise cut at the coverage places the cells of each kind on a map. A cell stands on its condensation level and grows
 * as high as it is wide. Billows then push its surface out. The camera, the sun, the shadow map and the view
 * from space all read this one field, so a cloud keeps its place and shape at every distance.
 */
export const CLOUD_FIELD = /* glsl */ `
// ---------------------------------------------------------------- cloud field
const float CELL_MEAN=.481;
/** Weights of the octaves that place the cells, and the spread of their sum, for large cells and for small ones. */
const vec3 LARGE_CELLS=vec3(.76,.18,.06),SMALL_CELLS=vec3(.22,.48,.30);
const float LARGE_SPREAD=.103,SMALL_SPREAD=.088;
/** A cloud needs a cell and a group. Cells alone would stand at even distances from here to the horizon. */
const float BANK_SHARE=.72,CELL_SHARE=.69;
/** Above the first value a cell levels off, and never passes the sum of both. */
const vec2 CELL_TOP=vec2(.35,1.25);
/** Most that a cell adds to the field: where even that stays under the threshold, nothing has to be read. */
const float CELL_PEAK=1.6;
/** How far (km) such an empty place reaches at least, and how much further for each unit under the threshold. */
const vec2 EMPTY_REACH_KM=vec2(.35,2.8);
/** An anvil spreads to where the field is this far under the threshold. */
const float ANVIL_SPREAD=.95;
/** A storm cell already has a base where the field is this far under the threshold. */
const float TOWER_FOOT=.70;
const float CLOUD_OUTSIDE=-1e3;
/**
 * Field that a cumulus needs to reach height h: x*h+y*h*h. The first part keeps small clouds low, as wide as they
 * are high, where a dome alone would stretch them into eggs. The second rounds the crowns of the large ones.
 */
const vec2 CLOUD_DOME=vec2(1.2,3.2);
/**
 * How fast the plan of a cloud changes as it rises (km per km). At 0 the clouds are straight columns. More than a
 * little lifts whole cumuli off their base: the field then rises over the threshold high up, with nothing below.
 * A deck has no such base to lose, and the twist closes the narrow gaps between its cells.
 */
const float CLOUD_TWIST=.2,DECK_TWIST=.55;
/** Least width of an edge, in footprints. A view step is about ten of them. */
const float CLOUD_EDGE_FOOTPRINTS=6.;
/** Two kinds of cloud this close (km) share their light. */
const float CLOUD_MERGE_KM=.8;
/** Optical density left of cells too small to see: together they veil the ground as much as the cells cover it. */
const float CLOUD_UNRESOLVED=.085;

/** One layer of the stack that cloudStack.ts packs. */
struct CloudKind{
  vec4 layer; // threshold of the field, base (km), thickness (km), optical density
  vec4 size;  // cell tile, reach of its sides, billow tile, lift of the billows (km)
  vec4 form;  // rim (km), sheet, tower, safe share of a stride
  vec4 wind;  // wind (east, north), rain, 16 times its place plus its number
};

CloudKind cloudKind(int i){
  return CloudKind(cloudStack[i*4],cloudStack[i*4+1],cloudStack[i*4+2],cloudStack[i*4+3]);
}

struct CloudPoint{
  float inside;     // distance (km) from the point out to the cloud's surface, negative in clear air
  float clear;      // distance (km) a ray may go before it can meet a cloud
  float density;    // 0..1
  float h;          // height in the layer, 0 at the base
  float column;     // cloud above the point (km)
  float extinction; // relative to that of a cumulus
  float cavity;     // 0 in the creases between billows, 1 on their crowns
  float ice;
  float rain;
};

/** The place of a cloud in space (km), fixed to the Earth and carried by the wind. */
vec3 cloudDrift(vec3 up,vec2 wind,float shearKm){
  return windAt(up,wind)*(cloudTime*.030+shearKm);
}

/** Billows are round: a crown at the middle of each noise cell, a crease where two meet. Zero on average. */
float cloudBillow(float n){
  // Rounded where the crease would be a knife cut: vapour fills the narrowest gaps.
  float away=1.-n;
  return .262-away*away*(1.-.30*smoothstep(.42,.86,away));
}
/**
 * Billows with half the height at half the size, down to the finest the texture holds. Clouds and mountains both
 * follow that spectrum, so an edge has shapes at every scale instead of one smooth curve.
 */
float cloudBillows(vec4 n){return cloudBillow(n.g)+.42*(n.b-CELL_MEAN)+.24*(n.a-CELL_MEAN);}

/**
 * Displacement from one noise lookup. The channels share octaves, so what they share is taken out first:
 * equal channels would shear every cloud along one diagonal.
 */
vec3 cloudWarp(vec4 n){
  return CLOUD_ROT3*vec3(n.g-.4*n.b-.6*CELL_MEAN,n.b-.4*n.a-.6*CELL_MEAN,n.a-CELL_MEAN);
}

/**
 * The middle of a noise cell is the tip of a cone, and every cloud grown on it would be one too. Levelled off, the
 * field gives broad crowns with steep sides, which the billows then break up.
 */
float cellCrown(float cell){
  float above=max(cell-CELL_TOP.x,0.);
  return min(cell,CELL_TOP.x)+CELL_TOP.y*(1.-exp(-above/CELL_TOP.y));
}

/** The threshold of a kind of cloud in the weather of a point. Kinds past the last place are those of the wild regions. */
float cloudThreshold(CloudKind kind,Weather w){
  int place=int(kind.wind.w/16.);
  if(place<MOST_WEATHER_PLACES)return kind.layer.x+ELSEWHERE*(1.-w.places[place]);
  return kind.form.z>.5?w.wild.z:kind.form.y>.5?w.wild.y:w.wild.x;
}

/** How much more field a storm cell needs for each unit of height. */
float towerRise(float squat){return 1.05*(1.+.5*squat);}
/** The height where the air of a storm cell stops rising: the tropopause for a strong cell, half way for a weak one. */
float towerStop(float squat){return mix(.90,.30,squat);}

/**
 * How far above the threshold the field must rise for the cloud to reach height h: the outline of the cell.
 * "squat" is how much lower than wide a cumulus stays, and for a storm cell how weak it is (0..1).
 */
float cloudOutline(vec4 form,float h,float squat){
  if(form.z>.5){
    // A storm grows out of a wide field of lower clouds. Under the tropopause it spreads into an anvil, a wedge that
    // is thinner the further out it is. A cell too weak for that ends in a dome, or it would stand there as a chimney.
    float rising=-TOWER_FOOT+towerRise(squat)*min(h,.66);
    float above=max(h-towerStop(squat),0.);
    float anvil=(1.-squat)*(1.-squat)*4.2*max(min(h,.90)-.68,0.);
    return max(rising-anvil,-ANVIL_SPREAD)+mix(34.,11.,squat)*above*above+2.*above;
  }
  float dome=squat*max(h,0.)*(CLOUD_DOME.x+CLOUD_DOME.y*max(h,0.));
  // A deck thins toward its edge, more from above than from below. Straight sides would make blocks of it.
  float deck=1.5*max(h-.12,0.)+1.8*smoothstep(.5,1.06,h)+.55*(1.-smoothstep(-.02,.16,h));
  return mix(dome,deck,form.y);
}

/** Height of the cloud's top (0..1) where the field stands this far above the threshold. */
float cloudCrown(vec4 form,float excess,float squat){
  // The outline of a storm cell read backwards. Any jump in it would show as a dark patch cut out of a lighter base.
  if(form.z>.5)return min(max(excess+TOWER_FOOT,0.)/towerRise(squat),towerStop(squat)+.17*sqrt(sat(excess)));
  if(excess<=0.)return 0.;
  return mix(min(1.,(sqrt(CLOUD_DOME.x*CLOUD_DOME.x+4.*CLOUD_DOME.y*excess/squat)-CLOUD_DOME.x)/(2.*CLOUD_DOME.y)),.42+.5*min(1.,excess*.7),form.y);
}

/**
 * The cloud at a point. With no detail the billows are left out, which is enough for light deep inside.
 * The caller reads the weather once for all points close to each other, because it changes slowly.
 */
CloudPoint cloudAt(vec3 p,float altKm,Weather w,float fp,bool detailed){
  CloudPoint c=CloudPoint(CLOUD_OUTSIDE,-CLOUD_OUTSIDE,0.,0.,0.,1.,.5,0.,0.);
  vec3 fromCentre=localDirToEcef(p-EARTH_CENTER);
  vec3 up=normalize(fromCentre);
  CloudKind best=cloudKind(0);
  float softness=.03,shear=0.,calm=1.,reachOut=1.;
  vec4 cells=vec4(CELL_MEAN);
  for(int i=0;i<cloudStackSize;i++){
    CloudKind kind=cloudKind(i);
    float h=(altKm-kind.layer.y)/kind.layer.z;
    float over=max(altKm-kind.layer.y-kind.layer.z,kind.layer.y-altKm);
    if(over>.45){c.clear=min(c.clear,over-.4);continue;}
    float threshold=cloudThreshold(kind,w);
    float room=threshold-BANK_SHARE*w.bank-CELL_SHARE*CELL_PEAK-ANVIL_SPREAD*kind.form.z;
    if(room>0.){c.clear=min(c.clear,EMPTY_REACH_KM.x+EMPTY_REACH_KM.y*room);continue;}
    float tower=kind.form.z,sheet=kind.form.y;
    float grain=w.grain*(1.-max(tower,sheet));
    float tile=kind.size.x,reach=kind.size.y*mix(1.,.62,grain);
    // Small cells make small clouds: they stay low as well.
    float squat=w.squat*mix(.9,1.5,grain);
    float lean=mix(h*.45,h*2.2+10.*smoothstep(.70,.95,h),tower);
    float unresolved=smoothstep(.05,.24,fp/tile);
    float twist=mix(CLOUD_TWIST,DECK_TWIST,max(sheet,unresolved))*(1.-tower);
    vec3 at=(up*(EARTH_RADIUS+cloudEvolve*2.+max(h,0.)*kind.layer.z*twist)-cloudDrift(up,kind.wind.xy,lean)+w.bend)/tile+cloudSeed*(1.7+mod(kind.wind.w,16.));
    vec4 n=textureLod(noiseTex,at,log2(max(fp*VOLUME_TEXELS/tile,1.)));
    float cell=(dot(n.gba,mix(LARGE_CELLS,SMALL_CELLS,grain))-CELL_MEAN)/mix(LARGE_SPREAD,SMALL_SPREAD,grain);
    cell=cellCrown(cell);
    float group=BANK_SHARE*w.bank-threshold;
    float excess=CELL_SHARE*cell+group;
    if(tower>.5)squat=1.;
    if(tower>.5&&excess>-ANVIL_SPREAD-.4){
      // The same noise, blurred over a whole cell, tells a strong cell from a weak one.
      vec4 around=textureLod(noiseTex,at,4.4);
      float peak=CELL_SHARE*2.6*(dot(around.gba,LARGE_CELLS)-CELL_MEAN)/LARGE_SPREAD+.6*BANK_SHARE*w.mass-threshold;
      squat=1.-smoothstep(-.10,.75,peak);
      // Turrets of a few km break up the top of a weak cell, each to a height of its own.
      squat=sat(squat*(1.-.30*clamp(noiseTraits(n).z,-1.2,1.6)-.12*clamp(noiseTraits(n).y,-1.5,1.5)));
    }
    float inside=(excess-cloudOutline(kind.form,h,squat)*(1.-.7*unresolved)+.22*unresolved)*reach;
    // Above and below the layer the surface is no nearer than the layer itself.
    if(over>0.)inside=min(inside,-over);
    c.clear=min(c.clear,max(0.,-inside-kind.size.w)*kind.form.w);
    // Where two kinds meet they merge. A hard switch would draw a straight line up the wall between them.
    float share=sat(.5+.5*(inside-c.inside)/CLOUD_MERGE_KM);
    if(share<=0.)continue;
    float column=max(cloudCrown(kind.form,excess+unresolved,squat)-max(h,0.),0.)*kind.layer.z;
    bool nearest=inside>c.inside;
    c.inside=max(inside,c.inside);
    c.h=mix(c.h,h,share);
    c.column=mix(c.column,column,share);
    c.extinction=mix(c.extinction,kind.layer.w*mix(1.,CLOUD_UNRESOLVED,unresolved),share);
    if(!nearest)continue;
    // A cell that ends in a dome is still water at its top.
    c.ice=tower*smoothstep(.62,.80,h)*(1.-.9*squat);
    c.rain=kind.wind.z*smoothstep(.08,1.1,excess);
    reachOut=smoothstep(-1.02,-.1,excess);
    best=kind;
    cells=n;
    // The billows lean with the wind, but the jump into the anvil would draw them out into thin plates.
    shear=mix(lean,h*2.2+4.*c.ice,tower);
    softness=max(kind.form.x,1.5*unresolved*reach);
    // Billows are as large as the cloud under them has grown: a small one is a flat puff, not a splinter.
    calm=mix(mix(.62,1.08,smoothstep(.0,.8,excess)),1.,max(tower,sheet));
  }
  float lift=best.size.w*calm;
  float sheet=best.form.y;
  if(c.inside<=-1.2*lift-softness)return c;

  lift*=mix(1.,.42,c.ice);
  float lump=best.size.z;
  // Toward the anvil the wind slides the cells sideways so fast that their warp would fold the billows into thin plates.
  float warp=.28*(1.-best.form.z*smoothstep(.42,.66,c.h));
  vec3 q=CLOUD_ROT3*(fromCentre-cloudDrift(up,best.wind.xy,shear*mix(.6,.25,c.ice))+up*cloudEvolve*4.)/lump+cloudWarp(cells)*warp;
  float base=(altKm-best.layer.y);
  float ragged=0.;
  if(detailed&&fp<lump*.12){
    float lod=log2(fp*VOLUME_TEXELS/lump);
    vec4 a=textureLod(noiseTex,q+voxelDither*(.5/VOLUME_TEXELS),max(lod,0.));
    float large=cloudBillows(a)*2.5;
    float small=0.;
    if(fp<lump*.05){
      vec3 r=CLOUD_ROT3*q*3.7+cloudWarp(a)*.26;
      vec4 b=textureLod(noiseTex,r+voxelDither*(.5/VOLUME_TEXELS),max(lod+1.89,0.));
      small=cloudBillows(b)*2.4;
      if(fp<lump*.012){
        vec4 fine=textureLod(noiseTex,CLOUD_ROT3*r*3.9+cloudWarp(b)*.20,max(lod+3.85,0.));
        small+=cloudBillows(fine)*1.0;
      }
    }
    // Round crowns above, a calmer underside, long fibres in the ice.
    float swelling=mix(mix(.40,.75,best.form.z),1.,smoothstep(-.02,.30,c.h));
    float push=large+mix(.50,.30,best.form.z)*small;
    // Billows grow out of the cloud. Far outside its body they would hang in the air as loose beads.
    float rooted=smoothstep(-.80,-.05,c.inside/lift);
    c.inside+=lift*swelling*(push>0.?push*mix(.12,1.,rooted):push);
    c.cavity=sat(.5+.62*large+.62*small);
    ragged=(large*.5+small*.7)*lift;
  }
  // The base is level where the air condenses; under a deck it sags in soft lumps.
  float foot=best.form.x*1.3+.35*lift*sheet;
  float bottom=smoothstep(-foot,foot,base+ragged*(.16+.55*sheet+.35*best.form.z));
  float body=smoothstep(-softness,softness,c.inside);
  // The further the ice has drifted from the tower, the thinner it is.
  c.density=body*bottom*mix(1.,.03+.27*reachOut,c.ice);
  // Dry air mixes in at the rim. Rising crowns stay crisp; the sides and the foot fray into thin wisps.
  float crown=smoothstep(.12,.55,c.h)*sat(c.cavity*1.4-.2);
  float fray=mix(.17,.075,crown)*mix(1.,1.7,best.form.z)*mix(.55,1.,calm)+.22*sheet*sheet*sheet+.55*c.ice;
  // An edge thinner than a step of the ray turns into grain.
  fray=max(fray,fp*CLOUD_EDGE_FOOTPRINTS);
  // The wide rim of a deck stays thin, or a low sun behind it draws a glowing rope around every gap.
  float rim=sat((c.inside+.02)/(fray+.02));
  c.density*=mix(mix(.05,.03,sheet),1.,rim*rim*(1.6-.6*rim));
  if(c.density>0.&&altKm<maxHeight+CLOUD_WALL_CLEARANCE_KM){
    c.density*=smoothstep(-.05,CLOUD_WALL_CLEARANCE_KM*(.7+.6*cells.a),cloudClearance(p,altKm,fp));
  }
  c.rain*=body;
  return c;
}
`;
