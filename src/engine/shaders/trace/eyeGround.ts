/** The ground under the camera by an open coast, for the page to keep the eye out of it. Runs on the CPU only (coastGround.ts). */
export const EYE_GROUND = /* glsl */ `
/** Height (km) of ground that the eye cannot touch. */
const float FAR_BELOW=-1e3;
/**
 * Height (km) of the rock, soil and stones under a point, as sceneGaps measures them close to the camera, or FAR_BELOW
 * where no coast is or nothing of it reaches up to the point.
 */
float eyeGround(vec3 p){
  vec2 bed=plainGroundSample(p.xz,0.);
  float highest=max(bed.x,bed.y)+HIGHEST_COAST_FORM_KM+HIGHEST_RELIEF;
  if(isOcean<.5||abs(bed.x-bed.y)*1000.>COAST_BAND||p.y>highest)return FAR_BELOW;
  float ground=groundSample(p.xz,0.).x;
  if(p.y-ground>HIGHEST_RELIEF)return ground;
  vec3 normal=bakedNormal(surfaceAt(p.xz));
  vec3 lowest=vec3(p.x,max(p.y,ground),p.z);
  return ground+reliefUnderPlants(lowest,ground,bed.y,normal,0.)+walkersRelief(p.xz,ground,normal.y,0.);
}
`;
