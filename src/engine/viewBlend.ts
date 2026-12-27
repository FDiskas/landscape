import type { UniformValues } from "./gl";
import { mix } from "./mathUtil";
import type { ResolvedScene, SceneSettings } from "./settings";

/** Settings that change little by little. The others shape the land or the clouds of a place, or have no values in between. */
const GRADUAL_KEYS = [
  "elevation", "snow", "greenery", "forest", "flowers", "ripples", "haze", "fog", "fogHeight",
  "exposure", "contrast", "saturation", "warmth", "bloom", "grain", "vignette",
] as const satisfies readonly (keyof SceneSettings)[];

/** What the lighting preset gives to the scene's uniforms. */
const LIGHT_KEYS = ["sunColor", "zenith", "horizon", "below", "skyLight", "bounce", "halo", "stars", "haze"] as const;

export interface SettingsPair {
  readonly from: SceneSettings;
  readonly to: SceneSettings;
}

/** From one compass bearing (degrees) to another, the short way round. */
function mixBearing(from: number, to: number, share: number): number {
  const turn = ((((to - from + 180) % 360) + 360) % 360) - 180;
  return ((((from + turn * share + 180) % 360) + 360) % 360) - 180;
}

/** Settings on the way between two views. What cannot change gradually is taken from `base`, which is one of them. */
export function blendSettings({ from, to }: SettingsPair, share: number, base: SceneSettings): SceneSettings {
  if (share <= 0 && base === from) return from;
  if (share >= 1 && base === to) return to;
  const gradual = Object.fromEntries(GRADUAL_KEYS.map((key) => [key, mix(from[key], to[key], share)]));
  return { ...base, ...gradual, bearing: mixBearing(from.bearing, to.bearing, share) };
}

function mixUniforms(from: UniformValues, to: UniformValues, { keys, share }: { readonly keys: readonly string[]; readonly share: number }): UniformValues {
  const mixed = keys.map((key) => {
    const [a, b] = [from[key], to[key]];
    if (typeof a === "number" && typeof b === "number") return [key, mix(a, b, share)];
    return [key, Array.from(a as ArrayLike<number>, (value, index) => mix(value, (b as ArrayLike<number>)[index]!, share))];
  });
  return { ...from, ...Object.fromEntries(mixed) };
}

/** The scene with a share of the light that it has under another lighting preset. */
export function blendLight(scene: ResolvedScene, other: ResolvedScene, share: number): ResolvedScene {
  if (share <= 0) return scene;
  const [red, green, blue] = [0, 1, 2].map((channel) => mix(scene.sunColor[channel]!, other.sunColor[channel]!, share)) as [number, number, number];
  return {
    ...scene,
    sunColor: [red, green, blue],
    haloStrength: mix(scene.haloStrength, other.haloStrength, share),
    stars: mix(scene.stars, other.stars, share),
    haze: mix(scene.haze, other.haze, share),
    shading: mixUniforms(scene.shading, other.shading, { keys: LIGHT_KEYS, share }),
    grade: mixUniforms(scene.grade, other.grade, { keys: Object.keys(scene.grade), share }),
  };
}
