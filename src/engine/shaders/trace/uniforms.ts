/** Inputs of the camera pass: textures, camera, sun, sky, weather and water uniforms. */
export const UNIFORMS = /* glsl */ `
uniform sampler2D heightTex, surfaceTex, shadowTex, history, blueNoiseTex;
uniform sampler3D noiseTex;
uniform vec2 resolution, subpixel;
uniform float sequence, blend;
uniform vec3 blueSequence;
uniform vec3 eye, camForward, camRight, camUp;
uniform float tanHalfFov;
uniform vec3 sunDir, sunColor, zenith, horizon, below, skyLight, bounce;
uniform float halo, stars, cirrus;
uniform float tileSize, maxHeight, waterLevel, snowLine, treeLine;
uniform float snow, greenery, forest, flowers, ripples, haze;
// Valley fog: its density, the valley floor's height (km) and how far (km) above the floor its top lies.
uniform float fog, fogFloor, fogHeight;
// Phase (radians) of the fog's slow breathing: it follows the animation clock, so a frozen frame has one fixed phase.
uniform float fogPhase;
// Phase (radians) of the wind in the trees, from the same clock: a frozen frame has one fixed pose.
uniform float windPhase;
uniform vec3 waterAbsorb, waterScatter, rockTint;
uniform float cloudCoverage, cloudBase, cloudTop, cloudTower, cloudLayer, cloudDark;
uniform vec2 cloudShift;
uniform float cloudEvolve;
uniform int quality;
out vec4 frag;
`;
