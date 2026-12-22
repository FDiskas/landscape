import type { Vec3 } from "../catalog";

/** The camera that draws one cube-map face: rows and columns follow the GPU's own cube-map layout. */
export interface CubeFace {
  readonly forward: Vec3;
  readonly right: Vec3;
  readonly up: Vec3;
}

/** In the order of TEXTURE_CUBE_MAP_POSITIVE_X and the five targets after it. */
export const CUBE_FACES: readonly CubeFace[] = [
  { forward: [1, 0, 0], right: [0, 0, -1], up: [0, -1, 0] },
  { forward: [-1, 0, 0], right: [0, 0, 1], up: [0, -1, 0] },
  { forward: [0, 1, 0], right: [1, 0, 0], up: [0, 0, 1] },
  { forward: [0, -1, 0], right: [1, 0, 0], up: [0, 0, -1] },
  { forward: [0, 0, 1], right: [1, 0, 0], up: [0, -1, 0] },
  { forward: [0, 0, -1], right: [-1, 0, 0], up: [0, -1, 0] },
];

export function dot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

/** Unit direction through a point of a face; `u` and `v` run from -1 to 1 along its right and up. */
export function faceDirection({ forward, right, up }: CubeFace, u: number, v: number): Vec3 {
  const length = Math.hypot(1, u, v);
  const along = (axis: 0 | 1 | 2) => (forward[axis] + u * right[axis] + v * up[axis]) / length;
  return [along(0), along(1), along(2)];
}
