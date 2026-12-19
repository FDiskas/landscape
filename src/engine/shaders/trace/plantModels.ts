/** Tree atlas lookup and shrub models. */
export const PLANT_MODELS = /* glsl */ `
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
`;
