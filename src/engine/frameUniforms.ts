import { projectDirection, type CameraBasis } from "./camera";
import type { Frame } from "./frame";
import type { UniformValues } from "./gl";
import { clamp, mix, smoothstep } from "./mathUtil";
import type { ResolvedScene } from "./settings";

/** The cloud base lifts at least this far (km) above the local terrain floor when peaks are low. */
const CLOUD_FLOOR_AGL_KM = 1.4;
/** Lowest cloud base above the local terrain anchor (km), even when cloudHeight is pulled negative. */
const CLOUD_LOWEST_AGL_KM = 0.35;
/** Minimum default clearance (km) above the local terrain elevation when cloudHeight is 0. */
const CLOUD_DEFAULT_CLEARANCE_KM = 0.65;
/** Maximum physical top of the low/vertical troposphere shell (km ASL) so extreme cloudHeight never clips or explodes. */
const CLOUD_MAX_TOP_KM = 13.5;
const CLOUD_MIN_THICKNESS_KM = 0.45;
/** Baseline altitudes (km ASL) and bounds for the mid (Ac/As) and high (Ci/Cc/Cs) cloud layers. */
const MID_LAYER_BASE_KM = 4.8;
const MID_LAYER_LIFT_SCALE = 0.65;
const MID_LAYER_MIN_GAP_KM = 1.4;
const MID_LAYER_RANGE_KM = [3.2, 8.8] as const;
const HIGH_LAYER_BASE_KM = 10.6;
const HIGH_LAYER_LIFT_SCALE = 0.45;
const HIGH_LAYER_MIN_GAP_KM = 2.0;
const HIGH_LAYER_RANGE_KM = [8.5, 13.8] as const;
/** Cloud drift (km per second of animation): a time-lapse, several times a real breeze. */
const CLOUD_WIND_KM_PER_S: readonly [number, number] = [0.045, 0.02];
/** Plan direction the wind blows toward: fog streaks lie along it and climb the slopes that face it. */
const FOG_WIND_DIRECTION: readonly [number, number] = (() => {
  const [x, z] = CLOUD_WIND_KM_PER_S;
  const length = Math.hypot(x, z);
  return [x / length, z / length];
})();
/** Cloud shapes change as they drift: how far (km per second of animation) the noise that shapes them slides through its volume. */
const CLOUD_EVOLVE_KM_PER_S = 0.004;
/** A lift of the cloud layer (km) from where its clouds start to turn into thin altocumulus, and where they are all of it. */
const ALTO_LIFT_FROM_KM = 0.5, ALTO_LIFT_FULL_KM = 3.5;
/** Depth of an altocumulus layer against the usual one: its cells are flat. */
const ALTO_SHELL_SHARE = 0.38;
/** Fog breathing (radians per second of animation): one breath in about 45 s. */
const FOG_BREATH_RAD_PER_S = 0.14;
/** Wind sway of the trees (radians per second of animation): one swing in about four seconds. */
const WIND_SWAY_RAD_PER_S = 1.6;
const SHAFT_GAIN = 1.1;

/** Cloud layer heights (km ASL) for low, mid, and high decks, safely above terrain, plus weather phases. */
export function cloudLayerUniforms({ scene, time }: Frame, peakHeight: number): UniformValues {
  const valleyFloor = Math.max(scene.waterLevel, scene.earth.patchMinElevationKm);
  const terrainAnchor = Math.max(valleyFloor, scene.earth.elevationKm);
  const localRelief = Math.max(0.2, peakHeight - valleyFloor);
  const ceiling = valleyFloor + Math.max(CLOUD_FLOOR_AGL_KM, localRelief * 0.72 + 0.5);
  const condensation = Math.max(
    terrainAnchor + Math.max(CLOUD_DEFAULT_CLEARANCE_KM, scene.condensationKm),
    valleyFloor + localRelief * scene.cloudPeakShare,
  );
  const usual = Math.max(terrainAnchor + CLOUD_DEFAULT_CLEARANCE_KM, Math.min(ceiling, condensation));
  const cloudBase = Math.max(terrainAnchor + CLOUD_LOWEST_AGL_KM, usual + scene.cloudLift);
  const [shiftX, shiftZ] = scene.cloudShift;
  const [windX, windZ] = CLOUD_WIND_KM_PER_S;
  const high = smoothstep(ALTO_LIFT_FROM_KM, ALTO_LIFT_FULL_KM, scene.cloudLift);
  const effectiveThickness = Math.max(CLOUD_MIN_THICKNESS_KM, scene.cloudThicknessKm * mix(1, ALTO_SHELL_SHARE, high));
  const cloudTop = Math.min(CLOUD_MAX_TOP_KM, cloudBase + effectiveThickness);
  const safeCloudBase = Math.min(cloudBase, cloudTop - CLOUD_MIN_THICKNESS_KM);
  const cloudMidAltKm = clamp(
    Math.max(MID_LAYER_BASE_KM + scene.cloudLift * MID_LAYER_LIFT_SCALE, safeCloudBase + MID_LAYER_MIN_GAP_KM),
    MID_LAYER_RANGE_KM[0],
    MID_LAYER_RANGE_KM[1],
  );
  const cloudHighAltKm = clamp(
    Math.max(HIGH_LAYER_BASE_KM + scene.cloudLift * HIGH_LAYER_LIFT_SCALE, cloudMidAltKm + HIGH_LAYER_MIN_GAP_KM),
    HIGH_LAYER_RANGE_KM[0],
    HIGH_LAYER_RANGE_KM[1],
  );
  return {
    fogWind: FOG_WIND_DIRECTION,
    cloudBase: safeCloudBase,
    cloudHigh: high,
    cloudTop,
    cloudMidAltKm,
    cloudHighAltKm,
    cloudShift: [shiftX + windX * time, shiftZ + windZ * time],
    cloudTime: time,
    cloudEvolve: CLOUD_EVOLVE_KM_PER_S * time,
    fogPhase: FOG_BREATH_RAD_PER_S * time,
    windPhase: WIND_SWAY_RAD_PER_S * time,
  };
}

/** Where the sun shows on the screen, and the strength of its light shafts. */
export function sunShaftUniforms(basis: CameraBasis, scene: ResolvedScene, aspect: number): UniformValues {
  const onScreen = projectDirection(basis, scene.sunDir, aspect);
  if (!onScreen) return { emitter: [0.5, 0.5], shaft: [0, 0, 0] };
  const edge = Math.min(onScreen[0], onScreen[1], 1 - onScreen[0], 1 - onScreen[1]);
  const inFrame = Math.min(1, Math.max(0, (edge + 0.03) * 8));
  const energy = inFrame * scene.haze * scene.haloStrength * SHAFT_GAIN;
  return { emitter: onScreen, shaft: scene.sunColor.map((c) => Math.sqrt(c) * energy) };
}
