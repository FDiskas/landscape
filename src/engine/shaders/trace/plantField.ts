/** The plants near a point: trees, shrubs and tufts, each from its own grid, and the crowns that they add. */
export const PLANT_FIELD = /* glsl */ `
#ifndef FOLIAGE_VOLUME
vec4 vegetation(vec3 p,Plot plot,float exactWithin){
  vec4 best=vec4(1e3,0.,0.,0.);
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
 * Adds a crown (parts from samplePlant) to the sample.
 * Its rim fades over a pixel at least, so that a crown far away blurs instead of flickering, as a cloud edge does.
 */
void addCrown(inout PlantSample plants,vec4 parts,float material,float barkMat,float tone,float rim){
  float trunk=parts.z*.001;
  if(trunk<plants.solid.x)plants.solid=vec4(trunk,barkMat,parts.y*.65,tone);
  plants.crownGap=min(plants.crownGap,max(parts.x-rim,0.)*.001);
  float extinction=foliageExtinction(material);
  float density=extinction*(1.-smoothstep(-rim,rim,parts.x))*mix(.42,1.18,parts.w);
  if(density<=0.)return;
  plants.foliage.x+=density;
  // Pre-baked crown internal AO + local rim depth shade the interior cleanly without neon rims.
  float aoShade=pow(sat(1.-.72*parts.y),1.3);
  float exposure=exp(-max(-parts.x,0.)*extinction*FOLIAGE_SELF_SHADE)*aoShade*mix(.68,1.08,parts.w);
  if(density*2.>=plants.foliage.x)plants.foliage.yzw=vec3(material,exposure,tone);
}

void addPlants(vec3 p,Plot plot,float exactWithin,inout PlantSample plants){
#endif
  float fromEye=distance(p,eye);
  float fp=fromEye*pixelAngle;
  float slope=length(plot.normal.xz)/max(plot.normal.y,.2);
#ifdef FOLIAGE_VOLUME
  float rim=clamp(fp*1000.,FOLIAGE_RIM,.45);
#endif
  for(int kind=0;kind<PLANT_GRIDS;kind++){
    PlantGrid grid=plantGrid(kind,fromEye);
    if(grid.shown<.06)continue;
    // Plants uphill of this point reach higher. Above them only a conservative step is needed.
    float clearance=plot.above-grid.tallest*1.08-grid.cell*slope-(kind==0?.003:.0002);
    if(clearance>.0002){
#ifndef FOLIAGE_VOLUME
      if(clearance<best.x)best=vec4(clearance,0.,0.,0.);
#else
      if(clearance<plants.solid.x)plants.solid=vec4(clearance,0.,0.,0.);
      plants.crownGap=min(plants.crownGap,clearance);
#endif
      continue;
    }
    vec2 home=floor(p.xz/grid.cell)-grid.origin;
    if(min(home.x,home.y)<1.||max(home.x,home.y)>grid.size-2.)continue;
    // All four weights in the level-one read are positive at cell centres. The four 2x2 blocks hold every cell of the 3x3 query.
    if(textureLod(treeGridTex,(grid.corner+home+.5)/vec2(textureSize(treeGridTex,0)),1.).w==0.)continue;
    ivec2 origin=ivec2(grid.origin)+ivec2(home);
    // Round each tuft stand smaller ones of its kind, so that they close to a sward.
    int offspring=kind==2?TUFT_OFFSPRING:1;
    for(int k=0;k<9*offspring;k++){
      int cellIndex=k/offspring,child=k%offspring;
      ivec2 cell=origin+ivec2(cellIndex%3-1,cellIndex/3-1);
      vec4 stem=texelFetch(treeGridTex,ivec2(grid.corner)+cell-ivec2(grid.origin),0);
      if(stem.w==0.)continue;
      // Thin the population across the transition. Shrinking every plant left a ring of tiny dark marks.
      if(isThinned(cell,kind,grid.shown))continue;
      float height=fract(stem.w)*TREE_HEIGHT_SCALE;
      float tile=floor(stem.w);
      if(child>0){
        vec3 r=hashCell(ivec3(cell,40+child),389u);
        vec2 away=(r.xy-.5)*vec2(1.5)*grid.cell;
        stem.xz+=away;
        stem.y-=dot(away,plot.normal.xz)/max(plot.normal.y,.3);
        height*=mix(.30,.88,r.z*r.z);
        if(r.z>.72&&tile==TREE_TILE_SEEDING)tile=TREE_TILE_TUSSOCK;
      }
#ifndef FOLIAGE_VOLUME
      float limit=best.x;
#else
      float limit=max(plants.solid.x,plants.crownGap+rim*.001);
#endif
      // A 3x3 neighbourhood covers one cell of reach in every direction, less by what a small one stands off its cell.
      float reach=grid.cell*(child>0?.24:.98);
      float rise=p.y-stem.y;
      float above=rise-height*1.06;
      if(above>=limit)continue;
      float radius=height*widthRange(tile).y*(isSlim(tile)?.30-.20*sat(rise/height):BROADLEAF_BOX_R_F+(tile==TREE_TILE_CYPRESS?LEE_SHIFT:0.));
      float bound=max(distance(p.xz,stem.xz)-min(reach,radius+height*.03),above);
      if(bound>=limit||(kind==0&&clearedForCamera(stem.xyz,height)))continue;
      // Keep bounds and exact distances in one traversal. Material zero can only shorten a step.
      if(bound>exactWithin){
#ifndef FOLIAGE_VOLUME
        best=vec4(bound,0.,0.,0.);
#else
        if(bound<plants.solid.x)plants.solid=vec4(bound,0.,0.,0.);
        plants.crownGap=min(plants.crownGap,bound);
#endif
        continue;
      }
      vec3 seed=hashCell(ivec3(cell,7+kind+child*5),211u);
      Plant plant=Plant((p-stem.xyz)*1000.,height*1000.,seed,p);
      plant.local.xz-=trunkSway(plant);
#ifndef FOLIAGE_VOLUME
      vec4 parts=samplePlant(plant,tile,reach,best.x*1000.,fp);
#else
      vec4 parts=samplePlant(plant,tile,reach,1e3,fp);
#endif
      float tone=plantTone(tile,seed);
      float leaf=foliageMaterial(tile),wood=woodMaterial(tile);
      vec4 hit=parts.x<parts.z?vec4(parts.x*.001,leaf,parts.y,tone):vec4(parts.z*.001,wood,parts.y,tone);
      if(parts.y<0.)hit=vec4(parts.x*.001,0.,0.,0.);
#ifndef FOLIAGE_VOLUME
      if(hit.x<best.x)best=hit;
#else
      if(parts.y>=0.&&kind==0&&tile!=TREE_TILE_SNAG){
        addCrown(plants,parts,leaf,wood,tone,rim);
        continue;
      }
      if(kind==0)plants.crownGap=min(plants.crownGap,max(parts.x-rim,0.)*.001);
      if(hit.x<plants.solid.x)plants.solid=hit;
#endif
    }
  }
#ifndef FOLIAGE_VOLUME
  return best;
}
#else
}

PlantSample vegetation(vec3 p,Plot plot,float exactWithin){
  PlantSample plants=noPlantSample(1e3);
  addPlants(p,plot,exactWithin,plants);
  if(plants.foliage.x>0.){
    vec4 clumps=solidNoise(p,FOLIAGE_CLUMP_KM,footprintAt(p));
    plants.foliage.x*=.55+.9*smoothstep(.3,.7,clumps.g);
    plants.foliage.z*=.5+clumps.b;
  }
  return plants;
}
#endif
`;
