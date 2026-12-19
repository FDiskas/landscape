/** Inputs of the camera pass: textures, camera, sun, sky, weather and water uniforms. */
export const UNIFORMS = /* glsl */ `
uniform sampler2D heightTex, surfaceTex, shadowTex, valleyFloorTex, history, blueNoiseTex, earthDemTex;
uniform sampler3D noiseTex;
uniform samplerCube starMapTex;
uniform vec2 resolution, subpixel;
uniform float sequence, blend;
uniform vec3 blueSequence;
uniform vec3 eye, camForward, camRight, camUp;
uniform vec3 earthEast, earthUp, earthNorth;
uniform vec3 weatherAnchor, cloudOriginFrac, cloudSeed;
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
// Plan direction the wind blows toward.
uniform vec2 fogWind;
// Phase (radians) of the fog's slow breathing: it follows the animation clock, so a frozen frame has one fixed phase.
uniform float fogPhase;
// Phase (radians) of the wind in the trees, from the same clock: a frozen frame has one fixed pose.
uniform float windPhase;
uniform vec3 waterAbsorb, waterScatter, rockTint, desertSand;
uniform float aridity, duneStrength, wetland, glacier;
// Low cloud (the volume layer): its sky cover, base and top (km), how tall its puffs grow and by how much the sky cover raises them, how much of it is a sheet, how dark its bases are.
uniform float cloudCoverage, cloudGlobalCover, cloudStorm, cloudManual;
uniform float cloudBase, cloudTop, cloudMidAltKm, cloudHighAltKm;
uniform float cloudTower, cloudTowerShift, cloudLayer, cloudDark;
// The kind of low cloud: how complete and featureless (stratus, nimbostratus), its extinction against the tuned one, how much of it is cumulonimbus with an anvil.
uniform float cloudSolid, cloudDensity, cloudAnvil;
// How high the layer has been lifted (0..1): its clouds turn from cumulus into thin altocumulus, small cells with wide gaps.
uniform float cloudHigh;
// Sky cover of the veils in the dome: cirrus, cirrocumulus, cirrostratus; altocumulus, altostratus.
uniform vec3 cloudIce;
uniform vec2 cloudMid;
// Cloud over the whole sky: how much the sun's shadows lose their edge, and the share of the sky's own light it takes away.
uniform float cloudSunDiffusion, cloudAmbientCut;
uniform vec2 cloudShift;
uniform float cloudTime, cloudEvolve;
uniform int quality;
out vec4 frag;
`;
