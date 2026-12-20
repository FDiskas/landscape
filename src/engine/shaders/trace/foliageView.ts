/** Light gathered from the foliage a ray passes through. */
export const FOLIAGE_VIEW = /* glsl */ `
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
  vec3 leafy=foliage.y==MAT_LEAVES?vec3(1.,1.04,.92):vec3(1.,1.02,.96);
  vec3 albedo=crownColour(foliageSpecies(foliage.y),foliage.w,smoothstep(.45,1.,exposure))*leafy*standTint(xz)*weight;
  float through=foliage.y==MAT_NEEDLES?.14:.38;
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
`;
