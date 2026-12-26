import type { UniformValues } from "../gl";
import type { ResolvedScene } from "../settings";

export interface MotionMoment {
  /** Since the person came. */
  readonly seconds: number;
  /** For a person who asked for less motion: water and rain stand still. */
  readonly isCalm: boolean;
}

/** What VR needs to move the water and the rain of a still picture, and to draw its rainbow. */
export function motionUniforms({ shading, grade }: Pick<ResolvedScene, "shading" | "grade">, { seconds, isCalm }: MotionMoment): UniformValues {
  return { ...shading, ...grade, motionSeconds: seconds, motionStrength: isCalm ? 0 : 1 };
}
