import type { CameraBasis } from "../engine/camera";
import type { Vec3 } from "../engine/catalog";

/** What the flock needs to know about the view it flies in and is drawn into. */
export interface BirdView {
  readonly basis: CameraBasis;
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
  readonly flapRate: number;
  /** Seconds left to flap, then to glide, in turn. */
  flapping: boolean;
  bout: number;
  /** Wingspan (km). */
  readonly span: number;
}

const FLOCK_SIZE = 9;
/** Cruising speed (km/s): a raven or chough, about 12 m/s. */
const CRUISE = 0.012;
const SPAWN_AHEAD_KM: readonly [number, number] = [0.05, 0.12];
const SPAWN_SPREAD_KM = 0.025;
const SPAWN_ACROSS_KM = 0.04;
/** Height (km) above the ground the flock keeps, and the least clearance before it climbs. */
const FLIGHT_HEIGHT_KM = 0.08;
const MIN_CLEARANCE_KM = 0.05;
/** The flock is sent back into view once it is this far (km) from the eye or out of sight this long (s). */
const LOST_DISTANCE_KM = 0.25;
const LOST_SECONDS = 2;
/** The flock leaves at this angle (radians) off the view direction, so it stays in view a while. */
const DEPARTURE: readonly [number, number] = [0.4, 1.1];
/**
 * A bird smaller than this share of the image height reads as a speck of dirt,
 * not a bird, so it is not drawn; it fades in up to the second share.
 */
const SPAN_SHARE: readonly [number, number] = [0.011, 0.02];
const SEPARATION_KM = 0.012;
/** Steepest climb or descent, as a share of the speed. */
const MAX_RISE = 0.3;
const STEER = { cohesion: 0.04, alignment: 0.6, separation: 0.9, height: 0.25, wander: 0.35 } as const;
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
const between = (low: number, high: number) => low + Math.random() * (high - low);

/** A velocity of the given speed in the steered direction; birds climb and sink at a shallow angle only. */
function levelFlight(direction: Vec3, speed: number): Vec3 {
  const rise = Math.max(-MAX_RISE, Math.min(MAX_RISE, normalize(direction)[1])) * speed;
  const [x, , z] = scale(normalize([direction[0], 0, direction[2]]), Math.sqrt(speed * speed - rise * rise));
  return [x, rise, z];
}

/**
 * A small flock that flies in the landscape, not on the screen: birds keep
 * together, keep their height over the ground, flap in bouts and glide
 * between them. Drawn as dark silhouettes that the terrain hides and the haze fades.
 */
export class BirdFlock {
  private birds: Bird[] = [];
  private heading = Math.random() * Math.PI * 2;
  private outOfSight = 0;

  get hasBirds(): boolean {
    return this.birds.length > 0;
  }

  step(dt: number, view: BirdView): void {
    if (this.isLost(dt, view)) this.spawn(view);
    this.heading += (Math.random() - 0.5) * STEER.wander * dt * 4;
    const centre = scale(this.birds.reduce((sum, bird) => add(sum, bird.position), [0, 0, 0] as Vec3), 1 / this.birds.length);
    const drift = scale(this.birds.reduce((sum, bird) => add(sum, bird.velocity), [0, 0, 0] as Vec3), 1 / this.birds.length);
    const course: Vec3 = [Math.sin(this.heading) * CRUISE, 0, Math.cos(this.heading) * CRUISE];
    for (const bird of this.birds) {
      const ground = view.groundHeight(bird.position[0], bird.position[2]);
      const ahead = add(bird.position, scale(bird.velocity, 8));
      const groundAhead = Math.max(ground, view.groundHeight(ahead[0], ahead[2]));
      const climb = groundAhead + FLIGHT_HEIGHT_KM - bird.position[1];
      let steer = scale(sub(centre, bird.position), STEER.cohesion);
      steer = add(steer, scale(sub(add(drift, course), scale(bird.velocity, 2)), STEER.alignment));
      steer = add(steer, [0, climb * STEER.height, 0]);
      for (const other of this.birds) {
        const away = sub(bird.position, other.position);
        const gap = length(away);
        if (other !== bird && gap < SEPARATION_KM) steer = add(steer, scale(normalize(away), (SEPARATION_KM - gap) * STEER.separation));
      }
      bird.velocity = levelFlight(add(bird.velocity, scale(steer, dt)), CRUISE * (bird.flapping ? 1.05 : 0.95));
      bird.position = add(bird.position, scale(bird.velocity, dt));
      const clearance = bird.position[1] - groundAhead;
      if (clearance < MIN_CLEARANCE_KM) bird.position = add(bird.position, [0, MIN_CLEARANCE_KM - clearance, 0]);
      this.beat(bird, dt);
    }
  }

  draw(context: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, view: BirdView): void {
    context.lineCap = "round";
    context.lineJoin = "round";
    for (const bird of this.birds) this.drawBird(context, view, bird);
  }

  private beat(bird: Bird, dt: number): void {
    bird.bout -= dt;
    if (bird.bout <= 0) {
      bird.flapping = !bird.flapping;
      bird.bout = bird.flapping ? between(1.2, 3.5) : between(0.8, 2.5);
    }
    if (bird.flapping) bird.phase += bird.flapRate * Math.PI * 2 * dt;
  }

  private isLost(dt: number, view: BirdView): boolean {
    if (this.birds.length === 0) return true;
    const eye = view.basis.eye;
    const visible = this.birds.some((bird) => this.sizeFade(view, bird) > 0);
    this.outOfSight = visible ? 0 : this.outOfSight + dt;
    const nearest = Math.min(...this.birds.map((bird) => length(sub(bird.position, eye))));
    return nearest > LOST_DISTANCE_KM || this.outOfSight > LOST_SECONDS;
  }

  /** Starts the flock ahead of the camera, flying off at a slant. */
  private spawn(view: BirdView): void {
    const { eye, forward, right } = view.basis;
    const level = normalize([forward[0], 0, forward[2]]);
    const [x, , z] = add(add(eye, scale(level, between(...SPAWN_AHEAD_KM))), scale(right, between(-SPAWN_ACROSS_KM, SPAWN_ACROSS_KM)));
    const height = Math.max(view.groundHeight(x, z) + FLIGHT_HEIGHT_KM * between(0.7, 1.4), eye[1] + between(-0.02, 0.06));
    const centre: Vec3 = [x, height, z];
    const side = Math.random() < 0.5 ? 1 : -1;
    this.heading = Math.atan2(level[0], level[2]) + side * between(...DEPARTURE);
    const velocity: Vec3 = [Math.sin(this.heading) * CRUISE, 0, Math.cos(this.heading) * CRUISE];
    this.birds = Array.from({ length: FLOCK_SIZE }, () => ({
      position: add(centre, [between(-1, 1) * SPAWN_SPREAD_KM, between(-0.3, 0.3) * SPAWN_SPREAD_KM, between(-1, 1) * SPAWN_SPREAD_KM]),
      velocity,
      phase: Math.random() * Math.PI * 2,
      flapRate: between(3, 4.5),
      flapping: Math.random() < 0.6,
      bout: between(0.3, 2.5),
      span: between(0.0011, 0.0015),
    }));
    this.outOfSight = 0;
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
    const share = bird.span / (2 * body.depth * view.basis.tanHalfFov);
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
    const alpha = size * Math.exp(-distance * HAZE_PER_KM * view.haze);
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
