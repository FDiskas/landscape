/** Lookup of the baked plants, and what makes each one differ from its model. */
export const PLANT_MODELS = /* glsl */ `
// ---------------------------------------------------------------- vegetation models
/** A plant in its own frame: metres from its foot, its height (m), randoms, and the world point (km). */
struct Plant{vec3 local;float height;vec3 seed;vec3 world;};

/** The ground that plants stand on. "above" is how far (km) the point is over it. */
struct Plot{float ground;vec3 normal;float above;};

Plot plotAt(vec2 xz,float t){return Plot(plainGroundSample(xz,t).x,bakedNormal(surfaceAt(xz)),0.);}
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

bool isLowPlant(float tile){return tile>=TREE_TILE_SHRUB;}
bool isGrassy(float tile){return tile>=TREE_TILE_TUSSOCK;}
/** Conifers with a narrow crown, and snags. */
bool isSlim(float tile){return tile<=TREE_TILE_LARCH||tile==TREE_TILE_SNAG;}

float foliageMaterial(float tile){
  if(tile==TREE_TILE_LARCH)return MAT_LARCH;
  if(isGrassy(tile))return MAT_GRASS;
  if(isLowPlant(tile))return MAT_SHRUB;
  return speciesOfTile(tile)==BROADLEAF?MAT_LEAVES:MAT_NEEDLES;
}
/** Material of the second part of a model: wood, or the heads of grasses and herbs. */
float woodMaterial(float tile){
  if(isGrassy(tile))return MAT_HEAD;
  if(tile==TREE_TILE_SNAG)return MAT_DEADWOOD;
  return isLowPlant(tile)||speciesOfTile(tile)==BROADLEAF?MAT_BARK_BROAD:MAT_BARK;
}

/**
 * One number for the kind and the shade of a plant: each material has up to three kinds, whose colours differ, and
 * within a kind every plant has a shade of its own.
 */
float plantTone(float tile,vec3 seed){
  float shade=fract(seed.y*7.31+seed.z*3.7);
  if(isGrassy(tile))return shade*.5+(tile==TREE_TILE_HERB?.5:0.);
  float kind=tile==TREE_TILE_PINE||tile==TREE_TILE_BROAD_B?1.:tile==TREE_TILE_CYPRESS||tile==TREE_TILE_THICKET?2.:0.;
  return (kind+.02+.96*shade)/3.;
}

/** Least and greatest width of a plant, as a share of its model's. Scrub spreads far wider than it is high. */
vec2 widthRange(float tile){
  if(tile==TREE_TILE_SHRUB)return vec2(1.15,2.1);
  if(isLowPlant(tile))return vec2(.95,1.75);
  return isSlim(tile)?vec2(.80,1.30):vec2(.84,1.22);
}

/** Share of the room round it that a crown takes: neighbours crowd most of them, and a few spread out. */
const vec2 CROWDED=vec2(.74,1.);

/**
 * Width of a plant as a share of its model's. "reach" is how far (in plant heights) it may spread from its foot, for the
 * search looks no further than the next cells. Without a share of its own, every tall tree would end at that same limit.
 */
float plantWidth(float tile,vec3 seed,float reach){
  vec2 range=widthRange(tile);
  float room=(reach-.03)/(isSlim(tile)?CONIFER_BOX_R_F:BROADLEAF_BOX_R_F+(tile==TREE_TILE_CYPRESS?LEE_SHIFT:0.));
  float crowded=isLowPlant(tile)?1.:mix(CROWDED.x,CROWDED.y,seed.y);
  return min(mix(range.x,range.y,seed.y),room*crowded);
}

/** Plan direction from the sea wind to its lee: wind-shaped plants trail that way. */
vec2 leeward(){return isOcean>.5&&dot(swell.xy,swell.xy)>.5?normalize(swell.xy):WIND_DIRECTION;}

/** Sizes (km) of the noise that breaks a crown up: boughs, leaf clusters, shoots. */
const vec3 LEAF_TILES=vec3(.0094,.0031,.00093);
/** How far (m) each moves the surface of a tree's leaves. */
const vec3 LEAF_RELIEF=vec3(2.5,1.15,.46);
/** Depth (m) over which the outermost leaves stand too loose to be a surface: each sample sees another one of them. */
const float LEAF_HAZE=.22;
/** Trees of this height (m) carry that relief in full. */
const float FULL_RELIEF_HEIGHT=11.;
/** Share of it that the lowest shrub keeps, since its leaves are no smaller. */
const float LEAST_RELIEF=.2;

/** Most that the relief takes off the leaves of a broad crown, as a share of its height. More would eat whole clusters and leave their limb bare. */
const float LEAST_CLUSTER=.034;
/** Way (share of the height) out of the leaves at which a limb has tapered off, away from the trunk. */
const float BARE_LIMB=.035;

/** Top of the dome that rounds off a crown, as a share of its height, and how fast the dome falls away from the axis. */
const float CROWN_TOP=1.01,CROWN_DOME=.30;

/**
 * A plant at a point: distance (m) to its leaves, share of the sky that it hides, distance (m) to its wood or heads, and
 * how fresh the leaves are. A negative second number says that the first is only a bound.
 *
 * Turn, mirror, width, a bent frame and noise fixed in the world make every plant of a model a different one.
 */
vec4 samplePlant(Plant plant,float tile,float reachKm,float bestM,float fp){
  bool slim=isSlim(tile);
  float boxR=slim?CONIFER_BOX_R_F:BROADLEAF_BOX_R_F;
  bool windShaped=tile==TREE_TILE_CYPRESS;
  float shift=windShaped?LEE_SHIFT:0.;
  float width=plantWidth(tile,plant.seed,reachKm*1000./plant.height);
  vec3 q=plant.local/plant.height;
  float scaleM=plant.height*min(width,1.);
  float horizontal=length(q.xz)/width-boxR-shift;
  float vertical=max(TREE_Y_MIN_F-q.y,q.y-(TREE_Y_MIN_F+TREE_Y_SPAN_F));
  if(horizontal>0.||vertical>0.){
    float bound=(length(max(vec2(horizontal,vertical),0.))+(q.y<TREE_Y_MIN_F?0.:.012))*scaleM;
    return vec4(bound,-1.,bound,0.);
  }

  float yaw=plant.seed.x*TAU;
  float mirror=plant.seed.z>.5?-1.:1.;
  vec2 lee=leeward();
  if(windShaped)yaw=atan(lee.y,lee.x)+(plant.seed.x-.5)*.9;
  else if(isOcean>.5&&isLowPlant(tile))q.xz-=lee*.24*q.y*q.y;
  float cy=cos(yaw),sy=sin(yaw);
  q=vec3(cy*q.x+sy*q.z,q.y,(cy*q.z-sy*q.x)*mirror)/vec3(width,1.,width);
  // A bent frame moves limbs apart in one plant and together in the next.
  vec3 bend=plant.seed*TAU*vec3(3.,5.,7.);
  q+=(sin(q.yzx*5.3+bend)*.034+sin(q.zxy*11.7+bend.yzx)*.011)*smoothstep(.02,.35,q.y);
  q.x-=shift;

  // Half a texel off the seams, so filtering never reads the neighbour's model.
  vec3 halfTexel=.5/treeTileSize;
  vec3 uvw=clamp(vec3(q.x/(2.*boxR)+.5,(q.y-TREE_Y_MIN_F)/TREE_Y_SPAN_F,q.z/(2.*boxR)+.5),halfTexel,1.-halfTexel);
  vec4 model=textureLod(treeTex,vec3((tile+uvw.x)/TREE_ATLAS_TILES_F,uvw.yz),0.);
  vec2 metres=(model.rg-.5)*(2.*TREE_SDF_RANGE_F)*scaleM;
  if(tile==TREE_TILE_SNAG)return vec4(1e3,model.b,metres.y,0.);
  if(isGrassy(tile))return vec4(metres.x,model.b,metres.y,model.a);

  float size=clamp(plant.height/FULL_RELIEF_HEIGHT,LEAST_RELIEF,1.);
  // The model knows no distance beyond its range. Relief that reached past it would raise leaves in the open air.
  float reach=min((slim?.62:1.25)*size,TREE_SDF_RANGE_F*.72*scaleM);
  // The box of the model cuts a wide crown flat. A dome within the box hides the cut, and the relief breaks up its edge.
  float beyondDome=max(q.y-CROWN_TOP+CROWN_DOME*dot(q.xz,q.xz),sqrt(length(q.xz*q.xz))-boxR*.985);
  float leaves=max(metres.x,beyondDome*scaleM),hidden=model.b,fresh=model.a;
  if(abs(leaves)<reach&&leaves-reach<bestM){
    vec3 relief=LEAF_RELIEF*(slim?vec3(.44,.52,.62):vec3(1.));
    float moved=0.;
    for(int i=0;i<3;i++){
      // Low plants have leaves as large as trees have, but smaller boughs.
      float tileKm=LEAF_TILES[i]*mix(1.,size,i==2?.45:.85);
      if(fp>tileKm*.45)break;
      vec4 n=solidNoise(plant.world+plant.seed*.37*float(i==0),tileKm,fp);
      float lump=n.g*.62+n.b*.38-.48;
      moved-=lump*relief[i]*mix(size,1.,i==2?.35:0.);
      if(i>0){hidden-=lump*(i==1?.75:.55);fresh+=lump*.9;}
    }
    float eaten=slim?reach:min(reach,LEAST_CLUSTER*scaleM);
    leaves+=clamp(moved+(jitterGlobal-.62)*LEAF_HAZE*mix(size,1.,.06)*(slim?.6:1.),-reach,eaten);
  }
  // No thick limb ends in the open air.
  float wood=metres.y;
  if(!slim)wood+=max(metres.x-BARE_LIMB*scaleM,0.)*.6*smoothstep(.10,.22,length(q.xz+vec2(shift,0.)))*smoothstep(.10,.25,q.y);
  return vec4(leaves,sat(hidden),wood,sat(fresh));
}
`;
