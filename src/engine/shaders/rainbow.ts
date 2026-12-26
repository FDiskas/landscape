/**
 * Colours of the two bows by the cosine between a ray and the sun, for the camera pass and for VR. Scattering peaks on
 * cones about the antisolar direction; the broader secondary has reversed dispersion.
 */
export const RAINBOW_ARCS = /* glsl */ `
float antisolarAngle(float mu){return acos(clamp(-mu,-1.,1.));}
vec3 rainbowArcs(float mu){
  float angle=antisolarAngle(mu);
  vec3 primary=(angle-radians(vec3(42.25,41.55,40.65)))/.010;
  vec3 secondary=(angle-radians(vec3(50.85,52.,53.3)))/.018;
  return (exp(-primary*primary)+.22*exp(-secondary*secondary))*vec3(.86,.95,1.12);
}
`;
