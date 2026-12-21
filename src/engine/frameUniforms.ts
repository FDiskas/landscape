import { projectDirection, type CameraBasis } from "./camera";
import type { Frame } from "./frame";
import type { UniformValues } from "./gl";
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
