import type { DeviceClass } from "../capabilities";
import type { Vec3 } from "../catalog";
import { QUALITY, type Quality } from "../frame";
import { CUBE_FACES, dot, faceDirection } from "./cubeFaces";
import { MESH_PATCHES, PATCHES_PER_SIDE } from "./depthMesh";

/** One pass over the whole sphere. Every stage is sharper than the one before, or averages more rays. */
export interface Stage {
  /** Edge (px) of a cube face. */
  readonly faceSize: number;
  /** Mipmap level of the panorama that this stage fills. */
  readonly lod: number;
  /** How many rays each pixel of this size already has. */
  readonly sample: number;
  readonly quality: Quality;
  readonly waterDetail: number;
}

/** A square of one face that is traced and shown as a whole. */
export interface RefinementTile {
  readonly stage: Stage;
  readonly face: number;
  readonly edge: number;
  /** Lower left corner (px) in the face. */
  readonly origin: readonly [number, number];
}

/** A whole sphere of this size takes a quarter of the rays of one moving picture on the page, so VR shows it soon. */
const FIRST_FACE_SIZE = 64;
const SMALLEST_TILE = 64;
const FINEST: Readonly<Record<DeviceClass, { readonly faceSize: number; readonly samples: number }>> = {
  mobile: { faceSize: 1024, samples: 2 },
  desktop: { faceSize: 2048, samples: 4 },
};
/** Edge (px) of the largest tile: one mesh patch of the finest panorama. */
export const LARGEST_TILE = FINEST.desktop.faceSize / PATCHES_PER_SIDE;
/** Up to this size the whole sphere is traced; beyond it only what is seen, so that the headset can rest. */
const EVERYWHERE_FACE_SIZE = 256;
/** Radians from the gaze to the edge of what a headset shows, with some room to turn. */
const SEEN_REACH = 1.15;
/** Radians of turning away from the gaze that weigh as much as one stage: what is seen gets sharp first. */
const ANGLE_PER_STAGE = 0.9;
/** There is nothing to show until the whole sphere has its first stage. */
const BEFORE_ALL_ELSE = -10;
/** Mipmap levels per second, so that sharpness grows instead of popping. */
const FADE_SPEED = 2.5;
const CORNERS = [
  [0, 0],
  [1, 0],
  [0, 1],
  [1, 1],
] as const;

/** The stages of a device, from coarse to fine; at most `limit` of them. */
export function stagesFor(deviceClass: DeviceClass, limit = Number.POSITIVE_INFINITY): Stage[] {
  const { faceSize: largest, samples } = FINEST[deviceClass];
  const passes: { faceSize: number; sample: number }[] = [];
  for (let faceSize = FIRST_FACE_SIZE; faceSize < largest; faceSize *= 2) passes.push({ faceSize, sample: 0 });
  for (let sample = 0; sample < samples; sample++) passes.push({ faceSize: largest, sample });
  const allowed = passes.slice(0, Math.max(1, limit));
  const finest = allowed.at(-1)!.faceSize;
  return allowed.map(({ faceSize, sample }) => {
    const detail = faceSize === largest ? { quality: QUALITY.final, waterDetail: 1 } : { quality: QUALITY.low, waterDetail: 0.55 };
    return { faceSize, sample, lod: Math.log2(finest / faceSize), ...detail };
  });
}

/** Rays for each pixel of the map of water, rain and bow, whose clouds of drops are grainy. They cost less than one fine stage. */
const EFFECT_SAMPLES = 16;
/** Stages that a stored picture needs: distances and effects, and two rays for each pixel. */
export const FEWEST_BAKING_STAGES = EFFECT_SAMPLES + 2;

/** The stages of a picture that is stored: distances and effects first, then the rays of each pixel. */
export function bakingStages(deviceClass: DeviceClass, samples: number): Stage[] {
  const { faceSize } = FINEST[deviceClass];
  const detail = { quality: QUALITY.final, waterDetail: 1 };
  const passes = (edge: number, count: number) =>
    Array.from({ length: count }, (_, sample): Stage => ({ faceSize: edge, lod: Math.log2(faceSize / edge), sample, ...detail }));
  return [...passes(EVERYWHERE_FACE_SIZE, EFFECT_SAMPLES), ...passes(faceSize, samples)];
}

const angleBetween = (a: Vec3, b: Vec3) => Math.acos(Math.min(1, Math.max(-1, dot(a, b))));

/** Decides what to trace next, and how sharp each part of the panorama may be shown. */
export class Refinement {
  /** Finished stages of each mesh patch. */
  private readonly finished: number[] = MESH_PATCHES.map(() => 0);
  /** Stages of each patch that were handed out to be traced. Tiles may finish some frames later. */
  private readonly handedOut: number[] = MESH_PATCHES.map(() => 0);
  /** Patches around each corner of the mesh; corners on an edge of the cube belong to several faces. */
  private readonly patchesAtCorner: number[][] = [];
  private readonly cornersOfPatch: number[][] = [];
  private readonly shownLods: number[];

  constructor(readonly stages: readonly Stage[]) {
    const first = stages[0];
    if (!first) throw new Error("A panorama needs at least one stage.");
    const cornerIds = new Map<string, number>();
    MESH_PATCHES.forEach(({ face, column, row }, patch) => {
      this.cornersOfPatch.push(
        CORNERS.map(([right, up]) => {
          const edge = (index: number) => (2 * index) / PATCHES_PER_SIDE - 1;
          const key = faceDirection(CUBE_FACES[face]!, edge(column + right), edge(row + up)).map((value) => value.toFixed(4).replace("-0.0000", "0.0000")).join();
          const id = cornerIds.get(key) ?? cornerIds.size;
          cornerIds.set(key, id);
          (this.patchesAtCorner[id] ??= []).push(patch);
          return id;
        }),
      );
    });
    this.shownLods = this.patchesAtCorner.map(() => first.lod);
  }

  /** Stages that the whole sphere has finished. */
  get finishedStages(): number {
    return Math.min(...this.finished);
  }

  /** Share of the sphere that shows anything yet, 0 to 1. */
  get coverage(): number {
    return this.finished.filter((stages) => stages > 0).length / this.finished.length;
  }

  /** How far the sharpness of what is seen has come, 0 to 1. */
  progressAt(gaze: Vec3): number {
    const seen = this.finished.filter((_, patch) => this.isSeen(patch, gaze));
    return seen.reduce((sum, stages) => sum + stages, 0) / (seen.length * this.stages.length);
  }

  /** Hands out the coarsest tile near the gaze that nobody traces yet; null when its first `mostStages` stages are. */
  next(gaze: Vec3, mostStages = Number.POSITIVE_INFINITY): RefinementTile | null {
    let best: number | null = null;
    let lowestCost = Number.POSITIVE_INFINITY;
    MESH_PATCHES.forEach(({ direction }, patch) => {
      const stages = this.handedOut[patch]!;
      const stage = this.stages[stages];
      if (!stage || stages >= mostStages || (stage.faceSize > EVERYWHERE_FACE_SIZE && !this.isSeen(patch, gaze))) return;
      const priority = stages === 0 ? BEFORE_ALL_ELSE : stages * ANGLE_PER_STAGE;
      const cost = priority + angleBetween(direction, gaze);
      if (cost >= lowestCost) return;
      lowestCost = cost;
      best = patch;
    });
    if (best === null) return null;
    const tile = this.tileAround(best);
    this.countStage(tile, this.handedOut);
    return tile;
  }

  /** The tile can be seen now. Tiles must finish in the order in which they were handed out. */
  complete(tile: RefinementTile): void {
    this.countStage(tile, this.finished);
  }

  private countStage({ stage, face, edge, origin }: RefinementTile, stagesOfPatches: number[]): void {
    const patchEdge = stage.faceSize / PATCHES_PER_SIDE;
    MESH_PATCHES.forEach((patch, index) => {
      const [x, y] = [patch.column * patchEdge, patch.row * patchEdge];
      const isInside = patch.face === face && x >= origin[0] && x < origin[0] + edge && y >= origin[1] && y < origin[1] + edge;
      if (isInside) stagesOfPatches[index]! += 1;
    });
  }

  /** Lets the shown sharpness follow what is finished. */
  fade(seconds: number): void {
    this.patchesAtCorner.forEach((patches, corner) => {
      // The coarsest neighbour decides, so nothing is shown sharper than it is, and no border shows.
      const target = Math.max(...patches.map((patch) => this.lodOf(patch)));
      this.shownLods[corner] = Math.max(target, this.shownLods[corner]! - FADE_SPEED * seconds);
    });
  }

  /** Mipmap level at the four corners of a patch: lower left, lower right, upper left, upper right. */
  cornerLods(patch: number): number[] {
    return this.cornersOfPatch[patch]!.map((corner) => this.shownLods[corner]!);
  }

  private isSeen(patch: number, gaze: Vec3): boolean {
    const { direction, reach } = MESH_PATCHES[patch]!;
    return angleBetween(direction, gaze) < SEEN_REACH + reach;
  }

  private lodOf(patch: number): number {
    return this.stages[Math.max(0, this.finished[patch]! - 1)]!.lod;
  }

  private tileAround(patch: number): RefinementTile {
    const stage = this.stages[this.handedOut[patch]!]!;
    const { face, column, row } = MESH_PATCHES[patch]!;
    const patchEdge = stage.faceSize / PATCHES_PER_SIDE;
    const edge = Math.max(SMALLEST_TILE, patchEdge);
    const snap = (index: number) => Math.floor((index * patchEdge) / edge) * edge;
    return { stage, face, edge, origin: [snap(column), snap(row)] };
  }
}
