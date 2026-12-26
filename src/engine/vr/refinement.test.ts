import { describe, expect, test } from "bun:test";
import type { Vec3 } from "../catalog";
import { CUBE_FACES } from "./cubeFaces";
import { MESH_PATCHES } from "./depthMesh";
import { bakingStages, FEWEST_BAKING_STAGES, LARGEST_TILE, Refinement, stagesFor, type RefinementTile } from "./refinement";

const AHEAD: Vec3 = [0, 0, 1];
const LONG_ENOUGH_S = 60;

function refineWhile(refinement: Refinement, gaze: Vec3, mustGoOn: () => boolean): RefinementTile[] {
  const tiles: RefinementTile[] = [];
  while (mustGoOn()) {
    const tile = refinement.next(gaze);
    if (!tile) break;
    refinement.complete(tile);
    tiles.push(tile);
  }
  return tiles;
}

const refineAll = (refinement: Refinement, gaze: Vec3) => refineWhile(refinement, gaze, () => true);
const lookEverywhere = (refinement: Refinement) => CUBE_FACES.flatMap(({ forward }) => refineAll(refinement, forward));
const patchIndex = (find: (direction: Vec3) => boolean) => MESH_PATCHES.findIndex(({ direction }) => find(direction));
const PATCH_AHEAD = patchIndex(([, , z]) => z > 0.98);
const PATCH_BEHIND = patchIndex(([, , z]) => z < -0.98);

function withFirstPicture(): Refinement {
  const refinement = new Refinement(stagesFor("mobile"));
  refineWhile(refinement, AHEAD, () => refinement.finishedStages === 0);
  return refinement;
}

describe("Refinement", () => {
  test("covers the sphere with one coarse tile for each face before anything else", () => {
    const refinement = new Refinement(stagesFor("mobile"));
    const tiles = refineWhile(refinement, AHEAD, () => refinement.finishedStages === 0);
    expect(tiles).toHaveLength(CUBE_FACES.length);
    expect(refinement.coverage).toBe(1);
  });

  test("traces every pixel of every stage exactly once when the person looks everywhere", () => {
    const refinement = new Refinement(stagesFor("mobile"));
    const tiles = lookEverywhere(refinement);
    const traced = tiles.reduce((sum, { edge }) => sum + edge ** 2, 0);
    const wanted = refinement.stages.reduce((sum, { faceSize }) => sum + CUBE_FACES.length * faceSize ** 2, 0);
    expect(traced).toBe(wanted);
    expect(refinement.finishedStages).toBe(refinement.stages.length);
  });

  test("sharpens what is seen and then rests", () => {
    const refinement = new Refinement(stagesFor("mobile"));
    refineAll(refinement, AHEAD);
    refinement.fade(LONG_ENOUGH_S);
    expect(refinement.progressAt(AHEAD)).toBe(1);
    expect(refinement.cornerLods(PATCH_AHEAD)).toEqual([0, 0, 0, 0]);
    expect(refinement.cornerLods(PATCH_BEHIND)).toEqual([2, 2, 2, 2]);
  });

  test("goes on when the person turns to a part that is still soft", () => {
    const refinement = new Refinement(stagesFor("mobile"));
    refineAll(refinement, AHEAD);
    expect(refinement.next([0, 0, -1])?.stage.faceSize).toBe(512);
  });

  test("never shows a patch sharper than it is traced", () => {
    const refinement = withFirstPicture();
    refinement.fade(LONG_ENOUGH_S);
    expect(refinement.cornerLods(PATCH_BEHIND)).toEqual([4, 4, 4, 4]);
  });

  test("grows sharper step by step instead of at once", () => {
    const refinement = new Refinement(stagesFor("mobile"));
    refineAll(refinement, AHEAD);
    refinement.fade(0.2);
    expect(refinement.cornerLods(PATCH_AHEAD)[0]).toBeCloseTo(3.5);
  });

  test("hands no tile out twice, however late the tiles finish", () => {
    const refinement = new Refinement(stagesFor("mobile"));
    const tiles = CUBE_FACES.map(() => refinement.next(AHEAD)!);
    expect(new Set(tiles.map(({ face }) => face)).size).toBe(CUBE_FACES.length);
    expect(refinement.next(AHEAD)?.stage.faceSize).toBe(128);
    expect(refinement.coverage).toBe(0);
    for (const tile of tiles) refinement.complete(tile);
    expect(refinement.finishedStages).toBe(1);
  });

  test("never needs a tile larger than the largest", () => {
    const tiles = lookEverywhere(new Refinement(stagesFor("desktop")));
    expect(Math.max(...tiles.map(({ edge }) => edge))).toBe(LARGEST_TILE);
  });
});

describe("bakingStages", () => {
  test("can be traced one whole sphere at a time", () => {
    const refinement = new Refinement(bakingStages("mobile", 12));
    for (const mostStages of [1, 2, 3]) {
      for (const { forward } of CUBE_FACES) {
        for (let tile = refinement.next(forward, mostStages); tile; tile = refinement.next(forward, mostStages)) refinement.complete(tile);
      }
      expect(refinement.finishedStages).toBe(mostStages);
    }
  });

  test("begins with the distances and ends with the finest picture", () => {
    const stages = bakingStages("desktop", 12);
    expect(stages[0]).toMatchObject({ faceSize: 256, lod: 3, sample: 0 });
    expect(stages.at(-1)).toMatchObject({ faceSize: 2048, lod: 0, sample: 11 });
  });

  test("needs the whole map of effects and two rays for each pixel of the picture", () => {
    const needed = bakingStages("desktop", 12).slice(0, FEWEST_BAKING_STAGES);
    expect(needed.filter(({ faceSize }) => faceSize === 2048)).toHaveLength(2);
  });

  test("traces the map of effects with less work than one ray for each pixel of the picture", () => {
    const rays = (edge: number) => bakingStages("desktop", 1).filter(({ faceSize }) => faceSize === edge).reduce((sum, { faceSize }) => sum + faceSize ** 2, 0);
    expect(rays(256)).toBeLessThan(rays(2048));
  });
});

describe("stagesFor", () => {
  test("ends with a smaller picture when fewer stages are allowed", () => {
    expect(stagesFor("mobile", 3).map(({ faceSize, lod }) => [faceSize, lod])).toEqual([
      [64, 2],
      [128, 1],
      [256, 0],
    ]);
  });

  test("keeps at least the first stage", () => {
    expect(stagesFor("mobile", 0)).toHaveLength(1);
  });
});
