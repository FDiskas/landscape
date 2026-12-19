/**
 * Unified lowland land-cover structure shared by procedural and Real Earth modes:
 * zero-loop warped farm districts, irregular crop/fallow/pasture/meadow parcels,
 * rural tracks, hedgerows, and riparian drainage corridors.
 */
export const LAND_COVER = /* glsl */ `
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
`;
