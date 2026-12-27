import { NOISE_TILE_KM, TILE_KM } from "./bakeLayout";
import { projectDirection, type CameraBasis } from "./camera";
import { celestialFrameForSky } from "./celestial";
import { enuFrameAt, worldTileOrigin } from "./earthDem";
import type { Frame } from "./frame";
import type { UniformValues } from "./gl";
import { lightningUniforms } from "./lightning";
import type { AccumulateOptions, ImageTarget, TileResolveSpec } from "./landscapeRenderer";
import { seaUniforms } from "./seaSpectrum";
import type { ResolvedScene } from "./settings";

/** Cloud drift (km per second of animation): a time-lapse, several times a real breeze. */
const CLOUD_WIND_KM_PER_S: readonly [number, number] = [0.045, 0.02];
/** Plan direction the wind blows toward: fog streaks lie along it and climb the slopes that face it. */
const FOG_WIND_DIRECTION: readonly [number, number] = (() => {
  const [x, z] = CLOUD_WIND_KM_PER_S;
  const length = Math.hypot(x, z);
  return [x / length, z / length];
})();
/** Cloud shapes change as they drift: how far (km per second of animation) the noise slides through its volume. */
const CLOUD_EVOLVE_KM_PER_S = 0.004;
/** Fog breathing (radians per second of animation): one breath in about 45 s. */
const FOG_BREATH_RAD_PER_S = 0.14;
/** Wind sway of the trees (radians per second of animation): one swing in about four seconds. */
const WIND_SWAY_RAD_PER_S = 1.6;
const SHAFT_GAIN = 1.1;
/** Overcast sheets (As/St/Ns) damp screen-space light shafts as direct sun diffuses. */
const OVERCAST_SHAFT_DAMPING = 0.85;

/** Animation phases and wind drift for clouds, fog, and trees. Layer altitudes come directly from cloudLayers.ts. */
export function cloudLayerUniforms({ scene, camera, time }: Frame): UniformValues {
  const [shiftX, shiftZ] = scene.cloudShift;
  const [windX, windZ] = CLOUD_WIND_KM_PER_S;
  return {
    fogWind: FOG_WIND_DIRECTION,
    cloudShift: [shiftX + (camera.offsetX ?? 0) + windX * time, shiftZ + (camera.offsetZ ?? 0) + windZ * time],
    waveOffset: [camera.offsetX ?? 0, camera.offsetZ ?? 0],
    cloudTime: time,
    cloudEvolve: CLOUD_EVOLVE_KM_PER_S * time,
    fogPhase: FOG_BREATH_RAD_PER_S * time,
    windPhase: WIND_SWAY_RAD_PER_S * time,
  };
}

/** Where the sun shows on the screen, and the strength of its light shafts. */
export function sunShaftUniforms(basis: CameraBasis, scene: ResolvedScene, aspect: number, crop: readonly [number, number] = [1, 1]): UniformValues {
  const onScreen = projectDirection(basis, scene.sunDir, aspect);
  if (!onScreen) return { emitter: [0.5, 0.5], shaft: [0, 0, 0] };
  const edge = .5 - Math.max(Math.abs(onScreen[0] - .5) * crop[0], Math.abs(onScreen[1] - .5) * crop[1]);
  const inFrame = Math.min(1, Math.max(0, (edge + 0.03) * 8));
  const cloudClear = 1 - scene.cloudSystem.sunDiffusion * OVERCAST_SHAFT_DAMPING;
  const energy = inFrame * scene.haze * scene.haloStrength * cloudClear * SHAFT_GAIN;
  return { emitter: onScreen, shaft: scene.sunColor.map((c) => Math.sqrt(c) * energy) };
}

/** Latitude and longitude (degrees) of the view's tangent patch. */
export function viewOrigin({ camera, scene }: Frame): { readonly lat: number; readonly lon: number } {
  return { lat: camera.lat ?? scene.earth.latDeg, lon: camera.lon ?? scene.earth.lonDeg };
}

/** The place, its weather and its light: everything the bakes and the camera pass share. */
export function environmentUniforms(frame: Frame, peakHeightKm: number) {
  const { lat, lon } = viewOrigin(frame);
  const enu = enuFrameAt(lat, lon);
  const { scene, camera, time } = frame;
  return {
    ...scene.shading,
    ...cloudLayerUniforms(frame),
    ...seaUniforms(scene.waterModel, [camera.offsetX ?? 0, camera.offsetZ ?? 0], time),
    earthEast: enu.east,
    earthUp: enu.up,
    earthNorth: enu.north,
    cloudOriginFrac: worldTileOrigin(enu, NOISE_TILE_KM).frac,
    tileSize: TILE_KM,
    maxHeight: peakHeightKm,
    patchShare: frame.patchShare ?? 1,
  };
}

export interface StarUniformSource {
  readonly faceSize: number;
  readonly encoded: number;
}

/** The sky's orientation and which star map is loaded. */
export function starUniforms(frame: Frame, stars: StarUniformSource): UniformValues {
  const celestial = celestialFrameForSky({
    latDeg: viewOrigin(frame).lat,
    emitterDir: frame.scene.sunDir,
    isMoonlight: frame.scene.isMoonlight,
  });
  return {
    starMapFaceSize: stars.faceSize,
    starMapEncoded: stars.encoded,
    celestialEast: celestial.east,
    celestialUp: celestial.up,
    celestialNorth: celestial.north,
  };
}

/** Where in its pixel (-0.5 to 0.5) a sample's rays pass. */
export function subpixelOffset(sample: number): readonly [number, number] {
  return [((sample * 0.754877666 + 0.5) % 1) - 0.5, ((sample * 0.56984029 + 0.5) % 1) - 0.5];
}

/** Low-discrepancy offsets of one sample: sub-pixel position, march jitter, choice of mirrored rays and blue-noise shift. */
export function sampleSequenceUniforms(sample: number): UniformValues {
  return {
    blueSequence: [(sample * 0.8191725134) % 1, (sample * 0.6710436067) % 1, (sample * 0.5497004779) % 1],
    subpixel: subpixelOffset(sample),
    sequence: (sample * 0.61803398875) % 1,
    mirrorSequence: (sample * 0.41421356237) % 1,
  };
}

export function cameraUniforms(basis: CameraBasis, altitudeKm: number): UniformValues {
  return {
    eye: basis.eye,
    camForward: basis.forward,
    camRight: basis.right,
    camUp: basis.up,
    tanHalfFov: basis.tanHalfFov,
    cameraAltitudeKm: altitudeKm,
  };
}

/** Where the drawn pixels lie in the whole picture. */
export function imageUniforms(target: ImageTarget, options: AccumulateOptions): UniformValues {
  return {
    resolution: [target.width, target.height],
    fullResolution: options.fullResolution ?? [target.width, target.height],
    tileOrigin: options.tileOrigin ?? [0, 0],
    stillPicture: 0,
    movingPicture: options.live ? 1 : 0,
  };
}

function cropFor(frame: Frame, aspect: number): readonly [number, number] {
  const relative = aspect / (frame.viewAspect ?? aspect);
  return [Math.min(1, relative), Math.min(1, 1 / relative)];
}

/** Lens pass inputs for a whole picture resolved from one target. */
export function finishUniforms(
  frame: Frame,
  basis: CameraBasis,
  size: { readonly source: ImageTarget; readonly width: number; readonly height: number },
): UniformValues {
  const aspect = size.source.width / size.source.height;
  const cropScale = cropFor(frame, aspect);
  return {
    cropScale,
    ...frame.scene.grade,
    ...sunShaftUniforms(basis, frame.scene, aspect, cropScale),
    ...lightningUniforms(frame.flash, basis, aspect),
    resolution: [size.width, size.height],
    fullResolution: [size.width, size.height],
    tileOrigin: [0, 0],
    tilePad: 0,
    guideLodShift: 0,
    sourceHeight: size.source.height / cropScale[1],
  };
}

/** Lens pass inputs for one padded tile, with bloom and light shafts from the small global guide. */
export function tileFinishUniforms(frame: Frame, basis: CameraBasis, { spec, guideHeight }: { readonly spec: TileResolveSpec; readonly guideHeight: number }): UniformValues {
  const aspect = spec.fullWidth / spec.fullHeight;
  const cropScale = cropFor(frame, aspect);
  return {
    cropScale,
    ...frame.scene.grade,
    ...sunShaftUniforms(basis, frame.scene, aspect, cropScale),
    ...lightningUniforms(frame.flash, basis, aspect),
    resolution: [spec.tileWidth, spec.tileHeight],
    fullResolution: [spec.fullWidth, spec.fullHeight],
    tileOrigin: [spec.tileX, spec.tileY],
    tilePad: spec.pad,
    guideLodShift: Math.log2(Math.max(1, spec.fullHeight / guideHeight)),
    sourceHeight: spec.fullHeight / cropScale[1],
  };
}

/** Copies pixel rows into the opposite vertical order: GPU images start at the bottom row, pictures at the top. */
export function flipRows(pixels: Uint8Array, width: number, height: number): Uint8ClampedArray<ArrayBuffer> {
  const row = width * 4;
  const flipped = new Uint8ClampedArray(row * height);
  for (let y = 0; y < height; y++) flipped.set(pixels.subarray(y * row, (y + 1) * row), (height - 1 - y) * row);
  return flipped;
}
