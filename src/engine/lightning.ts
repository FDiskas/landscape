import { EARTH_RADIUS_KM } from "./earthDem";
import { projectDirection, type CameraBasis } from "./camera";
import type { Vec3 } from "./catalog";
import type { UniformValues } from "./gl";
import { clamp, mix, smoothstep } from "./mathUtil";
import type { ResolvedScene } from "./settings";

/** One stroke of lightning at one moment. */
export interface LightningFlash {
  /** Where the channel leaves the cloud, and where it meets the ground (km). */
  readonly top: Vec3;
  readonly foot: Vec3;
  /** Share of the channel, from the top, that no hill in front of it hides. */
  readonly inSight: number;
  /** 0 at rest, about 1 at the first pulse. */
  readonly brightness: number;
  /** Shapes the channel: another number is another bolt. */
  readonly seed: number;
}

/** What the storm must know about the view in which it strikes. */
export interface LightningView {
  readonly eye: Vec3;
  readonly forward: Vec3;
  readonly groundHeight: (x: number, z: number) => number;
}

interface Strike {
  readonly startedAt: number;
  readonly top: Vec3;
  readonly foot: Vec3;
  readonly seed: number;
}

/** A sky with fewer storm clouds than this has no lightning. */
const LEAST_STORM_COVER = 0.08;
const STRIKE_SECONDS = 0.6;
/** Seconds from one strike to the next. */
const PAUSE_SECONDS = { least: 4, most: 13 } as const;
const DISTANCE_KM = { least: 4, most: 17 } as const;
/** Most strikes fall where the camera looks: within this angle (radians) of its heading. */
const AHEAD_RAD = 0.5;
const AHEAD_SHARE = 0.75;
const SIGHT_SAMPLES = 16;
/** From this high (km) a strike is only a faint light in the clouds, then nothing. */
const FADES_AT_KM: readonly [number, number] = [20, 60];

/** Two pulses, as in a real stroke: the first, and a weaker one along the same channel. */
export function strikeBrightness(ageSeconds: number): number {
  if (ageSeconds < 0 || ageSeconds > STRIKE_SECONDS) return 0;
  const fading = 1 - smoothstep(STRIKE_SECONDS * 0.8, STRIKE_SECONDS, ageSeconds);
  return fading * (Math.exp(-ageSeconds * 12) + 0.64 * Math.exp(-Math.abs(ageSeconds - 0.2) * 33));
}

/** Share of the way down from `top` to `foot` that the ground between them and the eye leaves in sight. */
function shareInSight({ eye, groundHeight }: LightningView, top: Vec3, foot: Vec3): number {
  const across = Math.hypot(foot[0] - eye[0], foot[2] - eye[2]);
  let steepest = -Infinity;
  for (let i = 1; i < SIGHT_SAMPLES; i++) {
    const share = i / SIGHT_SAMPLES;
    const ground = groundHeight(mix(eye[0], foot[0], share), mix(eye[2], foot[2], share));
    steepest = Math.max(steepest, (ground - eye[1]) / (across * share));
  }
  const lowestInSight = eye[1] + steepest * across;
  return clamp((top[1] - lowestInSight) / Math.max(top[1] - foot[1], 1e-3), 0, 1);
}

/** Decides when and where lightning strikes. It keeps its own clock, so it also strikes over a paused view. */
export class LightningStorm {
  private strike: Strike | null = null;
  private nextAt: number | null = null;

  constructor(private readonly random: () => number = Math.random) {}

  /** Seconds until the next strike, or null when the sky has no storm in it. */
  secondsToNext(now: number): number | null {
    return this.nextAt === null ? null : Math.max(0, this.nextAt - now);
  }

  /** The light of the storm at this moment, or null between two strikes. */
  flashAt(now: number, scene: ResolvedScene, view: LightningView): LightningFlash | null {
    const storm = scene.cloudSystem.layers.cumulonimbus;
    if (storm.effectiveCoverage * scene.weatherShare < LEAST_STORM_COVER || view.eye[1] > FADES_AT_KM[1]) {
      this.strike = null;
      this.nextAt = null;
      return null;
    }
    this.nextAt ??= now + this.pause();
    if (now >= this.nextAt) {
      this.strike = this.strikeNear(now, storm.effectiveBaseKm, view);
      this.nextAt = now + STRIKE_SECONDS + this.pause();
    }
    if (!this.strike) return null;
    const brightness = strikeBrightness(now - this.strike.startedAt) * (1 - smoothstep(...FADES_AT_KM, view.eye[1]));
    if (brightness <= 0) {
      this.strike = null;
      return null;
    }
    const { top, foot, seed } = this.strike;
    return { top, foot, seed, brightness, inSight: shareInSight(view, top, foot) };
  }

  private pause(): number {
    return mix(PAUSE_SECONDS.least, PAUSE_SECONDS.most, this.random());
  }

  private strikeNear(now: number, baseKm: number, { eye, forward, groundHeight }: LightningView): Strike {
    const spread = this.random() < AHEAD_SHARE ? AHEAD_RAD : Math.PI;
    const heading = Math.atan2(forward[0], forward[2]) + (this.random() * 2 - 1) * spread;
    const distance = mix(DISTANCE_KM.least, DISTANCE_KM.most, this.random());
    const x = eye[0] + Math.sin(heading) * distance;
    const z = eye[2] + Math.cos(heading) * distance;
    const lean = (this.random() - 0.5) * baseKm * 0.7;
    const horizonDrop = distance ** 2 / (2 * EARTH_RADIUS_KM);
    return {
      startedAt: now,
      top: [x + lean * Math.cos(heading), baseKm - horizonDrop, z - lean * Math.sin(heading)],
      foot: [x, groundHeight(x, z) - horizonDrop, z],
      seed: this.random() * 100,
    };
  }
}

/** Reach (km) of the light that a strike gives the clouds around it. */
const GLOW_KM = 5;
/** Width (km) of the bright channel as the eye and a camera see it. */
const CHANNEL_KM = 0.012;
/** Rain and haze dim the channel by this much per km. */
const DIMMED_PER_KM = 0.045;
/** The light of a strike outside the picture: the whole sky brightens a little. */
const OUT_OF_SIGHT_GLOW = 0.3;

const NO_LIGHTNING: UniformValues = { boltLine: [0, 0, 0, 0], boltShape: [0, 0, 0, 0], boltGlow: [0, 0, 1, 0] };

/** Where the lens pass draws the strike. Lengths on the picture are in units of its height. */
export function lightningUniforms(flash: LightningFlash | undefined, basis: CameraBasis, aspect: number): UniformValues {
  if (!flash) return NO_LIGHTNING;
  const fromEye = (point: Vec3): Vec3 => [point[0] - basis.eye[0], point[1] - basis.eye[1], point[2] - basis.eye[2]];
  const top = projectDirection(basis, fromEye(flash.top), aspect);
  const foot = projectDirection(basis, fromEye(flash.foot), aspect);
  if (!top || !foot) return { ...NO_LIGHTNING, boltGlow: [0.5, 1, 4, flash.brightness * OUT_OF_SIGHT_GLOW] };
  const distance = Math.hypot(...fromEye(flash.top));
  const perKm = 1 / (2 * basis.tanHalfFov * distance);
  return {
    boltLine: [...top, ...foot],
    boltShape: [CHANNEL_KM * perKm, flash.seed, flash.inSight, flash.brightness * Math.exp(-distance * DIMMED_PER_KM)],
    boltGlow: [top[0], top[1], GLOW_KM * perKm, flash.brightness],
  };
}

/** A headset fills the whole view, so a strike brightens the picture there by at most this share. */
const MOST_VR_GLOW = 0.35;

/** What VR draws the strike with. The flash is given in km from the scene's camera; lengths of the channel are angles. */
export function vrLightningUniforms({ top, foot, brightness, seed }: LightningFlash): UniformValues {
  const distance = Math.hypot(...top);
  const length = Math.hypot(foot[0] - top[0], foot[1] - top[1], foot[2] - top[2]);
  const wholeChannel = 1;
  return {
    boltTop: top,
    boltFoot: foot,
    boltSpan: length / distance,
    boltShape: [CHANNEL_KM / distance, seed, wholeChannel, brightness * Math.exp(-distance * DIMMED_PER_KM)],
    glowKm: GLOW_KM,
    glowBrightness: brightness * MOST_VR_GLOW,
  };
}
