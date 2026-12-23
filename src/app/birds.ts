import type { CameraBasis } from "../engine/camera";
import type { Vec3 } from "../engine/catalog";

/** What the flock needs to know about the view it flies in and is drawn into. */
export interface BirdView {
  readonly basis: CameraBasis;
  readonly seed: number;
  readonly time: number;
  readonly altitude: number;
  readonly viewTanHalfFov: number;
  /** Size of the image the birds are drawn into, in pixels. */
  readonly width: number;
  readonly height: number;
  readonly haze: number;
  /** Ground height (km) at a point. */
  readonly groundHeight: (x: number, z: number) => number;
}

interface Bird {
  position: Vec3;
  velocity: Vec3;
  /** Wing beat phase (radians) and beats per second. */
  phase: number;
  flapping: boolean;
  opacity: number;
  /** Wingspan (km). */
  readonly span: number;
}

const FLOCK_SIZE = 9;
/** Cruising speed (km/s): a raven or chough, about 12 m/s. */
const CRUISE = 0.012;
const CELL_KM = .29;
const PASS_SECONDS = 19;
/**
 * A bird smaller than this share of the image height reads as a speck of dirt,
 * not a bird, so it is not drawn; it fades in up to the second share.
 */
const SPAN_SHARE: readonly [number, number] = [0.011, 0.02];
/** Haze fades a bird by this much per km at haze 1. */
const HAZE_PER_KM = 0.55;
const OCCLUSION_SAMPLES = 12;
const INK = "18, 20, 24";

const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const scale = (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const length = (a: Vec3) => Math.sqrt(dot(a, a));
const normalize = (a: Vec3): Vec3 => scale(a, 1 / Math.max(1e-9, length(a)));
/** An analytic flight segment per world cell. Starting a still never advances a flock. */
export class BirdFlock {
  draw(context: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, view: BirdView): void {
    if (view.time <= 0 || view.altitude >= 10) return;
    context.lineCap = "round";
    context.lineJoin = "round";
    const [x, , z] = view.basis.eye;
    const pass = Math.floor(view.time / PASS_SECONDS);
    const age = view.time - pass * PASS_SECONDS;
    const opacity = Math.min(1, age, PASS_SECONDS - age);
    for (let dz = -1; dz <= 1; dz++) {
      for (let dx = -1; dx <= 1; dx++) {
        const i = Math.floor(x / CELL_KM) + dx, j = Math.floor(z / CELL_KM) + dz;
        const phase = i * 31.7 + j * 73.1 + pass * 11.46 + view.seed;
        const heading = Math.sin(phase) * Math.PI + .32 * Math.sin(age * .24);
        const velocity: Vec3 = [Math.sin(heading) * CRUISE, 0, Math.cos(heading) * CRUISE];
        const cx = (i + .5) * CELL_KM + velocity[0] * (age - PASS_SECONDS / 2);
        const cz = (j + .5) * CELL_KM + velocity[2] * (age - PASS_SECONDS / 2);
        if (Math.hypot(x - cx, z - cz) > .25) continue;
        const ground = view.groundHeight(cx, cz);
        for (let k = 0; k < FLOCK_SIZE; k++) {
          const beat = phase + k * 4.77;
          const bx = cx + .024 * Math.sin(beat + age * .11);
          const bz = cz + .025 * Math.cos(beat * 2.37 + age * .07);
          const by = Math.max(ground + .08 + .008 * Math.cos(beat), view.groundHeight(bx, bz) + .04);
          this.drawBird(context, view, {
            position: [bx, by, bz], velocity, opacity,
            flapping: Math.sin(age * 1.7 + beat) > -.2,
            phase: beat + age * (22 + 3 * Math.cos(beat)),
            span: .0013 + .0002 * Math.sin(beat * 2.1),
          });
        }
      }
    }
  }

  /** Pixel position and distance (km) of a point, or null when it is behind the camera. */
  private project(view: BirdView, point: Vec3): { x: number; y: number; depth: number } | null {
    const { eye, forward, right, up, tanHalfFov } = view.basis;
    const offset = sub(point, eye);
    const depth = dot(offset, forward);
    if (depth <= 0.005) return null;
    const aspect = view.width / view.height;
    const x = dot(offset, right) / (depth * tanHalfFov * aspect);
    const y = dot(offset, up) / (depth * tanHalfFov);
    if (Math.abs(x) > 1.2 || Math.abs(y) > 1.2) return null;
    return { x: (0.5 + x / 2) * view.width, y: (0.5 - y / 2) * view.height, depth };
  }

  /** How much a bird shows by its size on the image: 0 when too small to read as a bird or out of view, up to 1. */
  private sizeFade(view: BirdView, bird: Bird): number {
    const body = this.project(view, bird.position);
    if (!body) return 0;
    const share = bird.span / (2 * body.depth * view.viewTanHalfFov);
    const [least, full] = SPAN_SHARE;
    return Math.max(0, Math.min(1, (share - least) / (full - least)));
  }

  /** Whether the terrain stands between the eye and a point. */
  private hidden(view: BirdView, point: Vec3): boolean {
    const eye = view.basis.eye;
    // The first sample is skipped: the camera rides a few metres over the ground, which may rise right in front of it.
    for (let i = 2; i < OCCLUSION_SAMPLES; i++) {
      const p = add(eye, scale(sub(point, eye), i / OCCLUSION_SAMPLES));
      if (view.groundHeight(p[0], p[2]) > p[1]) return true;
    }
    return false;
  }

  private drawBird(context: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, view: BirdView, bird: Bird): void {
    const body = this.project(view, bird.position);
    const size = this.sizeFade(view, bird);
    if (!body || size <= 0 || this.hidden(view, bird.position)) return;
    const distance = length(sub(bird.position, view.basis.eye));
    const alpha = bird.opacity * size * Math.exp(-distance * HAZE_PER_KM * view.haze);
    if (alpha < 0.03) return;
    // Wings span across the flight direction; a beat lifts and drops the tips, a glide holds them in a shallow V.
    const across = normalize([bird.velocity[2], 0, -bird.velocity[0]]);
    const half = bird.span / 2;
    const lift = bird.flapping ? Math.sin(bird.phase) * half * 0.7 : half * 0.18;
    const elbowLift = bird.flapping ? Math.sin(bird.phase - 0.6) * half * 0.35 : half * 0.1;
    const point = (side: number, reach: number, rise: number) => this.project(view, add(bird.position, add(scale(across, side * reach), [0, rise, 0])));
    const tips = [point(1, half, lift), point(-1, half, lift)];
    const elbows = [point(1, half * 0.5, elbowLift), point(-1, half * 0.5, elbowLift)];
    const pixelsPerKm = view.height / (2 * body.depth * view.basis.tanHalfFov);
    context.strokeStyle = `rgba(${INK}, ${alpha.toFixed(3)})`;
    context.lineWidth = Math.max(0.8, bird.span * pixelsPerKm * 0.09);
    context.beginPath();
    for (let side = 0; side < 2; side++) {
      const tip = tips[side];
      const elbow = elbows[side];
      if (!tip || !elbow) continue;
      context.moveTo(body.x, body.y);
      context.quadraticCurveTo(elbow.x, elbow.y, tip.x, tip.y);
    }
    context.stroke();
  }
}
