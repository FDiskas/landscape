/** The picture that a pass draws. A pass that keeps other things per pixel declares its own outputs instead. */
export const FRAGMENT_OUTPUT = "layout(location=0) out vec4 frag;\n";

/** Inputs of the camera pass: textures, camera, sun, sky, weather and water uniforms. */
export const UNIFORMS = /* glsl */ `
uniform sampler2D heightTex, surfaceTex, shadowTex, valleyFloorTex, history, blueNoiseTex, earthDemTex;
uniform sampler3D noiseTex, treeTex;
uniform samplerCube starMapTex;
uniform vec3 treeTileSize;
uniform vec2 resolution, fullResolution, tileOrigin, subpixel;
uniform float sequence, mirrorSequence, blend;
uniform vec3 blueSequence;
uniform vec3 eye, camForward, camRight, camUp;
uniform vec3 earthEast, earthUp, earthNorth;
// The same axes at the place that the clouds are set for. They stay while the view flies, the ones above move with it.
uniform vec3 cloudEast, cloudUp, cloudNorth;
// The map of the land around the view: its axes in space, its edge in texels, and whether it is there.
uniform vec3 regionEast, regionUp, regionNorth;
uniform float regionTexels, regionReady;
// How far the baked patch shows in the place of that map.
uniform float patchShare;
uniform vec3 cloudOriginFrac, cloudSeed;
uniform vec3 celestialEast, celestialUp, celestialNorth;
uniform float tanHalfFov, cameraAltitudeKm;
uniform vec3 sunDir, sunColor, zenith, horizon, below, skyLight, bounce;
uniform float halo, stars, starMapFaceSize, starMapEncoded;
uniform float tileSize, maxHeight, waterLevel, seaLevel, isOcean, snowLine, treeLine;
uniform float snow, snowSetting, greenery, greenerySetting, forest, flowers, ripples, reliefScale, haze;
// Fog: its density, and how high (km) its top lies above the water, or above the valley floor where no water lies below.
uniform float fog, fogHeight;
// The weather of the fog (0..1): x the sun's heat burning it off, y wind, z steam off the water, w a calm clear night pooling it.
uniform vec4 fogWeather;
// How clearly (0..1) the rock shows its beds: faint in crystalline ranges, strong in limestone and canyon country.
uniform float bedding;
// Plan direction the wind blows toward.
uniform vec2 fogWind;
// Phase (radians) of the fog's slow breathing: it follows the animation clock, so a frozen frame has one fixed phase.
uniform float fogPhase;
// Phase (radians) of the wind in the trees, from the same clock: a frozen frame has one fixed pose.
uniform float windPhase;
uniform vec3 rockTint, desertSand;
uniform sampler2D flowTex;
uniform highp sampler2DArray coastTex;
// Wave vector (radians per metre), height and phase of each wave of the swell and the chop: see seaSpectrum.ts.
uniform vec4 seaWaves[26];
// How far those of each train draw their crests to a point.
uniform vec2 seaPinch;
uniform vec4 swell, chop, inlandAbsorption, marineAbsorption, inlandScatter, marineScatter;
uniform vec3 swellShape, chopShape, inlandSolids, marineSolids, inlandFoam, marineFoam;
uniform float dischargeScale, windSpeed, currentRapids, suspendedLoad, frozenBanks, waterDetail, declinationDeg;
uniform vec2 waveCentre, waveOffset;
uniform float waveSpacing;
uniform float aridity, duneStrength, wetland, glacier, valleyForest;
// Unified 10-layer cloud system uniforms:
// Aggregate bounds & global sky darkening.
uniform float cloudGlobalCover, cloudBase, cloudTop;
// The shell (km) that holds the low and towering clouds of every region, not only those of the user.
uniform float cloudShellBase, cloudShellTop;
// Where on Earth (unit vectors) the user has set clouds, and how dry (0..1) the land around the first place is.
uniform vec4 weatherPlaces[4];
uniform int weatherPlaceCount;
uniform float weatherDryness;
uniform float cloudSunDiffusion, cloudAmbientCut;
// High ice shells: vec4(coverage, baseKm, density, scale) + vec2 windDir (east, north).
uniform vec4 cloudCi, cloudCc, cloudCs;
uniform vec2 cloudCiWind, cloudCcWind, cloudCsWind;
// Mid mixed shells: vec4(coverage, baseKm, density, scale) + vec2 windDir (east, north).
uniform vec4 cloudAc, cloudAs;
uniform vec2 cloudAcWind, cloudAsWind;
// Low & vertical volumetric layers: vec4(coverage, baseKm, thickKm, density) + vec3(scale, windEast, windNorth).
uniform vec4 cloudNs, cloudCb;
uniform vec3 cloudNsGeom, cloudCbGeom;
// The same low and vertical layers for the cloud field, without the empty ones: four vec4 each (see cloudStack.ts).
// First the kinds that the user set, then those of the other regions.
uniform vec4 cloudStack[92];
uniform int cloudStackSize;
uniform vec2 cloudShift;
uniform float cloudTime, cloudEvolve;
uniform int quality;
${FRAGMENT_OUTPUT}`;
