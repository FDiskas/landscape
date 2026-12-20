#version 300 es
#define FOLIAGE_VOLUME

precision highp float;
precision highp int;
precision highp sampler2D;
precision highp sampler3D;

const float PI=3.14159265359;
const float TAU=6.28318530718;

float sat(float x){return clamp(x,0.,1.);}
float remap(float x,float a,float b,float c,float d){return c+(x-a)*(d-c)/(b-a);}

uvec3 pcg3d(uvec3 v){
  v=v*1664525u+1013904223u;
  v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y;
  v^=v>>16u;
  v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y;
  return v;
}
vec3 hashCell(ivec3 cell,uint salt){
  return vec3(pcg3d(uvec3(cell)^uvec3(salt,salt*747796405u,salt*2891336453u)))*(1./4294967295.);
}
// GLSL ES leaves % undefined for negative operands, so wrap through floor.
ivec2 wrapCell(ivec2 cell,int period){return cell-period*ivec2(floor(vec2(cell)/float(period)));}
ivec3 wrapCell(ivec3 cell,int period){return cell-period*ivec3(floor(vec3(cell)/float(period)));}

uniform float accumQuantized;
const float ACCUM_RANGE=64.;
vec3 packAccum(vec3 light,vec3 dither){return floor(pow(clamp(light/ACCUM_RANGE,0.,1.),vec3(.25))*255.+dither)/255.;}
vec3 unpackAccum(vec3 stored){vec3 square=stored*stored;return square*square*ACCUM_RANGE;}
vec3 accumulated(vec3 stored){return accumQuantized>0.?unpackAccum(stored):stored;}

vec4 cubicSampleLod(sampler2D tex,vec2 uv,int lod){
  vec2 size=vec2(textureSize(tex,lod));
  float level=float(lod);
  vec2 st=uv*size-.5;
  vec2 i=floor(st),f=st-i;
  vec2 f2=f*f,f3=f2*f;
  vec2 w0=(1.-3.*f+3.*f2-f3)/6.,w1=(4.-6.*f2+3.*f3)/6.;
  vec2 w2=(1.+3.*f+3.*f2-3.*f3)/6.,w3=f3/6.;
  vec2 g0=w0+w1,g1=w2+w3;
  vec2 c0=(i-.5+w1/g0)/size,c1=(i+1.5+w3/g1)/size;
  return g0.y*(g0.x*textureLod(tex,c0,level)+g1.x*textureLod(tex,vec2(c1.x,c0.y),level))
    +g1.y*(g0.x*textureLod(tex,vec2(c0.x,c1.y),level)+g1.x*textureLod(tex,c1,level));
}
vec4 cubicSample(sampler2D tex,vec2 uv){return cubicSampleLod(tex,uv,0);}

uniform sampler2D heightTex, surfaceTex, shadowTex, valleyFloorTex, history, blueNoiseTex, earthDemTex;
uniform sampler3D noiseTex, treeTex;
uniform samplerCube starMapTex;
uniform vec3 treeTileSize;
uniform vec2 resolution, subpixel;
uniform float sequence, blend;
uniform vec3 blueSequence;
uniform vec3 eye, camForward, camRight, camUp;
uniform vec3 earthEast, earthUp, earthNorth;
uniform vec3 weatherAnchor, cloudOriginFrac, cloudSeed;
uniform vec3 celestialEast, celestialUp, celestialNorth;
uniform float tanHalfFov, cameraAltitudeKm;
uniform vec3 sunDir, sunColor, zenith, horizon, below, skyLight, bounce;
uniform float halo, stars, starMapFaceSize, starMapEncoded;
uniform float tileSize, maxHeight, waterLevel, seaLevel, isOcean, snowLine, treeLine;
uniform float snow, snowSetting, greenery, greenerySetting, forest, flowers, ripples, reliefScale, haze;
// Fog: its density, and how high (km) its top lies above the water, or above the valley floor where no water lies below.
uniform float fog, fogHeight;
// The weather of the fog (0..1): x the sun's heat burning it off, y wind, z steam off the water, w a calm clear night pooling it.
uniform vec4 fogWeather;
// Plan direction the wind blows toward.
uniform vec2 fogWind;
// Phase (radians) of the fog's slow breathing: it follows the animation clock, so a frozen frame has one fixed phase.
uniform float fogPhase;
// Phase (radians) of the wind in the trees, from the same clock: a frozen frame has one fixed pose.
uniform float windPhase;
uniform vec3 waterAbsorb, waterScatter, rockTint, desertSand;
uniform float aridity, duneStrength, wetland, glacier;
// Unified 10-layer cloud system uniforms:
// Aggregate bounds & global sky darkening.
uniform float cloudGlobalCover, cloudBase, cloudTop;
uniform float cloudSunDiffusion, cloudAmbientCut;
// High ice shells: vec4(coverage, baseKm, density, scale) + vec2 windDir (east, north).
uniform vec4 cloudCi, cloudCc, cloudCs;
uniform vec2 cloudCiWind, cloudCcWind, cloudCsWind;
// Mid mixed shells: vec4(coverage, baseKm, density, scale) + vec2 windDir (east, north).
uniform vec4 cloudAc, cloudAs;
uniform vec2 cloudAcWind, cloudAsWind;
// Low & vertical volumetric layers: vec4(coverage, baseKm, thickKm, density) + vec3(scale, windEast, windNorth).
uniform vec4 cloudCu, cloudSc, cloudSt, cloudNs, cloudCb;
uniform vec3 cloudCuGeom, cloudScGeom, cloudStGeom, cloudNsGeom, cloudCbGeom;
uniform vec2 cloudShift;
uniform float cloudTime, cloudEvolve;
uniform int quality;
out vec4 frag;

const float MAX_DIST=110.;
const float LOCAL_PATCH_LIMIT_KM=45., LOCAL_PATCH_BLEND_KM=34.;
// The Earth is round: ground a distance d (km) away sits d*d/(2R) below the eye's horizontal plane,
// so far ranges sink behind the horizon instead of standing as a flat strip above it.
const float EARTH_RADIUS=6371.;
float earthDrop(float d){return d*d*(.5/EARTH_RADIUS);}
/** Exact cancellation-free distance to the curved water sphere (R + waterLevel), or 1e9 when missed. */
float waterDistance(vec3 ro,vec3 rd){
  vec3 oc=ro-vec3(0.,-EARTH_RADIUS,0.);
  float r=EARTH_RADIUS+waterLevel;
  float b=dot(oc,rd);
  vec3 closest=oc-rd*b;
  float dist=length(closest);
  if(dist>=r)return 1e9;
  float s=sqrt(max((r-dist)*(r+dist),0.));
  float t=-b-s;
  return t>0.?t:1e9;
}
const float DETAIL_NEAR=1.1, DETAIL_FAR=2.4;
// Heightfield tree crowns hand off cleanly to crown-bumped distantWoods over this range (km),
// keeping rock ledges/outcrops at full DETAIL_FAR while cutting distant 3x3 canopy march cost by ~65%.
const vec2 CANOPY_RANGE=vec2(.65,1.15);
// Cubic height filtering costs four taps, so it fades to bilinear over this range (km).
const vec2 CUBIC_RANGE=vec2(2.4,4.5);
const float TREE_CELL=.0105, TREE_HEIGHT=.021, TALLEST_TREE=TREE_HEIGHT*1.42;
// Trees nearer than this (km) are solid models with a trunk and branch tiers; further out,
// a crown height over the ground. Each tree switches at its own distance, so there is no seam.
const vec2 TREE_MODEL_RANGE=vec2(.24,.38);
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
const float BROADLEAF_REACH=.58, CONIFER_REACH=.36;
// Share of spruce that stand dead and silver, as after bark beetle.
const float SNAG_SHARE=.03;
// Baked 3D tree archetype atlas layout (shared with treeAtlas.ts and bakeTree.ts).
const float TREE_ATLAS_TILES_F=6.;
const float TREE_SDF_RANGE_F=0.26;
const float TREE_Y_MIN_F=-0.04;
const float TREE_Y_SPAN_F=1.1;
const float CONIFER_BOX_R_F=0.28;
const float BROADLEAF_BOX_R_F=0.48;
const float TREE_TILE_SPRUCE_A=0.;
const float TREE_TILE_SPRUCE_B=1.;
const float TREE_TILE_LARCH=2.;
const float TREE_TILE_BROAD_A=3.;
const float TREE_TILE_BROAD_B=4.;
const float TREE_TILE_SNAG=5.;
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
const float MAT_NEEDLES=1., MAT_LEAVES=2., MAT_LARCH=3., MAT_BARK=4., MAT_DEADWOOD=5., MAT_SHRUB=6., MAT_BARK_BROAD=7.;
bool isWoodMaterial(float m){return m==MAT_BARK||m==MAT_BARK_BROAD||m==MAT_DEADWOOD;}
#ifndef FOLIAGE_VOLUME
const int MODEL_SHADOW_STEPS=10;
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
const float LEAF_CLUMP_KM=.0075;
const int CANOPY_SHADOW_STEPS=4;
const float CANOPY_SHADOW_STEP=.0048, CANOPY_SHADOW_SOFTNESS=.0024;
const float FLOWER_TILE_KM=.045;
// Share of the grass blades that is lost to the shade of woods at full cover.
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
const vec3 FLOWER_GOLD=vec3(.52,.40,.07), FLOWER_CLOVER=vec3(.34,.21,.24), FLOWER_WHITE=vec3(.58,.57,.50), FLOWER_BLUE=vec3(.16,.24,.42);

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

// Extinction per km at density 1 and Fog 1 (about 870 m of sight); the share of it that grows linearly with Fog,
// the rest grows with its square, so thin fog is a light mist and Fog 3 is about 160 m of sight.
const float FOG_EXTINCTION=4.5, FOG_LINEAR_SHARE=.6;
// The fog top over the floor, as shares of the Fog top setting: lowest and highest lumps, and the gain of the most
// sheltered valley.
const float FOG_TOP_LOW=.55, FOG_TOP_HIGH=1.35, FOG_SHELTER_GAIN=1.15;
// The mip of the heightfield (3 km texels) that gives a valley's sides; the height of sides (km) at which a valley
// is fully sheltered; the run (km) its slope is read over, and how far up (share of the Fog top) wind pushes the fog
// on a wall that faces it.
const float FOG_TERRAIN_MIP=6., FOG_SHELTER_KM=.6, FOG_SLOPE_KM=3., FOG_UPSLOPE=.8;
// Wind (fogWeather.y) from which the fog starts to climb windward walls, and where it climbs fully.
const float FOG_UPSLOPE_FROM=.15, FOG_UPSLOPE_FULL=.4;
// The shore: ground counts as land, warmer than the water by day, from this height (km) above the water.
const float FOG_SHORE_KM=.04;
// Depth (km) of the soft top in calm air; its gain when the sun has burnt it ragged; its largest share of the Fog top.
const float FOG_SOFT_KM=.06, FOG_SOFT_BURNT_GAIN=2., FOG_SOFT_MAX_SHARE=.6;
// Density falls with height above the surface over this scale (km) to this share of its value at the surface.
const float FOG_DECAY_KM=.2, FOG_DECAY_FLOOR=.5;
// Noise scales (km): the lumps of the top, the billows that make it soft and uneven, the gaps.
const float FOG_BANK_KM=3.1, FOG_BILLOW_KM=.55, FOG_GAP_KM=2.2;
// How far (share of the soft top's depth) a billow lifts or sinks the top.
const float FOG_BILLOW_LIFT=.7;
// Share of the plan the fog covers in still, mild weather; how much a strong wind draws its gaps out along itself.
const float FOG_COVER=.75, FOG_STREAK_STRETCH=.35;
// Share of the fog over land that a full sun burns off.
const float FOG_LAND_BURN=.8;
// Fog drifts with the cloud wind at this share of its speed.
const float FOG_DRIFT=.3;
// Steam off the water: height (km) of its wisps, their noise scale (km), how fast they rise (km per radian of
// fogPhase), and their density.
const float FOG_STEAM_KM=.04, FOG_STEAM_WISP_KM=.18, FOG_STEAM_RISE=.02, FOG_STEAM_DENSITY=1.2;
// Depth of the fog's breathing: the share its density swings by.
const float FOG_BREATH=.12;
// The march: points that search a ray for fog, and how much (share of their spacing) each stretch they find is
// widened; steps through the fog (fewer while the camera moves), and the march's reach (km).
const int FOG_SCOUTS=6, FOG_STEPS=20, FOG_STEPS_MOTION=14;
const float FOG_SCOUT_PAD=.15;
// Share of a step's length that the fog's noise is filtered over.
const float FOG_STEP_FILTER=.5;
const float FOG_FAR=40.;
// The sun's path down through the fog to a point: the lowest sun slope it is taken at, its longest length (km),
// and the share of the point's own density the fog above it has on average.
const float FOG_SUN_SLANT_MIN=.12, FOG_SUN_PATH_MAX_KM=2., FOG_SELF_SHADE=.5;
// Trim of the fog's whole light.
const float FOG_LIGHT_SCALE=.92;
// Shadows in fog: the share of the beam that reaches fog in a ridge's shadow, and how far (of the distance to the ridge) its edge is smeared.
const float FOG_SHADOW_FLOOR=.12, FOG_SHADOW_SMEAR=.12;
// Least share of the beam that cloud shade leaves in fog: the shade of a cloud is soft, a dimming and not a cut.
const float FOG_CLOUD_SHADE=.45;

// Physical water-cloud extinction (1/km): balanced for rich contrast without per-pixel speckling in dark rain decks.
const float CLOUD_EXTINCTION=44.;
const float CLOUD_SUN_DEPTH_CAP=18.;
const int CLOUD_SUN_STEPS=2;
// Far cloud trace reach (km) in atmospheric views; aerial haze early-outs before this near ground, while high views reach the curved horizon.
const float CLOUD_FAR_KM=420.;
// Low/vertical cloud macro, billow, wisp and micro scales (km) in world-fixed spherical coordinates.
const float CLOUD_SHAPE_KM=10.5, CLOUD_SHAPE_ALT_KM=15.4, CLOUD_BILLOW_KM=1.55, CLOUD_WISP_KM=.48;
// Downwind lean of cumulus turrets and wide upper-level spreading of a cumulonimbus anvil (km).
const float CLOUD_WIND_SHEAR_KM=.65, CLOUD_ANVIL_SHEAR_KM=14.0;
// Half-width (km) of Earth's curved shadow edge on clouds at twilight.
const float CLOUD_EARTH_SHADOW_SOFT_KM=1.4;
// Footprint (km/px) distance-merging windows so fine detail hands over smoothly to its mean without repeating lattices or speckle.
const float CLOUD_BILLOW_FADE_NEAR=.018, CLOUD_BILLOW_FADE_FAR=.095;
const float CLOUD_WISP_FADE_NEAR=.006, CLOUD_WISP_FADE_FAR=.038;
const float CLOUD_MICRO_KM=.19, CLOUD_MICRO_FADE_NEAR=.0025, CLOUD_MICRO_FADE_FAR=.011, CLOUD_EDGE_ERODE=.12;
// Soft precipitation virga scale beneath rain-bearing bases (Ns, Cb).
const float CLOUD_VIRGA_KM=.85;
// Smooth aerodynamic terrain lift and wide clearance so clouds never show hard vertical walls against mountain peaks.
const float CLOUD_RIDGE_REACH_KM=.85, CLOUD_RIDGE_LIFT=.32;
const float CLOUD_WALL_CLEARANCE_KM=.38, CLOUD_WALL_REACH_KM=.25, CLOUD_WALL_FOOTPRINT_KM=.04;
// Footprint (km) of a shadow sample.
const float CLOUD_SHADOW_FOOTPRINT_KM=.32;
// Cloud march step budget tuned for desktop and mobile frame budgets.
const int CLOUD_MAX_STEPS=48;
const float CLOUD_OPAQUE=.06, CLOUD_HAZED_OUT=.04;
const float CLOUD_MIN_STEP=.056, CLOUD_STEP_GROWTH=.036, CLOUD_EMPTY_STRIDE=3.4;
const float VOLUME_TEXELS=128.;
// Anvil vertical band inside a Cumulonimbus layer (fraction of Cb thickness).
const float CLOUD_ANVIL_FROM=.66, CLOUD_ANVIL_TO=.98;
// Base zenith optical depths of High and Mid genera (thin ice veils stay translucent; mid layers shade clearly).
const float CIRRUS_TAU=0.140;
const float CIRROCUMULUS_TAU=0.180;
const float CIRROSTRATUS_TAU=0.160;
const float ALTOCUMULUS_TAU=1.500;
const float ALTOSTRATUS_TAU=1.850;
// Balanced scattering gain of thin ice layers (avoids glowing opaque peach slabs) and sun-disc extinction.
const float ICE_SCATTER=1.65, SUN_DISC_EXTINCTION=2.6;
// Irrational 3D orthogonal rotation to break axis alignment across stacked noise octaves.
const mat3 CLOUD_ROT3=mat3(
   .36, .48,-.80,
  -.80, .60, .00,
   .48, .64, .60
);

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
float canopyFade(float t){return 1.-smoothstep(CANOPY_RANGE.x,CANOPY_RANGE.y,t);}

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

// ---------------------------------------------------------------- land cover
const float DISTRICT_KM=1.45;
const float PARCEL_ROW_KM=.24;
const float PARCEL_COL_KM=.32;

/** World-fixed plan coordinates (km) anchored to Earth location and seed so fields never slide or repeat. */
vec2 landWorldKm(vec2 xz){
  return xz+cloudOriginFrac.xz*48.+cloudSeed.xy*11.3;
}

/** Share of terrain that carries lowland fields, pastures, hedgerows and rural tracks (0 on alpine/steep/arid/glacier). */
float lowlandSuitability(float ground,float upness){
  float gentle=smoothstep(.88,.972,upness);
  float aboveW=smoothstep(waterLevel+.004,waterLevel+.024,ground);
  float lowElev=1.-smoothstep(max(treeLine*.42,.18),max(treeLine*.82,.56),ground-waterLevel);
  float climate=(1.-smoothstep(.34,.74,aridity))*(1.-glacier)*(1.-duneStrength);
  return gentle*aboveW*lowElev*climate;
}

/** Shared curved parcel-grid sample: zero loops and reuses macro/mid noise so march and shading stay fast and aligned. */
struct ParcelGrid{
  vec3 blockH;
  vec3 rowH;
  vec3 cellH;
  vec2 local;
  float colScale;
  float colIdx;
  float rowIdx;
  float colX;
  float rowY;
  float majorEdgeKm;
  float roadKm;
  float edgeHasHedge;
};

ParcelGrid evaluateParcelGrid(vec2 w,vec4 macroW,vec4 midW){
  ParcelGrid g;
  // Gently curve parcel lines around hills and valleys using the already-fetched macro and mid noise.
  vec2 warped=w+(macroW.rg-.5)*.52+(midW.gb-.5)*.09;
  // Turn by an irrational angle so parcels never line up with compass or heightmap axes.
  vec2 base=mat2(.838,-.545,.545,.838)*warped;

  // Curved ~1.45 km farm districts bounded by rural tracks; each district picks its own field orientation.
  vec2 dCoord=base/DISTRICT_KM;
  vec2 dCell=floor(dCoord);
  vec2 dFrac=fract(dCoord);
  g.blockH=hashCell(ivec3(ivec2(dCell)+ivec2(1<<19),19),419u);
  g.roadKm=min(min(dFrac.x,1.-dFrac.x),min(dFrac.y,1.-dFrac.y))*DISTRICT_KM;

  // Within each district, rotate fields cleanly to 0, 90, or +/-28 deg (transitions sit cleanly on district roads).
  float mode=g.blockH.z;
  vec2 local=mode<.34?base:(mode<.67?vec2(base.y,-base.x):mat2(.883,-.469,.469,.883)*base);
  g.local=local;

  g.rowIdx=floor(local.y/PARCEL_ROW_KM);
  g.rowH=hashCell(ivec3(int(g.rowIdx)+(1<<19),int(g.blockH.x*4096.),23),431u);
  g.rowY=fract(local.y/PARCEL_ROW_KM);
  g.colScale=PARCEL_COL_KM*(.68+.72*g.rowH.x);
  float xShift=local.x+g.rowH.y*g.colScale;
  g.colIdx=floor(xShift/g.colScale);
  g.colX=fract(xShift/g.colScale);
  g.cellH=hashCell(ivec3(int(g.colIdx)+(1<<19),int(g.rowIdx)+(1<<19),int(g.blockH.y*1024.)),449u);
  g.majorEdgeKm=min(min(g.colX,1.-g.colX)*g.colScale,min(g.rowY,1.-g.rowY)*PARCEL_ROW_KM);
  g.edgeHasHedge=step(.48,fract(g.rowH.z*7.3+g.cellH.y*3.1));
  return g;
}

/** Per-parcel land use readout at a lowland point (called once per shaded terrain hit). */
struct FieldParcel{
  float suitability;
  vec3 id;
  float districtMix;
  float edgeKm;
  float roadKm;
  float hedge;
  float riparian;
  float furrowCoord;
};

FieldParcel sampleFieldParcel(vec2 xz,float ground,float upness,float drainage,float fp){
  FieldParcel p;
  p.suitability=lowlandSuitability(ground,upness);
  p.id=vec3(.5);
  p.districtMix=.5;
  p.edgeKm=1.;
  p.roadKm=1.;
  p.hedge=0.;
  p.riparian=0.;
  p.furrowCoord=0.;
  if(p.suitability<=.005)return p;

  vec2 w=landWorldKm(xz);
  vec2 wr=mat2(.838,-.545,.545,.838)*w;
  vec4 macroW=planarNoise(wr,2.6,.27,fp);
  vec4 midW=planarNoise(wr+(macroW.rg-.5)*.45,.58,.61,fp);
  ParcelGrid g=evaluateParcelGrid(w,macroW,midW);
  p.districtMix=g.blockH.x;
  p.roadKm=g.roadKm;

  // Split ~45% of parcels asymmetrically into sub-strips for varied countryside field proportions.
  float splitPos=.34+.32*g.cellH.z;
  float hasSplit=step(.55,g.cellH.x);
  float subEdgeX=min(g.colX,1.-g.colX)*g.colScale;
  float subId=0.;
  if(hasSplit>.5){
    float dSplit=abs(g.colX-splitPos)*g.colScale;
    subEdgeX=min(subEdgeX,dSplit);
    subId=g.colX>splitPos?1.:0.;
  }
  float subEdgeY=min(g.rowY,1.-g.rowY)*PARCEL_ROW_KM;
  p.edgeKm=min(subEdgeX,subEdgeY);
  p.id=hashCell(ivec3(int(g.colIdx)+(1<<19),int(g.rowIdx)+(1<<19),int(subId*17.+g.blockH.y*256.)),461u);
  p.furrowCoord=p.id.z>.5?g.local.x:g.local.y;

  // Riparian drainage corridors: wet draws and stream channels where plowing gives way to damp sedge & alder lines.
  float wetDrain=smoothstep(.34,.66,drainage);
  float nearBank=1.-smoothstep(.008,.045,max(ground-waterLevel,0.));
  p.riparian=sat(max(wetDrain,nearBank*.75)*p.suitability);

  // Hedgerows along parcel borders, rural lanes, and drainage lines.
  float gapNoise=midW.b;
  float breakGap=smoothstep(.26,.64,gapNoise);
  float marginBand=1.-smoothstep(.004,.013,g.majorEdgeKm);
  float roadVerge=smoothstep(.0035,.0065,p.roadKm)*(1.-smoothstep(.011,.021,p.roadKm));
  float streamBank=smoothstep(.38,.64,drainage)*(1.-smoothstep(.76,.92,drainage));
  p.hedge=sat((marginBand*g.edgeHasHedge*.88+roadVerge*.72+streamBank*.75)*(.35+.65*breakGap))*p.suitability;
  return p;
}

/**
 * Ultra-lean roadside avenue and riparian tree-line cover for forestCover (zero structs, zero hashes).
 * Keeps traceTerrain register pressure identical to baseline so GPU occupancy never spills.
 */
float corridorTreeCover(vec2 xz,vec2 w,vec4 macroW,vec4 midW,float ground,float upness,float slack){
  float gap=midW.b;
  if(gap<.32-slack*4.)return 0.;
  float suit=lowlandSuitability(ground,upness);
  if(suit<=.02)return 0.;
  float drainage=textureLod(heightTex,xz/tileSize,0.).g;
  float riparian=smoothstep(.42-slack*5.,.66,drainage)*(1.-smoothstep(.78,.94,drainage))*smoothstep(.32-slack*4.,.68,gap)*.92;
  vec2 warped=w+(macroW.rg-.5)*.52+(midW.gb-.5)*.09;
  vec2 base=mat2(.838,-.545,.545,.838)*warped;
  vec2 dFrac=fract(base/DISTRICT_KM);
  float roadKm=min(min(dFrac.x,1.-dFrac.x),min(dFrac.y,1.-dFrac.y))*DISTRICT_KM;
  float roadTrees=smoothstep(.0035-slack*.3,.0065,roadKm)*(1.-smoothstep(.011+slack,.020+slack,roadKm))*smoothstep(.38-slack*4.,.70,gap)*.58;
  return sat(max(riparian,roadTrees))*suit;
}

/**
 * Forest stands: woods are planted, burnt and felled in blocks, so each block has one species mix and age.
 * Returns a colour factor per block some 100 m across: dark old conifer, yellow-olive larch and birch, or the
 * common green, so woods read as a patchwork and not as one green. Averages near 1, so woods keep their brightness.
 */
vec3 standTint(vec2 xz){
  vec4 n=detailNoise(xz,.38,.45,0.);
  float warm=smoothstep(.54,.76,n.g);
  float cool=smoothstep(.44,.26,n.b)*(1.-warm);
  vec3 tint=mix(vec3(1.),vec3(1.32,1.22,.74),warm*.65);
  return tint*mix(vec3(1.),vec3(.88,.94,.96),cool*.55)*mix(1.,.94,warm);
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
  // Multi-scale rotated & warped woodland blocks with natural bays, peninsulas and internal glades (zero sin/cos overhead).
  vec2 w=landWorldKm(xz);
  vec2 wr=mat2(.838,-.545,.545,.838)*w;
  vec4 macroW=planarNoise(wr,2.6,.27,0.);
  vec4 midW=planarNoise(wr+(macroW.rg-.5)*.45,.58,.61,0.);
  float glade=smoothstep(.64,.86,midW.b)*.20;
  float woodsField=macroW.g*.56+midW.r*.28+midW.g*.16-glade;
  float threshold=.80-min(forest,1.45)*.20-slack*6.;
  // Coherent irregular woodland blocks with feathered ecotone edges and clearings (never dark strips or lone lollipops).
  float broad=smoothstep(threshold-.07,threshold+.11,woodsField)*level;
  // The flanks of a valley or fjord carry woods on slopes of 25 to 50 degrees, in stands a few hundred metres across,
  // however the broad patches fall; only the lowest few hundred metres above the water, where soil and moisture
  // gather. Higher up the face is rock and scree.
  float flank=smoothstep(.68,.76,steepness)*(1.-smoothstep(.88,.95,steepness))*(1.-smoothstep(.12,.34,ground-slack-waterLevel));
  if(flank>0.){
    float stands=detailNoise(w,.9,.35,0.).g*.65+detailNoise(w,.3,.52,0.).b*.35;
    // The steeper the face, the sparser the stand: on 40 degrees and more only a few trees hold on.
    float standEdge=.64-forest*.2-slack*8.+FLANK_SPARSE*(1.-smoothstep(.72,.84,steepness));
    broad=max(broad,flank*smoothstep(standEdge-.07,standEdge+.09,stands));
  }
  // Lowland hedgerows, roadside avenues, and riparian tree lines reuse macroW/midW with zero extra noise fetches.
  if(broad<.85){
    float corridor=corridorTreeCover(xz,w,macroW,midW,ground,upness,slack)*sat(forest*1.05);
    broad=max(broad,corridor);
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
  float noise=planarNoise(xz,GROVE_KM,.33,0.).g;
  float convexity=surfaceAt(xz).w;
  return mix(GROVE_DENSITY.x,GROVE_DENSITY.y,smoothstep(.3,.7,noise-convexity*.12));
}

/** Height (km) of a tree from its random, edge presence and elevation: younger saplings at edges, varied canopy heights inside. */
float treeHeight(float random,float presence,float ground){
  float age=mix(.36,1.,smoothstep(0.,.78,presence));
  return TREE_HEIGHT*(.50+.92*random)*age*mix(1.,TREELINE_STUNT,smoothstep(treeLine-.3,treeLine-.02,ground));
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

/** Broadleaf share of the woods: valley floors and lowlands are deciduous, high slopes are conifer. */
float broadleafShare(float ground){
  return .74*(1.-smoothstep(waterLevel+.08,waterLevel+.55,ground));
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

/** Foliage colour of a species as heightfield crowns and distant woods draw it: varied spruce/pine, larch/birch, and olive-green broadleaf. */
vec3 foliageColour(float species,float tone){
  if(species==LARCH){
    float autumn=1.-smoothstep(.38,.88,greenery);
    return mix(vec3(.058,.082,.030),vec3(.24,.155,.036),autumn)*(.8+.4*tone);
  }
  if(species==BROADLEAF){
    vec3 oak=vec3(.044,.066,.028);
    vec3 birch=vec3(.068,.086,.035);
    return mix(oak,birch,smoothstep(.2,.85,tone))*(.82+.36*tone);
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
  vec3 old,fresh;
  if(species==LARCH){
    float turned=sat((1.-smoothstep(.38,.88,greenery))*(.75+.6*hue));
    old=mix(vec3(.042,.062,.026),vec3(.17,.108,.028),turned);
    fresh=mix(vec3(.080,.104,.034),vec3(.26,.182,.040),turned);
  }else if(species==BROADLEAF){
    old=mix(vec3(.040,.058,.029),vec3(.058,.072,.028),hue);
    fresh=mix(vec3(.072,.094,.034),vec3(.092,.106,.040),hue);
  }else{
    old=mix(vec3(.022,.036,.028),vec3(.032,.042,.024),hue);
    fresh=vec3(.054,.074,.030);
  }
  return mix(old,fresh,tips)*(.85+.3*tone);
}

/**
 * Crown height above ground (x), species (y) and a per-tree random (z) of the
 * tallest crown drawn as height. Site is the ground point under the sample.
 */
vec3 treeCanopy(vec3 site,float density){
  if(density<.28||distance(site,eye)<TREE_MODEL_RANGE.x-TREE_CELL*2.)return vec3(0);
  float standMask=smoothstep(.28,.58,density);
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
    float d2=dot(d,d);
    if(d2>=.00028)continue;
    float height=treeHeight(r.x,presence,site.y);
    float species=treeSpecies(r.y,site.y);
    float leafy=species==BROADLEAF?1.:0.;
    // Wider, lower-aspect heightfield domes read as rounded leafy canopies rather than steep vertical haystacks.
    float radius=height*(species==BROADLEAF?.55:species==LARCH?.28:.24);
    if(d2>=radius*radius)continue;
    float q=sqrt(d2)/radius;
    vec3 traits=treeTraits(cell);
    if(deadSnag(species,traits)||clearedForCamera(trunk,traits)||drawnAsModel(vec3(trunk.x,site.y,trunk.y),traits))continue;
    // Conifer outline: branch tips reach out unevenly around the trunk, with gaps between whorls.
    float ang=atan(d.y,d.x);
    float tips=sin(ang*7.+r.x*40.)*q*.16;
    float whorls=(.5+.5*sin(q*24.+r.y*9.))*q*.05;
    float conifer=max(pow(1.-q,1.15)*(1.+tips)-whorls,0.)*.82;
    // Broadleaf outline: broad rounded multi-lobed crown profile (no steep vertical skirt or flat top).
    float bLobes=.92+.14*sin(ang*3.+r.x*31.)+.09*sin(ang*5.+r.y*23.);
    float qb=sat(q/bLobes);
    float dome=pow(max(1.-qb*qb,0.),.78)*mix(.56,.78,r.x);
    float crown=height*mix(conifer,dome,leafy)*standMask;
    if(crown>top.x)top=vec3(crown,species,r.z);
  }
  return top;
}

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

/**
 * Evaluates any modelled tree (spruce A/B, larch, broadleaf A/B, snag) from the startup-baked 3D archetype atlas.
 * Applies per-tree random yaw, X-mirroring, mild width variation, seam-clamped tile lookup, and one mip-filtered
 * 4-channel world-space noise tap (lobes/clumps/sprays) to resolve unique silhouettes and crisp foliage detail.
 *
 * Returns (foliageSdfM, crownAo, woodSdfM, densityMask). Negative y signals an outer-box bound (not a surface).
 */
vec4 sampleTreeArchetype(Plant tree,float species,vec3 traits,bool isSnag,float bestDistM,inout vec4 sharedSpray,inout bool hasSpray,float fp){
  bool isBroad=(species==BROADLEAF);
  float boxR=isBroad?BROADLEAF_BOX_R_F:CONIFER_BOX_R_F;
  float wScale=mix(.86,1.08,tree.seed.y);
  vec3 qRaw=tree.local/tree.height;
  float scaleM=tree.height*min(wScale,1.);

  // Cheap rotation-free cylinder & vertical early-out skips cos/sin and 3D atlas fetch outside the tree's tight envelope.
  float horizOut=length(qRaw.xz)/wScale-boxR;
  float vertOut=max(TREE_Y_MIN_F-qRaw.y,qRaw.y-(TREE_Y_MIN_F+TREE_Y_SPAN_F));
  if(horizOut>0.||vertOut>0.){
    float outDist=length(max(vec2(horizOut,vertOut),0.));
    float margin=qRaw.y<TREE_Y_MIN_F?0.:.030;
    float boundM=(outDist+margin)*scaleM;
    return vec4(boundM,-1.,boundM,0.);
  }

  float tile=isSnag
    ?TREE_TILE_SNAG
    :isBroad
      ?(traits.z<.5?TREE_TILE_BROAD_A:TREE_TILE_BROAD_B)
      :(species==LARCH?TREE_TILE_LARCH:(traits.z<.52?TREE_TILE_SPRUCE_A:TREE_TILE_SPRUCE_B));

  // Per-tree yaw, X-mirror and mild aspect variation (strictly inside plantBounds).
  float yaw=tree.seed.x*TAU;
  float cy=cos(yaw),sy=sin(yaw);
  float mirror=tree.seed.z>.5?-1.:1.;
  vec3 q=vec3((cy*qRaw.x+sy*qRaw.z)*mirror/wScale,qRaw.y,(-sy*qRaw.x+cy*qRaw.z)/wScale);

  // Clamp normalized local UV by half a texel so linear filtering never bleeds across adjacent atlas tiles.
  vec3 halfTexel=.5/treeTileSize;
  vec3 localUvw=clamp(vec3(q.x/(2.*boxR)+.5,(q.y-TREE_Y_MIN_F)/TREE_Y_SPAN_F,q.z/(2.*boxR)+.5),halfTexel,1.-halfTexel);
  vec3 atlasUvw=vec3((tile+localUvw.x)/TREE_ATLAS_TILES_F,localUvw.y,localUvw.z);
  vec4 atlas=textureLod(treeTex,atlasUvw,0.);

  float foliageM=isSnag?1e3:(atlas.r-.5)*(2.*TREE_SDF_RANGE_F)*scaleM;
  float woodM=(atlas.g-.5)*(2.*TREE_SDF_RANGE_F)*scaleM;
  float crownAo=atlas.b;
  float densityMask=isSnag?0.:atlas.a;

  // Multi-scale world-space foliage breakup shared across all trees at this sample point (at most 1 volumeNoise tap per 3x3).
  // Fades cleanly with pixel footprint fp (full detail to ~110 m, smooth handoff to baked atlas silhouette by ~330 m).
  float microReach=isBroad?.90:.52;
  if(!isSnag&&foliageM<microReach&&foliageM>-microReach&&foliageM-microReach<bestDistM){
    float microFade=1.-smoothstep(.00012,.00038,fp);
    if(microFade>.01){
      if(!hasSpray){
        sharedSpray=volumeNoise(tree.world,.0072,fp);
        hasSpray=true;
      }
      vec4 spray=sharedSpray;
      float multi=isBroad?(spray.g*.50+spray.b*.32+spray.a*.18):(spray.b*.52+spray.a*.48);
      float amp=(isBroad?1.32:species==LARCH?.46:.42)*microFade;
      foliageM+=(.50-multi)*amp;
      // Ragged sky holes in thin outer canopy tips so neighboring trees never look cloned.
      float tipOpen=smoothstep(.66,.16,densityMask)*microFade;
      float holeLevel=isBroad?.66:species==LARCH?.55:.60;
      float holeCut=(spray.r-holeLevel)*(isBroad?1.25:.58)*tipOpen;
      if(holeCut>0.)foliageM=max(foliageM,foliageM+holeCut);
      foliageM*=mix(1.,.90,microFade);
      densityMask=sat(densityMask*mix(1.,.55+.85*spray.b,microFade));
      crownAo=sat(crownAo+(.5-spray.b)*.22*microFade);
    }
  }
  return vec4(foliageM,crownAo,woodM,densityMask);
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

/** Shrub cover: feathered forest edges, hedgerows, tree-line krummholz, and upland moor scrub (never isolated lawn blobs). */
float shrubDensity(vec2 xz,float ground,float upness,float woods){
  float edge=sat(woods*3.4)*(1.-smoothstep(.42,.86,woods));
  float krummholz=smoothstep(treeLine-.14,treeLine-.04,ground)*(1.-smoothstep(treeLine+.06,treeLine+.18,ground));
  float level=smoothstep(.7,.85,upness);
  float dry=smoothstep(waterLevel+.003,waterLevel+.012,ground);
  float bare=1.-smoothstep(snowLine-.1,snowLine,ground);
  float thicket=smoothstep(.44,.68,detailNoise(xz,.075,.97,0.).b);
  float lowland=lowlandSuitability(ground,upness);
  float uplandScatter=smoothstep(.48,.82,detailNoise(xz,.32,.91,0.).g)*(1.-lowland);
  return sat(edge*.95*(.32+.68*thicket)+krummholz*uplandScatter*.9+uplandScatter*(.02+.55*thicket*thicket))*level*dry*bare*sat(forest*1.4);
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
 * Adds a crown (parts from sampleTreeArchetype: foliageSdfM, crownAo, woodSdfM, densityMask) to the sample.
 * Its rim fades over a pixel at least, so that a crown far away blurs instead of flickering, as a cloud edge does.
 */
void addCrown(inout PlantSample plants,vec4 parts,float material,float barkMat,float tone,float rim){
  float trunk=parts.z*.001;
  if(trunk<plants.solid.x)plants.solid=vec4(trunk,barkMat,parts.y*.65,tone);
  plants.crownGap=min(plants.crownGap,max(parts.x-rim,0.)*.001);
  float extinction=foliageExtinction(material);
  float density=extinction*smoothstep(rim,-rim,parts.x)*mix(.42,1.18,parts.w);
  if(density<=0.)return;
  plants.foliage.x+=density;
  // Pre-baked crown internal AO + local rim depth shade the interior cleanly without neon rims.
  float aoShade=pow(sat(1.-.72*parts.y),1.3);
  float exposure=exp(-max(-parts.x,0.)*extinction*FOLIAGE_SELF_SHADE)*aoShade*mix(.68,1.08,parts.w);
  if(density*2.>=plants.foliage.x)plants.foliage.yzw=vec3(material,exposure,tone);
}

void addTrees(vec3 p,Plot plot,inout PlantSample plants){
#endif
  vec2 i=floor(p.xz/TREE_CELL);
  float fp=footprintAt(p);
  vec4 sharedSpray=vec4(.5);
  bool hasSpray=false;
#ifdef FOLIAGE_VOLUME
  float rim=max(FOLIAGE_RIM,fp*1000.);
#endif
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec2 cell=i+vec2(x,y);
    vec3 r=treeHash(cell);
    // plot.woods is the loosened forest cover ceiling and groveFactor <= 1, so r.z >= plot.woods guarantees presence == 0.
    if(r.z>=plot.woods)continue;
    vec2 trunk=trunkPosition(cell,r);
#ifndef FOLIAGE_VOLUME
    float limitKm=best.x;
    if(distance(p.xz,trunk)-crownReach(r,plot.ground)>=limitKm)continue;
#else
    float limitKm=min(plants.solid.x,plants.crownGap);
    if(distance(p.xz,trunk)-crownReach(r,plot.ground)-rim*.001>=limitKm)continue;
#endif
    vec3 traits=treeTraits(cell);
    vec3 foot=vec3(trunk.x,rootHeight(trunk),trunk.y);
    // Cheap vertical cull against this tree's upper height bound skips forestDensity/groveFactor for shorter trees below the ray.
    float maxTreeH=TREE_HEIGHT*(.50+.92*r.x);
    if(p.y-foot.y-maxTreeH*1.06>=limitKm)continue;
    if(clearedForCamera(trunk,traits)||!drawnAsModel(foot,traits))continue;
    // Deep inside full forest stands (away from shore & treeline), plot.cover is already saturated at ~1,
    // avoiding 4-tap forestDensity re-evaluation for every cell in the 3x3 neighborhood.
    bool fullStand=plot.cover>=.98&&foot.y>waterLevel+SHORE_WOODS_KM&&foot.y<treeLine-.15;
    float coverAtTrunk=fullStand?1.:forestDensity(trunk,foot.y,plot.normal.y);
    float presence=(coverAtTrunk*GROVE_DENSITY.x-r.z>=.17)?1.:sat((coverAtTrunk*groveFactor(trunk)-r.z)*6.);
    if(presence<=0.)continue;
    float hKm=treeHeight(r.x,presence,foot.y);
    if(p.y-foot.y-hKm*1.06>=limitKm)continue;
    vec3 seed=hashCell(ivec3(ivec2(cell)+ivec2(1<<20),7),211u);
    Plant tree=Plant((p-foot)*1000.,hKm*1000.,seed,p);
    tree.local.xz-=trunkSway(tree);
    float species=treeSpecies(r.y,foot.y);
    bool isSnag=deadSnag(species,traits);
#ifndef FOLIAGE_VOLUME
    float bestDistM=best.x*1000.;
#else
    float bestDistM=1e3;
#endif
    vec4 parts=sampleTreeArchetype(tree,species,traits,isSnag,bestDistM,sharedSpray,hasSpray,fp);
    if(parts.y<0.){
      float boundKm=parts.x*.001;
#ifndef FOLIAGE_VOLUME
      if(boundKm<best.x)best=vec4(boundKm,0.,0.,0.);
#else
      plants.crownGap=min(plants.crownGap,max(parts.x-rim,0.)*.001);
      if(boundKm<plants.solid.x)plants.solid=vec4(boundKm,0.,0.,0.);
#endif
      continue;
    }
    float barkMat=isSnag?MAT_DEADWOOD:(species==BROADLEAF?MAT_BARK_BROAD:MAT_BARK);
    float foliageMat=species==BROADLEAF?MAT_LEAVES:(species==LARCH?MAT_LARCH:MAT_NEEDLES);
#ifndef FOLIAGE_VOLUME
    vec4 hit=parts.x<parts.z
      ?vec4(parts.x,foliageMat,parts.y,seed.y)
      :vec4(parts.z,barkMat,parts.y*.65,seed.y);
    hit.x*=.001;
    if(hit.x<best.x)best=hit;
#else
    if(isSnag){
      float deadDist=parts.z*.001;
      if(deadDist<plants.solid.x)plants.solid=vec4(deadDist,MAT_DEADWOOD,0.,seed.y);
      continue;
    }
    addCrown(plants,parts,foliageMat,barkMat,seed.y,rim);
#endif
  }
#ifndef FOLIAGE_VOLUME
  return best;
#endif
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
    if(r.z>=shrubDensity(centre,foot,plot.normal.y,plot.cover))continue;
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
  if(above<SHRUB_REACH&&fromEye<SHRUB_RANGE+SHRUB_CELL*2.&&(plot.woods>0.||lowlandSuitability(plot.ground,plot.normal.y)<.98))best=nearestShrub(p,plot,best);
  return best;
#else
  if(plot.woods>0.){
    addTrees(p,plot,plants);
    if(plants.foliage.x>0.){
      // Clumps of needles and leaves with sky between them; further out they blur to their mean.
      vec4 clumps=volumeNoise(p,FOLIAGE_CLUMP_KM,fromEye*pixelAngle);
      plants.foliage.x*=.55+.9*smoothstep(.3,.7,clumps.g);
      plants.foliage.z*=.5+clumps.b;
    }
  }
  if(above<SHRUB_REACH&&fromEye<SHRUB_RANGE+SHRUB_CELL*2.&&(plot.woods>0.||lowlandSuitability(plot.ground,plot.normal.y)<.98))plants.solid=nearestShrub(p,plot,plants.solid);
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
    float slope=length(plot.normal.xz)/max(plot.normal.y,.2);
    float treeClearance=p.y-plot.ground-TALLEST_TREE*(1.08+.4*slope)-.003;
    if(treeClearance>0.){
      bound=min(bound,treeClearance);
    }else{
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
        if(clearedForCamera(trunk,traits))continue;
        vec3 foot=vec3(trunk.x,rootHeight(trunk),trunk.y);
        if(!drawnAsModel(foot,traits))continue;
        float height=treeHeight(r.x,presence,foot.y);
        float rise=p.y-foot.y;
        float species=treeSpecies(r.y,foot.y);
        // Conifers fit a cone, so rays skimming the spires stay outside their bounds.
        float girth=species==BROADLEAF?height*BROADLEAF_REACH+.0015:(height*(species==LARCH?.24:.21)+.0012)*sat(1.-rise/(height*1.06))+height*.07*sat(rise/height);
        bound=min(bound,max((radial-girth)*.95,rise-height*1.08-.001));
      }
    }
  }
  // Shrubs stand within SHRUB_REACH of the ground; skip completely on open flat farmland where shrubDensity is zero.
  if(fromEye<SHRUB_RANGE+SHRUB_CELL*2.&&p.y-plot.ground-SHRUB_REACH-.002<bound&&(plot.woods>0.||lowlandSuitability(plot.ground,plot.normal.y)<.98)){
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

SceneGaps sceneGaps(vec3 p,float t,float exactWithin,bool needSoil){
  float ground=needSoil?groundHeight(p.xz,t):baseHeight(p.xz);
#ifndef FOLIAGE_VOLUME
  SceneGaps gaps=SceneGaps(p.y-ground,vec4(1e3,0,0,0),1e3);
#else
  SceneGaps gaps=SceneGaps(p.y-ground,noPlantSample(1e3),1e3);
#endif
  if(detailFade(t)<=0.)return gaps;
  vec3 normal=bakedNormal(surfaceAt(p.xz));
  bool nearModels=amongPlantModels(t);
  float mWoods=nearModels?modelledWoods(p,ground,normal.y):0.;
  bool needCanopy=needSoil&&canopyFade(t)>0.;
  float cover=(!needCanopy&&(!nearModels||mWoods<=0.))?0.:forestDensity(p.xz,ground,normal.y);
  Plot plot=Plot(ground,normal,mWoods,cover);
  if(needSoil){
    float canopyCover=(exactWithin<1.&&gaps.soil>.044)?0.:plot.cover;
    gaps.soil-=detailHeight(p.xz,ground,plot.normal,canopyCover,t);
  }
  if(!nearModels)return gaps;
  // Hit and normal-tap probes always measure exact plants (ALWAYS_EXACT), so skip the unused plantBounds pass
  // while keeping strictly one call site each for plantBounds and vegetation.
  gaps.bound=exactWithin>=ALWAYS_EXACT?0.:plantBounds(p,plot);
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
  float lastGap=1e9;
  float lo=0.,hi=0.;
  int bisections=0;
  // Probe step after the hit at hi; -1 while marching.
  int probe=-1;
  for(int i=0;i<720+HIT_BISECTIONS+PLANT_PROBES;i++){
    bool probing=probe>=0;
    if(!probing&&bisections==0){
#ifndef FOLIAGE_VOLUME
      if(t>tMax)return -1.;
      // Out of steps: only accept a hit when actually grazing terrain, never in open air (e.g. upward water reflections).
      if(i>=maxSteps){
        if(lastGap>.004*t+.004)return -1.;
        if(!detailed||!amongPlantModels(t))return t;
        hi=t;probe=0;probing=true;
#else
      if(t>tMax){
        // Past the end with foliage seen: only its shade is left to find.
        if(!foliageSeen(plants.view))return -1.;
        hi=-1.;probe=beginProbe(plants,ro,rd,hi);probing=true;
      }else if(i>=maxSteps){
        if(lastGap>.004*t+.004){
          if(!foliageSeen(plants.view))return -1.;
          hi=-1.;probe=beginProbe(plants,ro,rd,hi);probing=true;
        }else if(!detailed||!amongPlantModels(t)&&!foliageSeen(plants.view)){
          return t;
        }else{
          hi=t;probe=beginProbe(plants,ro,rd,hi);probing=true;
        }
#endif
      }
    }
    if(probing){
      if(probe>=PLANT_PROBES||(isShadowStep(probe)&&sunDir.y<=0.))break;
      if(isNormalTap(probe)&&!plants.struck){probe++;continue;}
    }
    float s=bisections>0?.5*(lo+hi):probing?hi:t;
    vec3 p=probing?probePoint(plants,probe,ro+rd*hi):ro+rd*s;
    // Lift from the curved (0, -EARTH_RADIUS, 0) sphere back to ASL so terrain, plants, water, and globe share one surface.
    vec3 pFlat=vec3(p.x,p.y+earthDrop(length(p.xz)),p.z);
#ifndef FOLIAGE_VOLUME
    SceneGaps gaps=SceneGaps(pFlat.y-baseHeight(pFlat.xz),vec4(1e3,0,0,0),1e3);
#else
    SceneGaps gaps=SceneGaps(pFlat.y-baseHeight(pFlat.xz),noPlantSample(1e3),1e3);
#endif
    if(detailed){
      // The hit and its normal taps measure the plants exactly, as their surface
      // must be continuous; the march and the shadow trust the bounds when far.
      // Normal taps and shadow steps never inspect gaps.soil, so skip detailHeight there.
      bool shadowStep=probing&&isShadowStep(probe);
      float exactWithin=!probing?PLANT_BOUND_MARGIN:shadowStep?shadowExactWithin(plants):ALWAYS_EXACT;
      bool needSoil=!probing||probe==0;
      gaps=sceneGaps(pFlat,shadowStep?0.:s,exactWithin,needSoil);
    }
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
    // Beyond CANOPY_RANGE.y, if terrain clearance is steady (flat plain/valley, not a rising cliff), step faster safely.
    float soilRate=(t>CANOPY_RANGE.y&&gaps.soil>.012&&gaps.soil>=lastGap*.86)?.74:.42;
    previous=t;
    lastGap=gap;
    // The heightfield and the plant bounds allow long strides; inside the bounds,
#ifndef FOLIAGE_VOLUME
    // plants are true distances, crossed in safe steps down to a pixel.
#else
    // solid plants are true distances, crossed in safe steps down to a pixel,
    // and crowns are crossed in pixel steps that gather their foliage.
#endif
    float stride=.0004+t*.0016;
#ifndef FOLIAGE_VOLUME
    float plantStep=gaps.plant.x*(isPlantSurface(gaps.plant)?.78:.9);
    float near=gaps.bound>PLANT_BOUND_MARGIN?max(gaps.bound*.9,stride):max(plantStep,.00003+t*pixelAngle);
    t+=min(max(gaps.soil*soilRate,stride),near);
#else
    PlantSample near=gaps.plants;
    float pixel=.00003+t*pixelAngle;
    float crown=near.crownGap>0.?max(near.crownGap*.82,pixel):foliageStep(t,i);
    float solidStep=near.solid.x*(isPlantSurface(near.solid)?.78:.9);
    float reach=gaps.bound>PLANT_BOUND_MARGIN?max(gaps.bound*.9,stride):min(max(solidStep,pixel),crown);
    float ds=min(max(gaps.soil*soilRate,stride),reach);
    addFoliage(plants.view,near.foliage,t,ds,(ro+rd*t).xz);
    if(hideBehindFoliage(plants.view)){
      hi=-1.;probe=beginProbe(plants,ro,rd,hi);
      continue;
    }
    t+=ds;
#endif
  }
  if(probe<0)return t<tMax&&lastGap<=.004*t+.004?t:-1.;
  finishProbe(plants);
  return hi;
}

vec3 terrainNormal(vec2 xz,float t,vec3 nBase,float ground){
  if(detailFade(t)<=0.)return nBase;
  // Differences at the pixel footprint, but no finer than the smallest relief.
  float e=max(.00003,t*pixelAngle);
  // Inside model-only range treeCanopy always returns 0, so skip 3 redundant forestDensity evaluations.
  bool hasCanopy=canopyFade(t)>0.&&t>=TREE_MODEL_RANGE.x-TREE_CELL*2.5;
  float d0=detailHeight(xz,ground,nBase,hasCanopy?forestDensity(xz,ground,nBase.y):0.,t);
  float dx=detailHeight(xz+vec2(e,0),ground,nBase,hasCanopy?forestDensity(xz+vec2(e,0),ground,nBase.y):0.,t);
  float dz=detailHeight(xz+vec2(0,e),ground,nBase,hasCanopy?forestDensity(xz+vec2(0,e),ground,nBase.y):0.,t);
  vec3 g=nBase/nBase.y;
  return normalize(vec3(g.x-(dx-d0)/e,1.,g.z-(dz-d0)/e));
}

// ---------------------------------------------------------------- weather
const vec3 EARTH_CENTER=vec3(0.,-EARTH_RADIUS,0.);

/** Cancellation-free ray-sphere intersection, accurate at R = 6371 km even near ground level. */
vec2 sphereHit(vec3 ro,vec3 rd,vec3 center,float radius){
  vec3 oc=ro-center;
  float b=dot(oc,rd);
  vec3 closest=oc-rd*b;
  float dist=length(closest);
  if(dist>=radius)return vec2(1e9,-1e9);
  float s=sqrt(max((radius-dist)*(radius+dist),0.));
  return vec2(-b-s,-b+s);
}

vec3 localDirToEcef(vec3 uLocal){
  return uLocal.x*earthEast+uLocal.y*earthUp+uLocal.z*earthNorth;
}

vec2 ecefToEarthUv(vec3 ecef){
  float lat=asin(clamp(ecef.y,-1.,1.));
  float lon=atan(ecef.z,ecef.x);
  return vec2(lon/TAU+.5,.5-lat/PI);
}

/** Continuous, pole-safe orthonormal tangent basis on the unit sphere (no discontinuity near poles). */
void sphereTangents(vec3 n,out vec3 t1,out vec3 t2){
  float s=n.z>=0.?1.:-1.;
  float a=-1./(s+n.z);
  float b=n.x*n.y*a;
  t1=vec3(1.+s*n.x*n.x*a,s*b,-s*n.x);
  t2=vec3(b,s+n.y*n.y*a,-n.y);
}

/** Cancellation-free spherical altitude (km ASL) for any local-space point p, from ground to deep orbit. */
float pointAltitudeKm(vec3 p){
  float r=length(p-EARTH_CENTER);
  return (dot(p,p)+2.*EARTH_RADIUS*p.y)/(r+EARTH_RADIUS);
}

vec3 pointEcef(vec3 p){
  return localDirToEcef(normalize(p-EARTH_CENTER));
}

/** 3D spherical fractal noise in ECEF space (seamless across poles and antimeridian). */
float sphereNoise(vec3 ecef,float freq){
  vec3 p=ecef*freq;
  float n1=textureLod(noiseTex,p,0.).r;
  float n2=textureLod(noiseTex,p*2.3+vec3(.31,.17,.53),0.).g;
  return n1*.65+n2*.35;
}

float globeLonDelta(float lon,float center){
  return mod(lon-center+540.,360.)-180.;
}

float globeLatBand(float lat,float lo,float hi,float f){
  return smoothstep(lo-f,lo+f,lat)*(1.-smoothstep(hi-f,hi+f,lat));
}

float globeGeoRegion(float lat,float lon,float minLat,float maxLat,float minLon,float maxLon,float f){
  float cLon=.5*(minLon+maxLon);
  float hLon=.5*(maxLon-minLon);
  float lonMask=1.-smoothstep(hLon-f,hLon+f,abs(globeLonDelta(lon,cLon)));
  return globeLatBand(lat,minLat,maxLat,f)*lonMask;
}

/** Unified climate aridity matching src/engine/earthBiome.ts (dateline-safe, altitude-aware, riparian-aware). */
float globeAridity(vec3 ecef,float latDeg,float lonDeg,float elevKm,float inlandWater){
  float namib=globeGeoRegion(latDeg,lonDeg,-30.,-16.,11.,25.,3.5);
  float swUs=globeGeoRegion(latDeg,lonDeg,26.,40.5,-119.,-104.,3.5);
  float sahara=globeGeoRegion(latDeg,lonDeg,14.,33.,-18.,60.,4.5);
  float cAsia=globeGeoRegion(latDeg,lonDeg,36.,46.,54.,106.,4.);
  float outback=globeGeoRegion(latDeg,lonDeg,-31.,-18.,114.,144.,4.);
  float atacama=globeGeoRegion(latDeg,lonDeg,-29.,-15.,-73.,-66.,2.5);
  float regionalDry=max(max(namib,swUs),max(max(sahara,cAsia),max(outback,atacama)));
  float riverSig=smoothstep(.18,.55,inlandWater)*(1.-smoothstep(.76,.92,inlandWater));
  float riparian=riverSig*(1.-smoothstep(.15,.8,max(elevKm,0.)));
  float dryNoise=.84+.32*sphereNoise(ecef,3.2);
  float baseArid=sat(regionalDry*dryNoise*(1.-smoothstep(3.2,5.2,elevKm))*(1.-riparian*.72));
  return baseArid*(1.-max(0.,greenerySetting-1.)*.65);
}

/** Rotate an ECEF unit vector around the Earth's polar axis (+Y) by angle radians. */
vec3 spinY(vec3 v,float angle){
  float c=cos(angle),s=sin(angle);
  return vec3(v.x*c-v.z*s,v.y,v.x*s+v.z*c);
}

/** Remaps noiseTex.g (worleyFbm centered near 0.48) cleanly into a balanced 0..1 field. */
float normWorley(float g){return sat((g-.22)/.50);}

/**
 * C-infinity analytic Rossby wave pressure potential (-1..+1) and its exact tangent gradient on the unit sphere.
 * Zero texture taps and zero trilinear derivative discontinuities; negative values are cyclonic lows, positive are highs.
 */
float rossbyPressure(vec3 ecef,out vec3 gradTan){
  vec3 k1=vec3(2.8,3.2,2.2),k2=vec3(-3.6,2.5,4.1),k3=vec3(5.2,-4.0,2.7),k4=vec3(-2.3,-5.6,-4.4);
  vec3 ph=cloudSeed*TAU;
  float a1=dot(ecef,k1)+ph.x;
  float a2=dot(ecef,k2)+ph.y+1.3;
  float a3=dot(ecef,k3)+ph.z+2.7;
  float a4=dot(ecef,k4)+ph.x*1.7+.9;
  float p=.38*sin(a1)+.28*sin(a2)+.20*sin(a3)+.14*sin(a4);
  vec3 g=.38*cos(a1)*k1+.28*cos(a2)*k2+.20*cos(a3)*k3+.14*cos(a4)*k4;
  gradTan=g-ecef*dot(g,ecef);
  return p;
}

/**
 * Planetary weather envelope used smoothly above 24 km altitude (high flight -> orbital globe view).
 * Near ground (orbitMix == 0) it returns neutral 1.0 cover multiplier and zero swirl so the 10 editable
 * cloud layers behave with exact predictability and zero redundant DEM lookups.
 */
struct OrbitalWeather{
  float coverMod;
  vec3 swirlOffset;
};

OrbitalWeather sampleOrbitalWeather(vec3 ecef){
  OrbitalWeather ow;
  ow.coverMod=1.;
  ow.swirlOffset=vec3(0);
  float orbitMix=smoothstep(24.,120.,cameraAltitudeKm);
  if(orbitMix<=.005)return ow;

  float sinLat=clamp(ecef.y,-1.,1.);
  float latRad=asin(sinLat);
  float latDeg=latRad*(180./PI);
  float absLat=abs(latDeg);
  float lonRad=atan(ecef.z,ecef.x);
  float lonDeg=lonRad*(180./PI);
  vec2 demUv=vec2(lonRad/TAU+.5,.5-latRad/PI);
  vec2 demHere=textureLod(earthDemTex,demUv,0.).rg;
  float isSea=1.-smoothstep(-.02,.05,demHere.x);

  float itcz=exp(-pow((latDeg-3.5*sin(lonRad*2.+.4))/8.5,2.));
  float stormTrack=exp(-pow((absLat-50.)/16.,2.));
  float coriolis=sign(sinLat)*smoothstep(3.,20.,absLat);

  float subtropDry=exp(-pow((absLat-26.)/9.0,2.));
  float arid=globeAridity(ecef,latDeg,lonDeg,demHere.x,demHere.y)*(1.-isSea);

  float zonalSpeed=mix(-.45,1.,smoothstep(18.,38.,absLat));
  vec3 drifted=spinY(ecef,-cloudTime*.000018*zonalSpeed);
  vec3 gradP;
  float pWave=rossbyPressure(drifted,gradP);
  float gradMag=length(gradP);
  vec3 geoFlow=coriolis*cross(gradP,drifted);
  float cyclonic=smoothstep(.25,-.55,pWave)*(.35+.65*stormTrack);
  float swirlAmp=(.042+.078*stormTrack)*(1.-.55*itcz);
  vec3 macroSwirl=-geoFlow*swirlAmp-gradP*(.016*cyclonic);
  vec3 qEcef=normalize(drifted+macroSwirl);

  float sysA=normWorley(textureLod(noiseTex,qEcef*2.4+cloudSeed*.23,0.).g);
  float sysB=normWorley(textureLod(noiseTex,CLOUD_ROT3*(qEcef*6.4+vec3(.41,.17,.63))+cloudSeed*.37,0.).g);
  float frontRibbon=smoothstep(1.0,2.5,gradMag)*smoothstep(.18,.72,sysA*.6+sysB*.4)*(.48+.52*stormTrack);
  float lowPress=smoothstep(.35,-.52,pWave)*smoothstep(.20,.74,sysA*.62+sysB*.38);
  float cycloneBands=sat(lowPress*.85+frontRibbon*.95);
  float itczBands=itcz*smoothstep(.22,.72,sysA*.5+sysB*.5)*.95;
  float drySuppress=(1.-.78*subtropDry)*(1.-.88*arid);
  float planetField=sat(max(itczBands,cycloneBands*(.56+.44*stormTrack)*drySuppress));

  ow.coverMod=mix(1.,planetField*1.45,orbitMix);
  ow.swirlOffset=macroSwirl*orbitMix*.85;
  return ow;
}

// ---------------------------------------------------------------- sky
vec3 localDirToCelestial(vec3 rd){
  return normalize(rd.x*celestialEast+rd.y*celestialUp+rd.z*celestialNorth);
}

/** Fallback procedural star field locked to celestial direction, used only while the NASA map loads or if loading fails. */
vec3 fallbackStars(vec3 cDir,float coneAngle){
  vec3 g=cDir*260.;
  vec3 h=hashCell(ivec3(floor(g))+ivec3(1<<16),97u);
  vec3 d=fract(g)-(.25+.5*h.zxy);
  float width=max(.08,coneAngle*260.*.55);
  float core=exp(-dot(d,d)/(width*width));
  vec3 tint=mix(vec3(1.,.86,.72),vec3(.78,.88,1.),h.z);
  return tint*step(.978,h.x)*core*pow(h.y,4.)*4.5;
}

/**
 * Samples the NASA Deep Star Maps 2020 cube map in ICRF / J2000 celestial coordinates with
 * footprint-matched linear mipmaps so stars stay locked to the sky without swimming or shimmering.
 */
vec3 sampleStarMap(vec3 rd,float coneAngle){
  vec3 cDir=localDirToCelestial(rd);
  if(starMapFaceSize<=0.)return fallbackStars(cDir,coneAngle);
  float faceAxis=max(abs(cDir.x),max(abs(cDir.y),abs(cDir.z)));
  float texelAngle=(2./starMapFaceSize)*faceAxis;
  float lodBias=quality==0?0.:.25;
  float lod=max(0.,log2(max(coneAngle/texelAngle,1e-4))-lodBias);
  vec3 sampleRgb=textureLod(starMapTex,cDir,lod).rgb;
  if(starMapEncoded>.5){
    vec3 linearRgb=max(sampleRgb*sampleRgb*sampleRgb-vec3(.00016),vec3(0));
    float luma=dot(linearRgb,vec3(.2126,.7152,.0722));
    float boost=1.+3.2*pow(max(luma-.04,0.),.75);
    return linearRgb*boost;
  }
  return sampleRgb;
}

/**
 * Atmospheric night sky star layer: fades stars and Milky Way with twilight, moonlight glare,
 * horizon airmass and haze extinction, while clouds, fog and terrain occlude them downstream.
 */
vec3 starField(vec3 rd,float mu,vec3 skyBg,float coneAngle){
  vec3 raw=sampleStarMap(rd,coneAngle);
  float horizonFade=smoothstep(0.,.055,rd.y);
  float airmass=1./(max(rd.y,0.)+.085);
  vec3 extinction=exp(-vec3(.12,.17,.28)*max(haze,.15)*max(airmass-1.,0.))*horizonFade;
  float bgLuma=dot(skyBg,vec3(.2126,.7152,.0722));
  float a=max(0.,1.-mu);
  float moonGlare=halo*(.35*exp(-8.*a)+.85*exp(-55.*a));
  float wash=bgLuma+moonGlare*.08;
  float starVis=stars*exp(-wash*8.);
  float milkyVis=smoothstep(.35,.95,stars)*exp(-wash*32.);
  vec3 diffuse=min(raw,vec3(.05));
  vec3 bright=max(raw-diffuse,vec3(0));
  return (diffuse*milkyVis+bright*starVis)*extinction*2.2;
}

/** Smooth sun color transition from atmospheric lighting preset to clean orbital sunlight while preserving night/dusk moods. */
vec3 orbitalSunColor(){
  float spaceBlend=smoothstep(18.,95.,cameraAltitudeKm);
  float sunLuma=dot(sunColor,vec3(.2126,.7152,.0722));
  vec3 spaceWhite=vec3(3.1,2.95,2.75)*clamp(sunLuma/2.1,.18,1.15);
  return mix(sunColor,spaceWhite,spaceBlend);
}

/**
 * Direct sunlight reaching a cloud at altitudeKm and local solar elevation sunElev:
 * lower air reddens and dims a low sun more than high air, and once the sun dips below the horizon
 * Earth's curved shadow rises from the ground upward while high clouds stay lit.
 */
vec3 cloudSunAtElev(float altitudeKm,float sunElev){
  float low=1.-smoothstep(.04,.26,sunElev);
  float dip=sunElev<0.?.5*EARTH_RADIUS*sunElev*sunElev:0.;
  float earthShadow=smoothstep(-CLOUD_EARTH_SHADOW_SOFT_KM,CLOUD_EARTH_SHADOW_SOFT_KM,altitudeKm-dip);
  float dAlt=clamp((altitudeKm-2.)*.22,-.35,1.);
  vec3 tint=mix(vec3(1),max(vec3(.45),vec3(1.+.10*dAlt,1.+.22*dAlt,1.+.34*dAlt)),low*.65);
  float termWarm=exp(-pow((sunElev-.01)/.13,2.))*.5*smoothstep(12.,60.,cameraAltitudeKm);
  vec3 base=mix(orbitalSunColor(),orbitalSunColor()*vec3(1.22,.56,.26),termWarm);
  return base*tint*earthShadow;
}

vec3 cloudSunAt(float altitudeKm){
  return cloudSunAtElev(altitudeKm,sunDir.y);
}

/** Pure clear-sky Rayleigh/Mie gradient, stars and solar disc. Multi-layer clouds composite cleanly in clouds.ts. */
vec3 skyRadiance(vec3 rd,float mu,float coneAngle,out vec3 air){
  float y=rd.y+.035;
  float fall=sqrt(.0009+y*y);
  vec3 high=mix(zenith,horizon,exp(-9.1*fall));
  vec3 low=mix(below,horizon,exp(-6.5*fall));
  vec3 color=mix(low,high,smoothstep(-.09,.06,y));
  float a=max(0.,1.-mu);
  float sunClear=1.-cloudSunDiffusion*.86;
  vec3 glow=sunColor*halo*sunClear;
  color+=glow*(.028*exp(-4.9*a)+.152*exp(-30.*a));
  air=color;
  if(stars>0.&&rd.y>0.)color+=starField(rd,mu,color,coneAngle);
  float disk=smoothstep(.99996,.999985,mu);
  vec3 sun=glow*(.34*exp(-170.*a)+1.5*exp(-1470.*a)+7.*exp(-14500.*a))+sunColor*40.*disk*sunClear;
  return color+sun;
}

/** Air mass along the ray (km at ground density) for a density that falls off with height. */
float airPath(vec3 ro,vec3 rd,float t,float falloff){
  // Clamp the endpoint height to sea level (with Earth curvature) so downward rays from high altitude never explode underground.
  float endY=max(pointAltitudeKm(ro+rd*t),0.);
  float startY=max(pointAltitudeKm(ro),0.);
  float dy=(endY-startY)/max(t,1e-4);
  float k=dy*falloff;
  float path=abs(k)>1e-4?(1.-exp(-t*k))/k:t;
  return exp(-startY*falloff)*path;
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
  if(length(p.xz)>LOCAL_PATCH_LIMIT_KM||p.y+sunDir.y*FAR_RIDGE_NEAR_KM>maxHeight+.04*FAR_RIDGE_NEAR_KM)return 1.;
  float vis=1.;
  for(int i=0;i<2;i++){
    float reach=i==0?FAR_RIDGE_NEAR_KM:FAR_RIDGE_FAR_KM;
    vec3 q=p+sunDir*reach;
    if(q.y>maxHeight+.04*reach||length(q.xz)>LOCAL_PATCH_LIMIT_KM)continue;
    vis*=smoothstep(-.02*reach,.04*reach,q.y-baseHeight(q.xz));
  }
  return vis;
}

float airSunShare(vec3 ro,vec3 rd,float t){
  if(sunRise()<=0.)return 1.;
  // When even the lowest point along the ray clears maxHeight along the shortest sun tap, the whole ray is sunlit.
  float minEndY=min(ro.y,ro.y+rd.y*t);
  if(minEndY+sunDir.y*.3>maxHeight+.15)return 1.;
  float lit=0.,total=0.;
  for(int i=0;i<AIR_STEPS;i++){
    float f=(float(i)+fract(lightJitter+float(i)*.618))/float(AIR_STEPS);
    // Nearer samples are denser in the sum, since the air there is thicker in effect.
    float s=t*f*f;
    vec3 p=ro+rd*s;
    float weight=exp(-max(p.y,0.)*MIE_FALLOFF)*f*exp(-s*.035);
    float vis=1.;
    if(length(p.xz)<=LOCAL_PATCH_LIMIT_KM&&p.y+sunDir.y*.3<=maxHeight+.15){
      for(int j=0;j<3;j++){
        vec3 q=p+sunDir*(j==0?.3:j==1?1.3:4.5);
        if(q.y<=maxHeight+.15&&length(q.xz)<=LOCAL_PATCH_LIMIT_KM){
          vis*=smoothstep(-.05,.12,q.y-baseHeight(q.xz));
        }
      }
      vis*=farRidgeVisibility(p);
    }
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
  // Grazing rays through the low surface boundary layer accumulate extra humidity/aerosol airmass,
  // softening the distant plain and dissolving the horizon gently into pale horizon air instead of a hard edge.
  float baseFloor=max(waterLevel,0.);
  float startY=max(pointAltitudeKm(ro)-baseFloor,0.);
  float endY=max(pointAltitudeKm(ro+rd*t)-baseFloor,0.);
  float lowLayer=exp(-min(startY,endY)*2.0)*exp(-max(endY-startY,0.)*1.4);
  float nearGroundCam=1.-smoothstep(2.,8.,cameraAltitudeKm);
  float grazing=(1.-smoothstep(.003,.055,abs(rd.y)))*smoothstep(4.,23.,t)*lowLayer*nearGroundCam;
  float horizonRim=(1.-smoothstep(.001,.020,abs(rd.y)))*smoothstep(10.,27.,t)*lowLayer*nearGroundCam;
  float blTau=(grazing*3.8+horizonRim*3.2)*(.65+.35*sat(haze));
  tauR+=RAYLEIGH*blTau*3.6;
  tauM+=blTau;
  vec3 transmit=exp(-tauR-tauM);
  float sunUp=sunRise();
  float share=airSunShare(ro,rd,t);
  float sunClear=1.-cloudSunDiffusion*.82;
  vec3 grey=vec3(dot(air,vec3(.2126,.7152,.0722)));
  // In shadow only skylight scatters: the air is dimmer, and bluer, than in the beam.
  vec3 shade=mix(vec3(.64,.75,.98),vec3(1),share);
  vec3 aerosol=mix(air,grey,.38)*.92*mix(vec3(.58,.66,.86),vec3(1),share)
    +sunColor*(hg(dot(rd,sunDir),.76)*SUN_HAZE_GLOW+.005)*sunUp*share*sunClear;
  vec3 scatter=(air*shade*tauR+aerosol*tauM)/max(tauR+tauM,vec3(1e-6));
  // Match the pale misty horizon sky right at the geometric horizon so land dissolves into air with zero dark rim.
  vec3 horizonAir=mix(air,horizon*(1.-cloudAmbientCut*.36),sat(grazing*.65+horizonRim*.35));
  float horizonMerge=sat(max(smoothstep(15.,60.,t),max(grazing*.92,horizonRim)));
  scatter=mix(scatter,horizonAir,horizonMerge);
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
 * Height (km) of a cloud point above the highest ground within reach of its walls, and how far a ridge below pushes
 * the layer up (0..1). Near the eye the walls are read on three more points, so cloud stays off the cliffs it stands beside.
 */
float cloudClearance(vec3 p,float altKm,float footprint,out float ridge){
  if(length(p.xz)>LOCAL_PATCH_LIMIT_KM||altKm>maxHeight+CLOUD_RIDGE_REACH_KM+.5){
    ridge=0.;
    return 10.;
  }
  vec2 at=p.xz;
  float ground=baseHeight(at);
  if(footprint<CLOUD_WALL_FOOTPRINT_KM){
    vec2 reach=vec2(CLOUD_WALL_REACH_KM,0);
    ground=max(ground,max(baseHeight(at+reach),max(baseHeight(at+reach*vec2(-.5,.866)),baseHeight(at+reach*vec2(-.5,-.866)))));
  }
  ridge=smoothstep(cloudBase-CLOUD_RIDGE_REACH_KM,cloudBase+.3,ground);
  return altKm-ground;
}

// ---------------------------------------------------------------- clouds
/** World-fixed 3D coordinate on the sphere for cloud noise at physical scale tileKm. */
vec3 sphereCloudCoord(vec3 ecef,float altKm,float tileKm){
  return ecef*((EARTH_RADIUS+altKm)/tileKm);
}

/** High-precision local world-fixed coordinate modulo 48 km for fine near-camera micro detail. */
vec3 localFineCoord(vec3 p,float tileKm){
  vec3 dispEcef=p.x*earthEast+p.y*earthUp+p.z*earthNorth;
  return (cloudOriginFrac*48.+dispEcef)/tileKm;
}

/** Decorrelated, zero-mean isotropic 3D warp vector from independent rotated noise samples. */
vec3 isotropicWarp(float a,float b,float c){
  return vec3(a-.50,b-.50,c-.50);
}

/** World-fixed ECEF coordinate rotated into a layer's wind frame (x = along wind, y = across wind, z = radial). */
vec3 windAlignedCoord(vec3 ecef,float altKm,float tileKm,vec2 windDir,float driftKm){
  vec3 windEcef=windDir.x*earthEast+windDir.y*earthNorth;
  vec3 crossEcef=-windDir.y*earthEast+windDir.x*earthNorth;
  vec3 drifted=normalize(ecef-windEcef*(driftKm/EARTH_RADIUS));
  float scale=(EARTH_RADIUS+altKm)/tileKm;
  return vec3(dot(drifted,windEcef),dot(drifted,crossEcef),dot(drifted,earthUp))*scale;
}

/** Intersects ray (ro, rd) with a thin spherical cloud shell at altKm ASL, valid from below, above, or orbit. */
float hitCloudShell(vec3 ro,vec3 rd,float altKm,float tEnd){
  if(altKm<=0.)return -1.;
  vec2 hit=sphereHit(ro,rd,EARTH_CENTER,EARTH_RADIUS+altKm);
  if(hit.y<=0.)return -1.;
  float eyeAlt=pointAltitudeKm(ro);
  float t=eyeAlt<altKm?hit.y:hit.x;
  if(t<=0.||t>=tEnd)return -1.;
  return t;
}

/**
 * Calibrated coverage mask: maps cover in [0, 1] smoothly from 0% to 100% sky coverage for every genus,
 * with cover = 0.5 sitting right at the noise median (~50% sky coverage) and cover = 0.01 fading gently.
 */
float cloudCoverMask(float field,float cover,float feather){
  if(cover<=.004)return 0.;
  float edge=mix(.88,.14,pow(cover,.96));
  float mask=smoothstep(edge-feather,edge+feather,field);
  float onset=smoothstep(.004,.07,cover);
  return mix(mask*onset,1.,smoothstep(.93,1.,cover));
}

// ---------------------------------------------------------------- high ice layers (Ci, Cc, Cs)
float evalCirrusTau(vec3 ecef,float altKm,float fp,vec4 cfg,vec2 windDir){
  float cover=cfg.x;
  if(cover<=.004)return 0.;
  float dens=cfg.z,scl=max(cfg.w,.35);
  float drift=cloudTime*.055;
  vec3 p=windAlignedCoord(ecef,altKm,22.*scl,windDir,drift)+cloudSeed*3.1;
  float lodW=log2(max(fp*VOLUME_TEXELS/(26.*scl),1.));
  float w1=textureLod(noiseTex,p*vec3(.30,.45,.45)+vec3(.17,.43,.29),lodW).r;
  float w2=textureLod(noiseTex,CLOUD_ROT3*p*vec3(.34,.50,.45)+vec3(.59,.13,.71),lodW).r;
  // Gentle curved mare's-tail filaments stretched along upper-level wind (never folded into marbled swirls).
  vec3 stretched=p*vec3(.42,2.15,.65)+vec3((w1-.5)*.28,(w2-.5)*.48,0.);
  float group=textureLod(noiseTex,p*vec3(.34,.62,.5)+vec3(.41,.19,.63),lodW).r;
  float lodF=log2(max(fp*VOLUME_TEXELS/(9.*scl),1.));
  float fineKeep=1.-smoothstep(.04,.35,fp);
  float streakA=textureLod(noiseTex,stretched+vec3(.23,.61,.11),lodF).r;
  float streakB=fineKeep>.01
    ?mix(.50,textureLod(noiseTex,stretched*vec3(1.9,2.4,1.2)+vec3(.71,.29,.53),lodF+1.).g,fineKeep)
    :.50;
  float wisps=sat((streakA-.32)/.52)*.64+normWorley(streakB)*.36;
  float field=sat(sat((group-.34)/.52)*.48+wisps*.52);
  float mask=cloudCoverMask(field,cover,.22);
  float feathery=smoothstep(.22,.82,wisps)*(.50+.50*smoothstep(.24,.82,streakA));
  return mask*feathery*CIRRUS_TAU*dens*1.25;
}

float evalCirrocumulusTau(vec3 ecef,float altKm,float fp,vec4 cfg,vec2 windDir){
  float cover=cfg.x;
  if(cover<=.004)return 0.;
  float dens=cfg.z,scl=max(cfg.w,.35);
  float drift=cloudTime*.048;
  vec3 p=windAlignedCoord(ecef,altKm,15.*scl,windDir,drift)+cloudSeed*4.7+vec3(2.3,1.1,0.);
  float lodP=log2(max(fp*VOLUME_TEXELS/(18.*scl),1.));
  float patchField=sat((textureLod(noiseTex,p*vec3(.48,.68,.6),lodP).r-.34)/.52);
  float w1=textureLod(noiseTex,p*vec3(.32,.42,.5)+vec3(.31,.67,.19),lodP).r;
  vec3 q=p*vec3(3.2,6.8,1.8)+vec3((w1-.5)*.38,(w1-.5)*.28,0.);
  float lodR=log2(max(fp*VOLUME_TEXELS/(2.8*scl),1.));
  float fineKeep=1.-smoothstep(.018,.16,fp);
  // Delicate rippled mackerel-sky wavelets aligned across the upper wind.
  float wavelets=fineKeep>.01
    ?mix(.50,normWorley(textureLod(noiseTex,q+vec3(.19,.47,.83),lodR).g)*.60
       +normWorley(textureLod(noiseTex,q*1.85+vec3(.61,.23,.37),lodR+1.).b)*.40,fineKeep)
    :.52;
  float mask=cloudCoverMask(patchField*.65+wavelets*.35,cover,.18);
  float cells=mix(.62,smoothstep(.32,.76,wavelets),fineKeep);
  return mask*cells*CIRROCUMULUS_TAU*dens*1.40;
}

float evalCirrostratusTau(vec3 ecef,float altKm,float fp,vec4 cfg,vec2 windDir){
  float cover=cfg.x;
  if(cover<=.004)return 0.;
  float dens=cfg.z,scl=max(cfg.w,.35);
  float drift=cloudTime*.050;
  vec3 p=windAlignedCoord(ecef,altKm,28.*scl,windDir,drift)+cloudSeed*2.3+vec3(5.1,3.7,0.);
  float lodE=log2(max(fp*VOLUME_TEXELS/(32.*scl),1.));
  float extent=normWorley(textureLod(noiseTex,p*vec3(.45,.58,.5),lodE).g);
  float lodF=log2(max(fp*VOLUME_TEXELS/(9.*scl),1.));
  float fibre=normWorley(textureLod(noiseTex,p*vec3(.8,3.6,1.)+vec3(.37,.11,.73),lodF).g);
  float mask=cloudCoverMask(extent*.75+fibre*.25,cover,.16);
  return mask*(.68+.32*fibre)*CIRROSTRATUS_TAU*dens*1.15;
}

vec4 shadeHighShell(vec3 ro,vec3 rd,float t,float altKm,float tau,float csWeight,bool orbitalMode,out float sunSeen){
  sunSeen=1.;
  vec3 p=ro+rd*t;
  vec3 u=normalize(p-EARTH_CENTER);
  float cosInc=abs(dot(u,rd));
  float slant=1./(.42+.58*cosInc);
  float farAtten=orbitalMode?1.:(1.-smoothstep(155.,295.,t));
  float horizonSoft=smoothstep(.022,.11,cosInc)*farAtten;
  float effTau=min(tau*slant*horizonSoft,1.15);
  if(effTau<=.001)return vec4(0,0,0,1);

  float sunElev=mix(sunDir.y,dot(u,sunDir),smoothstep(18.,80.,t+cameraAltitudeKm));
  float sunLit=smoothstep(-.10,.14,sunElev);
  float lowSun=1.-smoothstep(.06,.45,sunElev);
  vec3 highSun=cloudSunAtElev(altKm,sunElev);
  float a=max(0.,1.-dot(rd,sunDir));
  vec3 beam=highSun*sunLit*(.08+.26*exp(-6.5*a))*mix(1.,1.12,lowSun);

  vec3 localAmbient=skyLight*mix(vec3(.46,.60,.88),vec3(.56,.62,.76),sunLit);
  vec3 spaceAmbient=mix(vec3(.004,.008,.018),skyLight*.36,smoothstep(-.10,.18,sunElev));
  vec3 fill=mix(localAmbient,spaceAmbient,orbitalMode?1.:smoothstep(12.,35.,cameraAltitudeKm));

  vec3 haloCol=vec3(0);
  if(csWeight>.02&&!orbitalMode){
    vec3 haloRing=vec3(
      exp(-pow((a-.0685)/.009,2.)),
      exp(-pow((a-.0728)/.011,2.)),
      exp(-pow((a-.0775)/.013,2.))
    )*sunLit*csWeight;
    haloCol=highSun*haloRing*.26;
  }

  float iceGain=mix(ICE_SCATTER,1.55,orbitalMode?1.:smoothstep(15.,60.,cameraAltitudeKm));
  vec3 lit=(beam+fill*.52+haloCol)*iceGain;
  float transmit=exp(-effTau);
  sunSeen=exp(-SUN_DISC_EXTINCTION*effTau);
  return vec4(lit*(1.-transmit),transmit);
}

/** Evaluates all enabled high ice genera (Ci, Cc, Cs) at their own altitudes, depth-composited cleanly. */
vec4 evalHighLayer(vec3 ro,vec3 rd,float tEnd,float cone,bool orbitalMode,out float tHigh,out float sunSeen){
  tHigh=-1.;
  sunSeen=1.;
  if(cloudCi.x<=.004&&cloudCc.x<=.004&&cloudCs.x<=.004)return vec4(0,0,0,1);

  vec3 accRgb=vec3(0);
  float accA=1.;
  float wSum=0.,wT=0.;

  for(int k=0;k<3;k++){
    vec4 cfg=k==0?cloudCi:(k==1?cloudCc:cloudCs);
    if(cfg.x<=.004)continue;
    vec2 windDir=k==0?cloudCiWind:(k==1?cloudCcWind:cloudCsWind);
    float altKm=cfg.y;
    float t=hitCloudShell(ro,rd,altKm,tEnd);
    if(t<=0.)continue;
    float nearFade=smoothstep(.4,2.8,t);
    vec3 p=ro+rd*t;
    vec3 ecef=pointEcef(p);
    OrbitalWeather ow=sampleOrbitalWeather(ecef);
    vec4 modCfg=vec4(sat(cfg.x*ow.coverMod),cfg.yzw);
    vec3 qEcef=normalize(ecef+ow.swirlOffset);
    float fp=max(t*cone,.012);
    float tau=k==0
      ?evalCirrusTau(qEcef,altKm,fp,modCfg,windDir)
      :(k==1?evalCirrocumulusTau(qEcef,altKm,fp,modCfg,windDir)
            :evalCirrostratusTau(qEcef,altKm,fp,modCfg,windDir));
    tau*=nearFade;
    if(tau<=.001)continue;
    float csW=k==2?sat(tau/(CIRROSTRATUS_TAU*.65)):0.;
    float layerSun;
    vec4 col=shadeHighShell(ro,rd,t,altKm,tau,csW,orbitalMode,layerSun);
    if(col.a<.999){
      accRgb+=accA*col.rgb;
      float opacity=accA*(1.-col.a);
      wSum+=opacity;
      wT+=opacity*t;
      accA*=col.a;
      sunSeen*=layerSun;
    }
  }
  if(wSum>1e-4)tHigh=wT/wSum;
  return vec4(accRgb,accA);
}

// ---------------------------------------------------------------- mid mixed layers (Ac, As)
float evalAltocumulusTau(vec3 ecef,float altKm,float fp,vec4 cfg,vec2 windDir){
  float cover=cfg.x;
  if(cover<=.004)return 0.;
  float dens=cfg.z,scl=max(cfg.w,.35);
  float drift=cloudTime*.034;
  vec3 p=windAlignedCoord(ecef,altKm,13.*scl,windDir,drift)+cloudSeed*2.7+vec3(1.9,4.3,0.);
  float lodBank=log2(max(fp*VOLUME_TEXELS/(16.*scl),1.));
  float cellKeep=1.-smoothstep(.02,.14,fp);
  float bank=sat((textureLod(noiseTex,p*vec3(.44,.70,.5)+vec3(.13,.61,.41),lodBank).r-.32)/.52);
  float cells=.52;
  if(cellKeep>.01){
    float lodW=log2(max(fp*VOLUME_TEXELS/(20.*scl),1.));
    float w1=textureLod(noiseTex,p*vec3(.32,.42,.5)+vec3(.27,.51,.13),lodW).r;
    float w2=textureLod(noiseTex,CLOUD_ROT3*p*vec3(.36,.46,.5)+vec3(.61,.17,.43),lodW).r;
    float lodCell=log2(max(fp*VOLUME_TEXELS/(3.6*scl),1.));
    // Shaded rounded cellular rolls/puffs organized across the mid-level flow (gentle warp AFTER scaling = zero marble swirls).
    vec3 cellCoord=p*vec3(1.7,3.0,1.4)+vec3((w1-.5)*.22,(w2-.5)*.22,0.);
    float cellsRaw=normWorley(textureLod(noiseTex,cellCoord+vec3(.47,.19,.83),lodCell).g)*.64
      +normWorley(textureLod(noiseTex,cellCoord*1.9+vec3(.21,.73,.11),lodCell+1.).b)*.36;
    cells=mix(.52,cellsRaw,cellKeep);
  }
  float field=sat(bank*.48+cells*.52);
  float mask=cloudCoverMask(field,cover,.16);
  float puffMod=mix(.70,smoothstep(.24,.78,cells)*(.52+.48*smoothstep(.36,.86,cells)),cellKeep);
  return mask*puffMod*ALTOCUMULUS_TAU*dens*1.20;
}

float evalAltostratusTau(vec3 ecef,float altKm,float fp,vec4 cfg,vec2 windDir){
  float cover=cfg.x;
  if(cover<=.004)return 0.;
  float dens=cfg.z,scl=max(cfg.w,.35);
  float drift=cloudTime*.030;
  vec3 p=windAlignedCoord(ecef,altKm,24.*scl,windDir,drift)+cloudSeed*1.9+vec3(4.1,2.7,0.);
  float lodS=log2(max(fp*VOLUME_TEXELS/(26.*scl),1.));
  float swell=normWorley(textureLod(noiseTex,p*vec3(.42,.55,.5)+vec3(.17,.61,.33),lodS).g);
  float lodF=log2(max(fp*VOLUME_TEXELS/(10.*scl),1.));
  float streak=normWorley(textureLod(noiseTex,p*vec3(.75,1.8,.7)+vec3(.53,.29,.19),lodF).g);
  float field=sat(swell*.68+streak*.32);
  float mask=cloudCoverMask(field,cover,.16);
  return mask*(.56+.44*swell)*ALTOSTRATUS_TAU*dens*.95;
}

/** Sun transmittance through the high ice shells above world point p. */
float highLayerShadow(vec3 p){
  if(cloudCs.x<=.004&&cloudCi.x<=.004)return 1.;
  vec3 u=normalize(p-EARTH_CENTER);
  float sunElev=dot(u,sunDir);
  if(sunElev<=.01)return 1.;
  float alt=pointAltitudeKm(p);
  float slant=1./(.38+.62*sunElev);
  float vis=1.;
  if(cloudCs.x>.004&&alt<cloudCs.y-.05){
    float tHit=hitCloudShell(p,sunDir,cloudCs.y,1e6);
    if(tHit>0.){
      float tau=evalCirrostratusTau(pointEcef(p+sunDir*tHit),cloudCs.y,.25,cloudCs,cloudCsWind);
      vis*=exp(-tau*slant*.75);
    }
  }
  return vis;
}

/** Sun transmittance through the mid mixed shells (Ac/As) above world point p. */
float midLayerShadow(vec3 p){
  if(cloudAc.x<=.004&&cloudAs.x<=.004)return 1.;
  vec3 u=normalize(p-EARTH_CENTER);
  float sunElev=dot(u,sunDir);
  if(sunElev<=.01)return 1.;
  float alt=pointAltitudeKm(p);
  float slant=1./(.38+.62*sunElev);
  float vis=1.;
  if(cloudAc.x>.004&&alt<cloudAc.y-.05){
    float tHit=hitCloudShell(p,sunDir,cloudAc.y,1e6);
    if(tHit>0.){
      float tau=evalAltocumulusTau(pointEcef(p+sunDir*tHit),cloudAc.y,.22,cloudAc,cloudAcWind);
      vis*=exp(-tau*slant*.68);
    }
  }
  if(cloudAs.x>.004&&alt<cloudAs.y-.05){
    float tHit=hitCloudShell(p,sunDir,cloudAs.y,1e6);
    if(tHit>0.){
      float tau=evalAltostratusTau(pointEcef(p+sunDir*tHit),cloudAs.y,.25,cloudAs,cloudAsWind);
      vis*=exp(-tau*slant*.72);
    }
  }
  return vis;
}

vec4 shadeMidShell(vec3 ro,vec3 rd,float t,float altKm,float tau,float sunEdge,float asShare,bool orbitalMode){
  vec3 p=ro+rd*t;
  vec3 u=normalize(p-EARTH_CENTER);
  float cosInc=abs(dot(u,rd));
  float slant=1./(.44+.56*cosInc);
  float farAtten=orbitalMode?1.:(1.-smoothstep(165.,310.,t));
  float horizonSoft=smoothstep(.03,.15,cosInc)*farAtten;
  float effTau=tau*slant*horizonSoft;
  if(effTau<=.002)return vec4(0,0,0,1);

  float sunElev=mix(sunDir.y,dot(u,sunDir),smoothstep(18.,80.,t+cameraAltitudeKm));
  float sunLit=smoothstep(-.08,.16,sunElev);
  vec3 sunAtMid=cloudSunAtElev(altKm,sunElev);
  float highVis=highLayerShadow(p);
  float fromAbove=smoothstep(-.18,.18,dot(u,-rd));

  float mu=dot(rd,sunDir);
  float lowSun=1.-smoothstep(.08,.48,sunElev);
  float forwardLobe=hg(mu,.76)*(.035+.055*lowSun)*(1.-.65*fromAbove);
  float backLobe=.24+.18*max(mu,0.)+.32*sunEdge;
  float directGain=mix(.24+.62*sunEdge,.56+.62*sunEdge,fromAbove)*(1.-.38*asShare);
  float bellyShade=mix(exp(-tau*.42),mix(.78,1.,sunEdge),fromAbove);

  vec3 localAmbient=skyLight*mix(vec3(.46,.58,.86),vec3(.60,.66,.78),sunLit);
  vec3 spaceAmbient=mix(vec3(.004,.008,.018),skyLight*.38,smoothstep(-.10,.18,sunElev));
  vec3 fill=mix(localAmbient,spaceAmbient,orbitalMode?1.:smoothstep(12.,35.,cameraAltitudeKm));

  vec3 direct=sunAtMid*sunLit*highVis*(directGain*backLobe+forwardLobe)*bellyShade;
  vec3 ambient=fill*mix(.46+.24*bellyShade,.62+.32*bellyShade,fromAbove);
  vec3 moodTint=mix(vec3(1.),vec3(.86,.90,.98),asShare*.45*(1.-fromAbove*.5));
  vec3 lit=(direct+ambient)*moodTint;

  float transmit=exp(-effTau);
  return vec4(lit*(1.-transmit),transmit);
}

/** Evaluates all enabled mid mixed genera (Ac, As) at their own altitudes, depth-composited cleanly. */
vec4 evalMidLayer(vec3 ro,vec3 rd,float tEnd,float cone,bool orbitalMode,out float tMid){
  tMid=-1.;
  if(cloudAc.x<=.004&&cloudAs.x<=.004)return vec4(0,0,0,1);

  vec3 accRgb=vec3(0);
  float accA=1.;
  float wSum=0.,wT=0.;

  for(int k=0;k<2;k++){
    vec4 cfg=k==0?cloudAc:cloudAs;
    if(cfg.x<=.004)continue;
    vec2 windDir=k==0?cloudAcWind:cloudAsWind;
    float altKm=cfg.y;
    float t=hitCloudShell(ro,rd,altKm,tEnd);
    if(t<=0.)continue;
    float nearFade=smoothstep(.35,2.4,t);
    vec3 p=ro+rd*t;
    vec3 ecef=pointEcef(p);
    OrbitalWeather ow=sampleOrbitalWeather(ecef);
    vec4 modCfg=vec4(sat(cfg.x*ow.coverMod),cfg.yzw);
    vec3 qEcef=normalize(ecef+ow.swirlOffset);
    float fp=max(t*cone,.01);
    float tau=(k==0
      ?evalAltocumulusTau(qEcef,altKm,fp,modCfg,windDir)
      :evalAltostratusTau(qEcef,altKm,fp,modCfg,windDir))*nearFade;
    if(tau<=.002)continue;

    float sunEdge=.55;
    if(k==0&&tau>.03){
      float offsetKm=clamp(fp*10.,.45,6.);
      vec3 ecefSun=normalize(pointEcef(p+sunDir*offsetKm)+ow.swirlOffset);
      float tauSun=evalAltocumulusTau(ecefSun,altKm,fp,modCfg,windDir)*nearFade;
      sunEdge=sat(.55+(tau-tauSun)*1.35);
    }
    vec4 col=shadeMidShell(ro,rd,t,altKm,tau,sunEdge,k==1?1.:0.,orbitalMode);
    if(col.a<.999){
      accRgb+=accA*col.rgb;
      float opacity=accA*(1.-col.a);
      wSum+=opacity;
      wT+=opacity*t;
      accA*=col.a;
    }
  }
  if(wSum>1e-4)tMid=wT/wSum;
  return vec4(accRgb,accA);
}

// ---------------------------------------------------------------- low & vertical 3D volume layers (Cu, Sc, St, Ns, Cb)
struct LowBodySample{
  float density;
  float h;
  float rough;
  float darkness;
  float extScale;
  float iceTop;
  float detailScale;
  vec3 macroWarp;
};

/**
 * Evaluates all enabled Low & Vertical genera (Cu, Sc, St, Ns, Cb) at world point p in one unified pass.
 * Each genus respects its own base altitude, thickness, coverage, density, scale, and wind direction.
 */
LowBodySample cloudBody(vec3 p,vec3 ecefHere,float altKm,float footprint,OrbitalWeather ow){
  LowBodySample s;
  s.density=0.;s.h=0.;s.rough=1.;s.darkness=.25;s.extScale=1.;s.iceTop=0.;s.detailScale=1.;s.macroWarp=vec3(0);
  if(altKm<cloudBase-.25||altKm>cloudTop+.05)return s;

  vec3 qEcef=normalize(ecefHere+ow.swirlOffset);
  float lodMacro=log2(max(footprint*VOLUME_TEXELS/60.,1.));
  vec4 macroA=textureLod(noiseTex,qEcef*92.+cloudSeed*.71,lodMacro);
  vec4 macroB=textureLod(noiseTex,CLOUD_ROT3*(qEcef*165.+vec3(.31,.67,.19))+cloudSeed*.43,lodMacro);
  float nA=normWorley(macroA.g);
  float nB=normWorley(macroB.g);
  float nBb=normWorley(macroB.b);
  s.macroWarp=isotropicWarp(nA,nB,nBb);

  float ridge;
  float clearance=cloudClearance(p,altKm,footprint,ridge);
  // Smooth, wide terrain feathering prevents hard vertical cloud edges against mountain peaks.
  float wall=smoothstep(-.05,CLOUD_WALL_CLEARANCE_KM*(.7+.6*nB),clearance);
  if(wall<=.002)return s;

  float cellResolve=1.-smoothstep(.12,.68,footprint);
  float macroBody=sat(nA*.52+nB*.30+nBb*.18);
  float humid=cloudHumidity();
  float driftBase=cloudTime*.030;

  float bestD=0.;
  float sumD=0.;
  float sumH=0.,sumRough=0.,sumDark=0.,sumExt=0.,sumIce=0.,sumScale=0.;

  // 1. Cumulus (Cu): crisp flat condensation base, sunlit cauliflower domes, clean sky gaps.
  if(cloudCu.x>.004&&altKm>=cloudCu.y-.08&&altKm<=cloudCu.y+cloudCu.z+.05){
    float cov=sat(cloudCu.x*ow.coverMod);
    float h=(altKm-cloudCu.y)/max(cloudCu.z,.2);
    float baseLift=ridge*CLOUD_RIDGE_LIFT*.25+(nBb-.5)*.04;
    float base=max(.04+baseLift,0.);
    float puffTop=mix(.46,1.,sat((nA*.55+nB*.45-.22)/.58)*(.55+.45*cov));
    float grad=smoothstep(base,base+.08,h)*(1.-smoothstep(puffTop*.42,puffTop,h))*wall;
    if(grad>.002){
      float scl=max(cloudCuGeom.x,.35);
      vec2 wDir=cloudCuGeom.yz;
      float field=macroBody;
      if(cellResolve>.01){
        float shear=h*CLOUD_WIND_SHEAR_KM;
        vec3 cA=windAlignedCoord(qEcef,altKm+cloudEvolve,CLOUD_SHAPE_KM*scl,wDir,driftBase+shear)+s.macroWarp*.24;
        float lodA=log2(max(footprint*VOLUME_TEXELS/(CLOUD_SHAPE_KM*scl),1.));
        vec4 sA=textureLod(noiseTex,cA,lodA);
        float cells=normWorley(sA.g*.625+sA.b*.25+sA.a*.125)*.66+nB*.34;
        float lobes=sat((sA.r-.44)/.52)*.66+nA*.34;
        field=mix(macroBody,sat(lobes*.50+cells*.50),cellResolve);
      }
      float mask=cloudCoverMask(field,cov,.15);
      float d=sat(mask*(.55+.55*field))*grad;
      if(d>.002){
        bestD=max(bestD,d);
        sumD+=d;sumH+=d*h;sumRough+=d*1.0;sumDark+=d*.26;sumExt+=d*cloudCu.w;sumScale+=d*scl;
      }
    }
  }

  // 2. Stratocumulus (Sc): lumpy wind-aligned rolls and broad banks with narrow sky breaks.
  if(cloudSc.x>.004&&altKm>=cloudSc.y-.08&&altKm<=cloudSc.y+cloudSc.z+.05){
    float cov=sat(cloudSc.x*ow.coverMod);
    float h=(altKm-cloudSc.y)/max(cloudSc.z,.2);
    float base=max(.04+(nBb-.5)*.05+ridge*CLOUD_RIDGE_LIFT*.25,0.);
    float scTop=mix(.62,.96,nB*.6+nA*.4);
    float grad=smoothstep(base,base+.12,h)*(1.-smoothstep(scTop*.50,scTop,h))*wall;
    if(grad>.002){
      float scl=max(cloudScGeom.x,.35);
      vec2 wDir=cloudScGeom.yz;
      float field=macroBody;
      if(cellResolve>.01){
        vec3 cA=windAlignedCoord(qEcef,altKm+cloudEvolve*.8,12.*scl,wDir,driftBase)*vec3(.65,1.35,1.)+s.macroWarp*.20;
        float lodA=log2(max(footprint*VOLUME_TEXELS/(12.*scl),1.));
        float rA=normWorley(textureLod(noiseTex,cA,lodA).g);
        field=mix(macroBody,sat(rA*.66+macroBody*.34),cellResolve);
      }
      float mask=cloudCoverMask(field,cov,.16);
      float d=sat(mask*(.52+.52*field))*grad;
      if(d>.002){
        bestD=max(bestD,d);
        sumD+=d;sumH+=d*h;sumRough+=d*.62;sumDark+=d*.44;sumExt+=d*cloudSc.w*.92;sumScale+=d*scl;
      }
    }
  }

  // 3. Stratus (St): smooth, flat, soft low grey deck (no cauliflower towers, no speckle).
  if(cloudSt.x>.004&&altKm>=cloudSt.y-.08&&altKm<=cloudSt.y+cloudSt.z+.05){
    float cov=sat(cloudSt.x*ow.coverMod);
    float h=(altKm-cloudSt.y)/max(cloudSt.z,.2);
    float base=max(.04+(nA-.5)*.04,0.);
    float grad=smoothstep(base,base+.16,h)*(1.-smoothstep(.58,.96,h))*wall;
    if(grad>.002){
      float scl=max(cloudStGeom.x,.35);
      vec2 wDir=cloudStGeom.yz;
      vec3 cS=windAlignedCoord(qEcef,altKm,26.*scl,wDir,driftBase*.85)+s.macroWarp*.12;
      float lodS=log2(max(footprint*VOLUME_TEXELS/(26.*scl),1.));
      float swell=sat((textureLod(noiseTex,cS,lodS).r-.39)/.50)*.70+macroBody*.30;
      float mask=cloudCoverMask(swell,cov,.16);
      float d=sat(mask*(.55+.35*swell))*grad*.82;
      if(d>.002){
        bestD=max(bestD,d);
        sumD+=d;sumH+=d*h;sumRough+=d*.12;sumDark+=d*.54;sumExt+=d*cloudSt.w*.68;sumScale+=d*scl;
      }
    }
  }

  // 4. Nimbostratus (Ns): thick, dark brooding rain deck with sagging virga curtains and deep shade.
  if(cloudNs.x>.004&&altKm>=cloudNs.y-.22&&altKm<=cloudNs.y+cloudNs.z+.05){
    float cov=sat(cloudNs.x*ow.coverMod);
    float h=(altKm-cloudNs.y)/max(cloudNs.z,.3);
    float scl=max(cloudNsGeom.x,.35);
    vec2 wDir=cloudNsGeom.yz;
    vec3 cN=windAlignedCoord(qEcef,altKm,22.*scl,wDir,driftBase)+s.macroWarp*.14;
    float lodN=log2(max(footprint*VOLUME_TEXELS/(22.*scl),1.));
    float deck=sat((textureLod(noiseTex,cN,lodN).r-.39)/.50)*.65+macroBody*.35;
    float virga=0.;
    if(h<.14&&footprint<.06){
      float vLod=log2(max(footprint*VOLUME_TEXELS/CLOUD_VIRGA_KM,1.));
      float vTex=textureLod(noiseTex,sphereCloudCoord(qEcef,altKm*.18,CLOUD_VIRGA_KM),vLod).g;
      virga=smoothstep(.54,.86,vTex)*.45;
    }
    float lower=max(.04-virga*.10,-.07);
    float grad=smoothstep(lower,lower+.16+.10*virga,h)*(1.-smoothstep(.60,.97,h))*wall;
    if(grad>.002){
      float mask=cloudCoverMask(deck,cov,.16);
      float d=sat(mask*(.60+.40*deck))*grad;
      if(d>.002){
        bestD=max(bestD,d);
        sumD+=d;sumH+=d*sat(h);sumRough+=d*.22;sumDark+=d*.88;sumExt+=d*cloudNs.w*1.05;sumScale+=d*scl;
      }
    }
  }

  // 5. Cumulonimbus (Cb): massive towering storm cores with dark rain bases and wide downwind glaciated anvil.
  if(cloudCb.x>.004&&altKm>=cloudCb.y-.22&&altKm<=cloudCb.y+cloudCb.z+.05){
    float cov=sat(cloudCb.x*ow.coverMod);
    float h=(altKm-cloudCb.y)/max(cloudCb.z,.5);
    float scl=max(cloudCbGeom.x,.35);
    vec2 wDir=cloudCbGeom.yz;
    float towerShear=h*1.35;
    vec3 cCore=windAlignedCoord(qEcef,altKm*.35+cloudEvolve,15.*scl,wDir,driftBase+towerShear)+s.macroWarp*.22;
    float lodC=log2(max(footprint*VOLUME_TEXELS/(15.*scl),1.));
    vec4 sC=textureLod(noiseTex,cCore,lodC);
    float coreField=sat(normWorley(sC.g*.625+sC.b*.25+sC.a*.125)*.55+sat((sC.r-.42)/.54)*.45);
    float virga=0.;
    if(h<.10&&footprint<.06){
      float vLod=log2(max(footprint*VOLUME_TEXELS/CLOUD_VIRGA_KM,1.));
      virga=smoothstep(.56,.88,textureLod(noiseTex,sphereCloudCoord(qEcef,altKm*.15,CLOUD_VIRGA_KM),vLod).g)*.42;
    }
    float lower=max(.03-virga*.06,-.03);
    float towerGrad=smoothstep(lower,lower+.08+.04*virga,h)*(1.-smoothstep(.74,.92,h))*wall;
    float towerMask=cloudCoverMask(coreField,cov,.19);
    float towerD=sat(towerMask*(.62+.46*coreField))*towerGrad;

    float anvilD=0.;
    float icePart=0.;
    float anvilSlab=smoothstep(CLOUD_ANVIL_FROM-.04,CLOUD_ANVIL_FROM+.06,h)*(1.-smoothstep(CLOUD_ANVIL_TO-.08,CLOUD_ANVIL_TO,h));
    if(anvilSlab>.002){
      float anvilShear=towerShear+max(h-CLOUD_ANVIL_FROM+.06,0.)*CLOUD_ANVIL_SHEAR_KM;
      vec3 cAnv=windAlignedCoord(qEcef,altKm*.25,22.*scl,wDir,driftBase+anvilShear)*vec3(.48,1.15,1.)+s.macroWarp*.12;
      float lodAnv=log2(max(footprint*VOLUME_TEXELS/(22.*scl),1.));
      float anvNoise=sat((textureLod(noiseTex,cAnv,lodAnv).r-.32)/.52)*.62+coreField*.38;
      float anvilCover=sat(cov*1.45+.14*smoothstep(.05,.25,cov));
      float anvMask=cloudCoverMask(anvNoise,anvilCover,.16);
      anvilD=anvilSlab*anvMask*(.60+.40*anvNoise)*.92;
      icePart=smoothstep(CLOUD_ANVIL_FROM,CLOUD_ANVIL_FROM+.10,h);
    }

    float d=max(towerD,anvilD);
    if(d>.002){
      float cbRough=mix(.68,.18,icePart);
      bestD=max(bestD,d);
      sumD+=d;sumH+=d*sat(h);sumRough+=d*cbRough;sumDark+=d*mix(.90,.20,icePart);
      sumExt+=d*cloudCb.w*mix(1.08,.74,icePart);sumIce+=d*icePart;sumScale+=d*scl;
    }
  }

  if(sumD<=.002)return s;
  float inv=1./sumD;
  s.density=sat(bestD);
  s.h=sumH*inv;
  s.rough=sumRough*inv;
  s.darkness=sumDark*inv;
  s.extScale=sumExt*inv;
  s.iceTop=sumIce*inv;
  s.detailScale=sumScale*inv;
  return s;
}

/**
 * Multi-scale 3D billowing & turbulent detail with footprint-driven distance merging:
 * carves bold sunlit cauliflower turrets on Cu/Cb, chunky rolls on Sc, and keeps St/Ns silky and speckle-free.
 */
float cloudDetail(vec3 p,vec3 ecefHere,float altKm,LowBodySample body,float footprint,OrbitalWeather ow,out float cavity){
  float rough=body.rough;
  float scl=body.detailScale;
  float upper=smoothstep(.04,.30,body.h);
  float billowKeep=1.-smoothstep(CLOUD_BILLOW_FADE_NEAR,CLOUD_BILLOW_FADE_FAR,footprint);
  float carveWeight=mix(.24,.52,upper)*rough;

  vec3 warpedEcef=normalize(ecefHere+ow.swirlOffset);
  float billow=.56;
  vec3 bGba=vec3(.50);
  if(billowKeep>.01&&rough>.06){
    vec3 bCoord=CLOUD_ROT3*sphereCloudCoord(warpedEcef,altKm-body.h*.24+cloudEvolve*2.4,CLOUD_BILLOW_KM*scl)+body.macroWarp*1.05;
    float bLod=log2(max(footprint*VOLUME_TEXELS/(CLOUD_BILLOW_KM*scl),1.));
    vec4 b=textureLod(noiseTex,bCoord+voxelDither*(.55/VOLUME_TEXELS),bLod);
    float rawBillow=b.g*.625+b.b*.25+b.a*.125;
    billow=mix(.56,rawBillow,billowKeep);
    bGba=vec3(normWorley(b.g),normWorley(b.b),normWorley(b.a));
  }
  float carve=(1.-billow)*carveWeight;
  cavity=mix(.48,billow,smoothstep(.02,.22,body.h)*rough);
  float d=sat(remap(body.density,carve,1.,0.,1.));
  if(d<=0.)return 0.;

  float wispKeep=1.-smoothstep(CLOUD_WISP_FADE_NEAR,CLOUD_WISP_FADE_FAR,footprint);
  float wispCutWeight=mix(.08,.18,upper)*rough;
  float wisp=.54;
  vec3 wGba=vec3(.50);
  if(wispKeep>.01&&rough>.08){
    vec3 wCoord=sphereCloudCoord(warpedEcef,altKm+cloudEvolve*5.0,CLOUD_WISP_KM*scl)+isotropicWarp(bGba.x,bGba.y,bGba.z)*.32;
    float wLod=log2(max(footprint*VOLUME_TEXELS/(CLOUD_WISP_KM*scl),1.));
    vec4 wTex=textureLod(noiseTex,wCoord+voxelDither*(.55/VOLUME_TEXELS),wLod);
    wisp=mix(.54,wTex.g*.62+wTex.b*.38,wispKeep);
    wGba=vec3(normWorley(wTex.g),normWorley(wTex.b),normWorley(wTex.a));
  }
  float wispCut=(1.-wisp)*wispCutWeight;
  d=sat(remap(d,wispCut,1.,0.,1.));
  if(d<=0.)return 0.;
  cavity=sat(cavity+(wisp-.54)*.40*(.45+.55*upper)*rough);

  float finest=1.-smoothstep(CLOUD_MICRO_FADE_NEAR,CLOUD_MICRO_FADE_FAR,footprint);
  if(finest>.01&&rough>.12&&length(p.xz)<LOCAL_PATCH_LIMIT_KM){
    vec3 mCoord=CLOUD_ROT3*localFineCoord(p,CLOUD_MICRO_KM)+isotropicWarp(wGba.x,wGba.y,wGba.z)*.16+vec3(.37,.11,.61);
    float mLod=log2(max(footprint*VOLUME_TEXELS/CLOUD_MICRO_KM,1.));
    vec4 m=textureLod(noiseTex,mCoord+voxelDither*(.45/VOLUME_TEXELS),mLod);
    float micro=m.g*.6+m.b*.4;
    float rimBand=smoothstep(.02,.24,d)*(1.-smoothstep(.26,.68,d));
    float bite=(.55+.35*upper)*rough*finest;
    d-=CLOUD_EDGE_ERODE*bite*rimBand*sat((.56-micro)*2.2);
    cavity=sat(cavity+(micro-.5)*.38*finest*rough);
    if(d<=0.)return 0.;
  }
  return sat(pow(d,1.15)*mix(1.22,1.56,rough));
}

/**
 * Optical depth toward the sun through the low/vertical volume.
 * 4 smooth geometric steps with one cloudBody call site eliminate per-pixel speckling while keeping shader link fast.
 */
float sunOpticalDepth(vec3 p,float jitter,float distKm,int steps,OrbitalWeather ow){
  float depth=0.,len=.11*(.78+.44*jitter);
  vec3 q=p;
  for(int i=0;i<CLOUD_SUN_STEPS;i++){
    if(i>=steps)break;
    q+=sunDir*len;
    float qAlt=pointAltitudeKm(q);
    if(qAlt>cloudTop+.05)break;
    vec3 qEcef=pointEcef(q);
    float sampleFp=i==0?max(len,.22):max(len*2.6,.72);
    LowBodySample body=cloudBody(q,qEcef,qAlt,sampleFp,ow);
    if(body.density>0.){
      float carve=.18*body.rough;
      if(i==0&&steps>1&&distKm<22.&&body.rough>.22){
        float scl=body.detailScale;
        vec3 bCoord=CLOUD_ROT3*sphereCloudCoord(normalize(qEcef+ow.swirlOffset),qAlt-body.h*.24+cloudEvolve*2.4,CLOUD_BILLOW_KM*scl);
        vec4 b=textureLod(noiseTex,bCoord,log2(max(len*VOLUME_TEXELS/(CLOUD_BILLOW_KM*scl),1.)));
        float billow=b.g*.625+b.b*.25+b.a*.125;
        carve=(1.-billow)*mix(.20,.44,smoothstep(.04,.30,body.h))*body.rough;
      }
      float ext=CLOUD_EXTINCTION*body.extScale*1.48;
      depth+=pow(sat(remap(body.density,carve,1.,0.,1.)),1.12)*len*ext*(i==0?1.45:1.95);
      if(depth>CLOUD_SUN_DEPTH_CAP)break;
    }
    len*=2.75;
  }
  return depth;
}

vec3 overcastSky(float cover);

/**
 * Volumetric raymarch of all enabled Low & Vertical cloud layers (Cu, Sc, St, Ns, Cb).
 * Energy-conserving 4-order Mie-to-isotropic multiple scattering, cool blue-slate bases, warm sunlit tops.
 */
vec4 traceLowClouds(vec3 ro,vec3 rd,float tEnd,float jitter,float stepScale,float cone,bool orbitalMode,out float depth){
  depth=tEnd;
  if(cloudTop<=cloudBase+.01)return vec4(0,0,0,1);

  vec2 topHit=sphereHit(ro,rd,EARTH_CENTER,EARTH_RADIUS+cloudTop);
  if(topHit.y<=0.)return vec4(0,0,0,1);
  float t0=max(topHit.x,0.);
  float t1=min(topHit.y,tEnd);
  if(!orbitalMode)t1=min(t1,CLOUD_FAR_KM);

  float shellBottom=max(cloudBase-.22,0.);
  vec2 baseHit=sphereHit(ro,rd,EARTH_CENTER,EARTH_RADIUS+shellBottom);
  float eyeAlt=pointAltitudeKm(ro);
  if(eyeAlt<shellBottom){
    if(baseHit.y<=0.)return vec4(0,0,0,1);
    t0=max(t0,baseHit.y);
  }else if(baseHit.x>t0&&baseHit.x<t1){
    t1=baseHit.x;
  }
  if(t1<=t0)return vec4(0,0,0,1);

  float mu=dot(rd,sunDir);
  float humid=cloudHumidity();
  float phase0=.16+.34*hg(mu,.72)+.05*hg(mu,.90)+.15*hg(mu,-.28)+humid*.05*hg(mu,.80);
  float phase1=.25+.22*hg(mu,.40);
  float phase2=.24+.06*mu;
  float phase3=.095;
  float backlit=smoothstep(.03,.91,-mu);

  float orbitFactor=orbitalMode?1.:smoothstep(20.,60.,cameraAltitudeKm);
  float shellSpan=t1-t0;
  float orbitStep=max(shellSpan/9.,.14);

  vec3 slate=mix(skyLight,overcastSky(1.),.48)*vec3(.78,.93,1.18);
  float nearWater=1.-smoothstep(.2,1.6,cloudBase-waterLevel);
  vec3 groundLight=bounce*mix(vec3(1),vec3(.78,.94,1.16),.72*nearWater);

  float transmittance=1.;
  vec3 light=vec3(0);
  float weight=0.,weightedT=0.;

  float initBase=cloudStep(t0,stepScale);
  float initStep=orbitalMode?min(initBase,orbitStep):mix(initBase,min(initBase,orbitStep),orbitFactor);
  float emptyStride=mix(CLOUD_EMPTY_STRIDE,1.2,orbitFactor);
  float startJitter=fract(voxelDither.x+.5+jitter*.25);
  float t=t0+initStep*emptyStride*startJitter;

  float lastWeatherT=-1e9;
  OrbitalWeather cachedOw;
  cachedOw.coverMod=1.;
  cachedOw.swirlOffset=vec3(0);
  float cachedMidShadow=1.;
  float cachedMidT=-1e9;
  float lastTau=1.5;

  bool fastRefl=stepScale>1.35;
  int maxSteps=fastRefl?18:CLOUD_MAX_STEPS;
  int sunSteps=fastRefl?1:CLOUD_SUN_STEPS;

  for(int i=0;i<CLOUD_MAX_STEPS;i++){
    if(i>=maxSteps||t>=t1)break;
    float baseDs=cloudStep(t,stepScale);
    float ds=orbitalMode?min(baseDs,orbitStep):mix(baseDs,min(baseDs,orbitStep),orbitFactor);
    vec3 p=ro+rd*t;
    float altKm=pointAltitudeKm(p);

    float seen=1.;
    if(!orbitalMode){
      seen=exp(-(RAYLEIGH.g*airPath(ro,rd,t,RAYLEIGH_FALLOFF)+MIE*airPath(ro,rd,t,MIE_FALLOFF))*haze);
      if(seen<CLOUD_HAZED_OUT)break;
    }

    vec3 u=normalize(p-EARTH_CENTER);
    vec3 ecefHere=localDirToEcef(u);
    if(cameraAltitudeKm>20.&&t-lastWeatherT>max(shellSpan*.4,18.)){
      cachedOw=sampleOrbitalWeather(ecefHere);
      lastWeatherT=t;
    }

    float fp=max(t*cone,fastRefl?.045:ds*.04);
    LowBodySample body=cloudBody(p,ecefHere,altKm,fp,cachedOw);
    if(body.density<=0.){
      t+=ds*emptyStride;
      continue;
    }

    float cavity;
    float d=cloudDetail(p,ecefHere,altKm,body,fp,cachedOw,cavity);
    if(d>.002){
      float h=body.h;
      float under=1.-smoothstep(0.,.28,h);
      float farFade=orbitalMode?1.:(1.-smoothstep(CLOUD_FAR_KM*.38,CLOUD_FAR_KM*.78,t));
      float hazeMask=orbitalMode?1.:smoothstep(CLOUD_HAZED_OUT,.50,seen);
      float dark=body.darkness;
      float extScale=mix(1.,.26,orbitFactor);
      float sigma=d*CLOUD_EXTINCTION*body.extScale*extScale*hazeMask*farFade*(1.+.28*dark*under);

      if(!fastRefl&&(cloudAc.x>.004||cloudAs.x>.004)&&t<95.&&(t-cachedMidT>max(16.,t*.20))){
        cachedMidShadow=midLayerShadow(p);
        cachedMidT=t;
      }

      float tau=transmittance>.24?sunOpticalDepth(p,fract(lightJitter+float(i)*.618),t,sunSteps,cachedOw)*.86:lastTau;
      lastTau=tau;
      float sunElev=mix(sunDir.y,dot(u,sunDir),smoothstep(18.,80.,t+cameraAltitudeKm));
      float lowSun=1.-smoothstep(.08,.50,sunElev);
      vec3 localSun=cloudSunAtElev(altKm,sunElev)*cachedMidShadow;
      vec3 topSun=localSun*mix(vec3(1.),vec3(1.06,1.01,.93),lowSun*smoothstep(.25,.85,h));
      vec3 liningColour=localSun*mix(vec3(1),vec3(1.14,.88,.64),lowSun);
      float liningPhase=hg(mu,.91)*(.018+.048*lowSun);

      float open=sat(h*1.18);
      float powder=mix(1.,sat(1.-exp(-d*4.8)),.68*(1.-backlit)*(1.-.65*orbitFactor)*(.35+.65*body.rough));
      float single=phase0*exp(-tau)*powder;
      float multiple=phase1*exp(-tau*.38)+phase2*exp(-tau*.13)+phase3*exp(-tau*.038);

      vec3 multiNeutral=vec3(dot(localSun,vec3(.2126,.7152,.0722)));
      vec3 multipleColour=mix(localSun,multiNeutral*mix(vec3(.88,.94,1.08),vec3(.94,.98,1.08),body.iceTop),.46);
      float baseShade=1.-under*(.44+.36*dark);

      float dayFactor=smoothstep(-.10,.18,sunElev);
      vec3 localSky=mix(skyLight*vec3(.88,.96,1.14),mix(vec3(.004,.008,.018),skyLight*.44,dayFactor),orbitFactor);
      float skyOcc=exp(-d*(1.-h)*1.05)*(.58+.42*cavity);
      vec3 fill=localSky*(.05+.12*h+(.18+.42*h)*open)*skyOcc+groundLight*(.15+.18*(1.-h))*(1.-orbitFactor*.75);
      float shoulder=mix(1.,.54*mix(.46,1.,open)+.08,backlit);

      float billowKeep=1.-smoothstep(CLOUD_BILLOW_FADE_NEAR,CLOUD_BILLOW_FADE_FAR,fp);
      float cavityContrast=sat((cavity-.5)*1.45+.5);
      float lobe=mix(1.,.48+1.04*cavityContrast,smoothstep(.04,.30,h)*body.rough*billowKeep);

      vec3 coolFill=slate*under*(.13+.15*dark)*(1.-orbitFactor*.7);
      float rim=smoothstep(.02,.24,d)*(1.-smoothstep(.24,.74,d));
      vec3 lining=liningColour*liningPhase*rim*exp(-tau*.55)*(1.-orbitFactor*.65)*smoothstep(.35,.85,body.rough);

      vec3 atmoRad=(topSun*single+multipleColour*multiple*baseShade+fill+coolFill)*shoulder*lobe+lining;
      float orbitNdl=max(dot(u,sunDir),0.);
      vec3 orbitRad=vec3(.93,.95,.98)*(localSun*orbitNdl*(.30+.50*exp(-tau*.42))+localSky*.58);
      vec3 radiance=mix(atmoRad,orbitRad,orbitFactor*.74);

      float stepT=exp(-sigma*ds);
      float absorbed=transmittance*(1.-stepT);
      light+=radiance*absorbed;
      weight+=absorbed;weightedT+=absorbed*t;
      transmittance*=stepT;
      if(transmittance<CLOUD_OPAQUE)break;
    }
    t+=ds;
  }
  if(weight>0.)depth=weightedT/weight;
  return vec4(light,transmittance);
}

/**
 * Evaluates and depth-sorts all three spherical cloud altitude bands (low/vertical, mid, high)
 * into premultiplied hazed radiance (rgb) and combined transmittance (a).
 */
vec4 evaluateAllClouds(
  vec3 ro,vec3 rd,float tEnd,vec3 air,float jitter,float stepScale,float cone,
  bool applyHaze,bool orbitalMode,out float sunSeen
){
  sunSeen=1.;
  if(cloudGlobalCover<=.004)return vec4(0,0,0,1);

  bool belowLow=pointAltitudeKm(ro)<cloudBase;
  float tLow=tEnd;
  vec4 lowCol=traceLowClouds(ro,rd,tEnd,jitter,stepScale,cone,orbitalMode,tLow);
  float tMid=-1.;
  vec4 midCol=(belowLow&&lowCol.a<=CLOUD_OPAQUE)?vec4(0,0,0,1):evalMidLayer(ro,rd,tEnd,cone,orbitalMode,tMid);
  float tHigh=-1.,highSun=1.;
  vec4 highCol=(belowLow&&lowCol.a*midCol.a<=CLOUD_OPAQUE)?vec4(0,0,0,1):evalHighLayer(ro,rd,tEnd,cone,orbitalMode,tHigh,highSun);

  float totalTrans=lowCol.a*midCol.a*highCol.a;
  sunSeen=lowCol.a*midCol.a*highSun;
  if(totalTrans>.999)return vec4(0,0,0,1);

  vec4 c0=lowCol,c1=midCol,c2=highCol;
  float d0=lowCol.a<.999?tLow:-1.;
  float d1=midCol.a<.999?tMid:-1.;
  float d2=highCol.a<.999?tHigh:-1.;
  if(d0<d1){vec4 tc=c0;c0=c1;c1=tc;float td=d0;d0=d1;d1=td;}
  if(d1<d2){vec4 tc=c1;c1=c2;c2=tc;float td=d1;d1=d2;d2=td;}
  if(d0<d1){vec4 tc=c0;c0=c1;c1=tc;float td=d0;d0=d1;d1=td;}

  // Composite back-to-front (d0 >= d1 >= d2) and apply aerial perspective once at the opacity-weighted depth.
  vec3 light=vec3(0);
  float wSum=0.,wDepth=0.,remA=1.;
  if(d2>0.&&c2.a<.999){float op=remA*(1.-c2.a);wSum+=op;wDepth+=op*d2;remA*=c2.a;}
  if(d1>0.&&c1.a<.999){float op=remA*(1.-c1.a);wSum+=op;wDepth+=op*d1;remA*=c1.a;}
  if(d0>0.&&c0.a<.999){float op=remA*(1.-c0.a);wSum+=op;wDepth+=op*d0;remA*=c0.a;}

  if(d0>0.&&c0.a<.999)light=light*c0.a+c0.rgb;
  if(d1>0.&&c1.a<.999)light=light*c1.a+c1.rgb;
  if(d2>0.&&c2.a<.999)light=light*c2.a+c2.rgb;

  vec4 combined=vec4(light,totalTrans);
  if(!applyHaze||wSum<=1e-4)return combined;
  return vec4(hazedVolume(combined,ro,rd,wDepth/wSum,air),totalTrans);
}

/**
 * Water-reflection cloud helper preserving traceClouds signature so water.ts stays untouched
 * while still reflecting all three cloud bands accurately.
 */
vec4 traceClouds(vec3 ro,vec3 rd,float tEnd,float jitter,float stepScale,float cone,out float depth){
  float tLow=tEnd;
  vec4 low=traceLowClouds(ro,rd,tEnd,jitter,stepScale,cone,false,tLow);
  float reflCone=max(cone*2.5,.012);
  float tMid=-1.;
  vec4 mid=low.a<=.08?vec4(0,0,0,1):evalMidLayer(ro,rd,tEnd,reflCone,false,tMid);
  float tHigh=-1.,highSun=1.;
  vec4 high=low.a*mid.a<=.08?vec4(0,0,0,1):evalHighLayer(ro,rd,tEnd,reflCone,false,tHigh,highSun);
  vec3 rgb=low.rgb+low.a*(mid.rgb+mid.a*high.rgb);
  float a=low.a*mid.a*high.a;
  float wLow=1.-low.a,wMid=low.a*(1.-mid.a),wHigh=low.a*mid.a*(1.-high.a);
  float wSum=wLow+wMid+wHigh;
  depth=wSum>1e-4?(wLow*tLow+wMid*max(tMid,0.)+wHigh*max(tHigh,0.))/wSum:tEnd;
  return vec4(rgb,a);
}

// ---------------------------------------------------------------- fog
/*
 * Fog is a cloud touching the surface. Cold, damp air fills the low ground up to an inversion: over water it starts
 * at the water surface, on land at the ground, and its top lies about Fog top above the water, or above the valley
 * floor where no water lies below. Slopes and peaks rise out of it. The weather shapes it (fogWeather): the sun burns
 * it from the top and off the land first, wind breaks it into streaks and pushes it up the walls it blows against,
 * cold air raises steam off the water, and a calm clear night pools it in every hollow.
 */

/** Height (km) of a point above sea level on the curved Earth; the march works in the camera's flat frame. */
float fogAltitude(vec3 p){return p.y+earthDrop(length(p.xz));}

/** Floor (km) that the cold air pools on: the water, or the valley floor; on a calm clear night each hollow's floor. */
float fogBase(vec2 xz){
  vec2 floors=textureLod(valleyFloorTex,xz/tileSize,0.).rg;
  return max(waterLevel,mix(floors.x,floors.y,fogWeather.w));
}

/**
 * Depth (km) of the soft top, over which density fades to nothing: fixed, so that Fog top moves the top without
 * changing the density under it; deeper and more ragged where the sun burns it, and never most of a thin layer.
 */
float fogSoftTop(){return min(FOG_SOFT_KM*mix(1.,FOG_SOFT_BURNT_GAIN,fogWeather.x),fogHeight*FOG_SOFT_MAX_SHARE);}

/** Highest the fog top can rise over its floor (km), set once per ray by traceFog from fogReachInWeather. */
float fogReach;

/** The highest lump in the most sheltered valley, on a windward wall, with a billow on top. */
float fogReachInWeather(){
  float rise=FOG_TOP_HIGH*FOG_SHELTER_GAIN+fogWeather.y*(1.-.5*fogWeather.x)*FOG_UPSLOPE;
  return fogHeight*rise+FOG_BILLOW_LIFT*fogSoftTop();
}

/** Highest the fog can reach over a plan point (km): where a ray stays above it, it meets no fog. */
float fogCeiling(vec2 xz){return max(fogBase(xz)+fogReach,waterLevel+FOG_STEAM_KM*3.);}

/** Contrast about the middle of a noise value: the noise's narrow bell gives too little swing for tops and gaps. */
float fogContrast(float n){return sat((n-.5)*2.4+.5);}

/** The fog over one plan point. */
struct FogColumn{
  float ground;
  float top;
  float land;
  float shelter;
  float lumps;
};

/** A plan point drifted with the wind, for the fog's noise. */
vec2 fogDrift(vec2 xz){return xz+cloudShift*FOG_DRIFT;}

/**
 * The fog over a plan point above its floor (base, km): the surface under it (ground or water, km), the fog top
 * (km), how much it is land and not water or shore (0..1), how sheltered it is (0..1), and the plan noise of the top.
 * The top is uneven: lumps, thicker in sheltered valleys, lower where the sun and the wind work on it, and higher on
 * walls that face the wind.
 */
FogColumn fogColumn(vec2 xz,float base,float footprint){
  FogColumn c;
  vec2 uv=xz/tileSize,q=fogDrift(xz);
  float burn=fogWeather.x,wind=fogWeather.y;
  c.ground=max(baseHeight(xz),waterLevel);
  c.land=smoothstep(0.,FOG_SHORE_KM,c.ground-waterLevel);
  // The valley's sides, a few km wide: how high they stand tells the shelter, and their slope the upslope flow.
  float sides=textureLod(heightTex,uv,FOG_TERRAIN_MIP).r;
  c.shelter=smoothstep(0.,FOG_SHELTER_KM,sides-base);
  vec4 bank=planarNoise(q,FOG_BANK_KM,.63,footprint);
  c.lumps=fogContrast(bank.g*.6+bank.b*.4);
  float rise=mix(FOG_TOP_LOW,FOG_TOP_HIGH,c.lumps)*mix(.8,FOG_SHELTER_GAIN,c.shelter);
  rise*=1.-burn*(.2+.3*c.land);
  rise*=1.-.25*wind*(1.-c.shelter);
  // Light air barely lifts the fog: the slope is read only from a breeze up, and its effect fades in from there.
  float upslope=wind*(1.-.5*burn)*smoothstep(FOG_UPSLOPE_FROM,FOG_UPSLOPE_FULL,wind);
  if(upslope>0.){
    float e=FOG_SLOPE_KM/tileSize;
    vec2 grade=vec2(textureLod(heightTex,uv+vec2(e,0.),FOG_TERRAIN_MIP).r-sides,textureLod(heightTex,uv+vec2(0.,e),FOG_TERRAIN_MIP).r-sides)/FOG_SLOPE_KM;
    rise+=upslope*FOG_UPSLOPE*smoothstep(0.,.35,dot(grade,fogWind));
  }
  c.top=base+fogHeight*rise;
  return c;
}

/**
 * Fog at a point: density (x, 1 = the densest the Fog setting gives), height in the fog (y: 0 at the surface,
 * 1 at the top) and the depth of fog above the point (z, km), which the sun crosses to reach it.
 * Density is a smooth function of the height above the surface and below an uneven, billowing top:
 * no veils at fixed heights, no flat ceiling, so no bands or straight cut lines on slopes.
 */
vec3 fogDensity(vec3 p,float footprint){
  float y=fogAltitude(p);
  float base=fogBase(p.xz);
  bool steaming=fogWeather.z>0.&&y<waterLevel+FOG_STEAM_KM*3.;
  if(y>base+fogReach&&!steaming)return vec3(0);
  vec2 q=fogDrift(p.xz);
  FogColumn c=fogColumn(p.xz,base,footprint);
  float above=max(y-c.ground,0.);
  float soft=fogSoftTop();
  float below=c.top-y;
  float d=0.;
  if(below>-soft){
    // Billows in all three directions make the top soft and uneven, and keep the inside from being one even cream.
    vec4 billow=ditheredNoise(vec3(q.x,y,q.y),FOG_BILLOW_KM,footprint);
    below+=(billow.g-.5)*soft*FOG_BILLOW_LIFT*2.;
    d=smoothstep(0.,soft,below);
    // Densest near the surface and thinner above it, on a fixed scale: Fog top moves the top, not the density.
    d*=mix(FOG_DECAY_FLOOR,1.,exp(-above/FOG_DECAY_KM));
    d*=mix(.7,1.15,billow.r);
  }
  if(d>0.){
    float wind=fogWeather.y;
    // Gaps: still nights close the fog up and sheltered valleys keep it; wind tears it into streaks along itself,
    // and the sun opens it over the land first.
    vec2 across=vec2(-fogWind.y,fogWind.x);
    vec2 streak=vec2(dot(q,fogWind)*mix(1.,FOG_STREAK_STRETCH,wind),dot(q,across));
    float field=fogContrast(planarNoise(streak,FOG_GAP_KM,.27,footprint).g*.7+c.lumps*.3);
    float cover=FOG_COVER+.3*fogWeather.w+.15*c.shelter-.45*wind-.35*fogWeather.x*c.land;
    d*=smoothstep(-.25,.25,field-(1.-cover));
    d*=1.-FOG_LAND_BURN*fogWeather.x*c.land;
  }
  // Steam: where cold air lies over warmer water, wisps rise off the surface in thin columns.
  if(steaming&&c.land<1.){
    float rise=y-waterLevel;
    vec4 wisp=ditheredNoise(vec3(q.x,(rise-fogPhase*FOG_STEAM_RISE)*.35,q.y),FOG_STEAM_WISP_KM,footprint);
    d+=fogWeather.z*(1.-c.land)*exp(-max(rise,0.)/FOG_STEAM_KM)*smoothstep(.45,.75,wisp.g)*FOG_STEAM_DENSITY;
  }
  // Breathing: patches swell and thin in turn over tens of seconds, each at its own phase.
  d*=1.+FOG_BREATH*sin(fogPhase+c.lumps*6.2832);
  return vec3(d,sat(above/max(c.top-c.ground,soft)),max(c.top-y,0.));
}

/**
 * Share of the sun that reaches a point of the fog (its height above sea level in y): ridges shade it, which cuts shafts and shadows into the banks.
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
 * glows toward the sun, over pale skylight that is bluer in shade. Its top sees more sky than its floor.
 */
vec3 fogLight(vec3 rd,vec3 air,float sunVis,float u){
  float mu=dot(rd,sunDir);
  vec3 beam=sunColor*sunVis*(.1+.15*hg(mu,.7)+.04*hg(mu,-.25));
  vec3 grey=vec3(dot(air,vec3(.2126,.7152,.0722)));
  vec3 ambient=mix(grey,air,.55)*.5+skyLight*.25+bounce*.25;
  return (beam+ambient*(.55+.45*u))*FOG_LIGHT_SCALE;
}

float cloudShadow(vec3 p);

/** Extinction (per km) at density 1: the Fog setting is how thick the fog is, which is how far one sees in it. */
float fogExtinction(){return FOG_EXTINCTION*fog*(FOG_LINEAR_SHARE+(1.-FOG_LINEAR_SHARE)*fog);}

/**
 * Fog in front of the eye up to tEnd: light (premultiplied) and transmittance, and its mean depth (km).
 * Scouts first find the stretches of the ray that lie under the fog ceiling (the crossings are interpolated
 * between them), and the steps go into those stretches only, so thin fog far away still gets its samples.
 * The scouts move with every sample, so a thin layer that falls between them in one sample is found in the next.
 * Steps grow with the square of the distance into the fog, so near wisps keep their shape and far banks are met.
 */
vec4 traceFog(vec3 ro,vec3 rd,float tEnd,vec3 air,out float depth){
  depth=tEnd;
  if(fog<=0.)return vec4(0,0,0,1);
  fogReach=fogReachInWeather();
  float tMax=min(tEnd,FOG_FAR);
  float scoutShift=fract(lightJitter*5.17+.61);
  float spanStart[FOG_SCOUTS+1],spanLength[FOG_SCOUTS+1];
  float inside=0.,tBefore=0.,gapBefore=0.;
  for(int i=0;i<=FOG_SCOUTS+1;i++){
    float u=i==0?0.:i>FOG_SCOUTS?1.:(float(i-1)+scoutShift)/float(FOG_SCOUTS);
    float t=tMax*u*u;
    vec3 p=ro+rd*t;
    float gap=fogAltitude(p)-fogCeiling(p.xz);
    if(i>0){
      // The part of this span under the ceiling, widened a little: the ceiling is not straight between scouts.
      float lo=tBefore,hi=t;
      bool clear=gap>=0.&&gapBefore>=0.;
      if(!clear&&(gapBefore<0.)!=(gap<0.)){
        float crossing=mix(tBefore,t,gapBefore/(gapBefore-gap));
        if(gapBefore<0.)hi=crossing;else lo=crossing;
      }
      float pad=(t-tBefore)*FOG_SCOUT_PAD;
      lo=max(tBefore,lo-pad);hi=clear?lo:min(t,hi+pad);
      spanStart[i-1]=lo;spanLength[i-1]=hi-lo;
      inside+=hi-lo;
    }
    tBefore=t;gapBefore=gap;
  }
  if(inside<=0.)return vec4(0,0,0,1);
  float start=fract(lightJitter*7.13+.29);
  float extinction=fogExtinction();
  float transmittance=1.,weight=0.,weightedT=0.;
  vec3 gathered=vec3(0);
  vec3 fogAir=mix(air,fogHorizonAir(rd),.7);
  float cloudShade=-1.;
  int span=0;
  float spanEnd=spanLength[0];
  // Fewer steps while the camera moves: the picture is rough anyway, and the fog is a costly layer.
  int steps=quality==0?FOG_STEPS_MOTION:FOG_STEPS;
  for(int i=0;i<FOG_STEPS;i++){
    if(i>=steps)break;
    float u=(float(i)+start)/float(steps);
    // Distance into the fog stretches, then the span it falls in and the distance along the ray.
    float s=inside*u*u;
    while(s>spanEnd&&span<FOG_SCOUTS){span++;spanEnd+=spanLength[span];}
    float t=spanStart[span]+spanLength[span]-(spanEnd-s);
    float ds=inside*2.*u/float(steps);
    vec3 p=ro+rd*t;
    // One sample stands for the whole step, so detail finer than the step is filtered out, not sampled.
    vec3 fogHere=fogDensity(p,max(t*pixelAngle,ds*FOG_STEP_FILTER));
    float d=fogHere.x;
    if(d<=.001)continue;
    float sigma=d*extinction;
    float stepT=exp(-sigma*ds);
    float absorbed=transmittance*(1.-stepT);
    float beam=0.;
    if(d>.02){
      // Cloud shade varies over kilometres, so it is read once per ray, at the first lit point of the fog.
      if(cloudShade<0.)cloudShade=mix(FOG_CLOUD_SHADE,1.,cloudShadow(p));
      // The sun reaches the point through the fog above it: the fog is bright at its top and dim deep down.
      float sunPath=min(fogHere.z/max(sunDir.y,FOG_SUN_SLANT_MIN),FOG_SUN_PATH_MAX_KM);
      beam=fogSunlight(vec3(p.x,fogAltitude(p),p.z))*exp(-sunPath*sigma*FOG_SELF_SHADE)*cloudShade;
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
 * Skylight on a surface: under thick overcast decks the sky desaturates and dims realistically
 * (never brightening the terrain above clear sky).
 */
vec3 overcastSky(float cover){
  float overcast=max(cloudSunDiffusion,smoothstep(.55,.95,cloudGlobalCover)*cloudAmbientCut*1.4);
  float veil=sat(max(.22*(1.-cover),overcast*.85));
  vec3 lit=mix(skyLight,skyLight*.55+horizon*.55,veil);
  float lumLit=dot(lit,vec3(.2126,.7152,.0722)),lumSky=dot(skyLight,vec3(.2126,.7152,.0722));
  lit*=min(1.,1.15*lumSky/max(lumLit,1e-4));
  return mix(lit,vec3(dot(lit,vec3(.2126,.7152,.0722))),.68*veil)*(1.-cloudAmbientCut);
}

/**
 * Direct sun shadow from terrain or trees. Under diffusing sheets (As, St, Ns), shadows lose their crisp edge.
 */
float sunShadow(float shadow){return mix(shadow,1.,cloudSunDiffusion);}

/**
 * Density the sun's beam meets at a point inside the low/vertical cloud volume: uses the exact same
 * cloudBody as primary rays so every cloud casts a matching shadow directly onto terrain and water.
 */
float cloudShadowDensity(vec3 p,float altKm,float fp,OrbitalWeather ow){
  vec3 ecefHere=pointEcef(p);
  LowBodySample body=cloudBody(p,ecefHere,altKm,fp,ow);
  if(body.density<=0.)return 0.;
  float billowKeep=1.-smoothstep(CLOUD_BILLOW_FADE_NEAR,CLOUD_BILLOW_FADE_FAR,fp);
  float eroded=body.density;
  if(billowKeep>.02&&body.rough>.12){
    float scl=body.detailScale;
    vec3 bCoord=CLOUD_ROT3*sphereCloudCoord(normalize(ecefHere+ow.swirlOffset),altKm-body.h*.24+cloudEvolve*2.4,CLOUD_BILLOW_KM*scl);
    vec4 b=textureLod(noiseTex,bCoord,log2(max(fp*VOLUME_TEXELS/(CLOUD_BILLOW_KM*scl),1.)));
    float billow=b.g*.625+b.b*.25+b.a*.125;
    float edge=1.-smoothstep(0.,.6,body.density);
    eroded-=CLOUD_EDGE_ERODE*edge*sat((.62-billow)*2.4)*body.rough*billowKeep;
  }
  return sat(remap(eroded,.12,.88,0.,1.))*body.extScale;
}

/**
 * Share of the sun's beam the three cloud bands let through to world point p (1 = sunlit, ~0.06 = deep storm shade).
 */
float cloudShadow(vec3 p){
  if(cloudGlobalCover<=.004)return 1.;
  vec3 u=normalize(p-EARTH_CENTER);
  float sunElev=mix(sunDir.y,dot(u,sunDir),smoothstep(18.,80.,cameraAltitudeKm));
  if(sunElev<=.01)return 1.;

  float vis=highLayerShadow(p)*midLayerShadow(p);
  if(cloudTop<=cloudBase+.01)return vis;
  float pAlt=pointAltitudeKm(p);
  if(pAlt>=cloudTop)return vis;

  float thick=max(cloudTop-cloudBase,.25);
  float tRef=max(cloudBase+thick*.35-pAlt,0.)/max(sunElev,.14);
  OrbitalWeather ow=sampleOrbitalWeather(pointEcef(p+sunDir*tRef));

  float fp=max(CLOUD_SHADOW_FOOTPRINT_KM,cameraAltitudeKm*.012);
  bool fastOrbit=cameraAltitudeKm>25.;
  float d=0.;
  for(int i=0;i<2;i++){
    float frac=i==0?.24:.64;
    float targetAlt=cloudBase+thick*frac;
    float t=(targetAlt-pAlt)/max(sunElev,.12);
    if(t>0.)d+=cloudShadowDensity(p+sunDir*t,targetAlt,fp,ow);
  }
  return vis*mix(fastOrbit?.28:.06,1.,exp(-d*3.4));
}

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

/**
 * Where flowers grow (0..1): sunny meadow patches, damp hollows and field margins shaped by light and moisture.
 * Suppressed inside dense woods; the Flowers slider scales density and variety, never stain size.
 */
float flowerDrift(vec2 xz,float fp,vec4 broad,float ground,float drainage,float woods){
  if(flowers<=0.)return 0.;
  float openLight=1.-smoothstep(.22,.62,woods);
  float lowland=1.-smoothstep(treeLine-.1,treeLine+.1,ground);
  float moistPref=.45+.55*smoothstep(.08,.52,drainage+.25*broad.b);
  float colony=smoothstep(.42,.70,detailNoise(xz,.032,.51,fp).g);
  float clumps=smoothstep(.38,.68,detailNoise(xz,.009,.53,fp).b);
  float density=1.-exp(-flowers*.85);
  return sat(density*openLight*lowland*moistPref*(.18+.82*colony)*(.35+.65*clumps));
}

/**
 * Share of the ground under blossom: plant-scale heads and tiny clusters up close.
 * Beyond plant resolution the share falls to a subtle natural meadow mean (~2.5%), never painted colour stains.
 */
float flowerCover(vec2 xz,float fp,vec4 broad,float ground,float drainage,float woods){
  float drift=flowerDrift(xz,fp,broad,ground,drainage,woods);
  if(drift<=0.)return 0.;
  float heads=smoothstep(.54,.68,detailNoise(xz,.0013,.55,fp).a);
  float cluster=smoothstep(.44,.66,detailNoise(xz,.0055,.49,fp).g);
  float resolved=1.-smoothstep(.000018,.00009,fp);
  float nearBlossom=heads*(.45+.55*cluster)*min(flowers,1.8)*.58;
  float farMean=.022*min(flowers,1.6);
  return sat(drift*mix(farMean,nearBlossom,resolved));
}

/** Natural wildflower palette at plant-colony scale: mostly meadow white daisies and buttercup gold, muted rose-clover and rare blue accents. */
vec3 petalField(vec2 xz,float fp,vec4 fine){
  vec4 mixN=detailNoise(xz,.0085,.71,fp);
  vec4 micro=detailNoise(xz,.0022,.39,fp);
  float pick=fract(mixN.r*.75+micro.g*.45+fine.a*.25);
  float variety=smoothstep(.25,1.4,flowers);
  vec3 petal=mix(FLOWER_WHITE,FLOWER_GOLD,smoothstep(.42,.62,pick));
  float clover=smoothstep(.76-.10*variety,.86-.06*variety,mixN.b)*smoothstep(.45,.75,micro.r);
  petal=mix(petal,FLOWER_CLOVER,clover*.65);
  float blue=smoothstep(.88-.05*variety,.95-.03*variety,micro.a)*variety;
  return mix(petal,FLOWER_BLUE,blue*.55);
}

/**
 * Meadow structure at three scales, all from fields that already exist: patches of lush and
 * dry turf some tens of metres across (hollows hold the green), tussocks a few metres across with
 * bare soil between them (the same noise that raises them in microRelief), and the blades.
 */
struct Sward{float green;float density;float tall;float tone;float lit;};

Sward swardField(vec2 xz,float fp,float drainage,vec4 broad){
  float pasture=detailNoise(xz,2.4,.19,fp).g;
  float blotch=detailNoise(xz,.14,.05,fp).g;
  float tufts=detailNoise(xz,.012,.27,fp).g;
  float tussock=detailNoise(xz,.0065,.43,fp).g;
  // Greenery saturates gently so natural dry rises and moisture gradients always survive.
  float lush=1.-exp(-greenery*.72);
  Sward sw;
  float far=smoothstep(.00004,.0006,fp);
  sw.green=sat(.28+lush*.46+(broad.g*.5+pasture*.5-.48)*1.5*(1.-.3*far)+(blotch-.48)*1.4*(1.-.5*far)+drainage*.52*(1.-.3*far)+(tufts-.48)*.95*(1.-.85*far));
  float clump=smoothstep(.12,.38,tussock*.6+(tufts-.48)*.85+(blotch-.48)*.75+.2);
  sw.density=.62+.38*sat(clump*(.7+.3*sw.green)+.3*sw.green);
  sw.density=mix(.88,sw.density,1.-smoothstep(.00006,.00035,fp));
  sw.tall=(.5+.85*smoothstep(.36,.68,tussock))*(.75+.5*sw.green);
  sw.tone=mix(tufts,.48,far);
  float crowns=detailNoise(xz,.0023,.53,fp).g*.62+detailNoise(xz,.00373,.57,fp).g*.38;
  float resolved=1.-smoothstep(.000015,.00012,fp);
  float crown=smoothstep(.26,.64,crowns);
  float knoll=1.-smoothstep(.05,.5,drainage);
  sw.density*=mix(1.,.70+.38*crown,resolved);
  sw.green=sat(sw.green-(crowns-.5)*.32*resolved-knoll*.18*resolved);
  sw.tone=mix(sw.tone,.32+.52*crowns,resolved*.72);
  sw.tall*=mix(1.,.5+.9*crown,resolved);
  sw.lit=mix(.5,crown,resolved);
  return sw;
}

/** Physically balanced natural turf colour: olive-meadow lush, warm straw dry, upland olive; never neon. */
vec3 swardColour(float green,float alpine,float tone){
  vec3 lush=vec3(.062,.084,.036),dry=vec3(.145,.128,.072),high=vec3(.096,.090,.054);
  return mix(mix(dry,lush,green),high,alpine)*(.76+.48*tone);
}

const vec3 SOIL=vec3(.088,.072,.050);

/** Mean colour of the sward: turf over bare soil between the tussocks. */
vec3 swardAlbedo(Sward sw,float alpine,vec4 fine,vec4 broad){
  vec3 turf=swardColour(sw.green,alpine,sw.tone)*(.86+.28*fine.g*broad.a);
  return mix(SOIL,turf,smoothstep(.08,.5,sw.density));
}

vec3 grassAlbedo(Sward sw,vec2 xz,float fp,float ground,float drainage,float woods,float alpine,vec4 broad,vec4 fine){
  vec3 grass=swardAlbedo(sw,alpine,fine,broad);
  return mix(grass,petalField(xz,fp,fine),flowerCover(xz,fp,broad,ground,drainage,woods));
}

/**
 * Lowland countryside land-cover mosaic: crops, ripening grain, plowed fallow loam, hay meadows,
 * grazed pasture, riparian sedge along drainage lines, rural tracks, and hedgerow verges.
 * Returns rgb albedo and alpha = grass-blade allowance (0 on bare fallow/roads, 1 on turf/crops).
 */
vec4 lowlandLandCover(FieldParcel parcel,Sward sw,vec2 xz,float fp,float ground,float drainage,float convex,float woods,float alpine,vec4 broad,vec4 fine){
  vec3 wildGrass=grassAlbedo(sw,xz,fp,ground,drainage,woods,alpine,broad,fine);
  if(parcel.suitability<=.005)return vec4(wildGrass,1.);

  // Moisture, soil fertility, and subtle micro-variation inside every parcel so no field is a flat polygon.
  float wet=sat(drainage*1.35-convex*.65);
  float dryRise=sat(convex*1.25-drainage*.6);
  float interior=detailNoise(xz,.18,.31,fp).g*.6+fine.g*.4;
  float greenScale=sat(greenery*.62);

  // Fine-scale plow/crop row grain (~2.2 m spacing) strictly at close range so grass slopes never show contour moire.
  float rowResolve=1.-smoothstep(.000018,.00011,fp);
  float swath=sin(parcel.furrowCoord*TAU*420.+interior*.4)*.5+.5;
  float rowMod=mix(1.,.88+.24*swath,rowResolve*.75);

  // Choose land-use class per parcel (rich countryside mosaic modulated by district character and Greenery slider).
  float role=fract(parcel.id.x+parcel.districtMix*.25);
  float fallowCut=mix(.24,.12,greenScale);
  float grainCut=fallowCut+mix(.36,.24,greenScale);
  float hayCut=grainCut+.20;
  float cropCut=hayCut+.18;

  vec3 fieldCol;
  float blades=1.;
  float flowerBoost=1.;

  if(role<fallowCut){
    // Plowed / fallow loam soil: warm earthy brown-ochre (stays rich brown even under cool blue cloud shadows).
    vec3 dryLoam=vec3(.168,.120,.068);
    vec3 dampLoam=vec3(.088,.064,.038);
    fieldCol=mix(dryLoam,dampLoam,sat(wet*.85+parcel.id.y*.28))*(.84+.32*interior)*rowMod;
    blades=0.;
    flowerBoost=0.;
  }else if(role<grainCut){
    // Ripening cereal / harvested wheat & hay stubble: warm golden-ochre and dry straw contrasting with green pastures.
    vec3 ripeWheat=vec3(.232,.186,.082);
    vec3 paleStubble=vec3(.174,.156,.074);
    fieldCol=mix(paleStubble,ripeWheat,sat(parcel.id.y*.85+dryRise*.35-.20*greenScale))*(.88+.24*interior)*rowMod;
    blades=.72;
    flowerBoost=.12;
  }else if(role<hayCut){
    // Hay meadow / clover: sunlit yellow-olive meadow with moisture hollows and plant-scale wildflowers.
    vec3 hay=mix(vec3(.098,.116,.050),vec3(.136,.136,.064),parcel.id.y);
    fieldCol=mix(hay,vec3(.062,.086,.038),wet*.58)*(.86+.28*interior);
    blades=1.;
    flowerBoost=1.45;
  }else if(role<cropCut){
    // Young green crop (winter wheat / rye / clover): deeper muted blue-olive green.
    vec3 youngCrop=mix(vec3(.044,.072,.034),vec3(.062,.088,.040),parcel.id.y);
    fieldCol=mix(youngCrop,vec3(.084,.094,.048),dryRise*.45)*(.88+.24*interior)*rowMod;
    blades=.9;
    flowerBoost=.18;
  }else{
    // Grazed pasture: natural mottled sward following hollows and dry rises.
    vec3 pasture=swardAlbedo(sw,alpine,fine,broad);
    fieldCol=mix(pasture,pasture*vec3(1.12,1.05,.90),dryRise*.52);
    blades=1.;
    flowerBoost=.95;
  }

  // Natural field-margin grass verge and wildflower border along edges.
  float verge=1.-smoothstep(.003,.011,parcel.edgeKm);
  vec3 vergeCol=mix(vec3(.078,.094,.044),vec3(.112,.108,.058),dryRise)*(.85+.3*fine.g);
  fieldCol=mix(fieldCol,vergeCol,verge*.75);
  blades=mix(blades,1.,verge);
  flowerBoost=mix(flowerBoost,1.5,verge*.8);

  // Wet riparian meadow / sedge corridor along real drainage lines and stream hollows.
  vec3 sedgeCol=mix(vec3(.048,.070,.032),vec3(.068,.082,.038),interior);
  fieldCol=mix(fieldCol,sedgeCol,parcel.riparian*.78);
  blades=mix(blades,1.,parcel.riparian);
  flowerBoost=mix(flowerBoost,1.15,parcel.riparian*.6);

  // Plant-scale wildflowers in meadows, pastures, and sunny verges (never on fallow earth).
  if(flowerBoost>.05){
    float fCov=flowerCover(xz,fp,broad,ground,drainage,woods)*flowerBoost;
    fieldCol=mix(fieldCol,petalField(xz,fp,fine),sat(fCov));
  }

  // Rural gravel / earth farm track along selected district boundaries (breaks across wet draws).
  float track=(1.-smoothstep(.0016,.0038,parcel.roadKm))*(1.-parcel.riparian*.85)*(1.-smoothstep(.3,.7,woods));
  vec3 gravelTrack=mix(vec3(.155,.142,.118),vec3(.118,.108,.088),fine.g)*(.88+.24*interior);
  fieldCol=mix(fieldCol,gravelTrack,track*.88);
  blades*=1.-track*.95;

  // Hedgerow ground base: darker scrub shadow and leaf litter under field-edge bushes and tree lines.
  vec3 hedgeBase=vec3(.036,.050,.024)*(.8+.4*fine.g);
  fieldCol=mix(fieldCol,hedgeBase,parcel.hedge*.55*sat(forest*1.2));

  vec3 blended=mix(wildGrass,fieldCol,parcel.suitability);
  float blendedBlades=mix(1.,blades,parcel.suitability);
  return vec4(blended,blendedBlades);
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
  // Gentle plains still have wet hollows, dry rises and subtle micro-undulations; hills amplify them.
  float hilly=1.-smoothstep(.9,.985,upness);
  float noisy=.38+.62*hilly;
  Hillside h;
  h.lush=(hollow-rib*.9)*.34+((broadPatch.g-.47)*.75+(pocket.g-.47)*.40*resolvedPockets)*noisy;
  h.rock=sat(rib*.8+((broadPatch.b-.5)*.9+(pocket.g-.5)*.7*resolvedPockets)*(.2+.8*hilly)-.25);
  h.cavity=(pocket.g-.47)*resolvedPockets*(.25+.75*hilly);
  h.slope=vec2(0);
  if(relief){
    h.slope=(reliefSlope(xz,.45,.53,fp,.09)+reliefSlope(xz,.11,.59,fp,.065)+reliefSlope(xz,.028,.69,fp,.045))*(.34+.66*hilly);
    // Gullies and ribs that the 23 m texels cannot hold: ridged noise stretched along the fall line.
    // Skip completely on gentle plains where steep is zero.
    float steep=sat((1.-upness)*5.)*(1.-sat((1.-upness-.55)*4.));
    float tile=.085;
    float gullyRes=resolvedAt(fp,tile);
    if(steep>.01&&gullyRes>.01){
      vec2 across=vec2(-fall.y,fall.x);
      float e=max(tile/VOLUME_TEXELS*1.5,fp*.7);
      vec2 g=vec2(dot(xz,across),dot(xz,fall)*.22);
      float g0=1.-abs(detailNoise(g,tile,.73,fp).g*2.-1.);
      float ga=1.-abs(detailNoise(g+vec2(e,0),tile,.73,fp).g*2.-1.);
      float gl=1.-abs(detailNoise(g+vec2(0,e),tile,.73,fp).g*2.-1.);
      vec2 d=vec2(ga-g0,gl-g0)/e*tile*.07;
      h.slope+=(across*d.x+fall*d.y*.22)*steep*gullyRes;
      h.cavity-=(g0-.5)*steep*.5*gullyRes;
    }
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
  float cFade=detailed?canopyFade(footprintDistance):0.;
  // Same inputs as the march, so crowns are shaded where they were hit.
  float woods=forestDensity(xz,ground,baked.y);
  vec3 crown=cFade>0.?treeCanopy(vec3(xz.x,ground,xz.y),woods):vec3(0);
  float canopy=crown.x*cFade;
  vec3 n=fade>0.?terrainNormal(xz,footprintDistance,nBase,ground):nBase;
  vec4 broad=detailNoise(xz,1.9,.43,fp);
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
  float humid=1.-smoothstep(.3,.78,aridity);
  float grassCover=smoothstep(.68,.8,hold)*smoothstep(0.,.003,rel)*sat(humid+wetland*.75);
  // Scree collects in hollows below steep faces, and as a ragged apron where the face gives way to turf.
  float hollow=sat(-convex*1.5+(fine.r-.5)*.4);
  float apron=smoothstep(.5,.6,hold)*(1.-smoothstep(.66,.78,hold));
  float scree=max(smoothstep(.55,.72,nBase.y)*(1.-smoothstep(.86,.95,nBase.y))*smoothstep(.1,.5,hollow)*(1.-grassCover),
    apron*smoothstep(.35,.7,fine.g*.7+(fine.a-.5)*.4+.35)*.55)*(1.-duneStrength*.9);
  // The beach wanders: wider in coves, pinched off at points, its edge ragged at the scale of a few strides.
  float shoreWide=detailNoise(xz,.07,.61,fp).g-.48,shoreFine=detailNoise(xz,.012,.35,fp).b-.48;
  float beachEdge=clamp(.0013+shoreWide*.008,.001,.0024);
  // Steep banks get a strip of gravel too, only narrower.
  float sand=(1.-smoothstep(beachEdge*.5,beachEdge,shoreRel+shoreFine*.0009))*smoothstep(.45,.82,nBase.y);
  float shoreWet=1.-smoothstep(.0001,.0016+shoreFine*.0008,shoreRel);
  // Snow lingers in gullies and hollows; wind strips the ridges.
  float snowCover=smoothstep(snowLine-.12,snowLine+.12,ground+(broad.r-.6)*.35-convex*.1+drainage*.12)
    *smoothstep(.4,.66,n.y)*snow;

  // Boulders sit embedded in the ground with a soil/scree collar around their base, never on flat lawns.
  float near=fade>0.?nearFade(footprintDistance):0.;
  vec2 stone=near>0.?boulderField(xz,boulderDensity(xz,ground,baked.y)):vec2(0);
  float boulder=smoothstep(.00008,.00024,stone.x)*near*(1.-duneStrength*.95);
  float boulderCollar=smoothstep(.00001,.00014,stone.x)*(1.-boulder)*near*(1.-duneStrength*.95);
  grassCover*=1.-boulder;
  scree*=1.-boulder;

  float sandMantle=aridity>.05?sat(smoothstep(.62,.92,nBase.y)*aridity+duneStrength*.95):0.;
  float rockiness=max((1.-grassCover*.8)*(1.-snowCover*.6)*(1.-sand),boulder)*(1.-sandMantle*.78);
  vec3 surfaceNormal=n;
  vec4 bump=rockBump(p,n,fp);
  n=normalize(mix(n,bump.xyz,rockiness));
  vec2 beds=rockBeds(xz,ground,fp);
  vec3 rock=rockAlbedo(p,fp,drainage,beds)*sat(1.+bump.w*1.4);
  // The riser of each bed is shaded by the overhang of the one above.
  rock*=mix(.72,1.,smoothstep(0.,.25,beds.x));
  rock=mix(rock,rock*(.75+.5*stone.y),boulder);
  if(detailed)rock=weatheredRock(rock,p,n,drainage);
  // Arid deserts warm exposed strata and mantle gentle slopes with wind-rippled desert sand.
  if(aridity>.05){
    float ripple=detailNoise(xz*vec2(1.,3.5),.018,.53,fp).g;
    vec3 duneCol=desertSand*(.86+.26*fine.g+.10*(ripple-.5));
    // Sedimentary red-rock banding in canyons (Grand Canyon) contrasts warm ochre and terracotta layers.
    float bandTone=.82+.34*sin(ground*48.+beds.y*4.);
    vec3 canyonRock=mix(rock,desertSand*bandTone*.92,aridity*.72);
    rock=mix(canyonRock,duneCol,sandMantle);
  }
  vec3 gravel=SCREE*rockTint*(.8+.4*fine.g)*(.75+.5*solidNoise(p,.003,fp).g);
  // Talus under a face is weathered and lichened, darker than fresh gravel.
  gravel*=mix(1.,.5,apron);

  vec3 albedo=mix(rock,gravel,scree);
  float alpine=smoothstep(treeLine-.05,treeLine+.3,ground);
  Sward sward=swardField(xz,fp,drainage,broad);
  sward.green=sat(sward.green+hill.lush);
  FieldParcel parcel=sampleFieldParcel(xz,ground,nBase.y,drainage,fp);
  vec4 landSurf=lowlandLandCover(parcel,sward,xz,fp,ground,drainage,convex,woods,alpine,broad,fine);
  vec3 grass=landSurf.rgb;
  // Blend earthy soil and tufted moss around the foot of geological boulders so they sit embedded in the ground.
  if(boulderCollar>.01){
    grass=mix(grass,mix(SOIL,vec3(.052,.064,.034),fine.g*.5),boulderCollar*.82);
  }
  ao*=mix(1.,(.65+.35*sward.density)*(1.+hill.cavity*.55),grassCover);
  // Contact shadow: the ground a plant stands on is dark right under it, the soft hit of its sun shadow aside.
  if(isPlantSurface(plants.hit))ao*=1.-.6*(1.-smoothstep(0.,.0035,plants.hit.x));
  float swardShade=1.;
  // Close up, the sward is a layer of blades over dark soil; under trees the same slice march renders
  // patchy shade-tolerant forest understory (fern fronds and bilberry tufts) over needle duff, with zero new march loops.
  float understorey=sat(woods*1.6);
  vec3 floorCol=forestFloor(xz,fp,fine,woods);
  float closeRange=near*(1.-smoothstep(GRASS_NEAR*.5,GRASS_NEAR,footprintDistance))*step(.05,grassCover);
  float filteredLight=smoothstep(.15,.42,understorey)*(1.-smoothstep(.74,1.04,woods));
  float fernPatch=closeRange>0.&&understorey>.15?smoothstep(.42,.70,detailNoise(xz,.016,.41,fp).g)*filteredLight:0.;
  float bilberryPatch=closeRange>0.&&understorey>.15?smoothstep(.46,.74,detailNoise(xz,.009,.63,fp).b)*smoothstep(.18,.48,understorey)*(1.-smoothstep(.88,1.12,woods)):0.;
  float understoryCover=sat(max(fernPatch*.95,bilberryPatch*.75));
  float turfBladeView=closeRange*landSurf.a*(1.-FLOOR_BLADE_LOSS*understorey);
  float understoryView=closeRange*understoryCover;
  float bladeView=max(turfBladeView,understoryView);
  float understoryShare=bladeView>0.?sat(understoryView/(bladeView+1e-4)):0.;
  float slant=max(dot(-rd,nBase),0.);
  float meanShade=mix(.92,.76,slant);
  grass=mix(grass,floorCol,understorey*.9);
  if(bladeView>0.){
    float frondHeight=mix(.00042,.00095,fernPatch);
    float layerHeight=mix(swardHeight(xz,ground,drainage,sward),frondHeight,understoryShare);
    float layerDensity=mix(sward.density,mix(.68,.94,understoryCover),understoryShare);
    vec3 blade=grassBlades(p,rd,nBase,layerHeight,layerDensity);
    float hit=step(.001,blade.x);
    vec3 straw=vec3(.17,.14,.075);
    // Each blade has its own shade, and each clump leans toward dry or lush; some blades are dead straw,
    // more toward the tips of dry clumps.
    vec3 struck=swardColour(sat(sward.green+(blade.y-.48)*1.5),alpine,blade.z)*(.55+.9*sward.lit);
    // Harmonize close-up blade tint with the field parcel (wheat, hay, young crop, pasture) so blades match at handoff.
    vec3 fieldTint=landSurf.rgb/max(swardAlbedo(sward,alpine,fine,broad),vec3(.02));
    struck*=clamp(fieldTint,vec3(.55),vec3(1.65));
    float dead=step(.86-.25*smoothstep(.5,.9,blade.y)*blade.x*(1.-sward.green*.5),blade.z);
    struck=mix(struck,straw*(.7+.6*blade.z),dead);
    if(blade.x>.55&&blade.z>1.-flowerDrift(xz,0.,broad,ground,drainage,woods)*.28)struck=petalField(xz,0.,fine);
    // Shade-tolerant fern fronds and bilberry leaves in filtered woodland light.
    vec3 fernCol=mix(vec3(.034,.068,.020),vec3(.062,.094,.026),blade.y)*(.72+.56*blade.z);
    vec3 bilberryCol=mix(vec3(.024,.046,.017),vec3(.042,.064,.022),blade.z);
    vec3 understoryLeaf=mix(bilberryCol,fernCol,smoothstep(.15,.65,fernPatch));
    struck=mix(struck,understoryLeaf,understoryShare);
    vec3 baseDirt=mix(SOIL,floorCol,understorey);
    vec3 bladeColor=mix(baseDirt,struck,hit);
    float bladeShade=mix(.54,mix(.48,1.,pow(blade.x,1.4)),hit);
    grass=mix(grass,bladeColor,bladeView);
    swardShade=mix(meanShade,bladeShade,bladeView);
    // Blades face every way, so each catches the sun differently.
    float facing=blade.z*TAU*5.;
    vec3 bladeNormal=normalize(nBase*.6+vec3(cos(facing),0.,sin(facing)));
    n=normalize(mix(n,bladeNormal,bladeView*hit*grassCover));
  }else{
    swardShade=meanShade;
  }
  // Shrubs too far to model feather forest edges and hedgerows into scrub instead of a hard dark strip.
  float scrub=detailed?shrubDensity(xz,ground,baked.y,woods)*shrubsAsTint(length(xz-eye.xz))*.68:0.;
  vec3 scrubCol=mix(vec3(.042,.060,.028),vec3(.066,.076,.036),fine.g);
  grass=mix(grass,scrubCol,scrub);
  albedo=mix(albedo,grass,grassCover);
  // Wetlands, riparian oases and coastal mangroves stay richer and damper near water level.
  if(wetland>.05){
    float lowWet=(1.-smoothstep(.005,.09,max(rel,0.)))*smoothstep(.75,.95,nBase.y)*wetland;
    albedo=mix(albedo,vec3(.032,.056,.024)*(.75+.5*fine.g),lowWet*.65);
  }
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
  float distantWoods=woods*(1.-cFade);
  vec3 woodsColour=needles;
  float woodsAo=.82;
  if(distantWoods>.01){
    // Footprint-filtered directional crown relief + clumped species stands (spruce, larch, broadleaf).
    float crownTile=.022;
    float crownResolve=resolvedAt(fp,crownTile);
    vec4 crowns=detailNoise(xz,crownTile,.5,fp);
    vec4 subCrowns=detailNoise(xz,.012,.31,fp);
    float crownHeight=crowns.b*.64+subCrowns.g*.36;
    float clump=mix(.56,smoothstep(.16,.84,crownHeight),crownResolve);

    // One directional offset tap along sunDir.xz estimates sun-facing crown tops vs leeward self-shadowing.
    float sunRelief=0.;
    vec2 sunHoriz=sunDir.xz/max(length(sunDir.xz),.15);
    float tapKm=.0075;
    if(crownResolve>.02){
      float crownSun=detailNoise(xz+sunHoriz*tapKm,crownTile,.5,fp).b*.64+subCrowns.r*.36;
      sunRelief=clamp((crownHeight-crownSun)*3.4,-.65,.85)*crownResolve*smoothstep(.02,.22,sunDir.y);
      if(detailed){
        vec2 orthoHoriz=vec2(-sunHoriz.y,sunHoriz.x);
        float crownOrtho=detailNoise(xz+orthoHoriz*tapKm,crownTile,.5,fp).b;
        vec2 canopySlope=(sunHoriz*(crownSun-crownHeight)+orthoHoriz*(crownOrtho-crowns.b))*(1.45*crownResolve*distantWoods);
        n=normalize(vec3(n.x-canopySlope.x*n.y,n.y,n.z-canopySlope.y*n.y));
      }
    }

    // Coherent species patches: broadleaf in moist lower hollows, spruce on mid slopes, larch groups higher up.
    vec4 standPatch=planarNoise(xz,.16,.71,fp);
    float bShare=broadleafShare(ground);
    float moistPocket=sat(drainage*1.4-convex*.5+.25);
    float broadleafGroup=sat(bShare*smoothstep(.24,.72,standPatch.g*.72+moistPocket*.28));
    float highElev=smoothstep(treeLine-.50,treeLine-.06,ground);
    float larchGroup=smoothstep(.46,.78,standPatch.b+.24*highElev)*(1.-broadleafGroup*.82)*(.28+.72*highElev);
    vec3 coniferCol=foliageColour(SPRUCE,crowns.r);
    vec3 broadCol=foliageColour(BROADLEAF,crowns.g);
    vec3 larchCol=foliageColour(LARCH,standPatch.r);
    woodsColour=mix(coniferCol,broadCol,broadleafGroup);
    woodsColour=mix(woodsColour,larchCol,larchGroup*.72);
    // Feathered young-tree/scrub rim along forest edges so edges never read as a dark wall.
    float edgeRim=smoothstep(.04,.35,distantWoods)*(1.-smoothstep(.35,.78,distantWoods));
    woodsColour=mix(woodsColour,vec3(.062,.082,.034),edgeRim*.42);
    woodsColour*=(.72+.62*clump)*(1.+sunRelief*.34)*standTint(xz);
    woodsAo*=mix(.90,.74+.42*clump+sunRelief*.16,crownResolve);
  }
  albedo=mix(albedo,woodsColour,distantWoods);
  ao*=mix(1.,woodsAo,distantWoods);
  albedo=mix(albedo,foliage*mix(.72,1.18,within)*clumps,tree);
  // Light pools between the trunks: the floor under the crowns is darker, and cooler, since only the sky's blue reaches it.
  float floorShade=understorey*(1.-tree)*(1.-distantWoods);
  float occlusion=ao*mix(1.,mix(.46,1.,within)*clumps,tree)*mix(1.,FLOOR_SHADE,floorShade);
  // Snow thins to a dirty edge; permanent glaciers keep a crisp pale-blue firn tint above snow line.
  float thin=1.-smoothstep(.35,.95,snowCover);
  vec3 baseSnow=mix(vec3(.8,.84,.9),vec3(.68,.81,.96),glacier*smoothstep(snowLine,snowLine+.6,ground));
  vec3 snowColour=mix(baseSnow,mix(albedo*1.4,vec3(.42,.4,.36),.5),thin*(.5+.5*fine.g));
  albedo=mix(albedo,snowColour,snowCover*(1.-tree)*(1.-distantWoods*.7));

  float cover=cloudShadow(p);
  float sunVis=sunShadow(textureLod(shadowTex,xz/tileSize,0.).r)*cover;
  vec3 sky=overcastSky(cover)*mix(vec3(1.),vec3(.9,1.,.96),floorShade);
  // The baked shadow is coarser than a tree; crowns shade each other and the ground below.
  if(cFade>0.&&woods>.02)sunVis*=canopyShadow(p,woods);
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
    vec2 tap=xz-WIND*d;
    float wet=length(tap)<=LOCAL_PATCH_LIMIT_KM?sat((waterLevel-baseHeight(tap))/.01):isOcean;
    alive*=wet;
    fetch+=(d-last)*alive;
    last=d;
    if(alive<.01)break;
  }
  // Inland lakes have shorter wave fetch than open ocean so a lake keeps chop and ripples instead of ocean swell.
  return isOcean>.5?fetch:min(fetch,1.1);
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
  vec3 color=skyRadiance(r,dot(r,sunDir),cone,air);
  PlantProbe plants;
  // The visible waterline is where the detailed ground (outcrops and ledges, mostly below the bilinear heightfield)
  // meets the water, so beside a bank the water lies under the heightfield the reflection is traced against. Started
  // there, the ray hit the bank at once and showed it, sunlit, as a thin bright line along every steep shore.
  vec3 start=vec3(p.x,max(waterLevel+.0004,baseHeight(p.xz)+.0004)-earthDrop(length(p.xz)),p.z)+r*.001;
  float tHit=traceTerrain(start,r,MAX_DIST,quality==2?220:130,false,plants);
  if(tHit>0.&&length((start+r*tHit).xz)>LOCAL_PATCH_LIMIT_KM)tHit=-1.;
  float tEnd=MAX_DIST;
  if(tHit>0.){
    vec3 reflHit=start+r*tHit;
    vec3 reflFlat=vec3(reflHit.x,reflHit.y+earthDrop(length(reflHit.xz)),reflHit.z);
    color=aerialPerspective(shadeTerrain(reflFlat,r,(travelled+tHit)*cone/pixelAngle,false,plants),start,r,tHit,air);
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
  float sunVis=sunShadow(textureLod(shadowTex,p.xz/tileSize,0.).r)*cloudShadow(p);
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

// ---------------------------------------------------------------- globe
const float GLOBE_ATMO_KM=110.;
const float GLOBE_MAX_PEAK_KM=10.5;
const float GLOBE_DECLINATION_DEG=20.;

vec3 spaceStars(vec3 rd,float aSun){
  float sunGlare=exp(-2.8*exp(-16.*aSun));
  return sampleStarMap(rd,pixelAngle)*1.45*sunGlare;
}

/** Smooth Catmull-Rom sample of the global DEM so continents and islands never show blocky bilinear facets. */
vec2 cubicGlobalDem(vec2 uv){
  vec2 size=vec2(textureSize(earthDemTex,0));
  vec2 p=uv*size-.5;
  vec2 i=floor(p);
  vec2 f=p-i;
  vec2 f2=f*f,f3=f2*f;
  vec4 wx=vec4(-.5*f3.x+f2.x-.5*f.x,1.5*f3.x-2.5*f2.x+1.,-1.5*f3.x+2.*f2.x+.5*f.x,.5*f3.x-.5*f2.x);
  vec4 wy=vec4(-.5*f3.y+f2.y-.5*f.y,1.5*f3.y-2.5*f2.y+1.,-1.5*f3.y+2.*f2.y+.5*f.y,.5*f3.y-.5*f2.y);
  vec2 sum=vec2(0);
  for(int y=-1;y<=2;y++){
    float ty=clamp((i.y+float(y)+.5)/size.y,.5/size.y,1.-.5/size.y);
    vec2 row=vec2(0);
    for(int x=-1;x<=2;x++){
      float tx=fract((i.x+float(x)+.5)/size.x);
      row+=textureLod(earthDemTex,vec2(tx,ty),0.).rg*wx[x+1];
    }
    sum+=row*wy[y+1];
  }
  return vec2(sum.x,sat(sum.y));
}

vec2 sampleGlobalDem(vec3 ecef){
  vec2 uv=ecefToEarthUv(ecef);
  // Use cubic filtering whenever DEM texels are resolved; bilinear suffices from far space.
  if(cameraAltitudeKm>5000.)return textureLod(earthDemTex,uv,0.).rg;
  return cubicGlobalDem(uv);
}

/** Global elevation (km) at an ECEF direction: matches BAKE_TERRAIN's rim relief below 80 km so distant horizons show jagged peaks. */
float globeElevationKm(vec3 ecef,out float inlandWater){
  vec2 dem=sampleGlobalDem(ecef);
  inlandWater=dem.y;
  float elev=dem.x;
  float land=smoothstep(-.05,.12,elev);
  float mount=smoothstep(.18,1.8,elev);
  float r1=1.-abs(sphereNoise(ecef,26.)*2.-1.);
  float highFreqFade=1.-smoothstep(180.,600.,cameraAltitudeKm);
  float r2=highFreqFade>.01?1.-abs(sphereNoise(ecef,68.)*2.-1.):.5;
  float ridges=mix(r1*r1,r1*r1*.62+r2*r2*.38,highFreqFade);
  float peakAmp=mix(.95,.32,smoothstep(80.,400.,cameraAltitudeKm));
  float detail=(ridges-.34)*mix(.04,peakAmp,mount);
  return elev+detail*reliefScale*land*(1.-smoothstep(.45,.82,inlandWater));
}

/** Higher-frequency ridge elevation used only for normal shading (3 taps per pixel instead of inside the raymarch). */
float globeShadedElevationKm(vec3 ecef){
  float inlandWater;
  float elev=globeElevationKm(ecef,inlandWater);
  float midFade=1.-smoothstep(100.,350.,cameraAltitudeKm);
  float land=smoothstep(-.05,.12,elev)*(1.-smoothstep(.45,.82,inlandWater));
  if(midFade>.01&&land>.01){
    float mount=smoothstep(.18,1.8,elev);
    float medRidge=1.-abs(sphereNoise(ecef,180.)*2.-1.);
    float extra=(medRidge*medRidge-.34)*mix(.025,.24,mount)*midFade;
    float nearFade=1.-smoothstep(25.,90.,cameraAltitudeKm);
    if(nearFade>.01){
      float subRidge=1.-abs(sphereNoise(ecef,480.)*2.-1.);
      extra+=(subRidge*subRidge-.34)*mix(.015,.12,mount)*nearFade;
    }
    elev+=extra*reliefScale*land;
  }
  return elev;
}

/** Normal of the real Earth terrain sphere at an ECEF point (pole-safe, cubic-filtered). */
vec3 globeTerrainNormal(vec3 ecef,float footprintKm){
  float eps=clamp(footprintKm*1.4,.35,20.)/EARTH_RADIUS;
  vec3 t1,t2;
  sphereTangents(ecef,t1,t2);
  float h0=globeShadedElevationKm(ecef);
  float h1=globeShadedElevationKm(normalize(ecef+t1*eps));
  float h2=globeShadedElevationKm(normalize(ecef+t2*eps));
  float reliefBoost=mix(1.,2.8,smoothstep(45.,2500.,cameraAltitudeKm));
  float stepKm=eps*EARTH_RADIUS;
  vec3 ecefNormal=normalize(ecef-(t1*(h1-h0)+t2*(h2-h0))*(reliefBoost/stepKm));
  return normalize(vec3(dot(ecefNormal,earthEast),dot(ecefNormal,earthUp),dot(ecefNormal,earthNorth)));
}

/** Thin glowing spherical Rayleigh + Mie atmosphere along [t0, t1], scaled by Haze slider. */
void globeAtmosphere(vec3 ro,vec3 rd,float t0,float t1,bool hitsPlanet,out vec3 scatter,out vec3 transmit){
  vec3 center=vec3(0.,-EARTH_RADIUS,0.);
  const int STEPS=12;
  float ds=(t1-t0)/float(STEPS);
  vec3 rayleighSum=vec3(0);
  float mieSum=0.;
  float optR=0.,optM=0.;
  float hazeScale=clamp(.35+haze*.65,.2,2.8);
  const vec3 BETA_R=vec3(.0021,.0052,.0142);
  float betaM=.0011*hazeScale;
  const float H_R=8.4;
  const float H_M=2.0;
  for(int i=0;i<STEPS;i++){
    float t=t0+(float(i)+.5)*ds;
    vec3 p=ro+rd*t;
    vec3 v=p-center;
    float h=max(length(v)-EARTH_RADIUS,0.);
    float dR=exp(-h/H_R)*ds;
    float dM=exp(-h/H_M)*ds;
    optR+=dR;
    optM+=dM;
    vec3 upDir=normalize(v);
    float muSun=dot(upDir,sunDir);
    float sunHeight=length(v-sunDir*min(dot(v,sunDir),0.))-EARTH_RADIUS;
    float lit=smoothstep(-28.,65.,sunHeight);
    float airMass=1./(max(muSun,.06)+.15*pow(max(93.885-acos(clamp(muSun,-1.,1.))*(180./PI),1.),-1.253));
    airMass=min(airMass,26.);
    vec3 sunAtten=exp(-(BETA_R*H_R+betaM*H_M)*airMass*exp(-h/H_R))*lit;
    vec3 viewAtten=exp(-(BETA_R*optR+betaM*optM));
    rayleighSum+=viewAtten*sunAtten*dR;
    mieSum+=dot(viewAtten*sunAtten,vec3(.333))*dM;
  }
  float mu=dot(rd,sunDir);
  float phaseR=.75*(1.+mu*mu);
  float phaseM=hg(mu,.78);
  float boost=hitsPlanet?.48:1.55;
  scatter=(rayleighSum*BETA_R*phaseR+vec3(mieSum*betaM*phaseM))*orbitalSunColor()*boost;
  transmit=exp(-(BETA_R*optR+betaM*optM));
}

/**
 * Shared distant/orbital water shading: responds to Ripples, Water colour/absorption, and local sky
 * reflections so the 15-21 km handover from shadeWater has no hard seam or mirror mismatch.
 */
vec3 shadeGlobeWater(vec3 uLocal,vec3 rd,float depthKm,float cloudVis,vec3 sunLit,vec3 ambient,float orbitalShare){
  vec3 shallowTint=mix(waterScatter*2.4,vec3(.018,.092,.148),orbitalShare);
  vec3 midOcean=mix(waterScatter*1.1,vec3(.007,.040,.112),orbitalShare);
  vec3 abyss=mix(waterScatter*.65,vec3(.003,.017,.062),orbitalShare);
  vec3 bodyAlbedo=mix(shallowTint,midOcean,smoothstep(0.,.18,depthKm));
  bodyAlbedo=mix(bodyAlbedo,abyss,smoothstep(.18,3.2,depthKm));

  float ndl=max(dot(uLocal,sunDir),0.);
  float facing=max(dot(-rd,uLocal),0.);
  float sigma=.005+.055*ripples;
  float theta=acos(min(facing,1.)),lean2=1.2*sigma;
  float fresnel=.25*schlickWater(cos(max(theta-lean2,0.)))+.5*schlickWater(facing)+.25*schlickWater(cos(min(theta+lean2,1.5707)));

  // Sky reflection matches shadeWater near ground and transitions smoothly to space skylight in orbit.
  vec3 reflDir=reflect(rd,uLocal);
  reflDir=normalize(vec3(reflDir.x,abs(reflDir.y)+.004,reflDir.z));
  vec3 dummyAir;
  vec3 localSkyRefl=skyRadiance(reflDir,dot(reflDir,sunDir),max(pixelAngle,.004),dummyAir);
  vec3 spaceSkyRefl=skyLight*(.24+.35*smoothstep(-.12,.22,dot(uLocal,sunDir)));
  vec3 reflected=mix(localSkyRefl,spaceSkyRefl,orbitalShare);

  vec3 body=bodyAlbedo*(sunLit*ndl*cloudVis+ambient);
  vec3 color=mix(body,reflected,fresnel*mix(1.,.55,orbitalShare));

  // Ripples-aware GGX sun glint (narrow mirror at ripples=0, broad shimmering track at ripples=1).
  if(ndl>0.){
    vec3 hv=normalize(sunDir-rd);
    float alpha=sqrt(.018*.018+2.2*sigma*sigma+.014*ripples);
    float hn=max(dot(uLocal,hv),0.);
    float a2=alpha*alpha;
    float denom=hn*hn*(a2-1.)+1.;
    float ggx=a2/(PI*denom*denom+1e-5);
    float specGain=mix(.45,.28,orbitalShare);
    color+=sunLit*cloudVis*ggx*fresnel*ndl*specGain;
  }
  return color;
}

/** Shades a hit on the real Earth sphere (oceans, continents, lakes, rivers, mountains, glaciers, clouds). */
vec3 shadeGlobeHit(vec3 p,vec3 rd,float tHit){
  vec3 center=vec3(0.,-EARTH_RADIUS,0.);
  vec3 v=p-center;
  vec3 uLocal=normalize(v);
  vec3 ecef=localDirToEcef(uLocal);
  float inlandWater;
  float elevKm=globeElevationKm(ecef,inlandWater);
  float latDeg=asin(clamp(ecef.y,-1.,1.))*(180./PI);
  float lonDeg=atan(ecef.z,ecef.x)*(180./PI);
  float absLat=abs(latDeg);
  float orbitalShare=smoothstep(8.,32.,cameraAltitudeKm);

  float ndlSphere=dot(uLocal,sunDir);
  float daylight=smoothstep(-.12,.18,ndlSphere);
  float twilight=exp(-pow((ndlSphere-.01)/.14,2.));
  vec3 baseSun=orbitalSunColor();
  vec3 sunLit=mix(baseSun,baseSun*vec3(1.22,.54,.24),twilight*.6*orbitalShare);
  vec3 localAmbient=skyLight*.75+bounce*.35;
  vec3 orbitalAmbient=mix(vec3(.004,.008,.018),skyLight*.26,daylight);
  vec3 ambient=mix(localAmbient,orbitalAmbient,orbitalShare);

  // Unified multi-layer cloud shadow on oceans, continents, and distant terrain.
  float cloudVis=cloudShadow(p);

  // Treat below-sea-level mapped lakes or open ocean cleanly using global seaLevel.
  bool isSea=elevKm<=seaLevel&&inlandWater<.45;
  vec3 surfaceColor;
  if(isSea){
    surfaceColor=shadeGlobeWater(uLocal,rd,max(seaLevel-elevKm,.001),cloudVis,sunLit,ambient,orbitalShare);
  }else{
    float footprintKm=tHit*pixelAngle;
    vec3 n=globeTerrainNormal(ecef,footprintKm);
    float ndl=max(dot(n,sunDir),0.);
    float arid=globeAridity(ecef,latDeg,lonDeg,elevKm,inlandWater);
    float micro=sphereNoise(ecef,18.);
    float nearGlobe=1.-smoothstep(45.,180.,cameraAltitudeKm);
    if(nearGlobe>.01){
      float detailTex=sphereNoise(ecef,220.)*.6+sphereNoise(ecef,720.)*.4;
      micro=mix(micro,detailTex,nearGlobe*.72);
    }
    float lushLat=1.-smoothstep(46.,70.,absLat);
    vec3 rainforest=vec3(.028,.072,.028);
    // Temperate lowlands read as a muted countryside mosaic of olive pasture, golden fields and woodlots, matching local terrain.
    float fieldMacro=sphereNoise(ecef,95.);
    float woodPatch=smoothstep(.54,.72,sphereNoise(ecef,145.));
    vec3 cropPlain=mix(vec3(.068,.082,.042),vec3(.132,.118,.066),smoothstep(.36,.74,fieldMacro));
    vec3 temperate=mix(cropPlain,vec3(.042,.058,.030),woodPatch*.55*sat(forest));
    vec3 boreal=vec3(.036,.060,.034);
    vec3 veg=mix(boreal,mix(temperate,rainforest,1.-smoothstep(8.,26.,absLat)),lushLat);
    veg*=.78+.44*micro;
    // Greenery slider controls vegetation across its full 0..2 range (0 = bare soil/rock, 1 = natural, 2 = lush).
    float vegAmount=sat(greenerySetting)*mix(1.,1.25,sat(greenerySetting-1.));
    vec3 bareSoil=vec3(.14,.12,.085)*(.82+.36*micro);
    veg=mix(bareSoil,veg*mix(1.,1.22,sat(greenerySetting-1.)),sat(vegAmount));
    vec3 desert=mix(vec3(.44,.29,.16),vec3(.29,.19,.10),micro);
    vec3 landAlbedo=mix(veg,desert,arid);

    // Mountain bare rock at steep slopes and high elevations.
    vec3 rockCol=vec3(.20,.19,.17)*rockTint*(.8+.4*micro);
    float slopeRock=1.-smoothstep(.70,.92,dot(n,uLocal));
    float rockShare=sat(max(smoothstep(1.2,2.6,elevKm),slopeRock*.9));
    landAlbedo=mix(landAlbedo,rockCol,rockShare);

    // Seasonal snow & permanent glaciers matching local snowLine near ground and planetary snow bands in orbit.
    float localSummer=tanh(latDeg/22.)*(GLOBE_DECLINATION_DEG/23.44);
    float maritimeWarm=globeGeoRegion(latDeg,lonDeg,45.,70.,-12.,24.,5.)*.55;
    float seasonShift=localSummer*.55*smoothstep(12.,55.,absLat);
    float extraSnow=max(0.,snowSetting-1.);
    float latSnowKm=mix(5.0,.32,pow(smoothstep(0.,78.,absLat),1.45))+seasonShift+maritimeWarm+arid*2.1-(snowSetting-1.)*1.1-extraSnow*arid*2.5;
    float effectiveSnowKm=mix(snowLine,latSnowKm,orbitalShare);
    float greenland=globeGeoRegion(latDeg,lonDeg,60.,83.,-72.,-16.,3.)*smoothstep(.4,1.1,elevKm);
    float antarctica=smoothstep(-64.,-70.,latDeg);
    float iceSheet=max(greenland,antarctica);
    float snowMask=max(smoothstep(effectiveSnowKm-.35,effectiveSnowKm+.45,elevKm),iceSheet)*sat(snowSetting);
    vec3 snowCol=mix(vec3(.82,.87,.94),vec3(.72,.83,.96),iceSheet);
    landAlbedo=mix(landAlbedo,snowCol,snowMask);

    float skyOcc=.65+.35*sat(dot(n,uLocal));
    vec3 groundShade=landAlbedo*(sunLit*ndl*cloudVis+ambient*skyOcc);
    // Mapped lakes use the shared water shader; rivers appear softly as damp valleys in orbit.
    float lakeMask=smoothstep(.72,.92,inlandWater);
    float riverMask=smoothstep(.42,.72,inlandWater)*(1.-lakeMask)*smoothstep(30.,350.,cameraAltitudeKm);
    if(lakeMask>.01||riverMask>.01){
      vec3 waterShade=shadeGlobeWater(uLocal,rd,.06,cloudVis,sunLit,ambient,orbitalShare);
      surfaceColor=mix(groundShade,waterShade,sat(lakeMask+riverMask*.25));
    }else{
      surfaceColor=groundShade;
    }
  }

  return surfaceColor;
}

/** Intersects the real Earth sphere (with mountain relief steps) and returns hit distance or -1. */
float intersectGlobe(vec3 ro,vec3 rd,float tMin){
  vec3 center=vec3(0.,-EARTH_RADIUS,0.);
  vec2 outer=sphereHit(ro,rd,center,EARTH_RADIUS+GLOBE_MAX_PEAK_KM);
  if(outer.y<=tMin)return -1.;
  vec2 sea=sphereHit(ro,rd,center,EARTH_RADIUS+seaLevel);
  float tStart=max(tMin,outer.x);
  float tEnd=sea.x>tStart&&sea.x<1e8?sea.x:outer.y;
  if(cameraAltitudeKm>2500.&&sea.x>tMin&&sea.x<1e8)return sea.x;
  float t=tStart;
  float prevT=t;
  bool nearHorizon=cameraAltitudeKm<120.;
  int steps=nearHorizon?60:40;
  float dt=nearHorizon?max(.22,(tEnd-tStart)*.001):(tEnd-tStart)/float(steps);
  for(int i=0;i<=60;i++){
    if(i>steps)break;
    vec3 p=ro+rd*t;
    vec3 v=p-center;
    float r=length(v);
    float w;
    float e=globeElevationKm(localDirToEcef(v/r),w);
    float h=w>=.45?e:max(e,seaLevel);
    if(r-EARTH_RADIUS<=h){
      float lo=prevT,hi=t;
      for(int b=0;b<6;b++){
        float mid=.5*(lo+hi);
        vec3 pm=ro+rd*mid;
        vec3 vm=pm-center;
        float rm=length(vm);
        float wm;
        float em=globeElevationKm(localDirToEcef(vm/rm),wm);
        float hm=wm>=.45?em:max(em,seaLevel);
        if(rm-EARTH_RADIUS<=hm)hi=mid;else lo=mid;
      }
      return hi;
    }
    if(t>=tEnd)break;
    prevT=t;
    t=min(tEnd,t+dt);
    if(nearHorizon)dt*=1.085;
  }
  return sea.x>tMin&&sea.x<1e8?sea.x:-1.;
}

/** Full orbital / space rendering of the spherical Earth, unified multi-layer clouds, starry sky, sun, and glowing atmosphere limb. */
vec4 renderOrbitalView(vec3 ro,vec3 rd,float jitter){
  vec3 center=vec3(0.,-EARTH_RADIUS,0.);
  float muSun=dot(rd,sunDir);
  float aSun=max(0.,1.-muSun);
  float disk=smoothstep(.99992,.99998,muSun);
  vec3 baseSun=orbitalSunColor();
  vec3 spaceColor=spaceStars(rd,aSun)+baseSun*(.18*exp(-120.*aSun)+1.5*exp(-2200.*aSun)+35.*disk);
  vec2 atmoHit=sphereHit(ro,rd,center,EARTH_RADIUS+GLOBE_ATMO_KM);
  if(atmoHit.y<=0.)return vec4(spaceColor,1.);

  float tStart=max(0.,atmoHit.x);
  float tGlobe=intersectGlobe(ro,rd,0.);
  bool hitsPlanet=tGlobe>0.;
  float tAtmoEnd=hitsPlanet?min(tGlobe,atmoHit.y):atmoHit.y;
  vec3 atmoScatter,atmoTransmit;
  globeAtmosphere(ro,rd,tStart,tAtmoEnd,hitsPlanet,atmoScatter,atmoTransmit);

  float cloudSunSeen=1.;
  float stepScale=quality==0?2.6:quality==1?1.5:1.0;
  float tCloudEnd=hitsPlanet?tGlobe:atmoHit.y;
  vec4 clouds=evaluateAllClouds(ro,rd,tCloudEnd,vec3(0),jitter,stepScale,pixelAngle,false,true,cloudSunSeen);
  if(hitsPlanet){
    vec3 surface=clouds.a<=CLOUD_OPAQUE?vec3(0):shadeGlobeHit(ro+rd*tGlobe,rd,tGlobe);
    vec3 combined=veiledBySky(surface,rd,clouds.a)+clouds.rgb;
    return vec4(combined*atmoTransmit+atmoScatter,0.);
  }
  vec3 limbWithClouds=veiledBySky(spaceColor,rd,clouds.a)+clouds.rgb;
  return vec4(limbWithClouds*atmoTransmit+atmoScatter,clouds.a);
}

// ---------------------------------------------------------------- frame
/** Distance along ray (ro, rd) to leave the circular local patch cylinder of radius R. */
float localCylinderExit(vec3 ro,vec3 rd,float radius){
  vec2 p=ro.xz;
  vec2 d=rd.xz;
  float a=dot(d,d);
  if(a<1e-6)return 0.;
  float b=dot(p,d);
  float c=dot(p,p)-radius*radius;
  if(c>=0.)return 0.;
  return (-b+sqrt(max(b*b-a*c,0.)))/a;
}

vec4 renderLocalView(vec3 ro,vec3 rd,float jitter){
  vec3 air;
  vec3 color=skyRadiance(rd,dot(rd,sunDir),pixelAngle,air);
  // When viewing strictly from above clouds that sit cleanly above every mountain peak, trace clouds first so
  // opaque cloud pixels skip terrain, water, globe, and valley-fog marching completely (one call site per heavy function).
  bool aboveAllClouds=pointAltitudeKm(ro)>max(cloudTop,maxHeight)+.4&&cloudBase>maxHeight+.15&&cloudGlobalCover>.005;
  float tEnd=MAX_DIST;
  float tCloudEnd=1e9;
  float open=0.;
  float veil=1.;
  vec4 cloud=vec4(0,0,0,1);
  float cloudSunSeen=1.;
  float stepScale=quality==0?2.4:quality==1?1.3:.75;
#ifdef FOLIAGE_VOLUME
  bool hidden=false;
  FoliageView leaves;
  vec3 foliage=vec3(0);
#endif

  for(int stage=0;stage<2;stage++){
    bool runClouds=aboveAllClouds?(stage==0):(stage==1);
    if(runClouds){
#ifdef FOLIAGE_VOLUME
      if(!hidden)
#endif
      {
        cloud=evaluateAllClouds(ro,rd,tCloudEnd,air,jitter,stepScale,pixelAngle,true,false,cloudSunSeen);
      }
      if(aboveAllClouds&&cloud.a<=CLOUD_OPAQUE){
        return vec4(cloud.rgb,0.);
      }
    }else{
      float tWater=waterDistance(ro,rd);
      float tExit=localCylinderExit(ro,rd,LOCAL_PATCH_LIMIT_KM);
      float tLocalMax=tExit>0.?min(tWater,min(MAX_DIST,tExit+.05)):min(tWater,MAX_DIST);
      int steps=quality==0?220:quality==1?360:560;
      PlantProbe plants;
      float tHit=traceTerrain(ro,rd,tLocalMax,steps,true,plants);
      float hitRadius=0.;
      if(tHit>0.){
        vec3 hitPos=ro+rd*tHit;
        hitRadius=length(hitPos.xz);
        if(hitRadius>LOCAL_PATCH_LIMIT_KM)tHit=-1.;
      }
#ifdef FOLIAGE_VOLUME
      leaves=plants.view;
      foliage=foliageSeen(leaves)?foliageLight(ro,rd,plants,air):vec3(0);
      hidden=leaves.transmittance<=0.;
      if(hidden){
        color=vec3(0);
        tEnd=foliageDistance(leaves);
        tCloudEnd=tEnd;
        veil=0.;
      }else
#endif
      if(tHit>0.){
        vec3 hitPos=ro+rd*tHit;
        vec3 hitFlat=vec3(hitPos.x,hitPos.y+earthDrop(length(hitPos.xz)),hitPos.z);
        color=shadeTerrain(hitFlat,rd,tHit,true,plants);
        float edgeBlend=smoothstep(LOCAL_PATCH_BLEND_KM,LOCAL_PATCH_LIMIT_KM,hitRadius);
        if(edgeBlend>.01){
          color=mix(color,shadeGlobeHit(hitPos,rd,tHit),edgeBlend);
        }
        tEnd=tHit;
        tCloudEnd=tHit;
      }else if(tWater<MAX_DIST&&length((ro+rd*tWater).xz)<=LOCAL_PATCH_LIMIT_KM){
        vec3 waterPos=ro+rd*tWater;
        float waterRadius=length(waterPos.xz);
        color=shadeWater(waterPos,rd,tWater,jitter);
        float edgeBlend=smoothstep(LOCAL_PATCH_BLEND_KM,LOCAL_PATCH_LIMIT_KM,waterRadius);
        if(edgeBlend>.01){
          vec3 uWater=normalize(waterPos-vec3(0.,-EARTH_RADIUS,0.));
          float orbitalShare=smoothstep(8.,32.,cameraAltitudeKm);
          vec3 ambient=mix(skyLight*.75+bounce*.35,skyLight*.26,orbitalShare);
          vec3 distantWater=shadeGlobeWater(uWater,rd,max(waterLevel-baseHeight(waterPos.xz),.02),1.,orbitalSunColor(),ambient,orbitalShare);
          color=mix(color,distantWater,edgeBlend);
        }
        tEnd=tWater;
        tCloudEnd=tWater;
      }else{
        float tGlobe=intersectGlobe(ro,rd,tExit);
        if(tGlobe>0.){
          color=shadeGlobeHit(ro+rd*tGlobe,rd,tGlobe);
          tEnd=min(tGlobe,320.);
          tCloudEnd=tGlobe;
        }else{
          open=1.;
          veil=0.;
          tCloudEnd=1e9;
        }
      }
      if(veil>0.)color=mix(color,aerialPerspective(color,ro,rd,tEnd,air),veil);
    }
  }

  color=veiledBySky(color,rd,cloud.a)+cloud.rgb;
  if(open>0.&&sunDir.y>-.02){
    float aSun=max(0.,1.-dot(rd,sunDir));
    float tau=-log(max(cloud.a,.001));
    float spread=1.+.7*tau;
    float glare=exp(-aSun*7000./(spread*spread))+.22*exp(-aSun*650./(spread*spread));
    color+=sunColor*glare*(1.-cloud.a)*exp(-.7*tau)*.9*smoothstep(-.02,.03,sunDir.y);
  }
  // The fog lies on the ground, in front of the clouds when viewed from the valleys, and under opaque decks from above.
  float fogDepthKm;
#ifndef FOLIAGE_VOLUME
  vec4 mist=traceFog(ro,rd,min(tEnd,MAX_DIST),air,fogDepthKm);
  color=color*mist.a+hazedVolume(mist,ro,rd,fogDepthKm,air);
  float clear=open*cloudSunSeen*mist.a;
  return vec4(color,clear);
#else
  float fogEnd=foliageSeen(leaves)?min(min(tEnd,MAX_DIST),foliageDistance(leaves)):min(tEnd,MAX_DIST);
  vec4 mist=traceFog(ro,rd,fogEnd,air,fogDepthKm);
  vec3 behind=color*leaves.transmittance*mist.a;
  vec3 veiled=(foliage*mist.a+hazedVolume(mist,ro,rd,fogDepthKm,air));
  float clear=open*cloudSunSeen*mist.a;
  return vec4(veiled+behind,clear*leaves.transmittance);
#endif
}

vec4 renderView(vec3 ro,vec3 rd,float jitter){
  if(cameraAltitudeKm>=28.)return renderOrbitalView(ro,rd,jitter);
  vec4 local=renderLocalView(ro,rd,jitter);
  float globeBlend=smoothstep(12.,28.,cameraAltitudeKm);
  if(globeBlend<=0.)return local;
  return mix(local,renderOrbitalView(ro,rd,jitter),globeBlend);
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
  // Keep camera FOV consistent with cameraBasis, sun shafts, CropFrame, and wallpaper export at every altitude.
  pixelAngle=2.*tanHalfFov/resolution.y;
  vec2 uv=(2.*(gl_FragCoord.xy+subpixel)-resolution)/resolution.y;
  vec3 rd=normalize(camForward+tanHalfFov*(uv.x*camRight+uv.y*camUp));
  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+sequence);
  jitterGlobal=fract(jitter*7.31+.37);
  vec3 noise=hashCell(ivec3(gl_FragCoord.xy,int(sequence*4096.)),29u);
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
