import type { Vec3 } from "../catalog";
import { CUBE_FACES, dot, faceDirection } from "./cubeFaces";
import type { Matrix4 } from "./roomAnchor";

/** Patches along one side of a cube face, and squares along one side of a patch. Powers of two keep shared edges exact. */
export const PATCHES_PER_SIDE = 8;
export const PATCH_CELLS = 32;
/** How far (as a sine) a patch may move at the edge of the view: things drawn near shift with the head and with wide eyes. */
const PARALLAX_MARGIN = 0.2;

export interface MeshPatch {
  /** Its place in the list of all patches. */
  readonly index: number;
  readonly face: number;
  readonly column: number;
  readonly row: number;
  readonly direction: Vec3;
  /** Sine of the angle from its middle to its farthest corner. */
  readonly reach: number;
}

function createPatches(): MeshPatch[] {
  const patches: MeshPatch[] = [];
  const edge = (index: number) => (2 * index) / PATCHES_PER_SIDE - 1;
  CUBE_FACES.forEach((cubeFace, face) => {
    for (let row = 0; row < PATCHES_PER_SIDE; row++) {
      for (let column = 0; column < PATCHES_PER_SIDE; column++) {
        const direction = faceDirection(cubeFace, edge(column + 0.5), edge(row + 0.5));
        const corners = [0, 1].flatMap((x) => [0, 1].map((y) => faceDirection(cubeFace, edge(column + x), edge(row + y))));
        const farthest = Math.min(...corners.map((corner) => dot(corner, direction)));
        patches.push({ index: patches.length, face, column, row, direction, reach: Math.sqrt(1 - farthest * farthest) });
      }
    }
  });
  return patches;
}

export const MESH_PATCHES: readonly MeshPatch[] = createPatches();

/** Inward normals of the four side planes of a view, for directions from the scene's camera. */
function sidePlanes(clipFromScene: Matrix4): Vec3[] {
  const row = (index: number): Vec3 => [clipFromScene[index]!, clipFromScene[4 + index]!, clipFromScene[8 + index]!];
  const [x, y, , w] = [row(0), row(1), row(2), row(3)] as const;
  const plane = (axis: Vec3, sign: number): Vec3 => {
    const normal: Vec3 = [w[0] + sign * axis[0], w[1] + sign * axis[1], w[2] + sign * axis[2]];
    const length = Math.hypot(...normal);
    return [normal[0] / length, normal[1] / length, normal[2] / length];
  };
  return [plane(x, 1), plane(x, -1), plane(y, 1), plane(y, -1)];
}

/** The patches a view can show. */
export function visiblePatches(clipFromScene: Matrix4): MeshPatch[] {
  const planes = sidePlanes(clipFromScene);
  return MESH_PATCHES.filter(({ direction, reach }) => planes.every((plane) => dot(plane, direction) > -(reach + PARALLAX_MARGIN)));
}

/** Two triangles for each square of one patch; its corners are numbered row by row. */
export function patchIndices(): Uint16Array {
  const indices: number[] = [];
  const perRow = PATCH_CELLS + 1;
  for (let y = 0; y < PATCH_CELLS; y++) {
    for (let x = 0; x < PATCH_CELLS; x++) {
      const corner = y * perRow + x;
      indices.push(corner, corner + 1, corner + perRow, corner + perRow, corner + 1, corner + perRow + 1);
    }
  }
  return new Uint16Array(indices);
}
