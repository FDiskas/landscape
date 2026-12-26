/** Tree atlas lookup and shrub models. */
export const PLANT_MODELS = /* glsl */ `
// ---------------------------------------------------------------- vegetation models
/** A tree or shrub in its own frame: metres from its foot, its height (m), randoms, and the world point (km). */
struct Plant{vec3 local;float height;vec3 seed;vec3 world;};

/** The ground that plants stand on. "lift" is how far (km) the coast raises it above the heightfield. */
struct Plot{float ground;vec3 normal;bool shrubs;float cover;float lift;};

Plot plotAt(vec2 xz,float t){return Plot(plainGroundSample(xz,t).x,bakedNormal(surfaceAt(xz)),false,0.,0.);}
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
  return vec2(cos(a),sin(a))*(tree.seed.z-.5)*.043*y+vec2(cos(b),sin(b))*.023*tree.height*u*u*(tree.seed.y-.3)+windSway(tree,u);
}

/**
 * Evaluates any modelled tree (spruce A/B, larch, broadleaf A/B, snag) from the startup-baked 3D archetype atlas.
 * Applies per-tree random yaw, X-mirroring, mild width variation, seam-clamped tile lookup, and mip-filtered
 * world-space noise (lobes/clumps/sprays) to resolve unique silhouettes and crisp foliage detail.
 *
 * Returns (foliageSdfM, crownAo, woodSdfM, densityMask). Negative y signals an outer-box bound (not a surface).
 */
vec4 sampleTreeArchetype(Plant tree,float tile,float bestDistM,inout vec4 sharedSpray,inout bool hasSpray,float fp){
  bool isSnag=tile==TREE_TILE_SNAG;
  float species=speciesOfTile(tile);
  bool isBroad=species==BROADLEAF;
  float boxR=isBroad?BROADLEAF_BOX_R_F:CONIFER_BOX_R_F;
  float width=mix(.78,1.13,tree.seed.y);
  // Reserve room for sway at the widest part of each crown within the 3×3 neighbourhood.
  float wScale=min(width,(MAX_TREE_RADIUS*1000./tree.height-(isBroad?.035:.012))/(boxR-.018));
  vec3 qRaw=tree.local/tree.height;
  float scaleM=tree.height*min(wScale,1.);

  // Cheap rotation-free cylinder & vertical early-out skips cos/sin and 3D atlas fetch outside the tree's tight envelope.
  float horizOut=length(qRaw.xz)/wScale-boxR;
  float vertOut=max(TREE_Y_MIN_F-qRaw.y,qRaw.y-(TREE_Y_MIN_F+TREE_Y_SPAN_F));
  if(horizOut>0.||vertOut>0.){
    float outDist=length(max(vec2(horizOut,vertOut),0.));
    float margin=qRaw.y<TREE_Y_MIN_F?0.:.018;
    float boundM=(outDist+margin)*scaleM;
    return vec4(boundM,-1.,boundM,0.);
  }

  // Per-tree yaw and mirror break up neighbouring copies of the same model.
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

  // Cluster-scale displacement and cutouts at a twig's scale. Evaluate once per point,
  // only near the surface. The mip level follows the ray footprint, including still exports.
  float reach=isBroad?.63:.36;
  if(!isSnag&&abs(foliageM)<reach&&foliageM-reach<bestDistM&&fp<.0005){
    if(!hasSpray){
      sharedSpray=solidNoise(tree.world*vec3(1.,1.4,1.),.0031,fp);
      hasSpray=true;
    }
    float fade=1.-smoothstep(.00009,.0005,fp);
    float clump=dot(sharedSpray.gba,vec3(.31,.38,.31));
    float spray=(.495-clump)*(isBroad?1.65:.75);
    if(fp<.00014){
      vec4 shoot=solidNoise(tree.world*vec3(1.,1.65,1.),.00093,fp);
      float gaps=(.505-dot(shoot.ba,vec2(.55,.45)))*1.02;
      spray+=gaps*(1.-smoothstep(.00004,.00014,fp));
    }
    foliageM+=clamp(spray,-reach,reach)*fade;
    crownAo=sat(crownAo+(.46-clump)*.95*fade);
    densityMask*=mix(1.,.36+1.35*clump,fade);
  }
  // Interior shoots receive less sky even through a local opening.
  crownAo=sat(crownAo+.18*(1.-smoothstep(.28,.92,qRaw.y)));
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
    vec4 n=solidNoise(bush.world,.0024,footprintAt(bush.world));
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
  float bank=ground-waterAt(xz);
  float dry=smoothstep(.00015,.002,bank);
  edge=max(edge,.68*(1.-smoothstep(.002,.012,bank)));
  float bare=1.-smoothstep(snowLine-.1,snowLine,ground);
  float thicket=smoothstep(.44,.68,detailNoise(xz,.075,.97,0.).b);
  float lowland=lowlandSuitability(ground,upness);
  float uplandScatter=smoothstep(.48,.82,detailNoise(xz,.32,.91,0.).g)*(1.-lowland);
  // Behind the brink of a coast low scrub stands in thickets, where the salt wind lets no tree grow.
  float maritime=isOcean*(1.-smoothstep(.045,.11,bank))*smoothstep(.008,.022,bank)*(.10+.75*thicket);
  return sat(maritime+edge*.95*(.32+.68*thicket)+krummholz*uplandScatter*.9+uplandScatter*(.02+.55*thicket*thicket))*level*dry*bare*sat(forest*1.4);
}

/** Share of shrubs drawn as a tint of the ground rather than modelled, at a distance from the eye. */
float shrubsAsTint(float fromEye){return smoothstep(SHRUB_RANGE*.6,SHRUB_RANGE,fromEye);}

#ifndef FOLIAGE_VOLUME
`;
