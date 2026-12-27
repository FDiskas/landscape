import type { Vec3 } from "./catalog";
import { EARTH_RADIUS_KM, enuFrameAt, RAD_TO_DEG, type EarthCoords } from "./earthDem";
import { mix, smoothstep } from "./mathUtil";

/** A place on Earth and the compass direction (radians from north, clockwise) in which the view looks there. */
export interface Waypoint extends EarthCoords {
  readonly yaw: number;
}

/** One moment of a flight. Its yaw follows the way that the flight goes. */
export interface FlightPoint extends Waypoint {
  /** Height (km) that the flight has gained over the straight line between both ends. */
  readonly climbKm: number;
  /** Climb per km of way over the ground: negative on the way down. */
  readonly slope: number;
  /** Way (km) over the ground to the nearer end. */
  readonly endDistanceKm: number;
}

export interface FlightSpan {
  readonly from: number;
  readonly to: number;
}

/** Flights shorter than this (km) stay in the air of the patch, and longer ones rise until only the globe shows. */
const LONGEST_LOW_FLIGHT_KM = 40;
/** Climb per km of way. A long flight must leave the patch upward before it reaches the patch's edge. */
const STEEPNESS = 1.1;
/** The least product of steepness and distance (km) that lifts a flight into space. */
const SPACE_FLIGHT_RISE_KM = 400;
/** Way (km) after take-off, and before landing, on which the flight stays flat. */
const FLARE_KM = 2;
const LOWEST_CEILING_KM = 150;
const HIGHEST_CEILING_KM = 1800;
const CEILING_PER_KM = 0.2;
/** The flight moves by a share of its height, and near the ground by a share of this (km). */
const SLOWEST_SCALE_KM = 0.15;
/** Way (km) on which the flight turns from the look at one end into the direction of the other. */
const LONGEST_TURN_KM = 30;
const TURN_SHARE = 1 / 3;
/** Both turns settle on each other in rounds: each moves the point that the other one aims at. */
const MOST_TURN_ROUNDS = 200;
/** A turn that misses its target by less than this (radians) has settled. */
const SETTLED_TURN = 1e-5;
/** Length of one piece of the path, in units of its own height. */
const STEP = 0.03;
/** Distance along the path, in the same units, over which the slope is measured. */
const SLOPE_REACH = 0.2;

/** A point on the unit sphere and the direction of travel there. */
interface Heading {
  readonly up: Vec3;
  readonly forward: Vec3;
}

interface PathSample extends Heading {
  readonly wayKm: number;
  readonly climbKm: number;
  /** Way so far in units of the flight's own height, which is how fast it looks. */
  readonly length: number;
}

const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const combine = (a: Vec3, scaleA: number, b: Vec3, scaleB: number): Vec3 => [
  a[0] * scaleA + b[0] * scaleB,
  a[1] * scaleA + b[1] * scaleB,
  a[2] * scaleA + b[2] * scaleB,
];

function normalized(v: Vec3): Vec3 {
  const length = Math.hypot(...v);
  return length > 0 ? [v[0] / length, v[1] / length, v[2] / length] : v;
}

function headingAt({ latDeg, lonDeg, yaw }: Waypoint): Heading {
  const { up, east, north } = enuFrameAt(latDeg, lonDeg);
  return { up, forward: combine(east, Math.sin(yaw), north, Math.cos(yaw)) };
}

function waypointOf({ up, forward }: Heading): Waypoint {
  const latDeg = Math.asin(Math.max(-1, Math.min(1, up[1]))) * RAD_TO_DEG;
  const lonDeg = Math.atan2(up[2], up[0]) * RAD_TO_DEG;
  const { east, north } = enuFrameAt(latDeg, lonDeg);
  return { latDeg, lonDeg, yaw: Math.atan2(dot(forward, east), dot(forward, north)) };
}

/** The same great circle, further on. */
function moved({ up, forward }: Heading, distanceKm: number): Heading {
  const angle = distanceKm / EARTH_RADIUS_KM;
  return {
    up: normalized(combine(up, Math.cos(angle), forward, Math.sin(angle))),
    forward: normalized(combine(forward, Math.cos(angle), up, -Math.sin(angle))),
  };
}

function turned({ up, forward }: Heading, angle: number): Heading {
  return { up, forward: normalized(combine(forward, Math.cos(angle), cross(up, forward), Math.sin(angle))) };
}

const reversed = ({ up, forward }: Heading): Heading => ({ up, forward: [-forward[0], -forward[1], -forward[2]] });

/** Angle by which a heading must turn to point at a target, the short way round. */
function angleTo({ up, forward }: Heading, target: Vec3): number {
  const direction = combine(target, 1, up, -dot(target, up));
  return Math.atan2(dot(direction, cross(up, forward)), dot(direction, forward));
}

function groundDistanceKm(a: Vec3, b: Vec3): number {
  return Math.atan2(Math.hypot(...cross(a, b)), dot(a, b)) * EARTH_RADIUS_KM;
}

/** Distance (km) along the ground between two places. */
export function flightDistanceKm(from: EarthCoords, to: EarthCoords): number {
  return groundDistanceKm(enuFrameAt(from.latDeg, from.lonDeg).up, enuFrameAt(to.latDeg, to.lonDeg).up);
}

/** How high the flight is at a distance from its ends. */
class ClimbProfile {
  private readonly steepness: number;
  private readonly ceilingKm: number;

  constructor(distanceKm: number) {
    this.steepness = distanceKm <= LONGEST_LOW_FLIGHT_KM ? STEEPNESS : Math.max(STEEPNESS, SPACE_FLIGHT_RISE_KM / distanceKm);
    this.ceilingKm = Math.min(HIGHEST_CEILING_KM, Math.max(LOWEST_CEILING_KM, distanceKm * CEILING_PER_KM));
  }

  /** The height that one end alone allows. */
  near(wayKm: number): number {
    return (this.steepness * wayKm * wayKm) / (wayKm + FLARE_KM);
  }

  between(fromStartKm: number, toEndKm: number): number {
    if (fromStartKm <= 0 || toEndKm <= 0) return 0;
    return 1 / (1 / this.near(fromStartKm) + 1 / this.near(toEndKm) + 1 / this.ceilingKm);
  }
}

/** The way from one end until the flight has turned to its target. Equal steps look equally long. */
function leave(end: Heading, turn: { readonly angle: number; readonly wayKm: number; readonly profile: ClimbProfile }): readonly (Heading & { readonly wayKm: number })[] {
  const ways = [0];
  for (let way = 0; way < turn.wayKm; ) {
    way = Math.min(turn.wayKm, way + STEP * (turn.profile.near(way) + SLOWEST_SCALE_KM));
    ways.push(way);
  }
  const steps = ways.length - 1;
  let heading = end;
  return ways.map((wayKm, index) => {
    if (index > 0) {
      const angle = turn.angle * (smoothstep(0, steps, index) - smoothstep(0, steps, index - 1));
      heading = moved(turned(heading, angle), wayKm - ways[index - 1]!);
    }
    return { ...heading, wayKm };
  });
}

/**
 * A flight between two views. It starts in the direction of the first look, turns to its target while it climbs,
 * follows a great circle, and turns on the way down so that it arrives in the direction of the last look.
 */
export class FlightPath {
  private readonly samples: readonly PathSample[];
  private readonly wayKm: number;

  constructor(from: Waypoint, to: Waypoint) {
    const start = headingAt(from);
    const end = reversed(headingAt(to));
    const distanceKm = groundDistanceKm(start.up, end.up);
    const profile = new ClimbProfile(distanceKm);
    const wayKm = Math.min(LONGEST_TURN_KM, distanceKm * TURN_SHARE);
    let departure = leave(start, { angle: angleTo(start, end.up), wayKm, profile });
    let arrival = leave(end, { angle: angleTo(end, start.up), wayKm, profile });
    let departureAngle = angleTo(start, end.up);
    let arrivalAngle = angleTo(end, start.up);
    for (let round = 0; round < MOST_TURN_ROUNDS; round++) {
      const miss = angleTo(departure.at(-1)!, arrival.at(-1)!.up);
      if (round > 0 && Math.abs(miss) < SETTLED_TURN) break;
      departureAngle += miss;
      departure = leave(start, { angle: departureAngle, wayKm, profile });
      arrivalAngle += angleTo(arrival.at(-1)!, departure.at(-1)!.up);
      arrival = leave(end, { angle: arrivalAngle, wayKm, profile });
    }
    const cruiseStart = departure.at(-1)!;
    const cruiseKm = groundDistanceKm(cruiseStart.up, arrival.at(-1)!.up);
    this.wayKm = 2 * wayKm + cruiseKm;
    const cruise: (Heading & { readonly wayKm: number })[] = [];
    for (let way = 0; ; ) {
      way += STEP * (profile.between(wayKm + way, wayKm + cruiseKm - way) + SLOWEST_SCALE_KM);
      if (way >= cruiseKm) break;
      cruise.push({ ...moved(cruiseStart, way), wayKm: wayKm + way });
    }
    const landing = arrival.map((sample) => ({ ...reversed(sample), wayKm: this.wayKm - sample.wayKm })).reverse();
    this.samples = this.measured([...departure, ...cruise, ...landing], profile);
  }

  /** Length of the way in units of the flight's own height. */
  get length(): number {
    return this.samples.at(-1)!.length;
  }

  /** The flight after a share (0..1) of its length. */
  at(share: number): FlightPoint {
    const length = share * this.length;
    const point = this.sampleAt(length);
    const [before, after] = [this.sampleAt(length - SLOPE_REACH), this.sampleAt(length + SLOPE_REACH)];
    return {
      ...waypointOf(point),
      climbKm: point.climbKm,
      slope: (after.climbKm - before.climbKm) / Math.max(after.wayKm - before.wayKm, Number.EPSILON),
      endDistanceKm: Math.min(point.wayKm, this.wayKm - point.wayKm),
    };
  }

  /** The part of the flight, as shares of its length, that is at least this high; null when it never is. */
  above(climbKm: number): FlightSpan | null {
    const first = this.samples.find((sample) => sample.climbKm >= climbKm);
    const last = this.samples.findLast((sample) => sample.climbKm >= climbKm);
    return first && last ? { from: first.length / this.length, to: last.length / this.length } : null;
  }

  private measured(way: readonly (Heading & { readonly wayKm: number })[], profile: ClimbProfile): readonly PathSample[] {
    let length = 0;
    let previous: PathSample | null = null;
    return way.map((point) => {
      const climbKm = profile.between(point.wayKm, this.wayKm - point.wayKm);
      if (previous) {
        const stepKm = Math.hypot(point.wayKm - previous.wayKm, climbKm - previous.climbKm);
        length += stepKm / ((climbKm + previous.climbKm) / 2 + SLOWEST_SCALE_KM);
      }
      previous = { ...point, climbKm, length };
      return previous;
    });
  }

  private sampleAt(length: number): PathSample {
    const { samples } = this;
    let low = 0;
    let high = samples.length - 1;
    while (high - low > 1) {
      const middle = (low + high) >> 1;
      if (samples[middle]!.length <= length) low = middle;
      else high = middle;
    }
    const [a, b] = [samples[low]!, samples[high]!];
    const share = Math.min(1, Math.max(0, (length - a.length) / Math.max(b.length - a.length, Number.EPSILON)));
    return {
      up: normalized(combine(a.up, 1 - share, b.up, share)),
      forward: normalized(combine(a.forward, 1 - share, b.forward, share)),
      wayKm: mix(a.wayKm, b.wayKm, share),
      climbKm: mix(a.climbKm, b.climbKm, share),
      length,
    };
  }
}
