import type { Vec3 } from "../catalog";
import { EARTH_RADIUS_KM } from "../earthDem";

const METRES_PER_KM = 1000;

/** A 4x4 matrix, column by column, as WebGL and WebXR store it. */
export type Matrix4 = ArrayLike<number>;

export function multiply(a: Matrix4, b: Matrix4): number[] {
  const product: number[] = [];
  for (let column = 0; column < 4; column++) {
    for (let row = 0; row < 4; row++) {
      let sum = 0;
      for (let k = 0; k < 4; k++) sum += a[k * 4 + row]! * b[column * 4 + k]!;
      product.push(sum);
    }
  }
  return product;
}

/** The place (km from the scene's camera) from which a view looks: the only point that has no place on its picture. */
export function eyePlace(clipFromScene: Matrix4): Vec3 {
  const row = (index: number) => [0, 4, 8, 12].map((column) => clipFromScene[column + index]!) as [number, number, number, number];
  const [x, y, w] = [row(0), row(1), row(3)];
  const cross = (a: readonly number[], b: readonly number[]): Vec3 => [
    a[1]! * b[2]! - a[2]! * b[1]!,
    a[2]! * b[0]! - a[0]! * b[2]!,
    a[0]! * b[1]! - a[1]! * b[0]!,
  ];
  const [yw, wx, xy] = [cross(y, w), cross(w, x), cross(x, y)];
  const volume = x[0] * yw[0] + x[1] * yw[1] + x[2] * yw[2];
  const along = (axis: 0 | 1 | 2) => -(x[3] * yw[axis] + y[3] * wx[axis] + w[3] * xy[axis]) / volume;
  return [along(0), along(1), along(2)];
}

/** Metres in the headset's space: x right, y up, z towards the viewer. */
export interface RoomPoint {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface HeadPose {
  readonly position: RoomPoint;
  readonly matrix: Matrix4;
}

/** Which way the scene's camera looks (radians). */
export interface Outlook {
  readonly yaw: number;
  readonly pitch: number;
}

/** From higher up the horizon lies so far down that a person looking ahead would see only empty space. */
const STEEPEST_HORIZON_DIP = (25 * Math.PI) / 180;

/**
 * The outlook that VR starts with. Near the Earth the horizon stays level whichever way the camera is tilted. In
 * space there is no level, so what the page shows in its middle comes to lie straight ahead.
 */
export function outlookFor({ altitude, yaw, pitch }: Outlook & { readonly altitude: number }): Outlook {
  const horizonDip = Math.acos(EARTH_RADIUS_KM / (EARTH_RADIUS_KM + Math.max(0, altitude)));
  return { yaw, pitch: horizonDip > STEEPEST_HORIZON_DIP ? pitch : 0 };
}

/**
 * Ties the headset's space (metres, right-handed) to the scene (kilometres, left-handed): where the head was, looking
 * straight ahead, is where the scene's camera stands and looks.
 */
export class RoomAnchor {
  /** Takes a point given in km from the scene's camera to the headset's space. */
  readonly roomFromScene: Matrix4;

  constructor(head: HeadPose, { yaw, pitch }: Outlook) {
    const heading = Math.atan2(head.matrix[8]!, head.matrix[10]!);
    const roomRight: Vec3 = [Math.cos(heading), 0, -Math.sin(heading)];
    const roomUp: Vec3 = [0, 1, 0];
    const roomAhead: Vec3 = [-Math.sin(heading), 0, -Math.cos(heading)];
    const right: Vec3 = [Math.cos(yaw), 0, -Math.sin(yaw)];
    const up: Vec3 = [-Math.sin(yaw) * Math.sin(pitch), Math.cos(pitch), -Math.cos(yaw) * Math.sin(pitch)];
    const ahead: Vec3 = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)];
    const column = (axis: 0 | 1 | 2): number[] => [
      ...([0, 1, 2] as const).map(
        (row) => METRES_PER_KM * (right[axis] * roomRight[row] + up[axis] * roomUp[row] + ahead[axis] * roomAhead[row]),
      ),
      0,
    ];
    const { x, y, z } = head.position;
    this.roomFromScene = [...column(0), ...column(1), ...column(2), x, y, z, 1];
  }

  /**
   * The same for one eye that stands this many times farther from the middle of the head than it does. Instead of the
   * eye the scene moves, the other way, so what else is in the room stays where it is.
   */
  roomFromSceneFor(eye: RoomPoint, head: RoomPoint, eyeDistance: number): Matrix4 {
    const extra = eyeDistance - 1;
    const matrix = Array.from(this.roomFromScene);
    matrix[12]! -= extra * (eye.x - head.x);
    matrix[13]! -= extra * (eye.y - head.y);
    matrix[14]! -= extra * (eye.z - head.z);
    return matrix;
  }

  /** A direction (unit length) in the headset's space, seen from the scene. */
  sceneDirection(room: Vec3): Vec3 {
    const along = (axis: 0 | 1 | 2) =>
      room.reduce((sum, value, row) => sum + value * this.roomFromScene[axis * 4 + row]!, 0) / METRES_PER_KM;
    return [along(0), along(1), along(2)];
  }
}
