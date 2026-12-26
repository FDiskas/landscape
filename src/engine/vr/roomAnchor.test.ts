import { describe, expect, test } from "bun:test";
import { cameraBasis, type CameraState } from "../camera";
import type { Vec3 } from "../catalog";
import { eyePlace, multiply, outlookFor, RoomAnchor, type HeadPose, type Matrix4 } from "./roomAnchor";

const EYE_LEVEL = { x: 0.2, y: 1.6, z: -0.3 };

/** A head turned left by `yaw`, then tilted up by `pitch` (radians). */
function head(yaw: number, pitch = 0): HeadPose {
  const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
  const { x, y, z } = EYE_LEVEL;
  return { position: EYE_LEVEL, matrix: [cy, 0, -sy, 0, sy * sp, cp, cy * sp, 0, sy * cp, -sp, cy * cp, 0, x, y, z, 1] };
}

function transform(matrix: Matrix4, [x, y, z]: Vec3): Vec3 {
  const row = (index: number) => matrix[index]! * x + matrix[4 + index]! * y + matrix[8 + index]! * z + matrix[12 + index]!;
  return [row(0), row(1), row(2)];
}

function expectClose(actual: Vec3, expected: Vec3): void {
  actual.forEach((value, axis) => expect(value).toBeCloseTo(expected[axis]!, 6));
}

const CAMERA: CameraState = { x: 0, z: 0, altitude: 0.1, yaw: 0.7, pitch: 0, fov: 55 };
const LEVEL = outlookFor(CAMERA);
const basis = cameraBasis(CAMERA, 0);

describe("RoomAnchor", () => {
  test("puts what lies ahead of the camera ahead of the head, in metres", () => {
    const ahead = transform(new RoomAnchor(head(0), LEVEL).roomFromScene, basis.forward);
    expectClose(ahead, [EYE_LEVEL.x, EYE_LEVEL.y, EYE_LEVEL.z - 1000]);
  });

  test("keeps the camera's right on the right, so the place is not mirrored", () => {
    const right = transform(new RoomAnchor(head(0), LEVEL).roomFromScene, basis.right);
    expectClose(right, [EYE_LEVEL.x + 1000, EYE_LEVEL.y, EYE_LEVEL.z]);
  });

  test("starts with the camera's heading whichever way the person faces", () => {
    const [yaw, metres] = [1.9, 1000];
    const ahead = transform(new RoomAnchor(head(yaw), LEVEL).roomFromScene, basis.forward);
    expectClose(ahead, [EYE_LEVEL.x - Math.sin(yaw) * metres, EYE_LEVEL.y, EYE_LEVEL.z - Math.cos(yaw) * metres]);
  });

  test("keeps the horizon level when the head is tilted at the start", () => {
    const up = transform(new RoomAnchor(head(0.4, 0.5), LEVEL).roomFromScene, [0, 1, 0]);
    expectClose(up, [EYE_LEVEL.x, EYE_LEVEL.y + 1000, EYE_LEVEL.z]);
  });

  test("puts the Earth ahead when the camera looks down on it from space", () => {
    const camera: CameraState = { ...CAMERA, altitude: 16_500, pitch: -1.5 };
    const ahead = transform(new RoomAnchor(head(0), outlookFor(camera)).roomFromScene, cameraBasis(camera, 0).forward);
    expectClose(ahead, [EYE_LEVEL.x, EYE_LEVEL.y, EYE_LEVEL.z - 1000]);
  });
});

describe("RoomAnchor.roomFromSceneFor", () => {
  const anchor = new RoomAnchor(head(0), LEVEL);
  const rightEye = { ...EYE_LEVEL, x: EYE_LEVEL.x + 0.03 };

  test("changes nothing for real eyes", () => {
    expect(anchor.roomFromSceneFor(rightEye, EYE_LEVEL, 1)).toEqual(Array.from(anchor.roomFromScene));
  });

  test("shows the right eye what an eye farther to the right would see", () => {
    const [x] = transform(anchor.roomFromSceneFor(rightEye, EYE_LEVEL, 3), basis.forward);
    expect(x - rightEye.x).toBeCloseTo(-0.09, 6);
  });
});

describe("eyePlace", () => {
  const PROJECTION: Matrix4 = [1.1, 0, 0, 0, 0, 0.9, 0, 0, 0.1, -0.05, -1, -1, 0, 0, -0.1, 0];
  const { roomFromScene } = new RoomAnchor(head(0.4), LEVEL);
  const seenFrom = (x: number, y: number, z: number) => multiply(PROJECTION, multiply([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -x, -y, -z, 1], roomFromScene));

  test("is the camera of the scene for an eye where the head was at the start", () => {
    expectClose(eyePlace(seenFrom(EYE_LEVEL.x, EYE_LEVEL.y, EYE_LEVEL.z)), [0, 0, 0]);
  });

  test("follows an eye that moves up by a metre", () => {
    expectClose(eyePlace(seenFrom(EYE_LEVEL.x, EYE_LEVEL.y + 1, EYE_LEVEL.z)), [0, 0.001, 0]);
  });
});

describe("RoomAnchor.sceneDirection", () => {
  test("turns the way the person looks into the way the camera looks", () => {
    expectClose(new RoomAnchor(head(0), LEVEL).sceneDirection([0, 0, -1]), basis.forward);
  });
});

describe("outlookFor", () => {
  test("keeps the horizon level near the Earth, even when the camera looks down", () => {
    expect(outlookFor({ altitude: 100, yaw: 1, pitch: -1.2 })).toEqual({ yaw: 1, pitch: 0 });
  });

  test("follows the camera's tilt in space", () => {
    expect(outlookFor({ altitude: 16_500, yaw: 1, pitch: -1.2 })).toEqual({ yaw: 1, pitch: -1.2 });
  });
});
