/** Tuning constants of molecular and aerosol scattering and of lake water. */
export const AIR_CONSTANTS = /* glsl */ `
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
`;
