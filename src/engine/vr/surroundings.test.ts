import { describe, expect, test } from "bun:test";
import type { Vec3 } from "../catalog";
import { CUBE_FACES, faceDirection } from "./cubeFaces";
import { surveyPicture, type Surroundings } from "./surroundings";

const FACE_SIZE = 64;
const EYE_OVER_WATER_KM = 0.02;
const SKY_KM = 110;

interface Place {
  /** Shares of water and rain, 0 to 1. */
  readonly sharesIn: (direction: Vec3) => readonly [number, number];
}

/** The survey of a flat sea around the person. */
function surveyOf({ sharesIn }: Place): Surroundings {
  const distances: number[] = [];
  const effects: number[] = [];
  const middle = (texel: number) => (2 * texel + 1) / FACE_SIZE - 1;
  for (const face of CUBE_FACES) {
    for (let row = 0; row < FACE_SIZE; row++) {
      for (let column = 0; column < FACE_SIZE; column++) {
        const direction = faceDirection(face, middle(column), middle(row));
        const [water, rain] = sharesIn(direction);
        distances.push(direction[1] < 0 ? Math.min(SKY_KM, EYE_OVER_WATER_KM / -direction[1]) : SKY_KM);
        effects.push(water * 255, rain * 255, 0, 255);
      }
    }
  }
  return surveyPicture({ faceSize: FACE_SIZE, distances, effects });
}

describe("surveyPicture", () => {
  test("finds how far below the eye the water lies", () => {
    expect(surveyOf({ sharesIn: ([, y]) => [y < 0 ? 1 : 0, 0] }).waterDropKm).toBeCloseTo(EYE_OVER_WATER_KM, 5);
  });

  test("keeps a usable height where there is no water", () => {
    expect(surveyOf({ sharesIn: () => [0, 0] }).waterDropKm).toBeGreaterThan(0);
  });

  test("finds the rain that falls on the person", () => {
    expect(surveyOf({ sharesIn: ([, y]) => [0, y > 0.5 ? 0.6 : 0] }).rainOverhead).toBeCloseTo(0.6, 5);
  });

  test("leaves the person dry when it rains only far away", () => {
    expect(surveyOf({ sharesIn: ([, y]) => [0, y < 0.5 ? 0.6 : 0] }).rainOverhead).toBe(0);
  });

  test("reads an old picture, which has no effects", () => {
    const distances = Array.from({ length: CUBE_FACES.length }, () => 0.5);
    expect(surveyPicture({ faceSize: 1, distances, effects: [] })).toMatchObject({ nearestKm: 0.5, rainOverhead: 0 });
  });
});
