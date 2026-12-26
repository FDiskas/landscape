/** Forest stands and the per-tree traits: species, height, reach and crown colour. */
export const FOREST = /* glsl */ `
/**
 * Forest stands: woods are planted, burnt and felled in blocks, so each block has one species mix and age.
 * Returns a colour factor per block some 100 m across: dark old conifer, yellow-olive larch and birch, or the
 * common green, so woods read as a patchwork and not as one green. Averages near 1, so woods keep their brightness.
 */
vec3 standTint(vec2 xz){
  vec4 n=detailNoise(xz,.38,.45,0.);
  float warm=smoothstep(.54,.76,n.g);
  float cool=(1.-smoothstep(.26,.44,n.b))*(1.-warm);
  vec3 tint=mix(vec3(1.),vec3(1.32,1.22,.74),warm*.65);
  return tint*mix(vec3(1.),vec3(.88,.94,.96),cool*.55)*mix(1.,.94,warm);
}

/** Height (m) of the ramp behind the shore from which the first trees find a hold, and from which they stand as close as inland. */
const vec2 TREES_BEHIND_SHORE=vec2(12.,21.);
/** Rise of the land (km) above the sea that the salt wind does not pass. */
const float SEA_WIND_REACH=.075;
/** Share of its height that a tree in the full salt wind reaches. */
const float WIND_STUNT=.42;
/** How much of its trees a place by the sea keeps: none by the brink of a cliff, where salt wind and falling rock kill them. */
float seaWindShelter(vec2 xz){
  float rise=baseHeight(xz)-waterAt(xz);
  if(isOcean<.5||rise>SEA_WIND_REACH||abs(waterAt(xz)-waterLevel)>.0006)return 1.;
  float inland=rise*1000.+coastPoints(coastForm(xz,0.))+(detailNoise(xz,.33,.21,0.).g-.48)*26.;
  return smoothstep(TREES_BEHIND_SHORE.x,TREES_BEHIND_SHORE.y,inland);
}

/** Stand cover at a tree root or at a shaded ground point. */
float forestDensity(vec2 xz,float ground,float upness){
  if(forest<=0.)return 0.;
  float bank=ground-waterAt(xz);
  float above=smoothstep(.0008,.003,bank);
  float under=1.-smoothstep(treeLine-.14,treeLine,ground);
  above*=seaWindShelter(xz);
  if(above*under<=0.)return 0.;
  float level=smoothstep(.78,.92,upness);
  // Multi-scale rotated & warped woodland blocks with natural bays, peninsulas and internal glades.
  vec2 w=landWorldKm(xz);
  vec2 wr=mat2(.838,-.545,.545,.838)*w;
  vec4 macroW=detailNoise(wr,2.6,.27,0.);
  vec4 midW=detailNoise(wr+(macroW.rg-.5)*.45,.58,.61,0.);
  float glade=smoothstep(.64,.86,midW.b)*.20;
  float woodsField=macroW.g*.56+midW.r*.28+midW.g*.16-glade;
  float foothill=valleyForest*(1.-smoothstep(.26,.85,ground-waterLevel));
  float threshold=.80-min(forest,1.45)*(.20+.18*foothill);
  // Coherent irregular woodland blocks with feathered ecotone edges and clearings (never dark strips or lone lollipops).
  float broad=smoothstep(threshold-.042,threshold+.084,woodsField)*level;
  // The flanks of a valley or fjord carry woods on slopes of 18 to 38 degrees, in stands a few hundred metres across,
  // however the broad patches fall; only the lowest few hundred metres above the water, where soil and moisture
  // gather. Higher up the face is rock and scree.
  float flank=smoothstep(.78,.84,upness)*(1.-smoothstep(.88,.95,upness))*(1.-smoothstep(.12,.34,ground-waterLevel));
  if(flank>0.){
    float stands=detailNoise(w,.9,.35,0.).g*.65+detailNoise(w,.3,.52,0.).b*.35;
    // The steeper the face, the sparser the stand. None holds on a cliff.
    float standEdge=.64-forest*(.2+.11*foothill)+FLANK_SPARSE*(1.-smoothstep(.80,.90,upness));
    broad=max(broad,flank*smoothstep(standEdge-.07,standEdge+.09,stands));
  }
  // Lowland hedgerows, roadside avenues, and riparian tree lines reuse macroW/midW with zero extra noise fetches.
  if(broad<.85){
    float corridor=corridorTreeCover(xz,w,macroW,midW,ground,upness)*sat(forest*1.05);
    broad=max(broad,corridor);
  }
  // Along the water's edge the soil is wet and the shore is exposed: the trees there stand wide apart.
  float shore=mix(SHORE_DENSITY,1.,smoothstep(.012,SHORE_WOODS_KM,bank));
  float riparian=level*sat(forest)*(1.-smoothstep(.008,.045,bank));
  float grove=smoothstep(.34,.61,midW.g*.64+midW.b*.36);
  if(isOcean>.5&&riparian>.01){
    float brush=detailNoise(w,.12,.43,0.).g;
    grove=max(grove,smoothstep(.32,.55,brush*.46+midW.g*.32+midW.r*.22));
    shore=mix(shore,1.,smoothstep(.002,.011,bank));
  }
  float gravel=smoothstep(.25,1.3,suspendedLoad*dischargeScale)*(1.-isOcean);
  float bare=gravel*(1.-smoothstep(.0008,.004,bank+.004*(midW.g-.48)));
  return max(broad*shore,riparian*grove*.94)*above*under*(1.-bare);
}

uniform float fjordPreset;
uniform sampler2D treeGridTex;
uniform vec2 treeOrigin;
const float SPRUCE=0., BROADLEAF=1., LARCH=2.;

/** Cool coastal forests favour spruce and pine. Sheltered lowlands support more broadleaves. */
float broadleafShare(float ground){
  float alpine=valleyForest*smoothstep(.45,1.15,ground);
  float lowland=mix(.61,.13,fjordPreset);
  return mix(lowland,.08,alpine)*(1.-smoothstep(waterLevel+.08,waterLevel+.65,ground));
}

float speciesOfTile(float tile){
  if(tile==TREE_TILE_BROAD_A||tile==TREE_TILE_BROAD_B)return BROADLEAF;
  return tile==TREE_TILE_LARCH?LARCH:SPRUCE;
}

vec4 treeAt(ivec2 cell){
  return texelFetch(treeGridTex,cell-ivec2(treeOrigin),0);
}

bool clearedForCamera(vec3 foot,float height){
  if(eye.y+earthDrop(length(eye.xz))>foot.y+height+.003)return false;
  return distance(foot.xz,eye.xz)<TREE_CLEARING*(.78+.54*fract(foot.x/TREE_CELL*17.));
}

/** Foliage colour of a species as heightfield crowns and distant woods draw it: varied spruce/pine, larch/birch, and olive-green broadleaf. */
vec3 foliageColour(float species,float tone){
  if(species==LARCH){
    float autumn=1.-smoothstep(.38,.88,greenery);
    return mix(vec3(.058,.082,.030),vec3(.24,.155,.036),autumn)*(.8+.4*tone);
  }
  if(species==BROADLEAF){
    vec3 oak=vec3(.044,.066,.028);
    vec3 birch=vec3(.068,.086,.035);
    vec3 leaf=mix(oak,birch,smoothstep(.2,.85,tone));
    return mix(leaf,vec3(.195,.109,.024),1.-smoothstep(.38,.88,greenery))*(.82+.36*tone);
  }
  return mix(vec3(.024,.040,.024),vec3(.036,.050,.026),tone)*(.82+.36*tone);
}

/**
 * Albedo of a modelled crown. The tree's own random (tone) sets its hue as well as its brightness, so no two
 * trees match, and larch turns gold tree by tree as greenery falls. Tips is the share of fresh growth at the
 * surface (0 deep among the branches, 1 on the outer tufts): lighter and yellower than the old, shaded needles.
 */
vec3 crownColour(float species,float tone,float tips){
  float hue=smoothstep(.1,.9,tone);
  float autumn=1.-smoothstep(.38,.88,greenery);
  vec3 old,fresh;
  if(species==LARCH){
    float turned=sat(autumn*(.75+.6*hue));
    old=mix(vec3(.042,.062,.026),vec3(.17,.108,.028),turned);
    fresh=mix(vec3(.080,.104,.034),vec3(.26,.182,.040),turned);
  }else if(species==BROADLEAF){
    old=mix(vec3(.035,.056,.031),vec3(.057,.075,.026),hue);
    fresh=mix(vec3(.083,.116,.049),vec3(.143,.157,.046),hue);
    float turned=smoothstep(.2,.87,autumn+.36*(hue-.5));
    old=mix(old,vec3(.14,.062,.015),turned);
    fresh=mix(fresh,vec3(.32,.188,.027),turned);
  }else{
    old=mix(vec3(.024,.037,.026),vec3(.035,.047,.027),hue);
    fresh=mix(vec3(.051,.078,.045),vec3(.100,.119,.047),hue);
  }
  return mix(old,fresh,tips)*(.73+.54*tone);
}
`;
