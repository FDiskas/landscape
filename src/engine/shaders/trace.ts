import type { CrownModel } from "../catalog";
import { ACCUMULATION_CODEC, COMMON, CUBIC_SAMPLE } from "./common";

/**
 * Camera pass. Marches the baked heightfield (with near-field rock ledges,
 * hummocks, boulders and conifer canopies), shades rock beds, grass blades,
 * forest, snow and water, traces reflections, integrates a cumulus layer and
 * aerial perspective (molecular and aerosol scattering).
 * Each call adds one jittered sample to the running average in `history`.
 * Volume crowns (FOLIAGE_VOLUME) are foliage like cloud, which a ray crosses
 * and gathers; solid crowns are surfaces it hits.
 */
const TRACE = /* glsl */ `
${COMMON}
${ACCUMULATION_CODEC}
${CUBIC_SAMPLE}
uniform sampler2D heightTex, surfaceTex, shadowTex, history, blueNoiseTex;
uniform sampler3D noiseTex;
uniform vec2 resolution, subpixel;
uniform float sequence, blend;
uniform vec3 blueSequence;
uniform vec3 eye, camForward, camRight, camUp;
uniform float tanHalfFov;
uniform vec3 sunDir, sunColor, zenith, horizon, below, skyLight, bounce;
uniform float halo, stars, cirrus;
uniform float tileSize, maxHeight, waterLevel, snowLine, treeLine;
uniform float snow, greenery, forest, flowers, ripples, haze;
// Valley fog: its density, the valley floor's height (km) and how far (km) above the floor its top lies.
uniform float fog, fogFloor, fogHeight;
// Phase (radians) of the fog's slow breathing: it follows the animation clock, so a frozen frame has one fixed phase.
uniform float fogPhase;
// Phase (radians) of the wind in the trees, from the same clock: a frozen frame has one fixed pose.
uniform float windPhase;
uniform vec3 waterAbsorb, waterScatter, rockTint;
uniform float cloudCoverage, cloudBase, cloudTop, cloudTower, cloudLayer, cloudDark;
uniform vec2 cloudShift;
uniform float cloudEvolve;
uniform int quality;
out vec4 frag;

const float MAX_DIST=110.;
// The Earth is round: ground a distance d (km) away sits d*d/(2R) below the eye's horizontal plane,
// so far ranges sink behind the horizon instead of standing as a flat strip above it.
const float EARTH_RADIUS=6371.;
float earthDrop(float d){return d*d*(.5/EARTH_RADIUS);}
/** Distance to the water sphere along a ray, or 1e9 when the ray clears the horizon. */
float waterDistance(vec3 ro,vec3 rd){
  float h=ro.y-waterLevel;
  float disc=rd.y*rd.y-2.*h/EARTH_RADIUS;
  if(rd.y>=0.||disc<0.)return 1e9;
  return EARTH_RADIUS*(-rd.y-sqrt(disc));
}
const float DETAIL_NEAR=1.1, DETAIL_FAR=2.4;
// Cubic height filtering costs four taps, so it fades to bilinear over this range (km).
const vec2 CUBIC_RANGE=vec2(5.,9.);
const float TREE_CELL=.0105, TREE_HEIGHT=.021, TALLEST_TREE=TREE_HEIGHT*1.4;
// Trees nearer than this (km) are solid models with a trunk and branch tiers; further out,
// a crown height over the ground. Each tree switches at its own distance, so there is no seam.
const vec2 TREE_MODEL_RANGE=vec2(.28,.5);
// No tree stands this close to the camera (km), so the view never starts inside a crown.
const float TREE_CLEARING=.012;
// Trees stand in groves some GROVE_KM across with open glades between: a tree's density is scaled by a factor between
// these two (glade, grove), and a tree at the tree line stays this share of its height.
const vec2 GROVE_DENSITY=vec2(.4,1.);
const float GROVE_KM=.055, TREELINE_STUNT=.55;
// Wind in modelled trees: its direction (plan, the cloud drift's), how far a crown tip sways as a share of the tree's height, and the
// gust's wavelength along the wind (rad per km).
const vec2 WIND_DIRECTION=vec2(.915,.407);
const float WIND_SWAY=.03, GUST_RAD_PER_KM=12.;
// How far a crown reaches sideways from its trunk, as a share of the tree's height (leaning trunk and crown noise included).
const float BROADLEAF_REACH=.72, CONIFER_REACH=.36;
// A broadleaf crown is this much fuller on its heavy side than on average; its limbs climb at this slope (rise over run of unit direction y).
const float BROADLEAF_LOPSIDE=.16, LIMB_CLIMB=.75;
// Share of spruce that stand dead and silver, as after bark beetle.
const float SNAG_SHARE=.03;
// Spruce branch tips sink this far (m) per metre of reach; larch branches lift.
const float SPRUCE_DROOP=.42, LARCH_DROOP=-.12;
// A conifer whorl is a star of branches: the sharpness of each branch's angular lobe, and how far the whorl reaches between two branches as a share of a branch's reach.
const float BRANCH_SHARPNESS=1.7, BRANCH_GAP=.16;
// Where the tip of a crown is thin, sky shows through holes in it: noise level above which foliage is missing, and the depth (m) of foliage the holes cut through.
const float SKY_HOLE_LEVEL=.56, SKY_HOLE_DEPTH=.7;
// Share of the woods' density that stands at the water's edge, and the height (km) above the water by which it is full.
const float SHORE_DENSITY=.45, SHORE_WOODS_KM=.045;
// How much sparser (stand threshold) a wooded flank is on its steepest ground.
const float FLANK_SPARSE=.12;
// Shrubs: at most one per cell (km); modelled within SHRUB_RANGE, a tint of the ground beyond.
const float SHRUB_CELL=.0045, SHRUB_SIZE=.0016, SHRUB_RANGE=.2;
// A shrub reaches this many times its size sideways (lobes and lumps) and SHRUB_REACH (km) up.
const float SHRUB_SPAN=2.4, SHRUB_REACH=.0035;
/** Size (km) of a shrub from its random: many small bushes and a few big ones. */
float shrubSize(float r){return SHRUB_SIZE*(.35+1.1*r*r);}
const float MAT_NEEDLES=1., MAT_LEAVES=2., MAT_LARCH=3., MAT_BARK=4., MAT_DEADWOOD=5., MAT_SHRUB=6.;
// A conifer's trunk ends in a point at this share of the tree's height.
const float CONIFER_TRUNK_TOP=.85;
#ifndef FOLIAGE_VOLUME
const int MODEL_SHADOW_STEPS=14;
#else
const int MODEL_SHADOW_STEPS=24;
#endif
const float MODEL_SHADOW_REACH=.06, MODEL_SHADOW_SHARPNESS=10.;
#ifdef FOLIAGE_VOLUME
// Foliage of modelled trees is a volume, like cloud. Extinction per metre: spruce, larch, broadleaf.
const vec3 FOLIAGE_EXTINCTION=vec3(15.,3.5,6.);
// Least width (m) of a crown's soft rim; further out it widens to a pixel.
const float FOLIAGE_RIM=.2;
// Size (km) of the noise tile for clumps of needles and leaves.
const float FOLIAGE_CLUMP_KM=.0014;
// Share of the extinction that shades foliage from its nearest surface inward.
const float FOLIAGE_SELF_SHADE=.35;
// Least step (km) through a crown, and the stride of the sun march inside one.
const float FOLIAGE_STEP=.0004, FOLIAGE_SUN_STEP=.0008;
// A ray stops once this little of the view behind the foliage shows through.
const float FOLIAGE_HIDDEN=.04;
// Optical depth toward the sun past which a point gets no sun through the foliage.
const float FOLIAGE_OPAQUE=10.;
#endif
const float LEAF_CLUMP_KM=.03;
const int CANOPY_SHADOW_STEPS=6;
const float CANOPY_SHADOW_STEP=.0035, CANOPY_SHADOW_SOFTNESS=.002;
const float FLOWER_TILE_KM=.045;
// Share of the grass blades that is lost to the shade of woods at full cover.
// How deep (m) the widest part of a trunk's flare lies below its foot.
const float TRUNK_FLARE_DEPTH=2.5;
const float FLOOR_BLADE_LOSS=.85;
// Share of the sky's light that reaches the floor of dense woods.
const float FLOOR_SHADE=.82;
// Micro relief and boulders fade out beyond this distance (km).
const float MICRO_FAR=.45;
const float BOULDER_CELL=.007;
/** Slope of the bank (rise over run) that the shore bands are scaled to. */
const float SHORE_BANK=.12;
// Grass blades resolve inside GRASS_NEAR (km); the blade layer is marched in GRASS_STEPS slices.
const float GRASS_NEAR=.12, BLADE_TILE_KM=.0011;
const int GRASS_STEPS=12;
// Thickness of one rock bed (km).
const float STRATA_KM=.011;
const int BED_MIP=1;
const vec3 FLOWER_GOLD=vec3(.7,.5,.04), FLOWER_VIOLET=vec3(.32,.16,.46), FLOWER_WHITE=vec3(.78);
// Extinction per km at ground density (molecules, aerosols) and its falloff per km of height.
const vec3 RAYLEIGH=vec3(.011,.023,.05);
const float MIE=.03;
const float RAYLEIGH_FALLOFF=.36, MIE_FALLOFF=.85;
// Water, per km (so 450 is .45 per metre): absorption of clear lake water, red first and blue last, and the rate at
// which in-scattered light overtakes the bed. A landscape's own absorption sets its turbidity relative to this clear
// water, and that one number scales absorption-driven murk and scattering together.
const vec3 WATER_CLEAR_ABSORB=vec3(450.,120.,50.);
const float WATER_CLEAR_SCATTER_RATE=90.;
// Ground colour at the bottom of a lake: silt and algae, brown with a green cast.
const vec3 LAKE_BED_TINT=vec3(.95,.9,.55);
const float CLOUD_EXTINCTION=75.;
// Valley fog: extinction per km inside a bank at density 1 (about 220 m of sight), the
// banks' and veils' noise scales (km), how many veils stack per km of height, and the
// march: its steps and how far (km) it reaches.
const float FOG_EXTINCTION=4.5;
const float FOG_BANK_KM=3.1, FOG_WISP_KM=.42, FOG_SWELL_KM=14., FOG_STREAK_KM=1.;
const float FOG_LAYERS=7.;
// The fog thins out below its height and ends at most at this multiple of it.
const float FOG_CEILING=1.2;
// Trim of the fog's whole light, so that the extra glow and the softer shadows keep a scene's mean brightness.
const float FOG_LIGHT_SCALE=.92;
// Depth of the fog's breathing: the share its density swings by.
const float FOG_BREATH=.18;
// Share of the Fog height that the thinnest fog fills, and the fog value at which the layer is at full height.
const float FOG_FILM=.12, FOG_FILM_FULL=.45, FOG_FILM_BOOST=2.2;
const int FOG_STEPS=20, FOG_STEPS_MOTION=14;
const float FOG_FAR=40.;
// Shadows in fog: the share of the beam that reaches fog in a ridge's shadow, and how far (of the distance to the ridge) its edge is smeared.
const float FOG_SHADOW_FLOOR=.12, FOG_SHADOW_SMEAR=.12;
// Least share of the beam that cloud shade leaves in fog: the shade of a cloud is soft, a dimming and not a cut.
const float FOG_CLOUD_SHADE=.45;
// Ground mist on slopes: plan noise scale (km), how many layers' heights it climbs, and its vertical optical depth.
const float SLOPE_MIST_KM=.9, SLOPE_MIST_REACH=6.;
const float SLOPE_MIST_DENSITY=.6;
const float CLOUD_FAR=MAX_DIST;
// Weather map, cloud body, billow and wisp scales (km).
const float WEATHER_KM=30., CLOUD_SHAPE_KM=10., CLOUD_BILLOW_KM=1.9, CLOUD_WISP_KM=.55;
// Cloud streets: the local weather map is this many times longer along the wind than across it. The wind is the cloud drift (renderer.ts).
const float STREET_STRETCH=2.2;
const vec2 CLOUD_WIND=vec2(.914,.406);
// Tower height of a fair-weather cumulus field; presets with a larger cloudTower grow taller clouds, smaller ones flat layers.
const float FAIR_WEATHER_TOWER=.4;
// Edge erosion: a fine octave (km) bites ragged tendrils into thin cloud. It fades out as a pixel (km) spans several of its texels.
const float CLOUD_MICRO_KM=.15, CLOUD_MICRO_FADE_NEAR=.002, CLOUD_MICRO_FADE_FAR=.008, CLOUD_EDGE_ERODE=.55;
// Cloud base: the layer's bottom edge sits this share of the shell up, so virga can hang below it; its undulation, and the virga columns (km).
const float CLOUD_BASE_RISE=.05, CLOUD_VIRGA_KM=.7;
// Terrain: ridges up to CLOUD_RIDGE_REACH_KM below the base lift it by CLOUD_RIDGE_LIFT of the shell. Cloud thins within
// CLOUD_WALL_CLEARANCE_KM of the ground and of walls CLOUD_WALL_REACH_KM aside; the walls are read only where the footprint (km) is finer than CLOUD_WALL_FOOTPRINT_KM: the primary march, not the light paths.
const float CLOUD_RIDGE_REACH_KM=.4, CLOUD_RIDGE_LIFT=.12;
const float CLOUD_WALL_CLEARANCE_KM=.12, CLOUD_WALL_REACH_KM=.12, CLOUD_WALL_FOOTPRINT_KM=.03;
// Footprint (km) of a shadow sample: fine enough that the lobes break the shadow's edge.
const float CLOUD_SHADOW_FOOTPRINT_KM=.12;
// Cloud march: steps grow with distance (km) and stretch across empty air.
const int CLOUD_MAX_STEPS=256;
const float CLOUD_MIN_STEP=.035, CLOUD_STEP_GROWTH=.011, CLOUD_EMPTY_STRIDE=2.5;
const float VOLUME_TEXELS=128.;

float pixelAngle;
// Random per pixel and sample, so that stepped marches and trilinear creases
// average out across the accumulated samples: a [0,1) offset for the grass
// slices, a sub-voxel shift for cloud noise and a [0,1) light-march start.
float jitterGlobal;
vec3 voxelDither;
float lightJitter;

float hg(float mu,float g){float d=1.+g*g-2.*g*mu;return (1.-g*g)/(d*sqrt(d));}
float cloudStep(float t,float scale){return max(CLOUD_MIN_STEP,t*CLOUD_STEP_GROWTH)*scale;}

/**
 * Noise lattice coordinates (in tiles) for a ground point. One tileable volume is read at every scale, so a
 * plain xz/tile repeats exactly every tile along both axes. Each layer is turned by its own angle, so layers
 * do not share axes, and the plan is domain-warped by two sines at unrelated wavelengths (about 10 and 12 tiles)
 * whose amplitude is most of a tile: a copy one tile over is shifted half a tile, so no blob lines up with its
 * twin. The warp's Jacobian stays above .7, so the noise is stretched at most about half, never folded.
 * Phases depend on the layer only, so two reads of one tile and layer still agree.
 */
vec2 lattice(vec2 xz,float tileKm,float layer){
  float a=layer*8.17+.6;
  vec2 u=mat2(cos(a),sin(a),-sin(a),cos(a))*xz/tileKm;
  vec2 ph=vec2(layer*23.1+1.7,layer*37.3+4.1);
  return u+.85*vec2(sin(u.y*.61+ph.x),sin(u.x*.53+ph.y));
}
vec4 planarNoise(vec2 xz,float tileKm,float layer,float footprint){
  return textureLod(noiseTex,vec3(xz/tileKm,layer),log2(max(footprint*VOLUME_TEXELS/tileKm,1.)));
}
/** Planar noise for what is seen close up and repeats in view, turned and warped. Landmarks (woods, weather, lakes) keep planarNoise, so a shared scene keeps its layout. */
vec4 detailNoise(vec2 xz,float tileKm,float layer,float footprint){
  return textureLod(noiseTex,vec3(lattice(xz,tileKm,layer),layer),log2(max(footprint*VOLUME_TEXELS/tileKm,1.)));
}
/** Volume noise for rock, scree and snow: turned and warped like the planar layers, so cliffs show no lattice either. */
vec4 solidNoise(vec3 p,float tileKm,float footprint){
  float a=tileKm*173.+.9;
  vec3 q=vec3(cos(a)*p.x+sin(a)*p.z,p.y,-sin(a)*p.x+cos(a)*p.z)/tileKm;
  q+=.8*vec3(sin(q.y*.57+a),sin(q.z*.49+a*2.),sin(q.x*.67+a*3.));
  return textureLod(noiseTex,q,log2(max(footprint*VOLUME_TEXELS/tileKm,1.)));
}
vec4 volumeNoise(vec3 p,float tileKm,float footprint){
  return textureLod(noiseTex,p/tileKm,log2(max(footprint*VOLUME_TEXELS/tileKm,1.)));
}
/**
 * Volume noise shifted by up to a voxel, differently for every sample: the
 * accumulated average blurs the creases of trilinear filtering, which a flat
 * cloud base seen edge-on would otherwise show as fine ripples.
 */
vec4 ditheredNoise(vec3 p,float tileKm,float footprint){
  return volumeNoise(p+voxelDither*(tileKm/VOLUME_TEXELS),tileKm,footprint);
}

// ---------------------------------------------------------------- terrain
float baseHeight(vec2 xz){return textureLod(heightTex,xz/tileSize,0.).r;}
vec4 surfaceAt(vec2 xz){return textureLod(surfaceTex,xz/tileSize,0.);}
vec3 bakedNormal(vec4 s){return vec3(s.x,sqrt(max(1.-dot(s.xy,s.xy),0.)),s.y);}
float detailFade(float t){return 1.-smoothstep(DETAIL_NEAR,DETAIL_FAR,t);}

/** Height (x) and drainage (y): cubic near the camera, where bilinear texels show as facets. */
vec2 groundSample(vec2 xz,float t){
  vec2 uv=xz/tileSize;
  if(t>=CUBIC_RANGE.y)return textureLod(heightTex,uv,0.).rg;
  vec2 filtered=cubicSample(heightTex,uv).rg;
  if(t<=CUBIC_RANGE.x)return filtered;
  return mix(filtered,textureLod(heightTex,uv,0.).rg,smoothstep(CUBIC_RANGE.x,CUBIC_RANGE.y,t));
}
float groundHeight(vec2 xz,float t){return groundSample(xz,t).x;}

/** Normal of the filtered ground at the scale of the pixel footprint. */
vec3 groundNormal(vec2 xz,float t,float fp,vec3 baked){
  if(t>=CUBIC_RANGE.y)return baked;
  float texel=tileSize/float(textureSize(heightTex,0).x);
  float e=max(texel*.5,fp);
  float dx=groundHeight(xz+vec2(e,0),t)-groundHeight(xz-vec2(e,0),t);
  float dz=groundHeight(xz+vec2(0,e),t)-groundHeight(xz-vec2(0,e),t);
  vec3 filtered=normalize(vec3(-dx,2.*e,-dz));
  return normalize(mix(filtered,baked,smoothstep(CUBIC_RANGE.x,CUBIC_RANGE.y,t)));
}

/**
 * Forest stands: woods are planted, burnt and felled in blocks, so each block has one species mix and age.
 * Returns a colour factor per block some 100 m across: dark old conifer, yellow-olive larch and birch, or the
 * common green, so woods read as a patchwork and not as one green. Averages near 1, so woods keep their brightness.
 */
vec3 standTint(vec2 xz){
  vec4 n=detailNoise(xz,.42,.45,0.);
  float yellow=smoothstep(.58,.74,n.g);
  float dark=smoothstep(.45,.3,n.b)*(1.-yellow);
  vec3 tint=mix(vec3(1.),vec3(1.65,1.5,.62),yellow*.75);
  return tint*mix(1.,.7,dark)*mix(1.,.9,yellow);
}

/**
 * Share of ground under forest. Slack (km) loosens every edge, so that a
 * point can tell whether any tree within reach of it might stand.
 */
float forestCover(vec2 xz,float ground,float upness,float slack){
  if(forest<=0.)return 0.;
  float above=smoothstep(waterLevel+.004,waterLevel+.018,ground+slack);
  float under=1.-smoothstep(treeLine-.14,treeLine,ground-slack);
  if(above*under<=0.)return 0.;
  float steepness=upness+slack*8.;
  float level=smoothstep(.78,.92,steepness);
  float patches=planarNoise(xz,4.2,.27,0.).g*.75+planarNoise(xz,1.1,.61,0.).r*.25;
  float threshold=1.-forest*.42-slack*8.;
  float broad=smoothstep(threshold-.06,threshold+.06,patches)*level;
  // The flanks of a valley or fjord carry woods on slopes of 25 to 50 degrees, in stands a few hundred metres across,
  // however the broad patches fall; only the lowest few hundred metres above the water, where soil and moisture
  // gather. Higher up the face is rock and scree.
  float flank=smoothstep(.68,.76,steepness)*(1.-smoothstep(.88,.95,steepness))*(1.-smoothstep(.12,.34,ground-slack-waterLevel));
  if(flank>0.){
    float stands=planarNoise(xz,.9,.35,0.).g*.65+planarNoise(xz,.3,.52,0.).b*.35;
    // The steeper the face, the sparser the stand: on 40 degrees and more only a few trees hold on.
    float standEdge=.64-forest*.2-slack*8.+FLANK_SPARSE*(1.-smoothstep(.72,.84,steepness));
    broad=max(broad,flank*smoothstep(standEdge-.05,standEdge+.05,stands));
  }
  // Along the water's edge the soil is wet and the shore is exposed: the trees there stand wide apart.
  float shore=mix(SHORE_DENSITY,1.,smoothstep(.012,SHORE_WOODS_KM,ground+slack-waterLevel));
  return broad*above*under*shore;
}
float forestDensity(vec2 xz,float ground,float upness){return forestCover(xz,ground,upness,0.);}

/** Forest cover loosened to the reach of a crown, where trees are modelled (near the eye); 0 farther out. */
float modelledWoods(vec3 p,float ground,float upness){
  return distance(p,eye)<TREE_MODEL_RANGE.y+TREE_CELL*2.?forestCover(p.xz,ground,upness,.012):0.;
}

/** Scale of tree density at a ground point: groves of close trees with glades between, fuller in hollows than on ribs. */
float groveFactor(vec2 xz){
  float noise=detailNoise(xz,GROVE_KM,.33,0.).g;
  float convexity=surfaceAt(xz).w;
  return mix(GROVE_DENSITY.x,GROVE_DENSITY.y,smoothstep(.3,.7,noise-convexity*.12));
}

/** Height (km) of a tree from its random, the share of it present and the ground it stands on: stunted toward the tree line. */
float treeHeight(float random,float presence,float ground){
  return TREE_HEIGHT*(.6+.8*random)*sqrt(presence)*mix(1.,TREELINE_STUNT,smoothstep(treeLine-.3,treeLine-.02,ground));
}

vec3 treeHash(vec2 cell){return hashCell(ivec3(ivec2(cell)+ivec2(1<<20),3),71u);}
vec2 trunkPosition(vec2 cell,vec3 r){return (cell+.1+.8*r.xy)*TREE_CELL;}

/** Randoms of a tree beyond its size: model switch (x), clearing (y), dead snag and crown shape (z). */
vec3 treeTraits(vec2 cell){return hashCell(ivec3(ivec2(cell)+ivec2(1<<20),5),173u);}

bool clearedForCamera(vec2 trunk,vec3 traits){return distance(trunk,eye.xz)<TREE_CLEARING*(.6+.8*traits.y);}

/** Whether a tree standing at foot is drawn as a 3D model rather than as crown height. */
bool drawnAsModel(vec3 foot,vec3 traits){
  return traits.x>=smoothstep(TREE_MODEL_RANGE.x,TREE_MODEL_RANGE.y,distance(foot,eye));
}

const float SPRUCE=0., BROADLEAF=1., LARCH=2.;

/** Broadleaf share of the woods: valley floors are deciduous, slopes are conifer. */
float broadleafShare(float ground){
  return .4*(1.-smoothstep(waterLevel+.04,waterLevel+.3,ground));
}

/**
 * Farthest (km) a tree's crown can reach from its trunk, from its height random: broadleaf lobes spread wide, conifer
 * crowns stay narrow, and a trunk leans. The species is read at the lowest ground a foot can stand on near the point.
 */
float crownReach(vec3 r,float ground){
  float height=TREE_HEIGHT*(.6+.8*r.x);
  bool broadleaf=r.y<broadleafShare(ground-.015);
  return height*(broadleaf?BROADLEAF_REACH:CONIFER_REACH)+.002;
}

/** Species from a per-tree random: broadleaf low down, larch among the spruce and commonest toward the tree line. */
float treeSpecies(float pick,float ground){
  float broadleaf=broadleafShare(ground);
  if(pick<broadleaf)return BROADLEAF;
  float larch=.25+.3*smoothstep(treeLine-.45,treeLine-.05,ground);
  return pick<broadleaf+(1.-broadleaf)*larch?LARCH:SPRUCE;
}

bool deadSnag(float species,vec3 traits){return species==SPRUCE&&traits.z<SNAG_SHARE;}

/** Foliage colour of a species as the heightfield crowns and the distant woods draw it: dark spruce, fresh or (with little greenery) golden larch, brighter broadleaf. */
vec3 foliageColour(float species,float tone){
  if(species==LARCH){
    float autumn=1.-smoothstep(.4,.85,greenery);
    return mix(vec3(.05,.08,.022),vec3(.26,.16,.025),autumn)*(.8+.4*tone);
  }
  if(species==BROADLEAF)return vec3(.03,.05,.017)*(.8+.4*tone);
  return vec3(.012,.021,.014)*(.75+.5*tone);
}

/**
 * Albedo of a modelled crown. The tree's own random (tone) sets its hue as well as its brightness, so no two
 * trees match, and larch turns gold tree by tree as greenery falls. Tips is the share of fresh growth at the
 * surface (0 deep among the branches, 1 on the outer tufts): lighter and yellower than the old, shaded needles.
 */
vec3 crownColour(float species,float tone,float tips){
  float hue=smoothstep(.1,.9,tone);
  vec3 old,fresh;
  if(species==LARCH){
    float turned=sat((1.-smoothstep(.4,.85,greenery))*(.75+.6*hue));
    old=mix(vec3(.035,.055,.02),vec3(.17,.105,.02),turned);
    fresh=mix(vec3(.075,.1,.028),vec3(.28,.19,.034),turned);
  }else if(species==BROADLEAF){
    old=mix(vec3(.034,.05,.026),vec3(.05,.062,.02),hue);
    fresh=vec3(.068,.09,.026);
  }else{
    old=mix(vec3(.016,.028,.026),vec3(.026,.032,.02),hue);
    fresh=vec3(.05,.07,.024);
  }
  return mix(old,fresh,tips)*(.85+.3*tone);
}

/**
 * Crown height above ground (x), species (y) and a per-tree random (z) of the
 * tallest crown drawn as height. Site is the ground point under the sample.
 */
vec3 treeCanopy(vec3 site,float density){
  if(density<.02)return vec3(0);
  density*=groveFactor(site.xz);
  vec2 i=floor(site.xz/TREE_CELL);
  vec3 top=vec3(0);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec2 cell=i+vec2(x,y);
    vec3 r=treeHash(cell);
    // Density is sampled at the shading point, not the trunk: a hard cut would
    // slice crowns along its contours, so trees shrink smoothly instead.
    float presence=sat((density-r.z)*6.);
    if(presence<=0.)continue;
    vec2 trunk=trunkPosition(cell,r);
    vec2 d=trunk-site.xz;
    float height=treeHeight(r.x,presence,site.y);
    float species=treeSpecies(r.y,site.y);
    float leafy=species==BROADLEAF?1.:0.;
    float radius=height*(species==BROADLEAF?.46:species==LARCH?.25:.21);
    float q=length(d)/radius;
    if(q>=1.)continue;
    vec3 traits=treeTraits(cell);
    if(deadSnag(species,traits)||clearedForCamera(trunk,traits)||drawnAsModel(vec3(trunk.x,site.y,trunk.y),traits))continue;
    // Conifer outline: branch tips reach out unevenly around the trunk, with gaps between whorls.
    float tips=sin(atan(d.y,d.x)*7.+r.x*40.)*q*.16;
    float whorls=(.5+.5*sin(q*26.+r.y*9.))*q*.06;
    float conifer=max(pow(1.-q,1.05)*(1.+tips)-whorls,0.);
    float dome=(1.-q*q*sqrt(q))*mix(.7,.85,r.x);
    float crown=height*mix(conifer,dome,leafy);
    if(crown>top.x)top=vec3(crown,species,r.z);
  }
  return top;
}

/** Outcrops and knolls below the heightfield's 23 m texel, strongest on steep ground. */
float rockDetail(vec2 xz,float upness){
  float steep=1.-smoothstep(.72,.95,upness);
  float ridged=1.-abs(planarNoise(xz,.42,.13,0.).r*2.-1.);
  float knolls=planarNoise(xz,.13,.37,0.).g;
  float grit=planarNoise(xz,.045,.61,0.).b;
  return ((ridged-.62)*.011+(knolls-.5)*.006+(grit-.5)*.0018)*(.3+.7*steep);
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

/** Share of ground cells that hold a boulder: stony slopes, alpine pasture and scree, not woods or shore. */
float boulderDensity(vec2 xz,float ground,float upness){
  float patches=planarNoise(xz,.38,.83,0.).g;
  float steep=1.-smoothstep(.78,.96,upness);
  float alpine=smoothstep(treeLine-.15,treeLine+.1,ground);
  float dry=smoothstep(waterLevel+.002,waterLevel+.01,ground);
  float woods=forestDensity(xz,ground,upness);
  return sat(steep*.35+alpine*.18+(patches-.6)*.7)*dry*(1.-woods)*(1.-smoothstep(snowLine-.05,snowLine+.1,ground));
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
  float h=rockDetail(xz,upness)+rockLedges(xz,ground,upness);
  float near=nearFade(t);
  if(near>0.){
    float fp=t*pixelAngle;
    h+=(microRelief(xz,upness,fp)+boulderHeight(xz,ground,upness,fp))*near;
  }
  return h;
}

float detailHeight(vec2 xz,float ground,vec3 nBase,float cover,float t){
  float canopy=treeCanopy(vec3(xz.x,ground,xz.y),cover).x;
  if(canopy>0.)canopy*=1.+(planarNoise(xz,LEAF_CLUMP_KM,.5,0.).r-.5)*.25;
  return (groundDetail(xz,ground,nBase.y,t)+canopy)*detailFade(t);
}

// ---------------------------------------------------------------- vegetation models
/** Widest cylinder (km) that bounds any tree, whatever its species. */
const float MAX_BOUND_GIRTH=TALLEST_TREE*BROADLEAF_REACH+.0015;
/** A tree or shrub in its own frame: metres from its foot, its height (m), randoms, and the world point (km). */
struct Plant{vec3 local;float height;vec3 seed;vec3 world;};

/**
 * The ground under a point: height (km), baked normal and, where trees are modelled, the forest cover loosened to
 * the reach of a crown (modelledWoods; 0 where no modelled tree can stand) and the exact forest cover (forestDensity).
 */
struct Plot{float ground;vec3 normal;float woods;float cover;};

Plot plotAt(vec2 xz,float t){return Plot(groundHeight(xz,t),bakedNormal(surfaceAt(xz)),0.,0.);}
/** Ground height (km) at a plant's foot, set a little into the soil so it never floats on the smoother rendered ground. */
float rootHeight(vec2 at){return baseHeight(at)-.0005;}
float footprintAt(vec3 p){return distance(p,eye)*pixelAngle;}

/**
 * Trunk radius (m) at height y of a tree of height h: before the species' taper, flared at the root. The widest part of the
 * flare is in the soil (TRUNK_FLARE_DEPTH below the foot), so the ground meets the trunk where it starts to narrow.
 */
float trunkBase(float h,float y){return (.09+h*.011)*(1.+.8*exp(-(max(y,0.)+TRUNK_FLARE_DEPTH)*1.1));}

/**
 * How far (m) the wind bends a tree at its relative height u: gusts travel downwind across the woods, each tree
 * sways a little out of step, the foot stays put and the tip moves most.
 */
vec2 windSway(Plant tree,float u){
  float gust=sin(windPhase-dot(tree.world.xz,WIND_DIRECTION)*GUST_RAD_PER_KM+tree.seed.x*1.5)+.5*sin(windPhase*2.3+tree.seed.z*TAU);
  return WIND_DIRECTION*gust*WIND_SWAY*tree.height*u*u;
}

/** How far (m) a trunk strays from plumb at its height: a lean, and a bow that bends the upper trunk. */
vec2 trunkSway(Plant tree){
  float a=tree.seed.x*TAU*11.,b=tree.seed.y*TAU*7.;
  float y=max(tree.local.y,0.),u=y/tree.height;
  return vec2(cos(a),sin(a))*(tree.seed.z-.5)*.07*y+vec2(cos(b),sin(b))*.035*tree.height*u*u*(tree.seed.y-.3)+windSway(tree,u);
}

/** How a conifer grows (m): branch droop per metre of reach, crown base, width, whorl spacing, foliage fill at trunk and tips, tuft depth. */
struct ConiferForm{float droop;float base;float width;float spacing;vec2 fill;float tufts;};

/** Subalpine spruce: a narrow spire of dense whorls whose branches hang like skirts. */
ConiferForm spruceForm(Plant tree){
  float h=tree.height;
  return ConiferForm(SPRUCE_DROOP,h*mix(.04,.25,tree.seed.y),h*mix(.13,.18,tree.seed.z),mix(.75,1.2,tree.seed.x),vec2(.92,.5),.45);
}
/** Larch: a looser, feathery cone of lifting branches, the trunk showing through. */
ConiferForm larchForm(Plant tree){
  float h=tree.height;
  return ConiferForm(LARCH_DROOP,h*mix(.15,.35,tree.seed.y),h*mix(.16,.21,tree.seed.z),mix(1.,1.6,tree.seed.x),vec2(.65,.28),.75);
}

/**
 * Position along the stack of whorls (tier index plus fraction). Branches
 * droop with reach, and whorls are unevenly spaced up the trunk.
 */
float whorlCoordinate(Plant tree,ConiferForm form){
  vec3 q=tree.local;
  float radial=length(q.xz);
  // A branch leaves the trunk level and bends down toward its tip; the young branches at the top hang less.
  float bend=radial*(.45+.55*sat(radial/(form.width*.9)));
  float droop=form.droop*mix(1.,.35,smoothstep(.55,1.,q.y/tree.height));
  float along=(q.y+droop*bend-form.base)/form.spacing;
  return along+.22*sin(q.y*.9+tree.seed.z*40.)+.12*sin(q.y*2.3+tree.seed.x*17.);
}

/**
 * Distance (m) to one whorl's branches (x) and how shaded the point lies among
 * them (y: 0 at the tips and on top, toward 1 at the trunk and below).
 */
vec2 whorl(Plant tree,ConiferForm form,float tier){
  if(tier<0.)return vec2(1e3,0);
  vec3 q=tree.local;
  float radial=length(q.xz);
  float along=whorlCoordinate(tree,form);
  float attach=form.base+(tier+1.)*form.spacing;
  float rise=sat((tree.height-attach)/(tree.height-form.base));
  vec3 w=hashCell(ivec3(int(tier),ivec2(tree.seed.xz*65536.)),59u);
  // Five to seven branches per whorl, each tier turned and sized on its own,
  // and each branch its own length: some broken short, a few reaching out.
  float branches=5.+floor(w.z*3.);
  float sector=(atan(q.z,q.x)/TAU+.5)*branches+w.x;
  float lobe=pow(.5+.5*cos(sector*TAU),BRANCH_SHARPNESS);
  float limb=hashCell(ivec3(int(tier),int(mod(floor(sector+.5),branches)),int(tree.seed.x*65536.)),67u).x;
  float limbLength=mix(.55,1.15,limb)*(limb<.12?.5:1.);
  float reach=form.width*pow(rise,.9)*(.8+.3*w.y)*mix(BRANCH_GAP,1.,lobe)*limbLength+.2*sat(rise*4.);
  float within=sat(radial/reach);
  float fill=mix(form.fill.x,form.fill.y,within);
  // The uneven spacing steepens the tiers, so the plate distance is scaled down to stay safe.
  float plate=(abs(along-tier-.5)-fill*.5)*form.spacing*.6;
  // The underside of a tier lies in the shade of its own branches.
  float underside=sat(.5-(along-tier-.5)/max(fill,.1));
  return vec2(max(plate,(radial-reach)*.8),sat(1.-within+.3*underside));
}

#ifndef FOLIAGE_VOLUME
/** A conifer: distance (m), material, depth in the crown and tone. Each sample tests its own whorl and the nearest one. */
vec4 conifer(Plant tree,ConiferForm form,float material){
#else
/**
 * A conifer in metres: distance to the foliage of its crown (x, negative
 * inside), shade among the branches (y, as whorl() gives it) and distance to
 * the trunk (z). Each sample tests its own whorl and the nearest one.
 */
vec3 conifer(Plant tree,ConiferForm form){
#endif
  vec3 q=tree.local;
  float radial=length(q.xz);
  float along=whorlCoordinate(tree,form);
  float tier=floor(along);
  float neighbour=along-tier<.5?-1.:1.;
  vec2 crown=vec2(1e3,0);
  for(int k=0;k<2;k++){
    vec2 branches=whorl(tree,form,tier+float(k)*neighbour);
    if(branches.x<crown.x)crown=branches;
  }
  // The crown ends in a point, not a flat top.
  crown.x=max(crown.x,(q.y-tree.height+radial*2.5)*.4);
  if(crown.x<1.){
    float fp=footprintAt(tree.world);
    // The leader at the top is a bare spike: tufts fade out up there.
    float tuftScale=mix(1.,.3,smoothstep(.78,1.,q.y/tree.height));
    // Sprays of needles along each branch, in tufts a hand or two across.
    vec4 n=volumeNoise(tree.world,.003,fp);
    vec4 spray=volumeNoise(tree.world,.0011,fp);
    crown.x+=(.5-(n.g*.6+n.b*.4))*form.tufts*2.*tuftScale+(.5-spray.g)*form.tufts*.9*tuftScale;
    // Thin foliage at the tips and the lower edge of a tier lets the sky through in small holes.
    float thin=smoothstep(.35,.8,1.-crown.y);
    crown.x=max(crown.x,(spray.r-SKY_HOLE_LEVEL)*SKY_HOLE_DEPTH*thin*smoothstep(-.5*SKY_HOLE_DEPTH,-.1,crown.x));
    // Holes make the distance an over-estimate: step a little short.
    crown.x*=.85;
  }
  // The trunk tapers to the leader's tip inside the top whorls, so no cut end shows above the needles.
  float top=tree.height*CONIFER_TRUNK_TOP;
  float bark=trunkBase(tree.height,q.y)*pow(sat(1.-q.y/top),.7);
  float trunk=max(radial-bark,q.y-top);
#ifndef FOLIAGE_VOLUME
  return crown.x<trunk?vec4(crown.x,material,crown.y,tree.seed.y):vec4(trunk,MAT_BARK,0,tree.seed.y);
#else
  return vec3(crown,trunk);
#endif
}

/** A dead spruce: a silver trunk with a broken top and the stubs of its branches. */
vec4 snag(Plant tree){
  vec3 q=tree.local;
  float h=tree.height*mix(.6,.9,tree.seed.y);
  float radial=length(q.xz);
  float bark=trunkBase(tree.height,q.y)*.8*(1.-.6*sat(q.y/h));
  float trunk=max(radial-bark,q.y-h);
  float along=(q.y+.3*radial)/.7;
  float tier=floor(along);
  vec3 w=hashCell(ivec3(int(tier),ivec2(tree.seed.xz*65536.)),61u);
  float spikes=pow(.5+.5*cos(5.*atan(q.z,q.x)+w.x*TAU),6.);
  float reach=mix(1.6,.3,sat(q.y/h))*spikes*w.y;
  float stub=max(max(abs(along-tier-.5)*.7-.035,radial-reach)*.7,q.y-h);
  return vec4(min(trunk,stub),MAT_DEADWOOD,0,tree.seed.y);
}

/** Distance (m) to the three limbs that fork from a broadleaf trunk and climb into its crown, seen through the thin underside of the foliage. */
float broadleafLimbs(Plant tree,float base,float crownCentre){
  vec3 origin=vec3(0,base*.6,0);
  float reach=(crownCentre-origin.y)/LIMB_CLIMB*.5;
  float turn=fract(tree.seed.x*9.1)*TAU;
  float nearest=1e3;
  for(int k=0;k<3;k++){
    float a=turn+float(k)*2.1+.5*sin(float(k)*5.+tree.seed.y*30.);
    vec3 dir=normalize(vec3(cos(a)*.75,LIMB_CLIMB,sin(a)*.75));
    vec3 rel=tree.local-origin;
    float along=clamp(dot(rel,dir),0.,reach);
    float radius=trunkBase(tree.height,origin.y)*.5*(1.-.7*along/reach);
    nearest=min(nearest,distance(rel,dir*along)-radius);
  }
  return nearest;
}

#ifndef FOLIAGE_VOLUME
/** A broadleaf tree: a dome of leaf clumps over a bare lower trunk. */
vec4 broadleaf(Plant tree){
#else
/** A broadleaf tree, a dome of leaf clumps over a bare lower trunk, in the parts of conifer(). */
vec3 broadleaf(Plant tree){
#endif
  vec3 q=tree.local;
  float h=tree.height;
  float base=h*mix(.2,.4,tree.seed.y);
  float width=h*mix(.24,.34,tree.seed.z);
  // Not a ball: the crown is a few lobes that swell and recede with height, off-centre over the trunk.
  float ang=atan(q.z,q.x);
  float lobes=1.+.26*sin(3.*ang+tree.seed.x*40.+q.y*.22)+.16*sin(5.*ang+tree.seed.z*30.-q.y*.31);
  // One side of the crown is fuller, as the tree grows toward the light and away from its neighbours.
  lobes*=1.+BROADLEAF_LOPSIDE*cos(ang-fract(tree.seed.z*13.7)*TAU);
  vec3 radii=vec3(width*lobes,(h-base)*.5,width*lobes);
  vec2 offset=vec2(cos(tree.seed.x*TAU*5.),sin(tree.seed.x*TAU*5.))*width*.3;
  vec3 centre=vec3(offset.x,h-radii.y,offset.y);
  float shell=length((q-centre)/radii);
  float crown=(shell-1.)*min(width,radii.y);
  if(crown<width*.6){
    float fp=footprintAt(tree.world);
    // Big lobes of foliage with sky between them, then the smaller clumps on each.
    vec4 lobeNoise=volumeNoise(tree.world,.018,fp);
    vec4 n=volumeNoise(tree.world,.008,fp);
    crown+=((.5-lobeNoise.g)*.5+(.55-(n.g*.65+n.b*.35))*.45)*width;
    // Thin foliage near the rim lets the sky through in holes a hand or two wide.
    // The underside is the thinner: more holes there.
    float lowerHalf=1.-smoothstep(base,centre.y,q.y);
    crown=max(crown,(n.r-mix(.78,.64,lowerHalf))*width*1.2*smoothstep(-.4*width,-.1*width,crown));
  }
  // The deeper pits make the distance an over-estimate: step a little short.
  crown*=.85;
  float bark=trunkBase(h,q.y)*(1.-.55*sat(q.y/h));
  float trunk=max(length(q.xz)-bark,q.y-centre.y);
  if(q.y<centre.y&&dot(q.xz,q.xz)<width*width*2.)trunk=min(trunk,broadleafLimbs(tree,base,centre.y));
#ifndef FOLIAGE_VOLUME
  return crown<trunk?vec4(crown,MAT_LEAVES,sat(1.-shell),tree.seed.y):vec4(trunk,MAT_BARK,0,tree.seed.y);
#else
  return vec3(crown,sat(1.-shell),trunk);
#endif
}

/**
 * A shrub (dwarf pine, alder, juniper, heather): a lobed cushion of its own proportions and heading,
 * sunk into the turf, its canopy pitted by dark gaps between the sprays.
 */
vec4 shrub(Plant bush){
  float size=bush.height;
  float turn=fract(bush.seed.x*13.7)*TAU;
  vec3 l=bush.local;
  l.xz=mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*l.xz;
  float lobes=1.+.22*sin(3.*atan(l.z,l.x)+bush.seed.z*40.)+.12*sin(5.*atan(l.z,l.x)+bush.seed.y*23.);
  vec3 radii=size*vec3(mix(.85,1.5,fract(bush.seed.x*7.3))*lobes,mix(.5,.9,bush.seed.x),mix(.6,1.05,bush.seed.y)*lobes);
  // Three habits: about a third stand tall, narrow and open (juniper, willow), a few spread as flat mats (heather),
  // the rest are cushions. Widths stay inside SHRUB_SPAN and heights inside SHRUB_REACH.
  float upright=smoothstep(.6,.78,fract(bush.seed.y*5.3+bush.seed.x*3.1));
  float mat=1.-smoothstep(.0,.16,fract(bush.seed.z*7.9+.37))*(1.-upright);
  mat*=1.-upright;
  radii.y*=mix(mix(1.,1.55,upright),.55,mat);
  radii.xz*=mix(mix(1.,.62,upright),1.12,mat);
  float shell=length((l-vec3(0,radii.y*.25,0))/radii);
  float d=(shell-1.)*min(radii.y,radii.z*.9);
  if(d<.6){
    vec4 n=volumeNoise(bush.world,.0024,footprintAt(bush.world));
    d+=(.5-(n.g*.6+n.b*.4))*size*.5;
    // Pits between the sprays, where the canopy is open and shows the dark inside.
    d=max(d,(n.b-mix(.64,.5,upright))*size*.4);
  }
  return vec4(d,MAT_SHRUB,sat(1.-shell),bush.seed.z);
}

/** Shrub cover: thickets along forest edges, a belt of dwarf pine at the tree line, a few bushes in pasture. */
float shrubDensity(vec2 xz,float ground,float upness,float woods){
  float edge=sat(woods*3.)*(1.-smoothstep(.55,.95,woods));
  float krummholz=smoothstep(treeLine-.14,treeLine-.04,ground)*(1.-smoothstep(treeLine+.06,treeLine+.18,ground));
  float scatter=smoothstep(.45,.8,planarNoise(xz,.32,.91,0.).g);
  float level=smoothstep(.7,.85,upness);
  float dry=smoothstep(waterLevel+.003,waterLevel+.012,ground);
  float bare=1.-smoothstep(snowLine-.1,snowLine,ground);
  // Shrubs grow in thickets some tens of metres across, with open ground and the odd loner between.
  float thicket=smoothstep(.5,.66,planarNoise(xz,.075,.97,0.).b);
  return sat(edge*.85*(.25+.75*thicket)+krummholz*scatter*.9+scatter*(.025+.6*thicket*thicket))*level*dry*bare*sat(forest*1.5);
}

/** Share of shrubs drawn as a tint of the ground rather than modelled, at a distance from the eye. */
float shrubsAsTint(float fromEye){return smoothstep(SHRUB_RANGE*.6,SHRUB_RANGE,fromEye);}

#ifndef FOLIAGE_VOLUME
vec4 nearestTree(vec3 p,Plot plot,vec4 best){
#else
/**
 * The modelled plants at a point. Solid: the nearest trunk, snag or shrub
 * (distance km, material, depth in its crown, tone). Foliage: a volume like
 * cloud (extinction per km summed over the crowns there, then the material,
 * exposure and tone of the densest; exposure is how open the needles there
 * are to light, low deep in a clump or near the trunk). CrownGap: distance
 * (km) to the nearest crown's soft rim, 0 inside it.
 */
struct PlantSample{vec4 solid;vec4 foliage;float crownGap;};

/** No plant nearer than gap (km). */
PlantSample noPlantSample(float gap){return PlantSample(vec4(gap,0,0,0),vec4(0),gap);}

/** Extinction (per km) of a crown's foliage: dense spruce needles, airy larch, leaves between. */
float foliageExtinction(float material){
  float perMetre=material==MAT_LARCH?FOLIAGE_EXTINCTION.y:material==MAT_LEAVES?FOLIAGE_EXTINCTION.z:FOLIAGE_EXTINCTION.x;
  return perMetre*1000.;
}
float foliageSpecies(float material){return material==MAT_LARCH?LARCH:material==MAT_LEAVES?BROADLEAF:SPRUCE;}

/**
 * Adds a crown (parts in metres, as conifer() gives them) to the sample. Its
 * rim fades over a pixel at least, so that a crown far away blurs instead of
 * flickering, as a cloud edge does.
 */
void addCrown(inout PlantSample plants,vec3 parts,float material,float tone,float rim){
  float trunk=parts.z*.001;
  if(trunk<plants.solid.x)plants.solid=vec4(trunk,MAT_BARK,0,tone);
  plants.crownGap=min(plants.crownGap,max(parts.x-rim,0.)*.001);
  float extinction=foliageExtinction(material);
  float density=extinction*smoothstep(rim,-rim,parts.x);
  if(density<=0.)return;
  plants.foliage.x+=density;
  // Light reaches into the foliage from its nearest surface, and less of it toward the trunk.
  float exposure=exp(-max(-parts.x,0.)*extinction*FOLIAGE_SELF_SHADE)*(1.-.6*parts.y);
  if(density*2.>=plants.foliage.x)plants.foliage.yzw=vec3(material,exposure,tone);
}

void addTrees(vec3 p,Plot plot,inout PlantSample plants){
#endif
  vec2 i=floor(p.xz/TREE_CELL);
#ifdef FOLIAGE_VOLUME
  float rim=max(FOLIAGE_RIM,footprintAt(p)*1000.);
#endif
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec2 cell=i+vec2(x,y);
    vec3 r=treeHash(cell);
    vec2 trunk=trunkPosition(cell,r);
#ifndef FOLIAGE_VOLUME
    if(distance(p.xz,trunk)-crownReach(r,plot.ground)>=best.x)continue;
#else
    if(distance(p.xz,trunk)-crownReach(r,plot.ground)-rim*.001>=min(plants.solid.x,plants.crownGap))continue;
#endif
    vec3 traits=treeTraits(cell);
    vec3 foot=vec3(trunk.x,rootHeight(trunk),trunk.y);
    if(clearedForCamera(trunk,traits)||!drawnAsModel(foot,traits))continue;
    float presence=sat((forestDensity(trunk,foot.y,plot.normal.y)*groveFactor(trunk)-r.z)*6.);
    if(presence<=0.)continue;
    vec3 seed=hashCell(ivec3(ivec2(cell)+ivec2(1<<20),7),211u);
    Plant tree=Plant((p-foot)*1000.,treeHeight(r.x,presence,foot.y)*1000.,seed,p);
    tree.local.xz-=trunkSway(tree);
    float species=treeSpecies(r.y,foot.y);
#ifndef FOLIAGE_VOLUME
    vec4 hit;
    if(species==BROADLEAF)hit=broadleaf(tree);
    else if(deadSnag(species,traits))hit=snag(tree);
#else
    if(deadSnag(species,traits)){
      vec4 dead=snag(tree);
      dead.x*=.001;
      if(dead.x<plants.solid.x)plants.solid=dead;
      continue;
    }
    vec3 parts;
    if(species==BROADLEAF)parts=broadleaf(tree);
#endif
    else{
      // GLSL ES has no ?: for structs.
      ConiferForm form=spruceForm(tree);
      if(species==LARCH)form=larchForm(tree);
#ifndef FOLIAGE_VOLUME
      hit=conifer(tree,form,species==LARCH?MAT_LARCH:MAT_NEEDLES);
#else
      parts=conifer(tree,form);
#endif
    }
#ifndef FOLIAGE_VOLUME
    hit.x*=.001;
    if(hit.x<best.x)best=hit;
#else
    float material=species==BROADLEAF?MAT_LEAVES:species==LARCH?MAT_LARCH:MAT_NEEDLES;
    addCrown(plants,parts,material,seed.y,rim);
#endif
  }
#ifndef FOLIAGE_VOLUME
  return best;
#endif /* ! FOLIAGE_VOLUME */
}

vec4 nearestShrub(vec3 p,Plot plot,vec4 best){
  vec2 i=floor(p.xz/SHRUB_CELL);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec2 cell=i+vec2(x,y);
    vec3 r=hashCell(ivec3(ivec2(cell)+ivec2(1<<20),11),251u);
    vec2 centre=(cell+.15+.7*r.xy)*SHRUB_CELL;
    if(distance(p.xz,centre)-shrubSize(r.x)*SHRUB_SPAN>=best.x)continue;
    if(fract(r.z*31.7)<shrubsAsTint(distance(centre,eye.xz)))continue;
    float foot=rootHeight(centre);
    if(r.z>=shrubDensity(centre,foot,plot.normal.y,forestDensity(centre,foot,plot.normal.y)))continue;
    vec3 seed=hashCell(ivec3(ivec2(cell)+ivec2(1<<20),13),263u);
    Plant bush=Plant((p-vec3(centre.x,foot,centre.y))*1000.,shrubSize(r.x)*1000.,seed,p);
    vec4 hit=shrub(bush);
    hit.x*=.001;
    if(hit.x<best.x)best=hit;
  }
  return best;
}

#ifndef FOLIAGE_VOLUME
/** Nearest modelled tree or shrub: distance (km), material, depth inside its crown (0 at the rim) and tone. */
vec4 vegetation(vec3 p,Plot plot){
#else
/** The modelled trees and shrubs at a point; above the crowns, only the clearance to them. */
PlantSample vegetation(vec3 p,Plot plot){
#endif
  float above=p.y-plot.ground;
  // Trees uphill stand higher than the ground under the point.
  float slope=length(plot.normal.xz)/plot.normal.y;
  float clearance=above-TALLEST_TREE-TALLEST_TREE*.4*slope-.002;
#ifndef FOLIAGE_VOLUME
  if(clearance>0.)return vec4(clearance,0,0,0);
  vec4 best=vec4(1e3,0,0,0);
#else
  if(clearance>0.)return noPlantSample(clearance);
  PlantSample plants=noPlantSample(1e3);
#endif
  float fromEye=distance(p,eye);
#ifndef FOLIAGE_VOLUME
  if(plot.woods>0.)best=nearestTree(p,plot,best);
  if(above<SHRUB_REACH&&fromEye<SHRUB_RANGE+SHRUB_CELL*2.)best=nearestShrub(p,plot,best);
  return best;
#else
  if(plot.woods>0.)addTrees(p,plot,plants);
  if(plants.foliage.x>0.){
    // Clumps of needles and leaves with sky between them; further out they blur to their mean.
    vec4 clumps=volumeNoise(p,FOLIAGE_CLUMP_KM,fromEye*pixelAngle);
    plants.foliage.x*=.55+.9*smoothstep(.3,.7,clumps.g);
    plants.foliage.z*=.5+clumps.b;
  }
  if(above<SHRUB_REACH&&fromEye<SHRUB_RANGE+SHRUB_CELL*2.)plants.solid=nearestShrub(p,plot,plants.solid);
  return plants;
#endif
}

/**
 * Distance (km) to upright cylinders that hold every modelled tree and shrub
 * near the point: a cheap lower bound of the distance to the plants. Sizes
 * use densities loosened to the point, so the cylinders are never too small.
 */
float plantBounds(vec3 p,Plot plot){
  float bound=1e3;
  float fromEye=distance(p,eye);
  if(plot.woods>0.){
    vec2 i=floor(p.xz/TREE_CELL);
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
      vec2 cell=i+vec2(x,y);
      vec3 r=treeHash(cell);
      float presence=sat((plot.woods*GROVE_DENSITY.y-r.z)*6.);
      if(presence<=0.)continue;
      vec2 trunk=trunkPosition(cell,r);
      float radial=distance(p.xz,trunk);
      // A tree this far beyond the nearest bound so far cannot lower it.
      if((radial-MAX_BOUND_GIRTH)*.95>=bound)continue;
      vec3 traits=treeTraits(cell);
      vec3 foot=vec3(trunk.x,rootHeight(trunk),trunk.y);
      if(clearedForCamera(trunk,traits)||!drawnAsModel(foot,traits))continue;
      float height=treeHeight(r.x,presence,foot.y);
      float rise=p.y-foot.y;
      float species=treeSpecies(r.y,foot.y);
      // Conifers fit a cone, so rays skimming the spires stay outside their bounds.
      float girth=species==BROADLEAF?height*BROADLEAF_REACH+.0015:(height*(species==LARCH?.24:.21)+.0012)*sat(1.-rise/(height*1.06))+height*.07*sat(rise/height);
      bound=min(bound,max((radial-girth)*.95,rise-height*1.08-.001));
    }
  }
  // Shrubs stand within SHRUB_REACH of the ground, so high above it they cannot lower a bound already found.
  if(fromEye<SHRUB_RANGE+SHRUB_CELL*2.&&p.y-plot.ground-SHRUB_REACH-.002<bound){
    // The density is looked up once, and only for a cell near enough to matter.
    float density=-1.;
    vec2 i=floor(p.xz/SHRUB_CELL);
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
      vec2 cell=i+vec2(x,y);
      vec3 r=hashCell(ivec3(ivec2(cell)+ivec2(1<<20),11),251u);
      vec2 centre=(cell+.15+.7*r.xy)*SHRUB_CELL;
      float size=shrubSize(r.x);
      float sideways=distance(p.xz,centre)-size*SHRUB_SPAN;
      if(sideways>=bound)continue;
      if(density<0.)density=shrubDensity(p.xz,plot.ground,plot.normal.y,plot.cover)+.15;
      if(r.z>=density)continue;
      bound=min(bound,max(sideways,p.y-rootHeight(centre)-size*1.4));
    }
  }
  return bound;
}

/** Plants closer than this (km) to their bounds are measured exactly. */
const float PLANT_BOUND_MARGIN=.0005;
const int HIT_BISECTIONS=6;

/** A margin (km) wider than any bound: the plants are always measured exactly. */
const float ALWAYS_EXACT=1e3;

/** Whether a point at distance t (km) from the eye can show modelled plants. */
bool amongPlantModels(float t){return t<=TREE_MODEL_RANGE.y+TREE_CELL*3.;}

#ifndef FOLIAGE_VOLUME
/**
 * Gaps (km) from a point: above the ground with its relief and far crowns
 * (soil), to the nearest modelled plant (plant: distance, material, depth in
 * its crown, tone; exact within exactWithin of the plant bounds, else 1e3)
 * and to those bounds (bound).
 */
struct SceneGaps{float soil;vec4 plant;float bound;};
#else
struct SceneGaps{float soil;PlantSample plants;float bound;};
#endif

SceneGaps sceneGaps(vec3 p,float t,float exactWithin){
  float ground=groundHeight(p.xz,t);
#ifndef FOLIAGE_VOLUME
  SceneGaps gaps=SceneGaps(p.y-ground,vec4(1e3,0,0,0),1e3);
#else
  SceneGaps gaps=SceneGaps(p.y-ground,noPlantSample(1e3),1e3);
#endif
  if(detailFade(t)<=0.)return gaps;
  vec3 normal=bakedNormal(surfaceAt(p.xz));
  Plot plot=Plot(ground,normal,modelledWoods(p,ground,normal.y),forestDensity(p.xz,ground,normal.y));
  gaps.soil-=detailHeight(p.xz,ground,plot.normal,plot.cover,t);
  if(!amongPlantModels(t))return gaps;
  gaps.bound=plantBounds(p,plot);
#ifndef FOLIAGE_VOLUME
  if(gaps.bound<=exactWithin)gaps.plant=vegetation(p,plot);
#else
  if(gaps.bound<=exactWithin)gaps.plants=vegetation(p,plot);
#endif
  return gaps;
}

/**
 * Whether a solid plant gap measures a real plant (it has a material). Above
 * the crowns, vegetation() returns only the clearance to the tallest tree: a
 * lower bound for stepping, never a surface to hit or to cast shade.
 */
#ifndef FOLIAGE_VOLUME
bool isPlantSurface(vec4 plant){return plant.y>0.;}
#else
bool isPlantSurface(vec4 solid){return solid.y>0.;}
#endif

/** Gap (km) to a plant surface that a ray can hit; 1e3 where only a bound is known. */
#ifndef FOLIAGE_VOLUME
float plantSurface(SceneGaps gaps){return isPlantSurface(gaps.plant)?gaps.plant.x:1e3;}
#else
float plantSurface(SceneGaps gaps){return isPlantSurface(gaps.plants.solid)?gaps.plants.solid.x:1e3;}

// ---------------------------------------------------------------- foliage seen
/**
 * Light from the foliage a ray passes through, premultiplied by its opacity:
 * albedo to be lit by the sun (reflects) and from behind (glows), albedo open
 * to the sky (skyLit), the share of the view behind that shows through, and
 * the opacity-weighted distance (km) of the foliage.
 */
struct FoliageView{vec3 reflects;vec3 glows;vec3 skyLit;float transmittance;float distanceSum;};

FoliageView clearView(){return FoliageView(vec3(0),vec3(0),vec3(0),1.,0.);}
bool foliageSeen(FoliageView view){return view.transmittance<1.;}
float foliageDistance(FoliageView view){return view.distanceSum/max(1.-view.transmittance,1e-6);}

/** Adds the foliage met over a step of ds (km) at distance t. Where it is less exposed, sky and sun reach less of it. */
void addFoliage(inout FoliageView view,vec4 foliage,float t,float ds,vec2 xz){
  float alpha=1.-exp(-foliage.x*ds);
  if(alpha<=0.)return;
  float weight=view.transmittance*alpha;
  float exposure=foliage.z;
  // A crown is lit from one side by a sun that is warm and a sky that is grey; a surface turns that into green by its
  // normal, a volume has none, so the leaves' own colour is pushed toward green here (needles and larch less).
  vec3 leafy=foliage.y==MAT_LEAVES?vec3(.92,1.3,.6):vec3(.95,1.15,.75);
  vec3 albedo=crownColour(foliageSpecies(foliage.y),foliage.w,smoothstep(.45,1.,exposure))*leafy*standTint(xz)*weight;
  float through=foliage.y==MAT_NEEDLES?.15:.6;
  view.reflects+=albedo*exposure;
  view.glows+=albedo*through*exposure;
  view.skyLit+=albedo*(.3+.7*exposure);
  view.distanceSum+=weight*t;
  view.transmittance*=1.-alpha;
}

/** Once almost nothing shows through, the foliage is taken as opaque, so the ray can stop. */
bool hideBehindFoliage(inout FoliageView view){
  if(view.transmittance>=FOLIAGE_HIDDEN)return false;
  float scale=1./(1.-view.transmittance);
  view.reflects*=scale;
  view.glows*=scale;
  view.skyLit*=scale;
  view.distanceSum*=scale;
  view.transmittance=0.;
  return true;
}

/** Step (km) through a crown: about a pixel, at random lengths so the samples average out. */
float foliageStep(float t,int i){return max(FOLIAGE_STEP,t*pixelAngle*2.5)*(.5+fract(lightJitter+float(i)*.618));}
#endif

// ---------------------------------------------------------------- plant probes
/**
 * The modelled plants a camera ray met, for shading: whether it ends on a
 * plant surface, that plant, its normal and the sun light left after the
 * plants. While probing, shade is the darkest soft-shadow ratio of solid
 * plants so far, and sunReach how far (km) toward the sun the shadow march has
 * got. With volume crowns, also the foliage in front (view), the optical depth
 * of foliage the shadow march crossed (sunDepth) and where it started (sunFrom).
 */
#ifndef FOLIAGE_VOLUME
struct PlantProbe{bool struck;vec4 hit;vec3 normal;float shade;float sunReach;};
#else
struct PlantProbe{bool struck;vec4 hit;vec3 normal;FoliageView view;float shade;float sunDepth;vec3 sunFrom;float sunReach;};
#endif

const int NORMAL_TAPS=4;
/** Probe steps after a hit: the hit itself, the normal taps, then the shadow march. */
#ifndef FOLIAGE_VOLUME
const int PLANT_PROBES=1+NORMAL_TAPS+MODEL_SHADOW_STEPS;
#else
const int FIRST_SHADOW_STEP=1+NORMAL_TAPS;
const int PLANT_PROBES=FIRST_SHADOW_STEP+MODEL_SHADOW_STEPS;
#endif

#ifndef FOLIAGE_VOLUME
PlantProbe noPlants(){return PlantProbe(false,vec4(1e3,0,0,0),vec3(0),1.,.0006);}
#else
PlantProbe noPlants(){return PlantProbe(false,vec4(1e3,0,0,0),vec3(0),clearView(),1.,0.,vec3(0),.0006);}

/**
 * First probe step for a ray that ended at hi (km; negative without a hit).
 * The one shadow march starts from the foliage when that hides most of the
 * view behind it, else from the hit.
 */
int beginProbe(inout PlantProbe plants,vec3 ro,vec3 rd,float hi){
  bool fromFoliage=hi<0.||plants.view.transmittance<=.5;
  plants.sunFrom=ro+rd*(fromFoliage?foliageDistance(plants.view):hi);
  return hi<0.?FIRST_SHADOW_STEP:0;
}
#endif

/** Plants nearer than this (km) to the shadow march darken it, so within it they are measured exactly. */
float shadowExactWithin(PlantProbe probe){return max(PLANT_BOUND_MARGIN,probe.sunReach/MODEL_SHADOW_SHARPNESS);}

bool isNormalTap(int step){return step>=1&&step<=NORMAL_TAPS;}
bool isShadowStep(int step){return step>NORMAL_TAPS;}
/** Corners of a tetrahedron, for central differences in four taps. */
vec3 tetraCorner(int i){return vec3((i+3)>>1&1,i>>1&1,i&1)*2.-1.;}

/**
 * Where a probe step samples: the hit, a normal tap around it, or a point of
 * the shadow march, which starts a little way out so a surface facing the sun
 * does not shade itself.
 */
vec3 probePoint(PlantProbe probe,int step,vec3 hit){
  if(isNormalTap(step))return hit+tetraCorner(step-1)*max(.00004,footprintAt(hit)*.5);
#ifndef FOLIAGE_VOLUME
  if(isShadowStep(step))return hit+sunDir*probe.sunReach;
#else
  if(isShadowStep(step))return probe.sunFrom+sunDir*probe.sunReach;
#endif
  return hit;
}

/** Adds the gaps measured at a probe step; false once the shadow march is done. */
bool addProbeSample(inout PlantProbe probe,int step,SceneGaps gaps){
#ifdef FOLIAGE_VOLUME
  vec4 solid=gaps.plants.solid;
#endif
  if(step==0){
#ifndef FOLIAGE_VOLUME
    probe.hit=gaps.plant;
#else
    probe.hit=solid;
#endif
    probe.struck=plantSurface(gaps)<gaps.soil;
  }else if(isNormalTap(step)){
#ifndef FOLIAGE_VOLUME
    probe.normal+=tetraCorner(step-1)*gaps.plant.x;
#else
    probe.normal+=tetraCorner(step-1)*solid.x;
#endif
  }else{
    // Only a measured plant (a material) darkens. A bound is just a lower limit, and its cones
    // also stand where the density leaves no tree: their shade would be of trees that are not there.
#ifndef FOLIAGE_VOLUME
    bool measured=isPlantSurface(gaps.plant);
    if(measured)probe.shade=min(probe.shade,MODEL_SHADOW_SHARPNESS*gaps.plant.x/probe.sunReach);
    if(probe.shade<.01||probe.sunReach>MODEL_SHADOW_REACH)return false;
    probe.sunReach+=clamp(measured?gaps.plant.x:gaps.bound,.0003,.005);
#else
    bool measured=isPlantSurface(solid);
    if(measured)probe.shade=min(probe.shade,MODEL_SHADOW_SHARPNESS*solid.x/probe.sunReach);
    float crown=gaps.plants.crownGap>0.?gaps.plants.crownGap:FOLIAGE_SUN_STEP;
    float stride=clamp(min(measured?solid.x:gaps.bound,crown),.0003,.005);
    probe.sunDepth+=gaps.plants.foliage.x*stride;
    if(probe.shade<.01||probe.sunDepth>FOLIAGE_OPAQUE||probe.sunReach>MODEL_SHADOW_REACH)return false;
    probe.sunReach+=stride;
#endif
  }
  return true;
}

#ifdef FOLIAGE_VOLUME
/** Sun light let through by foliage of this optical depth; light scattered on among the needles lifts the deep shade. */
float foliageTransmit(float depth){return exp(-depth)*.75+exp(-depth*.25)*.25;}

#endif
void finishProbe(inout PlantProbe probe){
  // Equal taps cancel out; normalize(0) is NaN, which prints as a white speck.
  if(probe.struck)probe.normal=dot(probe.normal,probe.normal)>0.?normalize(probe.normal):vec3(0,1,0);
#ifndef FOLIAGE_VOLUME
  probe.shade=sunDir.y>0.?smoothstep(0.,1.,sat(probe.shade)):1.;
#else
  probe.shade=sunDir.y>0.?smoothstep(0.,1.,sat(probe.shade))*foliageTransmit(probe.sunDepth):1.;
#endif
}

// ---------------------------------------------------------------- march
/**
 * Distance to the terrain along a ray, or -1. A detailed march includes the
 * relief and plants, and near hits probe the plants for shading (plants).
 * Volume crowns are gathered as the ray passes them (plants.view), and the
 * ray stops where they hide the rest. D3D inlines every call, so the scene is
 * sampled at one place only: the same loop marches, bisects a bracketed hit,
 * then probes the plants.
 */
float traceTerrain(vec3 ro,vec3 rd,float tMax,int maxSteps,bool detailed,out PlantProbe plants){
  plants=noPlants();
  float top=maxHeight+TREE_HEIGHT*1.6+.01;
  float t=0.;
  if(ro.y>top){
    if(rd.y>=0.)return -1.;
    t=(top-ro.y)/rd.y;
  }
  if(rd.y>0.)tMax=min(tMax,(top-ro.y)/rd.y);
  float previous=t;
  float lo=0.,hi=0.;
  int bisections=0;
  // Probe step after the hit at hi; -1 while marching.
  int probe=-1;
  for(int i=0;i<720+HIT_BISECTIONS+PLANT_PROBES;i++){
    bool probing=probe>=0;
    if(!probing&&bisections==0){
#ifndef FOLIAGE_VOLUME
      if(t>tMax)return -1.;
      // Out of steps: the ray ends where it got to.
      if(i>=maxSteps){
        if(!detailed||!amongPlantModels(t))return t;
        hi=t;probe=0;probing=true;
#else
      if(t>tMax){
        // Past the end with foliage seen: only its shade is left to find.
        if(!foliageSeen(plants.view))return -1.;
        hi=-1.;probe=beginProbe(plants,ro,rd,hi);probing=true;
      }else if(i>=maxSteps){
        // Out of steps: the ray ends where it got to.
        if(!detailed||!amongPlantModels(t)&&!foliageSeen(plants.view))return t;
        hi=t;probe=beginProbe(plants,ro,rd,hi);probing=true;
#endif
      }
    }
    if(probing){
      if(probe>=PLANT_PROBES||(isShadowStep(probe)&&sunDir.y<=0.))break;
      if(isNormalTap(probe)&&!plants.struck){probe++;continue;}
    }
    float s=bisections>0?.5*(lo+hi):probing?hi:t;
    vec3 p=probing?probePoint(plants,probe,ro+rd*hi):ro+rd*s;
#ifndef FOLIAGE_VOLUME
    SceneGaps gaps=SceneGaps(p.y-baseHeight(p.xz),vec4(1e3,0,0,0),1e3);
#else
    SceneGaps gaps=SceneGaps(p.y-baseHeight(p.xz),noPlantSample(1e3),1e3);
#endif
    float sink=earthDrop(probing?hi:s);
    if(detailed){
      // The hit and its normal taps measure the plants exactly, as their surface
      // must be continuous; the march and the shadow trust the bounds when far.
      bool shadowStep=probing&&isShadowStep(probe);
      float exactWithin=!probing?PLANT_BOUND_MARGIN:shadowStep?shadowExactWithin(plants):ALWAYS_EXACT;
      gaps=sceneGaps(p,shadowStep?0.:s,exactWithin);
    }
    gaps.soil+=sink;
    if(probing){
      if(!addProbeSample(plants,probe,gaps))break;
      probe++;
      continue;
    }
    float gap=min(gaps.soil,plantSurface(gaps));
    if(bisections>0){
      if(gap<0.)hi=s;else lo=s;
      if(--bisections>0)continue;
#ifndef FOLIAGE_VOLUME
      if(!detailed||!amongPlantModels(hi))return hi;
      probe=0;
#else
      if(!detailed||!amongPlantModels(hi)&&!foliageSeen(plants.view))return hi;
      probe=beginProbe(plants,ro,rd,hi);
#endif
      continue;
    }
    if(gap<.00022*t+.00003){
      lo=previous;hi=t;bisections=HIT_BISECTIONS;
      continue;
    }
    previous=t;
    // The heightfield and the plant bounds allow long strides; inside the bounds,
#ifndef FOLIAGE_VOLUME
    // plants are true distances, crossed in safe steps down to a pixel.
#else
    // solid plants are true distances, crossed in safe steps down to a pixel,
    // and crowns are crossed in pixel steps that gather their foliage.
#endif
    float stride=.0004+t*.0016;
#ifndef FOLIAGE_VOLUME
    float near=gaps.bound>PLANT_BOUND_MARGIN?max(gaps.bound*.9,stride):max(gaps.plant.x*.7,.00003+t*pixelAngle);
    t+=min(max(gaps.soil*.42,stride),near);
#else
    PlantSample near=gaps.plants;
    float pixel=.00003+t*pixelAngle;
    float crown=near.crownGap>0.?max(near.crownGap*.7,pixel):foliageStep(t,i);
    float reach=gaps.bound>PLANT_BOUND_MARGIN?max(gaps.bound*.9,stride):min(max(near.solid.x*.7,pixel),crown);
    float ds=min(max(gaps.soil*.42,stride),reach);
    addFoliage(plants.view,near.foliage,t,ds,(ro+rd*t).xz);
    if(hideBehindFoliage(plants.view)){
      hi=-1.;probe=beginProbe(plants,ro,rd,hi);
      continue;
    }
    t+=ds;
#endif
  }
  if(probe<0)return t<tMax?t:-1.;
  finishProbe(plants);
  return hi;
}

vec3 terrainNormal(vec2 xz,float t,vec3 nBase,float ground){
  if(detailFade(t)<=0.)return nBase;
  // Differences at the pixel footprint, but no finer than the smallest relief.
  float e=max(.00003,t*pixelAngle);
  float d0=detailHeight(xz,ground,nBase,forestDensity(xz,ground,nBase.y),t);
  float dx=detailHeight(xz+vec2(e,0),ground,nBase,forestDensity(xz+vec2(e,0),ground,nBase.y),t);
  float dz=detailHeight(xz+vec2(0,e),ground,nBase,forestDensity(xz+vec2(0,e),ground,nBase.y),t);
  vec3 g=nBase/nBase.y;
  return normalize(vec3(g.x-(dx-d0)/e,1.,g.z-(dz-d0)/e));
}

// ---------------------------------------------------------------- sky
vec3 starField(vec3 rd){
  vec3 g=rd*420.;
  vec3 h=hashCell(ivec3(floor(g))+ivec3(1<<16),97u);
  vec3 d=fract(g)-(.25+.5*h.zxy);
  float core=exp(-dot(d,d)*90.);
  return vec3(.85,.92,1.)*step(.982,h.x)*core*pow(h.y,5.)*7.*smoothstep(0.,.2,rd.y);
}

vec3 skyRadiance(vec3 rd,float mu,out vec3 air){
  float y=rd.y+.035;
  float fall=sqrt(.0009+y*y);
  vec3 high=mix(zenith,horizon,exp(-9.1*fall));
  vec3 low=mix(below,horizon,exp(-6.5*fall));
  vec3 color=mix(low,high,smoothstep(-.09,.06,y));
  float a=max(0.,1.-mu);
  vec3 glow=sunColor*halo;
  color+=glow*(.028*exp(-4.9*a)+.152*exp(-30.*a));
  air=color;
  if(rd.y>0.&&cirrus>0.){
    float lift=rd.y+.09;
    // Ice streaks: long along the wind, narrow across it, bent into hooks by a slow warp.
    vec2 dome=rd.xz/lift+cloudShift*.05;
    vec2 streak=vec2(dot(dome,CLOUD_WIND),dot(dome,vec2(-CLOUD_WIND.y,CLOUD_WIND.x)));
    float fp=pixelAngle/(lift*lift);
    vec2 q=streak*vec2(.03,.11);
    q+=(planarNoise(q*.4,1.,.41,fp*.1).rg-.5)*vec2(.05,.22);
    float wisp=planarNoise(q,1.,.83,fp*.08).r*.6+planarNoise(q*vec2(2.2,3.4),1.,.29,fp*.25).g*.4;
    float veil=smoothstep(.6,.88,wisp)*cirrus*smoothstep(0.,.18,rd.y);
    color+=veil*(sunColor*(.04+.3*exp(-7.*a))+skyLight*.5);
  }
  if(stars>0.&&rd.y>0.)color+=starField(rd)*stars;
  color+=glow*(.34*exp(-170.*a)+1.5*exp(-1470.*a)+7.*exp(-14500.*a));
  float disk=smoothstep(.99996,.999985,mu);
  return color+sunColor*40.*disk;
}

/** Air mass along the ray (km at ground density) for a density that falls off with height. */
float airPath(vec3 ro,vec3 rd,float t,float falloff){
  float k=rd.y*falloff;
  float path=abs(k)>1e-4?(1.-exp(-t*k))/k:t;
  return exp(-ro.y*falloff)*path;
}

/** Transmittance and in-scattered light of the air between the eye and a point. */
struct AirLayer{vec3 transmit;vec3 glow;};

// Samples along a view ray that test whether the air there is in the sun or in a mountain's shadow.
const int AIR_STEPS=6;
// Forward scatter of the sun in haze: a bright sun low behind a ridge must lift the air, not drown the ridge in a blob.
const float SUN_HAZE_GLOW=.016;

/** How much of the sun's disc is above the horizon: 0 once it has set, 1 when it is clearly up. */
float sunRise(){
  return smoothstep(-.06,.04,sunDir.y);
}

/** Distances (km) toward the sun at which a far range can still stand in front of a low sun. */
const float FAR_RIDGE_NEAR_KM=11.,FAR_RIDGE_FAR_KM=24.;

/**
 * Whether ranges far toward the sun leave it visible from a point: near taps stop at a few km, but a low sun
 * sits behind a range tens of km off, and the air and fog in front of that range are then in its shadow.
 * The shadow's edge widens with distance, as the sun's disc does.
 */
float farRidgeVisibility(vec3 p){
  float vis=1.;
  for(int i=0;i<2;i++){
    float reach=i==0?FAR_RIDGE_NEAR_KM:FAR_RIDGE_FAR_KM;
    vec3 q=p+sunDir*reach;
    vis*=smoothstep(-.02*reach,.04*reach,q.y-baseHeight(q.xz));
  }
  return vis;
}

/**
 * Share of the air along a ray that the sun reaches. Each sample looks toward the sun over
 * the heightfield, as the fog does, so that valleys in the lee of a range hold dark air and
 * the air between sunlit peaks glows: ridges separate into layers by their light, and
 * shafts stand out of the peaks. Samples are weighted by the aerosol density they see.
 */
float airSunShare(vec3 ro,vec3 rd,float t){
  if(sunRise()<=0.)return 1.;
  float lit=0.,total=0.;
  for(int i=0;i<AIR_STEPS;i++){
    float f=(float(i)+fract(lightJitter+float(i)*.618))/float(AIR_STEPS);
    // Nearer samples are denser in the sum, since the air there is thicker in effect.
    float s=t*f*f;
    vec3 p=ro+rd*s;
    float weight=exp(-max(p.y,0.)*MIE_FALLOFF)*f*exp(-s*.035);
    float vis=1.;
    for(int j=0;j<3;j++){
      vec3 q=p+sunDir*(j==0?.3:j==1?1.3:4.5);
      vis*=smoothstep(-.05,.12,q.y-baseHeight(q.xz));
    }
    vis*=farRidgeVisibility(p);
    lit+=weight*vis;total+=weight;
  }
  return total>1e-5?lit/total:1.;
}

/**
 * Molecules scatter blue most and thin out slowly with height; aerosols scatter
 * all colours, mostly forward, and stay in the valleys. Distant ranges turn
 * blue first, then pale, and the haze brightens toward the sun where the sun reaches it.
 */
AirLayer airBetween(vec3 ro,vec3 rd,float t,vec3 air){
  vec3 tauR=RAYLEIGH*haze*airPath(ro,rd,t,RAYLEIGH_FALLOFF);
  float tauM=MIE*haze*airPath(ro,rd,t,MIE_FALLOFF);
  vec3 transmit=exp(-tauR-tauM);
  float sunUp=sunRise();
  float share=airSunShare(ro,rd,t);
  vec3 grey=vec3(dot(air,vec3(.2126,.7152,.0722)));
  // In shadow only skylight scatters: the air is dimmer, and bluer, than in the beam.
  vec3 shade=mix(vec3(.62,.72,.95),vec3(1),share);
  vec3 aerosol=mix(air,grey,.45)*.9*mix(vec3(.55,.62,.8),vec3(1),share)
    +sunColor*(hg(dot(rd,sunDir),.76)*SUN_HAZE_GLOW+.006)*sunUp*share;
  vec3 scatter=(air*shade*tauR+aerosol*tauM)/max(tauR+tauM,vec3(1e-6));
  // Over a green land the far air is not neutral blue: ranges go blue-green with distance. The in-scatter leans teal
  // (less red, a little more green), and only as much as the air is already cool, so warm dusk air keeps its colour.
  // It is the glow that carries it, so near ground is untouched and the tint grows as the air thickens.
  float cool=sat((air.b-air.r)/max(air.b,1e-3)*5.);
  scatter*=mix(vec3(1),vec3(.8,1.07,.96),cool);
  return AirLayer(transmit,scatter*(1.-transmit));
}

vec3 aerialPerspective(vec3 color,vec3 ro,vec3 rd,float t,vec3 air){
  AirLayer a=airBetween(ro,rd,t,air);
  return color*a.transmit+a.glow;
}

/** Light of a volume (premultiplied, transmittance in a), such as cloud or fog, seen through the air in front of it. */
vec3 hazedVolume(vec4 volume,vec3 ro,vec3 rd,float depth,vec3 air){
  AirLayer a=airBetween(ro,rd,depth,air);
  return volume.rgb*a.transmit+a.glow*(1.-volume.a);
}

/**
 * What shows through cloud of this transmittance. The march stops at 1 % and that residue times the sun's 40x
 * disc would still glow through a dense deck, so the disc itself is taken out of the sky first, fully where the
 * cloud is dense and only gradually where it thins.
 */
vec3 veiledBySky(vec3 sky,vec3 rd,float a){
  float disk=smoothstep(.99996,.999985,dot(rd,sunDir));
  vec3 beam=sunColor*40.*disk*(1.-smoothstep(.01,.25,a));
  return max(sky-beam,vec3(0))*a;
}

/** How wet the air is (0..1): high Haze and Fog lower and soften the condensation level and thicken the aerosol glow. */
float cloudHumidity(){return sat(max(haze-1.,0.)*.5+fog*.6);}

/**
 * Cloud form follows the sky cover. A sparse sky holds small broken fair-weather puffs, a middling one tall sculpted
 * cumulus, a heavy one an interconnected stratocumulus deck with dark thick bases. The presets' own type still counts.
 */
float cloudLayerAmount(){return max(cloudLayer,.85*smoothstep(.62,.9,cloudCoverage));}
float cloudDarkAmount(){return max(cloudDark,.55*smoothstep(.65,.95,cloudCoverage));}
float cloudTowerShift(){
  float sculpted=smoothstep(.25,.45,cloudCoverage)*(1.-smoothstep(.65,.85,cloudCoverage));
  return .22*sculpted-.25*(1.-smoothstep(.12,.32,cloudCoverage))-.3*smoothstep(.7,.95,cloudCoverage);
}

/**
 * Height (km) of a cloud point above the highest ground within reach of its walls, and how far a ridge below pushes
 * the layer up (0..1). Near the eye the walls are read on three more points, so cloud stays off the cliffs it stands beside.
 */
float cloudClearance(vec3 q,float footprint,out float ridge){
  vec2 at=q.xz-cloudShift;
  float ground=baseHeight(at);
  if(footprint<CLOUD_WALL_FOOTPRINT_KM){
    vec2 reach=vec2(CLOUD_WALL_REACH_KM,0);
    ground=max(ground,max(baseHeight(at+reach),max(baseHeight(at+reach*vec2(-.5,.866)),baseHeight(at+reach*vec2(-.5,-.866)))));
  }
  ridge=smoothstep(cloudBase-CLOUD_RIDGE_REACH_KM,cloudBase+.3,ground);
  return q.y-ground;
}

// ---------------------------------------------------------------- clouds
/** Cloud body before fine detail: density (x) and height within the layer (y). */
vec2 cloudBody(vec3 q,float footprint){
  float h=(q.y-cloudBase)/(cloudTop-cloudBase);
  if(h<=0.||h>=1.)return vec2(0,h);
  float layer=cloudLayerAmount();
  vec4 broad=planarNoise(q.xz,WEATHER_KM,.31,0.);
  vec2 alongWind=vec2(dot(q.xz,CLOUD_WIND)/STREET_STRETCH,dot(q.xz,vec2(-CLOUD_WIND.y,CLOUD_WIND.x)));
  vec4 local=planarNoise(alongWind,WEATHER_KM*.29,.47,0.);
  // Clear gaps and cloud streets: a contrasty weather map, not an even sprinkle.
  float weather=smoothstep(.3,.75,broad.r*.55+local.g*.45);
  // A sheet (stratocumulus, stratus) is not a sprinkle of puffs: the weather map only thins it, so gaps are few and broken.
  float coverage=sat(cloudCoverage*mix(.15+1.7*weather,.7+.8*weather,layer));
  if(coverage<=.01)return vec2(0,h);
  // Flat bases at the condensation level; towers grow where the air is most unstable.
  float tower=sat((broad.b*.5+local.r*.5-.3)/.45)*mix(.55,1.,coverage);
  tower=sat(tower+(cloudTower-FAIR_WEATHER_TOWER)*.9+cloudTowerShift());
  float ridge;
  float clearance=cloudClearance(q,footprint,ridge);
  // A sheet is some hundred metres deep, its top rising and falling in broad swells; puffs grow from a flat base to their own tops.
  float top=mix(mix(.22,.5,layer)+layer*(local.r-.5)*.25,1.,tower);
  // Air flowing over a ridge is lifted, and so is the cloud's top.
  top=min(top*(1.+.25*ridge),1.);
  // The condensation level is not a ruler line: it undulates at three scales, rises over ridges and sinks, softer, in humid air.
  float humid=cloudHumidity();
  float undulation=((local.b-.5)*.06+(local.a-.5)*.04+(broad.a-.5)*.05)*mix(1.,.5,layer);
  float base=max(CLOUD_BASE_RISE+undulation+ridge*CLOUD_RIDGE_LIFT-humid*.03,0.);
  float fade=.06+.05*humid;
  // Virga: where the cloud is thick, columns of its bottom hang down toward the shell's floor.
  float virga=0.;
  if(h<base+fade){
    float streak=planarNoise(q.xz,CLOUD_VIRGA_KM,.73,footprint).g;
    virga=smoothstep(.6,.88,streak)*sat(.3+.7*tower+cloudDarkAmount())*(1.-.6*layer);
  }
  float lower=base*(1.-virga);
  // Walls and the ground thin the cloud, raggedly, instead of cutting it off along the cliff.
  float wall=smoothstep(0.,CLOUD_WALL_CLEARANCE_KM*(.6+.8*local.g),clearance);
  float gradient=smoothstep(lower,lower+fade,h)*(1.-smoothstep(top*mix(.4,.2,layer),top,h))*wall;
  if(gradient<=0.)return vec2(0,h);
  // One noise tile puts one cloud to a cell, repeated every 10 km: from above, rows of identical clouds. A second
  // lattice, turned and at an unrelated spacing, is blended in, so cells never line up and nothing repeats in view.
  vec4 shape=ditheredNoise(q+vec3(0,cloudEvolve,0),CLOUD_SHAPE_KM,footprint);
  vec3 turned=vec3(q.x*.8+q.z*.6+7.3,q.y+.9-cloudEvolve*.8,q.z*.8-q.x*.6+3.1);
  vec4 other=ditheredNoise(turned,CLOUD_SHAPE_KM*1.37,footprint);
  float cells=shape.g*.625+shape.b*.25+shape.a*.125;
  float cellsOther=other.g*.625+other.b*.25+other.a*.125;
  float puffs=(sat((shape.r-.66)/.32)*.35+sat((other.r-.66)/.32)*.25)+(sat((cells-.25)/.45)*.22+sat((cellsOther-.25)/.45)*.18);
  float sheet=sat((cells*.6+cellsOther*.4-.28)/.32);
  float body=mix(puffs,sheet,layer);
  return vec2(sat(remap(body*gradient,1.-coverage,1.,0.,1.)),h);
}

/**
 * Cumulus after the Nubis model: billows carve rounded cauliflower lobes into
 * the upper cloud, inverted billows tear the base into ragged wisps, and a fine
 * octave erodes the thin edges into tendrils and micro-billows.
 */
float cloudDetail(vec3 q,vec2 body,float footprint,out float cavity){
  float layer=cloudLayerAmount();
  vec4 b=ditheredNoise(q+vec3(0,-body.y*.3+cloudEvolve*2.5,0),CLOUD_BILLOW_KM,footprint);
  float billow=b.g*.625+b.b*.25+b.a*.125;
  float upper=sat(body.y*5.);
  // A sheet has soft swells and not cauliflower lobes.
  float carve=mix(billow*.4,1.-billow,upper)*(1.-.3*layer);
  // The billow field stands in for self-shadow: lobes catch light, the creases between them are shaded.
  cavity=mix(.5,billow,upper*(1.-.5*layer));
  float d=sat(remap(body.x,carve*.6,1.,0.,1.));
  if(d<=0.)return 0.;
  vec4 w=ditheredNoise(q+(b.gba-.5)*.35+vec3(0,cloudEvolve*6.,0),CLOUD_WISP_KM,footprint);
  float wisp=w.g*.6+w.b*.4;
  float finest=1.-smoothstep(CLOUD_MICRO_FADE_NEAR,CLOUD_MICRO_FADE_FAR,footprint);
  if(finest>0.){
    vec4 m=ditheredNoise(q.zyx*vec3(1.,1.15,1.)+(w.gba-.5)*.12+vec3(7.7,0,3.1),CLOUD_MICRO_KM,footprint);
    float micro=m.g*.6+m.b*.4;
    // Subtracted, not multiplied: where the body is thin the bite splits it into separate shreds. Sparse skies are most broken, sheets least.
    float broken=1.-smoothstep(.1,.4,cloudCoverage);
    float edge=1.-smoothstep(0.,.55,body.x);
    float bite=(.7+.3*upper)*(1.+.6*broken)*(1.-.4*layer)*finest;
    d-=CLOUD_EDGE_ERODE*bite*edge*sat((.62-micro)*3.);
    cavity=sat(cavity+(micro-.5)*.9*finest*upper);
    if(d<=0.)return 0.;
  }
  // A steep ramp past the carved edge gives the crisp rims of a growing cumulus;
  // the base, seen edge-on, stays smooth instead of streaked.
  return min(sat(remap(d,(1.-wisp)*mix(.08,.22,upper)*(1.-.3*layer),1.,0.,1.))*mix(2.2,1.8,layer),1.);
}

vec3 cloudSpace(vec3 p){return vec3(p.x+cloudShift.x,p.y,p.z+cloudShift.y);}

/** Undetailed density, for shadows and light paths; a fixed carve stands in for the billows. */
float cloudCoarse(vec3 p,float footprint){
  return sat(remap(cloudBody(cloudSpace(p),footprint).x,.18,1.,0.,1.));
}

/**
 * Optical depth toward the sun. Trilinear noise has creases at every voxel; a
 * jittered start spreads them over the accumulated samples, so they do not
 * print as bands of light and shade.
 */
float sunOpticalDepth(vec3 p,float jitter){
  float depth=0.,len=.06*(.7+.6*jitter);
  vec3 q=p;
  for(int i=0;i<7;i++){
    q+=sunDir*len;
    depth+=cloudCoarse(q,len)*len;
    len*=1.6;
  }
  return depth*CLOUD_EXTINCTION;
}

/**
 * Where a ray lies at a height (km) above the round Earth: the roots of
 * ro.y + rd.y*t + t*t/(2R) = level, nearer first. False when the ray never reaches it.
 */
bool curvedLevel(vec3 ro,vec3 rd,float level,out vec2 roots){
  float k=.5/EARTH_RADIUS;
  float c=ro.y-level;
  float disc=rd.y*rd.y-4.*k*c;
  roots=vec2(0);
  if(disc<0.)return false;
  float q=-.5*(rd.y+(rd.y>=0.?1.:-1.)*sqrt(disc));
  roots=abs(q)<1e-9?vec2(0):vec2(q/k,c/q);
  roots=vec2(min(roots.x,roots.y),max(roots.x,roots.y));
  return true;
}

vec3 overcastSky(float cover);

vec4 traceClouds(vec3 ro,vec3 rd,float tEnd,float jitter,float stepScale,float cone,out float depth){
  depth=tEnd;
  if(cloudCoverage<=.001)return vec4(0,0,0,1);
  // The layer is a shell around the Earth, so far off it sinks toward the horizon.
  vec2 top,base;
  if(!curvedLevel(ro,rd,cloudTop,top))return vec4(0,0,0,1);
  float t0=max(top.x,0.),t1=top.y;
  if(curvedLevel(ro,rd,cloudBase,base)){
    // Under the base the ray is out of the layer between its two crossings: start after the far one.
    if(base.x<=t0)t0=max(t0,base.y);
  }
  t1=min(t1,min(tEnd,CLOUD_FAR));
  if(t1<=t0)return vec4(0,0,0,1);
  float mu=dot(rd,sunDir);
  // Phase lobes and scattering orders follow Cloud Lab (github.com/lovisdotio/cloud-lab, MIT).
  float humid=cloudHumidity();
  // Humid air carries aerosol, which scatters forward: a wider glow about the sun.
  float phase=.22+.335*hg(mu,.64)+.043*hg(mu,.89)+.13*hg(mu,-.28)+humid*.05*hg(mu,.8);
  float backlit=smoothstep(.03,.91,-mu);
  // Silver lining: a low sun lights the thin rims toward it warmly.
  float lowSun=1.-smoothstep(.08,.5,sunDir.y);
  float liningPhase=hg(mu,.93)*(.012+.04*lowSun);
  vec3 liningColour=sunColor*mix(vec3(1),vec3(1.1,.88,.68),lowSun);
  // Under the deck the light is the overcast dome, a slate blue; a base near a lake also sees the water's sky.
  float dark=cloudDarkAmount();
  vec3 slate=mix(skyLight,overcastSky(1.),.5)*vec3(.85,.97,1.12);
  float nearWater=1.-smoothstep(.2,1.6,cloudBase-waterLevel);
  vec3 groundLight=bounce*mix(vec3(1),vec3(.8,.94,1.14),.7*nearWater);
  float transmittance=1.;
  vec3 light=vec3(0);
  float weight=0.,weightedT=0.;
  // Steps grow with distance, so near clouds keep their billows; empty air is crossed in longer strides.
  // The jitter spans a whole empty stride, or the samples clump into bands.
  float t=t0+cloudStep(t0,stepScale)*CLOUD_EMPTY_STRIDE*jitter;
  for(int i=0;i<CLOUD_MAX_STEPS;i++){
    if(t>=t1)break;
    float ds=cloudStep(t,stepScale);
    vec3 p=ro+rd*t;
    p.y+=earthDrop(t);
    vec3 q=cloudSpace(p);
    // Filter by the pixel, not the step: jittered steps average out across samples.
    float fp=max(t*cone,ds*.03);
    vec2 body=cloudBody(q,fp);
    if(body.x<=0.){t+=ds*CLOUD_EMPTY_STRIDE;continue;}
    float cavity;
    float d=cloudDetail(q,body,fp,cavity);
    if(d>.002){
      // Cloud lost in the haze is not drawn: far banks thin out to the haze colour of the horizon.
      float seen=exp(-(RAYLEIGH.g*airPath(ro,rd,t,RAYLEIGH_FALLOFF)+MIE*airPath(ro,rd,t,MIE_FALLOFF))*haze);
      float h=body.y;
      float under=1.-smoothstep(0.,.22,h);
      // Heavy decks are thicker toward their bases.
      float sigma=d*CLOUD_EXTINCTION*smoothstep(.04,.45,seen)*(1.+.4*dark*under);
      // A hashed start, not the screen-space jitter: that one is correlated between
      // rows, and the light march is noisy enough at low sun to print it as stripes.
      float tau=sunOpticalDepth(p,fract(lightJitter+float(i)*.618))*.75;
      float open=sat(h*1.15);
      // Successive orders: shorter effective optical paths and broader lobes.
      float multiple=(.406+.103*mu)*exp(-.32*tau)+(.221+.02*mu)*exp(-.094*tau)+.068*exp(-.034*tau);
      // Sky light reaches the tops; the bases see mostly the darker ground.
      vec3 fill=skyLight*(.03+.08*h+(.14+.36*h)*open)+groundLight*(.2+.16*(1.-h));
      float shoulder=mix(1.,.49*mix(.42,1.,open)+.06,backlit);
      // Lobes face the sun and the sky; the creases between them are shaded, most in the cloud's upper half.
      float cavityContrast=sat((cavity-.5)*1.5+.5);
      float lobe=mix(1.,.3+1.4*cavityContrast,smoothstep(.08,.4,h)*(1.-.4*cloudLayerAmount()));
      // Powder (Beer-Powder): thin sun-facing edges scatter little, so they are darker than the thicker cloud behind them.
      float powder=mix(1.,sat(1.-exp(-d*7.)),.75*(1.-backlit));
      // The cloud's own multiple scatter is paler than the beam, and a base is shaded blue-grey by the sky, not lit orange by it.
      vec3 multipleColour=mix(sunColor,vec3(dot(sunColor,vec3(.3333))),.45);
      float baseShade=1.-under*(.3+.35*dark);
      vec3 coolFill=slate*under*(.12+.14*dark);
      float rim=1.-sat(d*1.3);
      vec3 lining=liningColour*liningPhase*rim*exp(-tau*.5);
      vec3 radiance=(sunColor*phase*exp(-tau)*powder+multipleColour*multiple*baseShade+fill+coolFill)*shoulder*lobe+lining;
      float stepT=exp(-sigma*ds);
      float absorbed=transmittance*(1.-stepT);
      light+=radiance*absorbed;
      weight+=absorbed;weightedT+=absorbed*t;
      transmittance*=stepT;
      if(transmittance<.01)break;
    }
    t+=ds;
  }
  if(weight>0.)depth=weightedT/weight;
  return vec4(light,transmittance);
}

// ---------------------------------------------------------------- valley fog
/**
 * Fog density (x) at a point and its height in the bank (y: 0 on the valley floor,
 * 1 at the nominal top). Not a cloud: cold air pools in the hollows and thins smoothly
 * upward with no crest, in flat translucent sheets that hills and tree-lines stand out of.
 * Detail is stratified: the noise is stretched along the ground and squeezed vertically,
 * so veils lie in layers. The plan is warped and turned per octave, so that no tile repeats.
 */
// The warp of the plan at the point being sampled; it varies over kilometres, so the sun's path reuses it.
vec2 fogWarp;

/**
 * Thickness (km) of the fog layer. Thin fog is a film on the water, almost a line, and thickens to the
 * Fog height setting as the fog value rises; moderate and heavy fog keep the setting as it is.
 */
float fogLayer(){return fogHeight*mix(FOG_FILM,1.,smoothstep(0.,FOG_FILM_FULL,fog));}

/** Contrast about the middle of a noise value: the fog's patches and tops need wide swings, not the noise's narrow bell. */
float fogContrast(float n){return sat((n-.5)*2.4+.5);}

/** Share of the plan the fog covers at a density: it fills in with the slider but never to a solid slab, so patches stay at any value. */
float fogCoverage(){return .3+.4*(1.-exp(-1.1*fog));}

/**
 * Vertical profile (x) and gaps (y) of the bank at a plan point q and relative height u, with the noise they share.
 * Two lattices, turned against each other at an unrelated angle and at scales whose ratio is not a whole number,
 * set where the fog is thick and how high its top lies, so valleys fill first and ridges of air stand clear.
 */
vec2 fogBody(vec2 q,float u,float footprint,out vec4 bank,out vec2 turned,out float swell){
  bank=planarNoise(q,FOG_BANK_KM,.63,footprint);
  swell=smoothstep(.25,.75,planarNoise(q+vec2(11.3,4.7),FOG_SWELL_KM,.91,footprint*.3).g);
  turned=vec2(q.x*.8+q.y*.6,q.y*.8-q.x*.6);
  vec4 mid=planarNoise(turned+vec2(3.3,1.9),FOG_BANK_KM*.33,.21,footprint);
  float top=(.42+.62*fogContrast(bank.g)+.3*fogContrast(mid.g))*mix(.55,1.12,swell);
  float x=sat(1.-u/top);
  float coverage=fogCoverage();
  float field=bank.r*.5+bank.g*.2+mid.g*.3;
  return vec2(pow(x,1.4),sat(remap(field,.95-coverage*.9,1.1-coverage*.55,0.,1.)));
}

vec2 fogDensity(vec3 p,float footprint){
  float h=p.y-fogFloor;
  if(h<=0.||h>=fogLayer()*FOG_CEILING)return vec2(0);
  vec2 q=p.xz+cloudShift*.3;
  fogWarp=(planarNoise(q+vec2(5.1,9.7),FOG_BANK_KM*2.3,.17,footprint*.3).gb-.5)*1.9;
  q+=fogWarp;
  float u=h/fogLayer();
  vec4 bank;vec2 turned;float swell;
  vec2 shape=fogBody(q,u,footprint,bank,turned,swell);
  float body=shape.x*shape.y;
  if(body<=0.)return vec2(0);
  // Layers: a few thin veils with clearer air between, never evenly spaced and never level. The height the noise is
  // cut at is bent by the bank's own plan noise: the spacing varies by a third from place to place, and a whole veil
  // rises or falls by several of its periods across the bank. Veils also fade in and out, so none runs the whole bank,
  // and their edges are wide: a stripe is a soft swell of density, not a line.
  float spacing=mix(.7,1.35,bank.b);
  float lift=(bank.g-.5)*9.+(bank.a-.5)*4.;
  vec4 fine=ditheredNoise(vec3(turned.x*.3,p.y*FOG_LAYERS*spacing+lift,turned.y*.3),FOG_WISP_KM,footprint);
  float strength=mix(.3,1.,smoothstep(.3,.7,fine.a));
  float layers=smoothstep(.1,.9,mix(.55,fine.g*.75+fine.b*.25,strength));
  float d=body*mix(.25,1.1,layers);
  // Fog lies on the ground, not on a plane: over a slope it thins with height above the slope as well as above
  // the lake, so hills come out of it gradually instead of being cut along one horizontal line.
  float ground=max(baseHeight(p.xz),fogFloor);
  float above=max(p.y-ground,0.);
  d*=mix(.3,1.,exp(-above/(fogLayer()*.7)));
  // Cold air pools over the lake and thins out over the warmer slopes; streaks of it creep up the land and
  // across the water, long in one direction and narrow in the other, so the bank ends in tendrils, not in an edge.
  float slope=smoothstep(0.,.6,(ground-fogFloor)/fogLayer());
  float streaks=planarNoise(vec2(turned.x*.45,turned.y*1.7),FOG_STREAK_KM,.27,footprint).g;
  d*=mix(1.,.5,slope)*mix(1.,mix(.35,1.35,smoothstep(.25,.75,streaks)),mix(.45,1.,slope));
  // Slow, very large swells in density (tens of kilometres), so the bank is never one even cream.
  d*=mix(.45,1.3,swell);
  // Breathing: patches swell and thin in turn over tens of seconds, each at its own phase.
  d*=1.+FOG_BREATH*sin(fogPhase+bank.r*6.2832+bank.g*3.1);
  // Far banks thin out: the sight line through a layer is the whole sight line, and would end in a wall.
  float reach=distance(p,eye);
  d*=mix(1.,.28,smoothstep(.8,8.,reach))*mix(.55,1.,smoothstep(.1,1.4,reach));
  // A film is optically thin for its height, so it needs more density per metre to stay a visible line of mist.
  return vec2(sat(d)*(.5+.5*fog)*mix(FOG_FILM_BOOST,1.,smoothstep(0.,FOG_FILM_FULL,fog)),u);
}

/** The bank without its fine carving, which is all that the sun's path through the fog needs. */
float fogCoarse(vec3 p){
  float h=p.y-fogFloor;
  if(h<=0.||h>=fogLayer()*FOG_CEILING)return 0.;
  vec4 bank;vec2 turned;float swell;
  vec2 shape=fogBody(p.xz+cloudShift*.3+fogWarp,h/fogLayer(),.04,bank,turned,swell);
  return shape.x*shape.y;
}

/** Fog in the way of the sun: banks shade each other, so that their tops stand out in light and shadow. */
float fogShadow(vec3 p){
  float depth=fogCoarse(p+sunDir*.1)*.1+fogCoarse(p+sunDir*.4)*.3;
  return exp(-depth*FOG_EXTINCTION*.6);
}

/**
 * Share of the sun that reaches a point of the fog: ridges shade it, which cuts shafts and shadows into the banks.
 * A ridge's shadow in fog is a soft glow-and-dim, never a wedge: the edge widens with the distance to the ridge,
 * is smeared sideways by a different jitter for every sample, and the shade is never black, since the fog around
 * it scatters light in.
 */
float fogSunlight(vec3 p){
  float up=sunRise();
  if(up<=0.)return 0.;
  float vis=1.;
  for(int i=0;i<3;i++){
    float reach=i==0?.2:i==1?.7:2.1;
    vec3 smear=vec3(fract(lightJitter*7.31+float(i)*.382)-.5,0.,fract(lightJitter*3.77+float(i)*.618)-.5)*reach*FOG_SHADOW_SMEAR;
    vec3 q=p+sunDir*reach+smear;
    vis*=smoothstep(-.04*reach,.1*reach,q.y-baseHeight(q.xz));
  }
  vis*=farRidgeVisibility(p);
  return mix(FOG_SHADOW_FLOOR,1.,vis)*up;
}

/**
 * Sky colour at the horizon toward a ray: warm around the sun, as the sky is. Fog is lit by the air around it,
 * so a ray that looks down at the water must not take the colour of the dark ground below the horizon.
 */
vec3 fogHorizonAir(vec3 rd){
  vec3 along=normalize(vec3(rd.x,0.,rd.z)+vec3(1e-4,0.,0.));
  float a=max(0.,1.-dot(along,sunDir));
  return horizon+sunColor*halo*(.028*exp(-4.9*a)+.152*exp(-30.*a));
}

/**
 * Light of the fog: the beam scattered all round and strongly forward, so that fog
 * glows toward the sun, over pale skylight that is bluer in shade.
 */
vec3 fogLight(vec3 rd,vec3 air,float sunVis,float u){
  float mu=dot(rd,sunDir);
  vec3 beam=sunColor*sunVis*(.1+.15*hg(mu,.7)+.04*hg(mu,-.25));
  vec3 grey=vec3(dot(air,vec3(.2126,.7152,.0722)));
  vec3 ambient=mix(grey,air,.55)*.5+skyLight*.25+bounce*.25;
  return (beam+ambient*(.55+.45*u))*FOG_LIGHT_SCALE;
}

float cloudShadow(vec3 p);

/**
 * Valley fog in front of the eye up to tEnd: light (premultiplied) and
 * transmittance, and its mean depth (km). Steps grow with the square of
 * the distance, so near wisps keep their shape and far banks are still met.
 */
vec4 traceFog(vec3 ro,vec3 rd,float tEnd,vec3 air,out float depth){
  depth=tEnd;
  if(fog<=0.)return vec4(0,0,0,1);
  float ceiling=fogFloor+fogLayer()*FOG_CEILING;
  float t0=0.,t1=min(tEnd,FOG_FAR);
  if(abs(rd.y)>1e-5){
    float a=(fogFloor-ro.y)/rd.y,b=(ceiling-ro.y)/rd.y;
    t0=max(min(a,b),0.);t1=min(t1,max(a,b));
  }else if(ro.y<=fogFloor||ro.y>=ceiling)return vec4(0,0,0,1);
  if(t1<=t0)return vec4(0,0,0,1);
  float start=fract(lightJitter*7.13+.29);
  float transmittance=1.,weight=0.,weightedT=0.;
  vec3 gathered=vec3(0);
  vec3 fogAir=mix(air,fogHorizonAir(rd),.7);
  float cloudShade=-1.;
  // Fewer steps while the camera moves: the picture is rough anyway, and the fog is the costliest layer.
  int steps=quality==0?FOG_STEPS_MOTION:FOG_STEPS;
  for(int i=0;i<FOG_STEPS;i++){
    if(i>=steps)break;
    float u0=(float(i)+start)/float(steps),u1=(float(i)+1.+start)/float(steps);
    float t=mix(t0,t1,u0*u0);
    float ds=(t1-t0)*(u1*u1-u0*u0);
    vec3 p=ro+rd*t;
    vec2 fogHere=fogDensity(p,max(t*pixelAngle,ds*.05));
    float d=fogHere.x;
    if(d<=.001)continue;
    float stepT=exp(-d*FOG_EXTINCTION*ds);
    float absorbed=transmittance*(1.-stepT);
    float beam=0.;
    if(d>.02){
      // Cloud shade varies over kilometres, so it is read once per ray, at the first lit point of the fog.
      if(cloudShade<0.)cloudShade=mix(FOG_CLOUD_SHADE,1.,cloudShadow(p));
      beam=fogSunlight(p)*fogShadow(p)*cloudShade;
    }
    gathered+=fogLight(rd,fogAir,beam,fogHere.y)*absorbed;
    weight+=absorbed;weightedT+=absorbed*t;
    transmittance*=stepT;
    if(transmittance<.01)break;
  }
  if(weight>0.)depth=weightedT/weight;
  return vec4(gathered,transmittance);
}

/**
 * Mist that clings to the ground on the slopes above the lake: patches and wisps among the trees, thickest low on
 * the slope and gone above a few layers' height. It is a thin skin on the surface, so its optical depth is
 * closed-form at the point the ray ends (longer at a grazing view), with no steps of its own. Returns its light
 * (premultiplied) and transmittance. It uses the bank's own plan noise, warped the same way, so slope patches
 * and valley fog belong together.
 */
vec4 slopeMist(vec3 p,vec3 rd,float distance,vec3 air){
  if(fog<=0.)return vec4(0,0,0,1);
  float climb=(p.y-fogFloor)/(fogLayer()*SLOPE_MIST_REACH);
  float band=1.-smoothstep(.25,1.,climb);
  if(band<=0.||climb<0.)return vec4(0,0,0,1);
  float footprint=distance*pixelAngle;
  vec2 q=p.xz+cloudShift*.3;
  q+=(planarNoise(q+vec2(5.1,9.7),FOG_BANK_KM*2.3,.17,footprint*.3).gb-.5)*.7;
  // Wisps are drawn out in one direction, like the streaks of the bank; one fixed direction, so nothing swims
  // from pixel to pixel the way a direction taken from the surface normal does.
  vec3 n=bakedNormal(surfaceAt(p.xz));
  vec2 plan=vec2(q.x*.6,q.y*1.5);
  vec2 turned=vec2(plan.x*.8+plan.y*.6,plan.y*.8-plan.x*.6);
  float field=planarNoise(plan,SLOPE_MIST_KM,.71,footprint).g*.55+planarNoise(turned+vec2(1.7,6.1),SLOPE_MIST_KM*.37,.43,footprint).g*.45;
  float coverage=fogCoverage();
  float edge=.92-coverage*.9;
  float patches=smoothstep(edge,edge+.6,field);
  patches*=patches;
  // Thin skin of density: fades with fog, and thins at the top of its reach and over the sunlit upper slope.
  // Bare cliffs hold no mist: it gathers on slopes that trees and grass can stand on. (A plan-only pattern would also
  // run unbroken up a steep face as vertical streaks.)
  float gentle=smoothstep(.5,.85,n.y);
  float skin=patches*band*gentle*sat(fog*2.)*SLOPE_MIST_DENSITY;
  float pathLength=min(1./max(abs(dot(rd,n)),.05),3.);
  float transmittance=exp(-skin*pathLength);
  float sunVis=textureLod(shadowTex,p.xz/tileSize,0.).r*sunRise();
  vec3 light=fogLight(rd,mix(air,fogHorizonAir(rd),.7),sunVis,.35);
  return vec4(light*(1.-transmittance),transmittance);
}

/**
 * Skylight on a surface. Cloud over the sun only takes the beam away, so the ambient light stays as it
 * is; but under a sky that is cloud nearly everywhere the whole overcast dome is the light, brighter
 * than the clear sky's zenith-weighted skylight, softer and less coloured. That keeps the ground in the
 * same air as the cloud above it. Never more than twice the clear skylight, so shade stays shade.
 */
vec3 overcastSky(float cover){
  float veil=max(.25*(1.-cover),.9*smoothstep(.5,.85,cloudCoverage));
  vec3 lit=mix(skyLight,skyLight*.3+horizon*1.35,veil);
  float lumLit=dot(lit,vec3(.2126,.7152,.0722)),lumSky=dot(skyLight,vec3(.2126,.7152,.0722));
  lit*=min(1.,2.*lumSky/max(lumLit,1e-4));
  return mix(lit,vec3(dot(lit,vec3(.2126,.7152,.0722))),.7*veil);
}

/**
 * Shade of the cloud layer on the ground. Most cloud is low and flat-topped, so one sample at the middle of the
 * layer finds only the tall towers and the rest of the sky casts no shadow; the beam is sampled at four heights
 * through the layer instead, which also softens the edge of each shadow the way the slant path does.
 */
/**
 * Density the sun's beam meets at a point: the coarse body, its edges bitten by the billows. A lobe's rim then
 * casts a ragged shadow, so ground and fog are dappled instead of lit through smooth blobs.
 */
float cloudShadowDensity(vec3 p){
  vec3 q=cloudSpace(p);
  vec2 body=cloudBody(q,CLOUD_SHADOW_FOOTPRINT_KM);
  if(body.x<=0.)return 0.;
  vec4 b=ditheredNoise(q+vec3(0,-body.y*.3+cloudEvolve*2.5,0),CLOUD_BILLOW_KM,CLOUD_SHADOW_FOOTPRINT_KM);
  float billow=b.g*.625+b.b*.25+b.a*.125;
  float edge=1.-smoothstep(0.,.6,body.x);
  float eroded=body.x-CLOUD_EDGE_ERODE*edge*sat((.62-billow)*2.5)*(1.-.4*cloudLayerAmount());
  return sat(remap(eroded,.18,.9,0.,1.));
}

float cloudShadow(vec3 p){
  if(cloudCoverage<=.001||sunDir.y<=.01)return 1.;
  float thick=cloudTop-cloudBase;
  float d=0.;
  for(int i=0;i<4;i++){
    float y=cloudBase+thick*(i==0?.07:i==1?.2:i==2?.42:.75);
    float t=(y-p.y)/sunDir.y;
    if(t>0.)d+=cloudShadowDensity(p+sunDir*t);
  }
  return mix(.08,1.,exp(-d*2.4));
}

// ---------------------------------------------------------------- shading
// Rock is textured in world space (3D noise), so cliffs do not stretch a ground projection.
const vec3 ROCK_DARK=vec3(.045,.043,.04), ROCK_LIGHT=vec3(.21,.2,.185);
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

/** Worley relief, from coarse to the pixel; returns the bent normal and a cavity term in w. */
vec4 noiseBump(vec3 p,vec3 n,float fp,float tile,float amp){
  vec3 slope=vec3(0);
  float cavity=0.;
  for(int i=0;i<6;i++){
    if(i>=3&&tile<fp*6.)break;
    float e=max(tile/VOLUME_TEXELS,fp);
    float lod=log2(max(fp*VOLUME_TEXELS/tile,1.));
    float h0=textureLod(noiseTex,p/tile,lod).g;
    vec3 h1=vec3(textureLod(noiseTex,(p+vec3(e,0,0))/tile,lod).g,
                 textureLod(noiseTex,(p+vec3(0,e,0))/tile,lod).g,
                 textureLod(noiseTex,(p+vec3(0,0,e))/tile,lod).g);
    slope+=(h1-h0)/e*tile*amp;
    if(i==0)cavity=h0-.6;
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
  if(sunDir.y<=0.)return 1.;
  float lit=1.;
  for(int i=1;i<=CANOPY_SHADOW_STEPS;i++){
    vec3 q=p+sunDir*(float(i)*CANOPY_SHADOW_STEP);
    float ground=groundHeight(q.xz,0.);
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
    // Dark dwarf pine, yellow-green willow, grey juniper, russet heather; sprays on top catch more light.
    vec3 bush=tone<.35?vec3(.02,.03,.016):tone<.6?vec3(.028,.042,.018):tone<.82?vec3(.026,.036,.026):vec3(.04,.031,.023);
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
  float sunVis=textureLod(shadowTex,p.xz/tileSize,0.).r*cover*plants.shade;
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
  float sunVis=textureLod(shadowTex,p.xz/tileSize,0.).r*cover*plants.shade;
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

/** Where flowers grow (0..1): drifts across the lowland meadows, thick in groups some metres wide. */
float flowerDrift(vec2 xz,float fp,vec4 broad,float ground){
  if(flowers<=0.)return 0.;
  float field=smoothstep(.42,.72,planarNoise(xz,.9,.53,fp).b)*smoothstep(.35,.65,broad.b);
  float lowland=1.-smoothstep(treeLine-.1,treeLine+.1,ground);
  // Blossom comes in patches some 20 to 40 metres across with bare turf between, and inside a patch in tighter groups.
  float inPatch=smoothstep(.44,.62,detailNoise(xz,.09,.51,fp).g);
  float groups=mix(.1,1.,inPatch)*(.4+.6*smoothstep(.4,.7,detailNoise(xz,.045,.53,fp).g));
  return sat(flowers*field*lowland*1.4)*groups;
}

/**
 * Share of the ground under blossom: single heads a hand across inside the drifts. They only
 * resolve up close; further out the share falls to its mean, a faint tint, never a flat patch.
 */
float flowerCover(vec2 xz,float fp,vec4 broad,float ground){
  float drift=flowerDrift(xz,fp,broad,ground);
  if(drift<=0.)return 0.;
  float heads=smoothstep(.48,.58,detailNoise(xz,.0016,.55,fp).a);
  // The heads' noise has blurred to its mean by a mip or two, so the hand-over to the mean tint happens there.
  float resolved=1.-smoothstep(.000012,.00005,fp);
  return sat(drift*2.2)*mix(.2,heads,resolved);
}

vec3 petalField(vec2 xz,float fp,vec4 broad,vec4 fine){
  float hue=detailNoise(xz,.16,.71,fp).r;
  vec3 petal=mix(FLOWER_GOLD,FLOWER_VIOLET,smoothstep(.45,.6,hue));
  return mix(petal,FLOWER_WHITE,step(.82,fine.a)*.7);
}

/**
 * Meadow structure at three scales, all from fields that already exist: patches of lush and
 * dry turf some tens of metres across (hollows hold the green), tussocks a few metres across with
 * bare soil between them (the same noise that raises them in microRelief), and the blades.
 */
struct Sward{float green;float density;float tall;float tone;float lit;};

Sward swardField(vec2 xz,float fp,float drainage,vec4 broad){
  float pasture=planarNoise(xz,7.3,.19,fp).g;
  float blotch=detailNoise(xz,.14,.05,fp).g;
  float tufts=detailNoise(xz,.012,.27,fp).g;
  float tussock=detailNoise(xz,.0065,.43,fp).g;
  // Greenery saturates instead of clamping, so a high setting still leaves dry patches.
  float lush=1.-exp(-greenery*.9);
  Sward sw;
  // Seen from afar, turf varies little: the clump-scale mottling fades out and the broad patches lose contrast.
  float far=smoothstep(.00004,.0005,fp);
  sw.green=sat(.4+lush*.4+(broad.g*.5+pasture*.5-.48)*2.*(1.-.4*far)+(blotch-.48)*2.*(1.-.55*far)+drainage*.4*(1.-.5*far)+(tufts-.48)*1.1*(1.-.9*far));
  // Two clump sizes beat against each other, so tussocks differ in size and the gaps between them in width.
  float clump=smoothstep(.1,.34,tussock*.6+(tufts-.48)*.9+(blotch-.48)*.8+.2);
  // Between tussocks the turf thins and shades but stays grass: bare earth only on the thinnest patches.
  sw.density=.38+.62*sat(clump*(.7+.3*sw.green)+.3*sw.green);
  // Gaps a metre or two wide only resolve close up; further out the sward reads as its mean, never as dark spots on a hillside.
  sw.density=mix(.85,sw.density,1.-smoothstep(.00006,.00035,fp));
  sw.tall=(.5+.85*smoothstep(.36,.68,tussock))*(.75+.5*sw.green);
  sw.tone=mix(tufts,.48,far);
  // The scale a walker reads first: tussocks half a metre to a metre across, with dark gaps between them. Each
  // crown is taller, lighter and drier than the gap around it, and drier still on knolls (low drainage), so a
  // pasture is a patchwork of crowns, not a carpet. It resolves only while a pixel is a fraction of a crown,
  // then hands over to the mean, so a far hillside never turns to spots.
  // Two crown sizes (about 0.6 m and 1 m, at unrelated scales) beat against each other, so crowns differ in size
  // and the gaps between them in width, and no crown has a twin.
  float crowns=detailNoise(xz,.0023,.53,fp).g*.62+detailNoise(xz,.00373,.57,fp).g*.38;
  float resolved=1.-smoothstep(.000015,.00012,fp);
  float crown=smoothstep(.26,.64,crowns);
  float knoll=1.-smoothstep(.05,.5,drainage);
  sw.density*=mix(1.,.42+.75*crown,resolved);
  sw.green=sat(sw.green-(crowns-.5)*.35*resolved-knoll*.18*resolved);
  sw.tone=mix(sw.tone,.3+.55*crowns,resolved*.75);
  sw.tall*=mix(1.,.5+.95*crown,resolved);
  sw.lit=mix(.5,crown,resolved);
  return sw;
}

/** Turf colour: sedge in the wet, straw on the dry, olive above the trees; tone varies per clump or blade. */
vec3 swardColour(float green,float alpine,float tone){
  vec3 lush=vec3(.056,.088,.026),dry=vec3(.15,.128,.064),high=vec3(.1,.092,.05);
  return mix(mix(dry,lush,green),high,alpine)*(.72+.56*tone)*1.12;
}

const vec3 SOIL=vec3(.056,.05,.04);

/** Mean colour of the sward: turf over bare soil between the tussocks. */
vec3 swardAlbedo(Sward sw,float alpine,vec4 fine,vec4 broad){
  vec3 turf=swardColour(sw.green,alpine,sw.tone)*(.85+.3*fine.g*broad.a);
  return mix(SOIL,turf,smoothstep(.08,.5,sw.density));
}

vec3 grassAlbedo(Sward sw,vec2 xz,float fp,float ground,float alpine,vec4 broad,vec4 fine){
  vec3 grass=swardAlbedo(sw,alpine,fine,broad);
  return mix(grass,petalField(xz,fp,broad,fine),flowerCover(xz,fp,broad,ground));
}

/** Height of the sward (km): long in lush lowland meadows and tussock crowns, short on dry or alpine ground. */
float swardHeight(vec2 xz,float ground,float drainage,Sward sw){
  float lush=detailNoise(xz,.06,.15,0.).g;
  float alpine=smoothstep(treeLine-.1,treeLine+.25,ground);
  return mix(.0002,.0009,sat(lush*.8+drainage*.6))*mix(1.,.35,alpine)*sw.tall;
}

/**
 * Marches the grass layer above a ground hit, from its top back down to the
 * soil. Blades are thin worley cells that narrow toward the tip and lean with
 * the wind; where the sward is thin (density) they thin out to bare soil.
 * Returns the height fraction of the first blade struck (x, 0: the
 * ray reached the soil), the tone of its clump (y) and a random per blade (z).
 */
vec3 grassBlades(vec3 p,vec3 rd,vec3 n,float sward,float density){
  float slant=max(dot(-rd,n),.05);
  float span=sward/slant;
  vec2 lean=(detailNoise(p.xz,.018,.11,0.).rg-.5)*2.2;
  // The blade noise tiles every BLADE_TILE_KM; a random shift per few tiles keeps the repeats from lining up as stripes.
  vec2 shift=hashCell(ivec3(ivec2(floor(p.xz/(BLADE_TILE_KM*3.)))+ivec2(1<<20),2),311u).xy*BLADE_TILE_KM;
  // Healthy turf keeps the blade density it always had; only real gaps thin out.
  float gaps=max(.75-density,0.)*.4;
  for(int i=0;i<GRASS_STEPS;i++){
    float f=1.-(float(i)+jitterGlobal)/float(GRASS_STEPS);
    vec3 q=p-rd*(span*f);
    vec2 xz=q.xz-lean*(f*f*sward);
    vec4 cells=detailNoise(xz+shift,BLADE_TILE_KM,.37,0.);
    if(cells.a>mix(.6,.84,f*f)+gaps)return vec3(max(f,.01),cells.g,fract(cells.b*53.+cells.r*17.));
  }
  return vec3(0);
}

// ---------------------------------------------------------------- hillside structure
/** Share of a noise feature that a pixel footprint still resolves: all of it until a pixel spans a twentieth of the tile, none past a fifth. */
float resolvedAt(float fp,float tile){return 1.-smoothstep(tile*.05,tile*.2,fp);}

/** Slope (d height / d xz) of one octave of ground relief with the given tile (km) and strength, at the pixel's own scale. */
vec2 reliefSlope(vec2 xz,float tile,float layer,float fp,float strength){
  float e=max(tile/VOLUME_TEXELS,fp);
  float lod=log2(max(fp*VOLUME_TEXELS/tile,1.));
  float h0=detailNoise(xz,tile,layer,fp).g;
  float hx=detailNoise(xz+vec2(e,0),tile,layer,fp).g;
  float hz=detailNoise(xz+vec2(0,e),tile,layer,fp).g;
  return vec2(hx-h0,hz-h0)/e*tile*strength*resolvedAt(fp,tile);
}

/** What the middle scale adds to a hillside: lushness (+) or dryness (-), exposed rock, cavity shade and relief slope. */
struct Hillside{float lush;float rock;float cavity;vec2 slope;};

/**
 * The middle scale, 15 to 300 m, which neither the baked normals (23 m texels) nor the sward noise (6 m
 * tussocks, gone by 400 m) reach, so that hills read as smooth painted forms. Form decides where things
 * go (hollows and drains are lush, ribs and shoulders dry and stony); noise only breaks that up into
 * patches. Each scale fades with the pixel footprint to its mean, so nothing shimmers or repeats.
 */
Hillside hillside(vec2 xz,float fp,float upness,float convex,float drainage,bool relief,vec2 fall){
  vec4 broadPatch=planarNoise(xz,.55,.47,fp);
  vec4 pocket=detailNoise(xz,.11,.65,fp);
  float resolvedPockets=resolvedAt(fp,.11);
  float hollow=sat(drainage*1.5-convex*.8);
  float rib=sat(convex*1.1+(1.-upness)*1.2-.2);
  // Flat meadow has no form to follow, and noise alone there reads as moss blobs: the noise terms keep a fraction.
  float hilly=1.-smoothstep(.9,.985,upness);
  float noisy=.25+.75*hilly;
  Hillside h;
  h.lush=(hollow-rib*.9)*.3+((broadPatch.g-.47)*.9+(pocket.g-.47)*.45*resolvedPockets)*noisy;
  h.rock=sat(rib*.8+((broadPatch.b-.5)*.9+(pocket.g-.5)*.7*resolvedPockets)*noisy-.25);
  h.cavity=(pocket.g-.47)*resolvedPockets*hilly;
  h.slope=vec2(0);
  if(relief){
    h.slope=(reliefSlope(xz,.45,.53,fp,.1)+reliefSlope(xz,.11,.59,fp,.08)+reliefSlope(xz,.028,.69,fp,.06))*(.2+.8*hilly);
    // Gullies and ribs that the 23 m texels cannot hold: ridged noise stretched along the fall line (about 4.5 times
    // longer than wide), so water-cut channels run straight down a flank at every distance the pixel still resolves.
    vec2 across=vec2(-fall.y,fall.x);
    float tile=.085;
    float e=max(tile/VOLUME_TEXELS*1.5,fp*.7);
    vec2 g=vec2(dot(xz,across),dot(xz,fall)*.22);
    float g0=1.-abs(detailNoise(g,tile,.73,fp).g*2.-1.);
    float ga=1.-abs(detailNoise(g+vec2(e,0),tile,.73,fp).g*2.-1.);
    float gl=1.-abs(detailNoise(g+vec2(0,e),tile,.73,fp).g*2.-1.);
    vec2 d=vec2(ga-g0,gl-g0)/e*tile*.07;
    float steep=sat((1.-upness)*5.)*(1.-sat((1.-upness-.55)*4.));
    h.slope+=(across*d.x+fall*d.y*.22)*steep*resolvedAt(fp,tile);
    h.cavity-=(g0-.5)*steep*.5*resolvedAt(fp,tile);
  }
  return h;
}

/**
 * The floor under trees: a mat of rust-brown needles over dark humus, cushions of moss and bilberry where a little light
 * gets through (more so where the woods are thin), and a scatter of twigs and cones.
 */
vec3 forestFloor(vec2 xz,float fp,vec4 fine,float woods){
  vec4 duff=detailNoise(xz,.0035,.83,fp);
  vec4 patches=detailNoise(xz,.035,.29,fp);
  vec3 needles=mix(vec3(.034,.024,.017),vec3(.085,.056,.034),smoothstep(.3,.75,duff.g*.6+fine.r*.4));
  vec3 humus=vec3(.024,.02,.016);
  vec3 floor=mix(needles,humus,smoothstep(.55,.8,patches.r)*.8);
  float lit=1.-smoothstep(.4,1.,woods);
  float moss=smoothstep(.5-.12*lit,.72,patches.g*.65+fine.g*.35);
  floor=mix(floor,mix(vec3(.026,.05,.014),vec3(.04,.062,.02),duff.b),moss*(.45+.4*lit));
  float bilberry=smoothstep(.62,.78,patches.b)*smoothstep(.5,.8,duff.a)*lit;
  floor=mix(floor,vec3(.034,.058,.018),bilberry*.8);
  vec4 litterFleck=detailNoise(xz,.0011,.57,fp);
  float twigs=smoothstep(.7,.8,litterFleck.b*.6+litterFleck.g*.4)*(1.-moss*.6);
  floor*=.8+.4*litterFleck.r;
  return mix(floor,vec3(.11,.082,.054),twigs*.6);
}

/** Shades a terrain hit; plants are what the march probed there (noPlants() when it did not). */
vec3 shadeTerrain(vec3 p,vec3 rd,float footprintDistance,bool detailed,PlantProbe plants){
  if(plants.struck)return shadeVegetation(p,rd,plotAt(p.xz,footprintDistance),plants);
  float plantShade=plants.shade;
  vec2 xz=p.xz;
  vec4 s=surfaceAt(xz);
  vec3 baked=bakedNormal(s);
  float ao=s.z,convex=s.w;
  float fp=footprintDistance*pixelAngle;
  vec2 hf=groundSample(xz,footprintDistance);
  float ground=hf.x,drainage=hf.y;
  vec3 nBase=groundNormal(xz,footprintDistance,fp,baked);
  float fade=detailed?detailFade(footprintDistance):0.;
  // Same inputs as the march, so crowns are shaded where they were hit.
  float woods=forestDensity(xz,ground,baked.y);
  vec3 crown=fade>0.?treeCanopy(vec3(xz.x,ground,xz.y),woods):vec3(0);
  float canopy=crown.x*fade;
  vec3 n=fade>0.?terrainNormal(xz,footprintDistance,nBase,ground):nBase;
  vec4 broad=planarNoise(xz,1.9,.43,fp);
  vec4 fine=detailNoise(xz,.21,.77,fp);
  float rel=ground-waterLevel;
  // Shore bands are measured along the ground, not up the bank: a metre of rise is a few metres of beach on a steep bank
  // and dozens on a flat one, so by height alone the band shrank to a hairline. shoreRel is the height a 7 degree bank
  // would have at the same distance from the water.
  float bankRise=sqrt(max(1.-nBase.y*nBase.y,0.))/max(nBase.y,.2);
  float shoreRel=rel*SHORE_BANK/max(bankRise,.04);
  // Middle-scale relief catches the low sun where the baked normals are smooth; none under water.
  Hillside hill=hillside(xz,fp,nBase.y,convex,drainage,detailed,normalize(nBase.xz+vec2(1e-4)));
  float aboveWater=smoothstep(0.,.004,rel);
  n=normalize(vec3(n.x-hill.slope.x*n.y*aboveWater,n.y,n.z-hill.slope.y*n.y*aboveWater));

  // Grass holds on gentle and concave ground, broken by rock where the slope steepens.
  // How well the slope keeps soil. Smooth ground gives one clean line between rock and turf, so the edge is broken at
  // every scale: broad patches, stands of turf a few tens of metres across (in 3D, so a face does not stretch them)
  // and tufts clinging in the pockets.
  float patchy=(broad.r-.55)*.16+(fine.b-.5)*.08-hill.rock*.1
    +(solidNoise(p,.06,fp).g-.5)*.18+(solidNoise(p,.012,fp).b-.5)*.22+(solidNoise(p,.0035,fp).a-.5)*.14;
  float hold=nBase.y+patchy+drainage*.14-convex*.18;
  float grassCover=smoothstep(.68,.8,hold)*smoothstep(0.,.003,rel);
  // Scree collects in hollows below steep faces, and as a ragged apron where the face gives way to turf.
  float hollow=sat(-convex*1.5+(fine.r-.5)*.4);
  float apron=smoothstep(.5,.6,hold)*(1.-smoothstep(.66,.78,hold));
  float scree=max(smoothstep(.55,.72,nBase.y)*(1.-smoothstep(.86,.95,nBase.y))*smoothstep(.1,.5,hollow)*(1.-grassCover),
    apron*smoothstep(.35,.7,fine.g*.7+(fine.a-.5)*.4+.35)*.55);
  // The beach wanders: wider in coves, pinched off at points, its edge ragged at the scale of a few strides.
  float shoreWide=detailNoise(xz,.07,.61,fp).g-.48,shoreFine=detailNoise(xz,.012,.35,fp).b-.48;
  float beachEdge=clamp(.0013+shoreWide*.008,.001,.0024);
  // Steep banks get a strip of gravel too, only narrower.
  float sand=(1.-smoothstep(beachEdge*.5,beachEdge,shoreRel+shoreFine*.0009))*smoothstep(.45,.82,nBase.y);
  float shoreWet=1.-smoothstep(.0001,.0016+shoreFine*.0008,shoreRel);
  // Snow lingers in gullies and hollows; wind strips the ridges.
  float snowCover=smoothstep(snowLine-.12,snowLine+.12,ground+(broad.r-.6)*.35-convex*.1+drainage*.12)
    *smoothstep(.4,.66,n.y)*snow;

  // Boulders sit on top of everything but snow and trees.
  float near=fade>0.?nearFade(footprintDistance):0.;
  vec2 stone=near>0.?boulderField(xz,boulderDensity(xz,ground,baked.y)):vec2(0);
  float boulder=smoothstep(.00003,.00015,stone.x)*near;
  grassCover*=1.-boulder;
  scree*=1.-boulder;

  float rockiness=max((1.-grassCover*.8)*(1.-snowCover*.6)*(1.-sand),boulder);
  vec3 surfaceNormal=n;
  vec4 bump=rockBump(p,n,fp);
  n=normalize(mix(n,bump.xyz,rockiness));
  vec2 beds=rockBeds(xz,ground,fp);
  vec3 rock=rockAlbedo(p,fp,drainage,beds)*sat(1.+bump.w*1.4);
  // The riser of each bed is shaded by the overhang of the one above.
  rock*=mix(.72,1.,smoothstep(0.,.25,beds.x));
  rock=mix(rock,rock*(.75+.5*stone.y),boulder);
  if(detailed)rock=weatheredRock(rock,p,n,drainage);
  vec3 gravel=SCREE*rockTint*(.8+.4*fine.g)*(.75+.5*solidNoise(p,.003,fp).g);
  // Talus under a face is weathered and lichened, darker than fresh gravel.
  gravel*=mix(1.,.5,apron);

  vec3 albedo=mix(rock,gravel,scree);
  float alpine=smoothstep(treeLine-.05,treeLine+.3,ground);
  Sward sward=swardField(xz,fp,drainage,broad);
  sward.green=sat(sward.green+hill.lush);
  vec3 grass=grassAlbedo(sward,xz,fp,ground,alpine,broad,fine);
  ao*=mix(1.,(.6+.4*sward.density)*(1.+hill.cavity*.6),grassCover);
  // Contact shadow: the ground a plant stands on is dark right under it, the soft hit of its sun shadow aside.
  if(isPlantSurface(plants.hit))ao*=1.-.6*(1.-smoothstep(0.,.0035,plants.hit.x));
  float swardShade=1.;
  // Close up, the sward is a layer of blades over dark soil; further out, its mean.
  // Under trees the turf gives way to needle litter and moss: few blades grow in that shade.
  float understorey=sat(woods*1.6);
  float bladeView=near*(1.-smoothstep(GRASS_NEAR*.5,GRASS_NEAR,footprintDistance))*step(.05,grassCover)*(1.-FLOOR_BLADE_LOSS*understorey);
  float slant=max(dot(-rd,nBase),0.);
  float meanShade=mix(.92,.72,slant);
  if(bladeView>0.){
    vec3 blade=grassBlades(p,rd,nBase,swardHeight(xz,ground,drainage,sward),sward.density);
    float hit=step(.001,blade.x);
    vec3 straw=vec3(.17,.14,.07);
    // Each blade has its own shade, and each clump leans toward dry or lush; some blades are dead straw,
    // more toward the tips of dry clumps.
    vec3 struck=swardColour(sat(sward.green+(blade.y-.48)*1.5),alpine,blade.z)*(.55+.9*sward.lit);
    float dead=step(.86-.25*smoothstep(.5,.9,blade.y)*blade.x*(1.-sward.green*.5),blade.z);
    struck=mix(struck,straw*(.7+.6*blade.z),dead);
    if(blade.x>.55&&blade.z>1.-flowerDrift(xz,0.,broad,ground)*.3)struck=petalField(xz,0.,broad,fine);
    vec3 bladeColor=mix(SOIL,struck,hit);
    float bladeShade=mix(.5,mix(.45,1.,pow(blade.x,1.4)),hit);
    grass=mix(grass,bladeColor,bladeView);
    swardShade=mix(meanShade,bladeShade,bladeView);
    // Blades face every way, so each catches the sun differently.
    float facing=blade.z*TAU*5.;
    vec3 bladeNormal=normalize(nBase*.6+vec3(cos(facing),0.,sin(facing)));
    n=normalize(mix(n,bladeNormal,bladeView*hit*grassCover));
  }else{
    swardShade=meanShade;
  }
  grass=mix(grass,forestFloor(xz,fp,fine,woods),understorey*.9);
  // Shrubs too far to model darken the turf instead.
  float scrub=detailed?shrubDensity(xz,ground,baked.y,woods)*shrubsAsTint(length(xz-eye.xz))*.75:0.;
  grass=mix(grass,vec3(.022,.036,.015),scrub);
  albedo=mix(albedo,grass,grassCover);
  if(sand>.01){
    vec4 grain=detailNoise(xz,.0016,.71,fp);
    // Sand on gentle banks, dark wet shingle where the bank is steep.
    vec3 beach=mix(vec3(.15,.14,.125)*(.7+.6*grain.g),vec3(.27,.245,.2)*(.88+.24*grain.b),smoothstep(.62,.9,nBase.y));
    // Pebbles where the beach is coarse, bright sand elsewhere.
    float coarse=smoothstep(-.06,.1,shoreWide+shoreFine*.5)*smoothstep(.0004,.0012,shoreRel);
    float pebble=smoothstep(.62,.74,grain.a)*coarse;
    beach=mix(beach,vec3(.15,.14,.125)*(.55+.9*grain.g),pebble);
    // The strand line: dark wrack along a contour of the tide, and now and then a bleached log.
    float tide=exp(-pow((shoreRel-.0015-shoreWide*.004)/.00045,2.));
    float wrack=tide*(1.-smoothstep(0.,.03,abs(planarNoise(xz*vec2(1.,2.3),.02,.77,fp).g-.5)));
    beach=mix(beach,vec3(.11,.09,.065),wrack*.5);
    float driftwood=tide*(1.-smoothstep(0.,.012,abs(planarNoise(xz*vec2(1.,3.),.035,.83,fp).g-.52)))
      *smoothstep(.55,.66,planarNoise(xz,.14,.87,fp).b);
    beach=mix(beach,vec3(.26,.23,.19)*(.8+.4*grain.g),driftwood);
    // Wet sand is dark and slick.
    beach*=mix(1.,.5,shoreWet)*mix(vec3(1.),vec3(1.,.93,.85),shoreWet);
    albedo=mix(albedo,beach,sand);
  }
  albedo*=mix(.55,1.,smoothstep(0.,.0015,shoreRel));
  // Turf at the water is soaked: darker and lusher, a band tens of metres wide with a ragged edge.
  albedo*=mix(.62,1.,smoothstep(.0005,.008,shoreRel+shoreFine*.003));
  // The splash zone: whatever the bank, rock, turf or gravel, the first metre or two above the water is wet, dark
  // and slick, its upper edge ragged where the lapping reaches. Measured up from the water at the hit itself, so it is
  // a band of constant height on a cliff as on a beach.
  float lapped=p.y-waterLevel;
  float splash=1.-smoothstep(.0001,.0007+max(shoreFine*.0016+shoreWide*.0012+.0012,0.),lapped);
  albedo*=mix(1.,.42,splash);
  albedo*=mix(1.,swardShade,grassCover);
  // On rock, snow keeps to ledges and the tops of beds, and slides off the risers.
  float ledge=1.-smoothstep(.0,.3,beds.x);
  snowCover*=mix(1.,smoothstep(.42,.7,n.y+ledge*.18),rockiness);

  vec3 needles=foliageColour(SPRUCE,fine.g);
  // Height above the bare ground: a hit well above it is a crown, even at the crown's thin rim.
  float lift=canopy>0.?p.y-ground-groundDetail(xz,ground,baked.y,footprintDistance)*fade:0.;
  float tree=step(.0004,canopy)*smoothstep(.0001,.0006,lift);
  // Each tree gets its own shade and a touch of yellow or blue.
  float within=sat(lift/max(canopy,.001));
  vec3 foliage=crownColour(crown.y,crown.z,smoothstep(.55,1.,within)*smoothstep(.3,.7,fine.b))*(.85+.3*fine.b)*standTint(xz);
  foliage*=mix(vec3(.9,1.,1.1),vec3(1.12,1.,.82),crown.z);
  float clumps=1.;
  if(tree>0.){
    vec4 leafBump=foliageBump(p,surfaceNormal,fp);
    n=normalize(mix(n,leafBump.xyz,tree));
    clumps=sat(1.+leafBump.w*1.6);
  }
  float distantWoods=woods*(1.-fade);
  vec3 woodsColour=needles*.85;
  float woodsAo=.62;
  if(distantWoods>.01){
    // Beyond the modelled crowns a forest still reads as trees: sunlit crowns and dark gaps at crown
    // scale, and pale patches of broadleaf. The noise mips out with distance, so it never shimmers.
    vec4 crowns=detailNoise(xz,.06,.5,fp);
    float clump=smoothstep(.2,.85,crowns.b*.65+crowns.g*.35);
    float leafy=broadleafShare(ground)*smoothstep(.42,.64,fine.g);
    woodsColour=mix(woodsColour,foliageColour(BROADLEAF,fine.b)*.85,leafy)*(.5+1.05*clump)*standTint(xz);
    woodsAo*=.75+.5*clump;
  }
  albedo=mix(albedo,woodsColour,distantWoods);
  ao*=mix(1.,woodsAo,distantWoods);
  albedo=mix(albedo,foliage*mix(.6,1.2,within)*clumps,tree);
  // Light pools between the trunks: the floor under the crowns is darker, and cooler, since only the sky's blue reaches it.
  float floorShade=understorey*(1.-tree)*(1.-distantWoods);
  float occlusion=ao*mix(1.,mix(.25,1.,within)*clumps,tree)*mix(1.,FLOOR_SHADE,floorShade);
  // Snow thins to a dirty edge: grit and meltwater darken it where the cover is thin, never a clean white cut-off.
  float thin=1.-smoothstep(.35,.95,snowCover);
  vec3 snowColour=mix(vec3(.8,.84,.9),mix(albedo*1.4,vec3(.42,.4,.36),.5),thin*(.5+.5*fine.g));
  albedo=mix(albedo,snowColour,snowCover*(1.-tree)*(1.-distantWoods*.7));

  float cover=cloudShadow(p);
  float sunVis=textureLod(shadowTex,xz/tileSize,0.).r*cover;
  vec3 sky=overcastSky(cover)*mix(vec3(1.),vec3(.9,1.,.96),floorShade);
  // The baked shadow is coarser than a tree; crowns shade each other and the ground below.
  if(fade>0.&&woods>.02)sunVis*=canopyShadow(p,woods);
  sunVis*=plantShade;
  float ndl=max(dot(n,sunDir),0.);
  // Snow is translucent: light wraps past the terminator, so it softens instead of cutting off.
  float snowSeen=snowCover*(1.-tree)*(1.-distantWoods*.7);
  float wrapped=sat((dot(n,sunDir)+.4)/1.4);
  float diffuse=mix(ndl,wrapped,snowSeen);
  // With the sun low the sky is bright all round and the lit horizon fills the shade, warmer on the sunward side.
  float lowSun=1.-smoothstep(.04,.45,sunDir.y);
  vec3 sunward=normalize(vec3(sunDir.x,0.,sunDir.z)+vec3(1e-4,0.,0.));
  float facing=sat(dot(n,sunward)*.5+.5);
  // The sky is not one colour: slopes facing up see the zenith, vertical ones the bright horizon,
  // so a slope in shade keeps a pale fill instead of going dark. Steep faces also catch light
  // thrown back from sunlit ground below.
  float sideways=1.-n.y*n.y;
  vec3 light=sunColor*diffuse*sunVis
    +sky*occlusion*(.62+.6*n.y)*(1.+.3*lowSun)
    +bounce*occlusion*(.6-.4*n.y)
    +sunColor*occlusion*max(sunDir.y,0.)*sideways*.016
    +horizon*occlusion*sideways*(.03+.09*lowSun)*(.35+.65*facing);
  float backlit=pow(sat(dot(rd,sunDir)),4.)*sunVis;
  vec3 color=albedo*light+albedo*sunColor*backlit*(grassCover*.35+tree*.25)*(1.-snowCover);
  // Light that enters snow and scatters out: red is absorbed first, so it comes back blue-white,
  // and it fills the shade side of drifts and the rims of sunlit peaks.
  float scatterIn=sat(dot(n,sunDir)*.5+.55);
  color+=albedo*snowSeen*(sunColor*vec3(.3,.58,1.)*sunVis*.16*scatterIn*(1.-.5*ndl)
    +skyLight*vec3(.55,.85,1.)*occlusion*.12);
  vec3 hv=normalize(sunDir-rd);
  // Glitter: the specular lobe breaks into crystals that catch the sun one by one.
  float glint=smoothstep(.55,.9,solidNoise(p,.0035,fp).g);
  color+=sunColor*sunVis*snowCover*pow(max(dot(n,hv),0.),48.)*.18*(.45+1.4*glint);
  return color;
}

// One wind for the whole lake (the clouds' drift): waves run before it, crests across it.
const vec2 WIND=vec2(.914,.406);
// Rms slope of the water's finest roughness, always there however calm the surface looks.
const float WATER_MICRO_SLOPE=.015;
// The same with no wind at all: a mirror, as a sheltered lake at dawn.
const float WATER_CALM_MICRO_SLOPE=.004;
// The Ripples setting is the wind. At and above this value the waves run at full height; below it they die away to a mirror.
const float FULL_WAVES_AT_RIPPLES=.3;
/**
 * Open water upwind of a point (km), from the heightfield: waves grow with the distance wind has run over water, so
 * a pond is ripples and a big lake or fjord is ripples on chop on swell. Taps thicken near the point, and each counts
 * only while every tap before it was water, with a soft edge so the fetch eases across a shore instead of stepping.
 */
float lakeFetch(vec2 xz){
  float fetch=0.,alive=1.,last=0.;
  for(int i=0;i<10;i++){
    float d=.04*pow(1.55,float(i));
    float wet=sat((waterLevel-baseHeight(xz-WIND*d))/.01);
    alive*=wet;
    fetch+=(d-last)*alive;
    last=d;
    if(alive<.01)break;
  }
  return fetch;
}

/** Slope of the wind-driven waves: chop tens of metres long and swell a few hundred, crests across the wind. */
vec2 waveSlope(vec2 xz,float fp,float fetch,float gust,out float resolved){
  // Wave height grows about with the square root of the fetch, and the sea is never all one height.
  float grown=sqrt(sat(fetch/4.));
  vec2 across=vec2(-WIND.y,WIND.x);
  vec2 base=vec2(dot(xz,WIND),dot(xz,across));
  vec2 slope=vec2(0);
  resolved=1.;
  for(int i=0;i<2;i++){
    float tile=i==0?.07:.38;
    float gain=i==0?1.5:1.0;
    // Stretched across the wind: a crest is longer than the distance between crests.
    vec2 q=base*vec2(1.,i==0?.5:.4);
    float e=tile/VOLUME_TEXELS;
    float lod=log2(max(fp*VOLUME_TEXELS/tile,1.));
    if(i==0)resolved=exp2(-lod);
    float layer=i==0?.33:.74;
    float h0=textureLod(noiseTex,vec3(q/tile,layer),lod).r;
    float hx=textureLod(noiseTex,vec3((q+vec2(e,0))/tile,layer),lod).r;
    float hz=textureLod(noiseTex,vec3((q+vec2(0,e))/tile,layer),lod).r;
    // Measured in the wind's frame (x along the wind, y across, scaled): back to the world's.
    vec2 g=vec2(hx-h0,(hz-h0)*(i==0?.5:.4))*VOLUME_TEXELS*.045*gain;
    slope+=g.x*WIND+g.y*across;
  }
  return slope*grown*mix(.7,1.25,gust);
}

/**
 * How much longer than wide a pixel's footprint on the water is, past what the foreground needs. The footprint is
 * t*pixelAngle across the view but 1/sin(grazing angle) times that along it: 17 times at a few hundred metres, over a
 * hundred near the horizon. Every ripple there is averaged along the view, so fading ripples by the across footprint
 * alone leaves them to alias into speckle. Beginning only where the stretch passes 3 (a viewer standing at the
 * water's edge looks down steeper than that), the foreground keeps its detail.
 */
float waterStretch(vec3 rd){return max(1.,.33/max(-rd.y,.004));}

vec3 waterNormal(vec2 xz,float t,float stretch,out float sigma,out float lostSlope){
  float fp=t*pixelAngle*stretch;
  // Wind is neither constant nor everywhere. Each ripple scale runs along its own direction, and slowly varying
  // weights decide which one dominates where, so the direction wanders across the lake without the phase
  // swirls that a position-dependent rotation would cause. The surface also alternates between calm and gusty
  // patches a few hundred metres across.
  float gust=smoothstep(.25,.65,planarNoise(xz,.7,.93,fp*.4).g);
  // Far off, ripples this fine only alias into speckle: the surface calms toward the horizon.
  float strength=ripples*(.25+.75*exp(-t*.08))*mix(.6,1.3,gust)*mix(1.,.5,smoothstep(.6,4.,t));
  float decay=(.25+.75*exp(-t*.08))*mix(1.,.5,smoothstep(.6,4.,t));
  float resolvedRipple=0.;
  vec2 slope=vec2(0);
  float tile=.11,amp=1.;
  for(int i=0;i<3;i++){
    float a=(float(i)-1.)*.65;
    mat2 turn=mat2(cos(a),-sin(a),sin(a),cos(a));
    float weight=.35+1.3*smoothstep(.3,.65,planarNoise(xz,1.6+.5*float(i),.19+.23*float(i),fp*.2).g);
    vec2 q=turn*xz*vec2(1.,1.9);
    float e=tile/VOLUME_TEXELS;
    float lod=log2(max(fp*VOLUME_TEXELS/tile,1.));
    resolvedRipple+=exp2(-lod)/3.;
    float layer=.52+float(i)*.17;
    float h0=textureLod(noiseTex,vec3(q/tile,layer),lod).r;
    float hx=textureLod(noiseTex,vec3((q+vec2(e,0))/tile,layer),lod).r;
    float hz=textureLod(noiseTex,vec3((q+vec2(0,e))/tile,layer),lod).r;
    // The slope is measured in the turned frame; turn it back to the world's.
    slope+=(vec2(hx-h0,hz-h0)*turn)*VOLUME_TEXELS*.045*amp*weight;
    tile*=.41;amp*=.8;
  }
  // Long swell: crests hundreds of metres long, so the surface is not one scale of fine grain.
  {
    float a=-.4;
    mat2 turn=mat2(cos(a),-sin(a),sin(a),cos(a));
    vec2 q=turn*xz*vec2(1.,2.6);
    float tileSwell=.62;
    float e=tileSwell/VOLUME_TEXELS;
    float lod=log2(max(fp*VOLUME_TEXELS/tileSwell,1.));
    float h0=textureLod(noiseTex,vec3(q/tileSwell,.97),lod).r;
    float hx=textureLod(noiseTex,vec3((q+vec2(e,0))/tileSwell,.97),lod).r;
    float hz=textureLod(noiseTex,vec3((q+vec2(0,e))/tileSwell,.97),lod).r;
    slope+=(vec2(hx-h0,hz-h0)*turn)*VOLUME_TEXELS*.045*.85;
  }
  float fetch=lakeFetch(xz);
  float resolvedWave;
  float seaFade=mix(1.,.45,smoothstep(1.5,8.,t));
  float wind=smoothstep(0.,FULL_WAVES_AT_RIPPLES,ripples);
  vec2 sea=waveSlope(xz,fp,fetch,gust,resolvedWave)*seaFade*wind;
  vec2 tilt=slope*strength+sea;
  // What the normal no longer carries at this distance is not flat water: it is slopes too fine for the pixel (and
  // the ripples and waves faded out above), so it goes into the roughness of the surface. Mean squares add. A calm
  // patch keeps only a little of it, so it reflects sharper than a gusty one.
  float rmsRipple=.054*ripples*mix(.6,1.3,gust);
  float rmsWave=.056*sqrt(sat(fetch/4.))*mix(.7,1.25,gust)*wind;
  float keptRipple=decay*resolvedRipple,keptWave=seaFade*resolvedWave;
  float micro=mix(WATER_CALM_MICRO_SLOPE,WATER_MICRO_SLOPE,wind)+.05*ripples*mix(.4,1.3,gust);
  float lost2=rmsRipple*rmsRipple*(1.-keptRipple*keptRipple)+rmsWave*rmsWave*(1.-keptWave*keptWave);
  lostSlope=sqrt(lost2);
  sigma=sqrt(micro*micro+lost2);
  return normalize(vec3(-tilt.x,1.,-tilt.y));
}

vec3 traceReflection(vec3 p,vec3 r,float travelled,float cone,float jitter){
  vec3 air;
  vec3 color=skyRadiance(r,dot(r,sunDir),air);
  PlantProbe plants;
  // The visible waterline is where the detailed ground (outcrops and ledges, mostly below the bilinear heightfield)
  // meets the water, so beside a bank the water lies under the heightfield the reflection is traced against. Started
  // there, the ray hit the bank at once and showed it, sunlit, as a thin bright line along every steep shore.
  vec3 start=p+r*.001;
  start.y=max(start.y,baseHeight(start.xz)+.0004);
  float tHit=traceTerrain(start,r,MAX_DIST,quality==2?220:130,false,plants);
  float tEnd=MAX_DIST;
  if(tHit>0.){
    color=aerialPerspective(shadeTerrain(start+r*tHit,r,(travelled+tHit)*cone/pixelAngle,false,plants),start,r,tHit,air);
    tEnd=tHit;
  }
  float depth;
  vec4 cloud=traceClouds(p,r,tEnd,jitter,quality==2?2.5:5.,cone,depth);
  return veiledBySky(color,r,cloud.a)+hazedVolume(cloud,p,r,depth,air);
}

float schlickWater(float cosTheta){return .02+.98*pow(1.-cosTheta,5.);}

vec3 shadeWater(vec3 p,vec3 rd,float t,float jitter){
  float sigma,lostSlope;
  vec3 n=waterNormal(p.xz,t,waterStretch(rd),sigma,lostSlope);
  float facing=max(dot(-rd,n),0.);
  // Fresnel over the slopes the normal does not resolve: Schlick averaged at the view angle tilted by +-sigma (weights
  // 1:2:1, in the plane of the view). From above that lifts the reflection a little off 2%; at grazing, where Schlick
  // runs to 1, it keeps rough water from mirroring completely.
  float theta=acos(min(facing,1.)),lean2=1.2*sigma;
  float fresnel=.25*schlickWater(cos(max(theta-lean2,0.)))+.5*schlickWater(facing)+.25*schlickWater(cos(min(theta+lean2,1.5707)));
  // The reflection ray goes through a normal leaning by the unresolved slopes (Gaussian, more along the view than
  // across it, since waves are steeper along the wind and the reflection of a tilt grows with the grazing angle):
  // one tilt per accumulated sample, so the samples average to a blur that widens with the reflected distance.
  float u1=max(jitter,.002),u2=fract(jitter*37.7+.37);
  vec2 gauss=clamp(sqrt(-2.*log(u1))*vec2(cos(TAU*u2),sin(TAU*u2)),-2.5,2.5);
  vec2 along=normalize(rd.xz+vec2(1e-4)),across=vec2(-along.y,along.x);
  vec2 lean=.7*sigma*(gauss.x*along+.55*gauss.y*across);
  lean*=min(1.,.09/max(length(lean),1e-4));
  // A facet turned away from the eye is hidden behind the one in front of it (Smith masking): skip those tilts, or
  // at grazing angles half the samples would fold below the horizon and the far water would speckle.
  vec3 leaned=normalize(n+vec3(lean.x,0.,lean.y));
  leaned=dot(-rd,leaned)>.12?leaned:n;
  vec3 r=reflect(rd,leaned);
  r=normalize(vec3(r.x,abs(r.y)+.002,r.z));
  // Ripples finer than the footprint scatter the reflection over a cone, not along one ray: what the surface no longer
  // resolves widens the cone the reflected clouds and ground are filtered by (as the pixel's own cone does for the
  // view), so rough far water reflects a smooth image and not a crisp one that the random tilts then speckle.
  float cone=max(pixelAngle,1.6*lostSlope);
  vec3 reflected=traceReflection(p,r,t,cone,jitter);

  vec3 refracted=refract(rd,n,.75);
  float down=max(-refracted.y,.1);
  // 1 for clear lake water; a landscape's absorption relative to it. Murky water loses its bed and fills with body colour sooner.
  float turbidity=clamp(waterAbsorb.g/WATER_CLEAR_ABSORB.g,.4,2.5);
  float depth=max(waterLevel-baseHeight(p.xz),0.);
  vec2 bedXZ=p.xz+refracted.xz*(depth/down);
  // The bed seen through water is soft: light scatters in the water between the bed and the eye, so the bed is
  // averaged over a patch that widens with depth. Flat shelves just under the surface then fade with depth
  // instead of ending in a crisp bright polygon.
  float spread=.0015+depth*2.5;
  float bedDepth=0.;
  for(int k=0;k<4;k++){
    float a=float(k)*1.5708+.6;
    bedDepth+=max(waterLevel-baseHeight(bedXZ+vec2(cos(a),sin(a))*spread),0.);
  }
  bedDepth=.5*bedDepth*.5+.5*max(waterLevel-baseHeight(bedXZ),0.);
  float path=bedDepth/down+bedDepth;
  float sunVis=textureLod(shadowTex,p.xz/tileSize,0.).r*cloudShadow(p);
  float sunHeight=max(sunDir.y,0.);
  // The bed is the ground itself, shaded like the shore (rock, turf, gravel from the same masks), seen through water.
  // A lake bed is not a beach: silt, weed and a film of algae make it dark and brown-green, so the ground colour is
  // darkened and pulled toward that. Past a few metres the water has taken all of it, so it is not shaded at all.
  vec3 bed=vec3(0);
  float bedSeen=1.-smoothstep(.005,.008,bedDepth);
  if(bedSeen>0.){
    vec3 bedPoint=vec3(bedXZ.x,baseHeight(bedXZ),bedXZ.y);
    PlantProbe none=noPlants();
    bed=shadeTerrain(bedPoint,refracted,t+depth/down,false,none);
    float lum=dot(bed,vec3(.2126,.7152,.0722));
    bed=mix(bed,lum*LAKE_BED_TINT,.6)*.55*bedSeen;
  }
  vec3 transmit=exp(-waterAbsorb*path);
  // A lake is not one colour from above: algae and silt gather in drifts hundreds of metres across, glacial flour and
  // depth run bluer. Two patch sizes at unrelated scales tint the body colour between green-olive and blue-teal;
  // the patches blur to their mean with distance, and average to 1, so the lake keeps its brightness.
  float bodyFp=t*pixelAngle;
  float drift=detailNoise(p.xz,.9,.87,bodyFp).g*.6+detailNoise(p.xz,3.4,.91,bodyFp).g*.4;
  vec3 bodyTint=mix(vec3(.74,.93,1.28),vec3(1.28,1.14,.64),smoothstep(.32,.68,drift));
  vec3 body=waterScatter*bodyTint*(skyLight*.8+sunColor*sunHeight*sunVis*.4);
  vec3 under=bed*transmit+body*(1.-exp(-path*WATER_CLEAR_SCATTER_RATE*turbidity));
  vec3 color=mix(under,reflected,fresnel);

  // Sun glitter: a GGX lobe on the perturbed normal (microfacets finer than a pixel), with Schlick's Fresnel and
  // Smith shadowing, times the cosine to the sun. The waves tilt the normal, so the lobe breaks into the
  // glints of the wave faces that turn toward the sun, not one smooth patch.
  if(sunDir.y>0.){
    vec3 hv=normalize(sunDir-rd);
    // Rougher along the view than across it, so the glitter path stretches toward the viewer; the roughness is the
    // unresolved slope of the surface (waves finer than the pixel), not a fixed number.
    float alpha=sqrt(.03*.03+2.*sigma*sigma+.01*ripples);
    float ax=alpha*1.35,ay=alpha*.75;
    vec3 aheadH=vec3(along.x,0.,along.y);
    vec3 tangent=normalize(aheadH-n*dot(n,aheadH));
    vec3 bitangent=cross(n,tangent);
    float hn=max(dot(n,hv),0.),ht=dot(tangent,hv),hb=dot(bitangent,hv);
    float nl=max(dot(n,sunDir),0.),nv=max(facing,.02);
    float q=ht*ht/(ax*ax)+hb*hb/(ay*ay)+hn*hn;
    float d=1./(PI*ax*ay*q*q);
    float a2=ax*ay;
    float gl=2.*nl/(nl+sqrt(a2+(1.-a2)*nl*nl)),gv=2.*nv/(nv+sqrt(a2+(1.-a2)*nv*nv));
    float f=schlickWater(max(dot(hv,sunDir),0.));
    color+=sunColor*sunVis*d*gl*gv*f/(4.*nl*nv+.02)*nl;
  }

  // A lake has no surf. Foam is only what a gust pushes against the bank: thin, scattered streaks right at the
  // waterline, on gentle banks, in the rougher patches of the lake, and translucent so the dark water shows through.
  float foam=0.;
  if(depth<.004){
    float fp=t*pixelAngle;
    float e=tileSize/float(textureSize(heightTex,0).x)*1.5;
    vec2 bed=vec2(baseHeight(p.xz+vec2(e,0))-baseHeight(p.xz-vec2(e,0)),baseHeight(p.xz+vec2(0,e))-baseHeight(p.xz-vec2(0,e)))/(2.*e);
    float gentle=1.-smoothstep(.15,.5,length(bed));
    float run=depth/max(length(bed),.03);
    float ragged=(planarNoise(p.xz,.03,.55,fp).g-.47)*.012+(planarNoise(p.xz,.008,.77,fp).b-.45)*.004;
    float edge=run+ragged;
    float windy=smoothstep(.45,.75,planarNoise(p.xz,.7,.93,fp*.4).g);
    float streaks=smoothstep(.5,.72,planarNoise(p.xz*vec2(1.,2.4),.012,.41,fp).g+(planarNoise(p.xz,.004,.33,fp).b-.45)*.5);
    float rim=(1.-smoothstep(.0002,.0016,edge))*streaks;
    foam=rim*windy*gentle*sat(.25+ripples*2.5)*smoothstep(-.0004,.0002,edge);
    // A steep bank is lapped, not beached: a thin ribbon of scattered foam where the water is a metre or so deep at
    // most (the bank's own slope sets its width), broken into streaks and patchy along the shore, never a line.
    float lap=(1.-smoothstep(.0002,.001+ragged*.4,depth))*smoothstep(.42,.66,planarNoise(p.xz*vec2(1.,2.4),.012,.41,fp).g+(planarNoise(p.xz,.004,.33,fp).b-.45)*.5);
    foam=max(foam,lap*mix(.2,1.,windy)*(1.-gentle)*sat(.4+ripples*2.));
  }
  return mix(color,(sunColor*sunHeight*sunVis+skyLight)*.35*vec3(.94,.97,1.),foam*.55);
}

// ---------------------------------------------------------------- frame
vec4 renderView(vec3 ro,vec3 rd,float jitter){
  vec3 air;
  vec3 color=skyRadiance(rd,dot(rd,sunDir),air);
  float tWater=waterDistance(ro,rd);
  int steps=quality==0?220:quality==1?360:560;
  PlantProbe plants;
  float tHit=traceTerrain(ro,rd,min(tWater,MAX_DIST),steps,true,plants);
#ifdef FOLIAGE_VOLUME
  FoliageView leaves=plants.view;
  vec3 foliage=foliageSeen(leaves)?foliageLight(ro,rd,plants,air):vec3(0);
  // Fully hidden behind foliage: nothing behind it is shaded, but the fog in front of it still is.
  bool hidden=leaves.transmittance<=0.;
#endif
  float tEnd=MAX_DIST;
  float open=0.;
  // How much of the air between the eye and what is seen veils it: all of it for ground and water,
  // and for the sky only near the horizon, where the view crosses the whole depth of the haze.
  float veil=1.;
  vec4 clinging=vec4(0,0,0,1);
#ifdef FOLIAGE_VOLUME
  if(hidden){
    color=vec3(0);
    tEnd=foliageDistance(leaves);
    veil=0.;
  }else
#endif
  if(tHit>0.){
    color=shadeTerrain(ro+rd*tHit,rd,tHit,true,plants);
    clinging=slopeMist(ro+rd*tHit,rd,tHit,air);
    color=color*clinging.a+clinging.rgb;
    tEnd=tHit;
  }else if(tWater<MAX_DIST){
    // The lake sits under the same air as its shores, so it fades with them.
    color=shadeWater(ro+rd*tWater,rd,tWater,jitter);
    tEnd=tWater;
  }else{
    open=1.;
    veil=1.-smoothstep(.0,.12,rd.y);
  }
#ifdef FOLIAGE_VOLUME
  foliage=foliage*clinging.a+clinging.rgb*(1.-leaves.transmittance);
#endif
  // One call site for the air, so that the sky's horizon is the colour of the water's far haze.
  if(veil>0.)color=mix(color,aerialPerspective(color,ro,rd,tEnd,air),veil);
  float depth;
  vec4 cloud=vec4(0,0,0,1);
  depth=tEnd;
#ifdef FOLIAGE_VOLUME
  if(!hidden)
#endif
  cloud=traceClouds(ro,rd,tEnd,jitter,quality==0?2.4:quality==1?1.3:.75,pixelAngle,depth);
  color=veiledBySky(color,rd,cloud.a)+hazedVolume(cloud,ro,rd,depth,air);
  // Where cloud veils the sun, its light scatters in the cloud itself: a round glare that does not follow the cloud's
  // holes, so the sun reads as a disc behind thin cloud and not as a blob in the shape of the gap it shines through.
  // The thicker the cloud, the less of the beam gets through and the more it spreads: under a dense deck the sun is
  // a faint wide brightening, never a glowing orb.
  if(open>0.&&sunDir.y>-.02){
    float aSun=max(0.,1.-dot(rd,sunDir));
    float tau=-log(max(cloud.a,.001));
    float spread=1.+.7*tau;
    float glare=exp(-aSun*7000./(spread*spread))+.22*exp(-aSun*650./(spread*spread));
    color+=sunColor*glare*(1.-cloud.a)*exp(-.7*tau)*.9*smoothstep(-.02,.03,sunDir.y);
  }
  // The fog lies low, in front of the clouds.
  float fogDepthKm;
#ifndef FOLIAGE_VOLUME
  vec4 mist=traceFog(ro,rd,tEnd,air,fogDepthKm);
  color=color*mist.a+hazedVolume(mist,ro,rd,fogDepthKm,air);
  float clear=open*cloud.a*mist.a;
  return vec4(color,clear);
#else
  // The modelled trees are near, in front of the clouds, but they stand in the valley fog like everything else:
  // the fog in front of the crowns veils them too. One march, ended at the crowns where they are seen (what shows
  // through their gaps is then veiled only that far, a small share of the pixel).
  float fogEnd=foliageSeen(leaves)?min(tEnd,foliageDistance(leaves)):tEnd;
  vec4 mist=traceFog(ro,rd,fogEnd,air,fogDepthKm);
  vec3 behind=color*leaves.transmittance*mist.a;
  vec3 veiled=(foliage*mist.a+hazedVolume(mist,ro,rd,fogDepthKm,air));
  float clear=open*cloud.a*mist.a;
  return vec4(veiled+behind,clear*leaves.transmittance);
#endif
}

/**
 * A pixel's blue-noise threshold in [0,1): neighbours get unrelated values with no clumps, so the error of a
 * jittered read shows as fine grain instead of blotches. The 128 px table repeats, but each tile is mirrored,
 * transposed and shifted by its own hash, so no tile pattern shows. "shift" picks an independent copy for a
 * different decision at the same pixel.
 */
float blueNoise(ivec2 pixel,ivec2 shift){
  ivec2 p=pixel+shift;
  vec3 r=hashCell(ivec3(p>>7,5),41u);
  ivec2 q=p&127;
  if(r.x>.5)q.x=127-q.x;
  if(r.y>.5)q.y=127-q.y;
  if(r.z>.5)q=q.yx;
  q=(q+ivec2(fract(r.xy*7.13)*128.))&127;
  return (texelFetch(blueNoiseTex,q,0).r*255.+.5)/256.;
}

void main(){
  pixelAngle=2.*tanHalfFov/resolution.y;
  vec2 uv=(2.*(gl_FragCoord.xy+subpixel)-resolution)/resolution.y;
  vec3 rd=normalize(camForward+tanHalfFov*(uv.x*camRight+uv.y*camUp));
  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+sequence);
  jitterGlobal=fract(jitter*7.31+.37);
  vec3 noise=hashCell(ivec3(gl_FragCoord.xy,int(sequence*4096.)),29u);
  // The cloud noise is read at a point shifted by this much, a different shift in every sample, so the
  // trilinear texels of the volume average out. Blue noise keeps neighbouring pixels from drawing alike.
  ivec2 pixel=ivec2(gl_FragCoord.xy);
  voxelDither=fract(vec3(blueNoise(pixel,ivec2(91,17)),blueNoise(pixel,ivec2(29,103)),blueNoise(pixel,ivec2(61,47)))+blueSequence)-.5;
  lightJitter=fract(noise.x*13.7+noise.y);
  vec4 result=renderView(eye,rd,jitter);
  result.rgb=min(result.rgb,vec3(64.));
  vec4 previous=texelFetch(history,ivec2(gl_FragCoord.xy),0);
  previous.rgb=accumulated(previous.rgb);
  vec4 average=mix(result,previous,blend);
  if(accumQuantized>0.){
    frag=vec4(packAccum(average.rgb,noise),floor(clamp(average.a,0.,1.)*255.+lightJitter)/255.);
  }else{
    frag=average;
  }
}
`;

/** The camera pass for a crown model. Each model is its own program, so neither pays for the other. */
export function traceShader(crowns: CrownModel): string {
  return (crowns === "volume" ? "#define FOLIAGE_VOLUME\n" : "") + TRACE;
}
