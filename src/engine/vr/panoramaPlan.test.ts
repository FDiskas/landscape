import { describe, expect, test } from "bun:test";
import { PANORAMA_TILE, PanoramaPlan, type PanoramaSize, type TraceStep } from "./panoramaPlan";

const SIZE: PanoramaSize = { faceSize: PANORAMA_TILE + 44, samples: 2 };

function allSteps(plan: PanoramaPlan, pixels: number): TraceStep[] {
  const steps: TraceStep[] = [];
  for (let step = plan.next(pixels); step; step = plan.next(pixels)) steps.push(step);
  return steps;
}

describe("PanoramaPlan", () => {
  test("traces every row of every face and sample exactly once", () => {
    const seen = new Set<string>();
    for (const { face, sample, region } of allSteps(new PanoramaPlan(SIZE), 9000)) {
      for (let row = 0; row < region.height; row++) seen.add([face, sample, region.x, region.y + row].join());
    }
    const columnsOfTiles = 2;
    expect(seen.size).toBe(6 * SIZE.samples * columnsOfTiles * SIZE.faceSize);
  });

  test("finishes all samples of a tile before the next tile", () => {
    const steps = allSteps(new PanoramaPlan(SIZE), 9000);
    const tileOf = ({ face, tileOrigin }: TraceStep) => [face, ...tileOrigin].join();
    const changes = steps.filter((step, index) => index > 0 && tileOf(step) !== tileOf(steps[index - 1]!));
    const tiles = 6 * 4;
    expect(changes).toHaveLength(tiles - 1);
  });

  test("marks the end of every tile once", () => {
    const tiles = 6 * 4;
    expect(allSteps(new PanoramaPlan(SIZE), 9000).filter((step) => step.completesTile)).toHaveLength(tiles);
  });

  test("still advances when less than a row is allowed", () => {
    expect(new PanoramaPlan(SIZE).next(1)?.region.height).toBe(1);
  });

  test("ends at exactly the whole", () => {
    const plan = new PanoramaPlan(SIZE);
    allSteps(plan, 5000);
    expect(plan.progress).toBe(1);
  });
});
