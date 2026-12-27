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
  vec3 tint=mix(vec3(1.),vec3(1.20,1.13,.84),warm*.65);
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

/**
 * Share of the woods that lies open: meadows and bogs up to a few hundred metres across, with bays and frayed edges.
 * They gather in some parts of the country and leave others closed. "country" and "mid" are noise of 2.6 and .58 km.
 */
float forestOpenings(vec2 w,float country,float mid,float bank,float upness){
  float fray=detailNoise(w,.17,.29,0.).g;
  float fen=smoothstep(.975,.995,upness)*(1.-smoothstep(.006,.030,bank));
  return smoothstep(.560,.600,country*.38+mid*.45+fray*.17+.03*fen);
}

/** Stand cover at a tree root or at a shaded ground point. */
float forestDensity(vec2 xz,float ground,float upness){
  if(forest<=0.)return 0.;
  float bank=ground-waterAt(xz);
  float above=smoothstep(.0008,.003,bank);
  float under=1.-smoothstep(treeLine-.14,treeLine,ground);
  above*=seaWindShelter(xz);
  if(above*under<=0.)return 0.;
  // Soil and trees hold on slopes of up to 40 degrees.
  float level=smoothstep(.74,.85,upness);
  // Multi-scale rotated & warped woodland blocks with natural bays, peninsulas and internal glades.
  vec2 w=landWorldKm(xz);
  vec2 wr=mat2(.838,-.545,.545,.838)*w;
  vec4 macroW=detailNoise(wr,2.6,.27,0.);
  vec4 midW=detailNoise(wr+(macroW.rg-.5)*.45,.58,.61,0.);
  float glade=smoothstep(.64,.86,midW.b)*.20;
  float woodsField=macroW.g*.56+midW.r*.28+midW.g*.16-glade;
  float foothill=valleyForest*(1.-smoothstep(.26,.85,ground-waterLevel));
  float threshold=.80-min(forest,1.45)*(.20+.30*foothill);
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
  if(broad>0.)broad*=1.-.95*forestOpenings(w,macroW.a,midW.a,bank,upness);
  // Lowland hedgerows, roadside avenues, and riparian tree lines reuse macroW/midW with zero extra noise fetches.
  if(broad<.85){
    float corridor=corridorTreeCover(xz,w,macroW,midW,ground,upness)*sat(forest*1.05);
    broad=max(broad,corridor);
  }
  // Along the water's edge the soil is wet and the shore is exposed: the trees there stand wide apart.
  float shore=mix(SHORE_DENSITY,1.,smoothstep(.003,SHORE_WOODS_KM,bank));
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
  if(tile==TREE_TILE_BROAD_A||tile==TREE_TILE_BROAD_B||tile==TREE_TILE_THICKET)return BROADLEAF;
  return tile==TREE_TILE_LARCH?LARCH:SPRUCE;
}

/** One of the grids of single plants: its cells (km), where its window lies in the texture and in the land, and how much of it shows here. */
struct PlantGrid{float cell;float size;vec2 corner;vec2 origin;float tallest;float shown;};
const int PLANT_GRIDS=3;
/** Trees (0), shrubs (1) or tufts of grass and herbs (2), as seen from this distance (km). */
PlantGrid plantGrid(int kind,float fromEye){
  if(kind==0)return PlantGrid(TREE_CELL,TREE_WINDOW,vec2(0),treeOrigin,TALLEST_TREE,canopyFade(fromEye));
  vec2 centre=treeOrigin+TREE_WINDOW*.5;
  if(kind==1)return PlantGrid(SHRUB_CELL,SHRUB_WINDOW,vec2(TREE_WINDOW,0),centre*SHRUBS_PER_TREE_CELL-SHRUB_WINDOW*.5,TALLEST_SHRUB,1.-smoothstep(SHRUB_RANGE*.7,SHRUB_RANGE,fromEye));
  return PlantGrid(TUFT_CELL,TUFT_WINDOW,vec2(0,TUFT_ROW),centre*TUFTS_PER_TREE_CELL-TUFT_WINDOW*.5,TALLEST_TUFT,1.-smoothstep(TUFT_RANGE*.25,TUFT_RANGE,fromEye));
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
 * Albedo of a modelled crown. "tone" holds the kind and the shade of the plant (plantTone), so species differ in hue and
 * no two trees match; larch and broadleaves turn tree by tree as greenery falls. Tips is the share of fresh growth at
 * the surface (0 deep among the branches, 1 on the outer tufts): lighter and yellower than the old, shaded needles.
 */
vec3 crownColour(float species,float tone,float tips){
  float kind=floor(tone*3.),shade=fract(tone*3.);
  float autumn=1.-smoothstep(.38,.88,greenery);
  vec3 old,fresh;
  if(species==LARCH){
    float turned=sat(autumn*(.75+.6*shade));
    old=mix(vec3(.036,.054,.024),vec3(.15,.092,.024),turned);
    fresh=mix(vec3(.082,.112,.040),vec3(.28,.185,.040),turned);
  }else if(species==BROADLEAF){
    // Oak, then birch, then willow and hawthorn.
    old=kind<.5?vec3(.026,.042,.018):kind<1.5?vec3(.040,.058,.020):vec3(.038,.047,.029);
    fresh=kind<.5?vec3(.058,.080,.034):kind<1.5?vec3(.092,.110,.050):vec3(.090,.104,.062);
    float turned=smoothstep(.2,.87,autumn+.36*(shade-.5));
    old=mix(old,kind<.5?vec3(.095,.042,.014):vec3(.13,.070,.014),turned);
    fresh=mix(fresh,kind<.5?vec3(.22,.098,.026):vec3(.33,.205,.030),turned);
  }else{
    // Spruce is blue-green, pine paler and greyer, cypress deep green.
    old=kind<.5?vec3(.016,.028,.021):kind<1.5?vec3(.028,.038,.022):vec3(.017,.027,.013);
    fresh=kind<.5?vec3(.044,.070,.046):kind<1.5?vec3(.082,.100,.050):vec3(.052,.073,.028);
  }
  // The odd tree is thin and yellowed, or holds a dark, dense crown.
  vec3 health=mix(vec3(.84,.93,1.04),vec3(1.20,1.06,.84),shade);
  return mix(old,fresh,tips*tips*.4+tips*.6)*health*(.78+.40*fract(shade*7.3));
}
`;
