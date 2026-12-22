import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { cubeFaceDirection } from "../../scripts/build-star-map";

const FRAME_HEADER_PROGRESSIVE = 0xc2;

/** Reads the size from the frame header of a progressive JPEG. */
function jpegSize(bytes: Buffer): { readonly width: number; readonly height: number } {
  let at = 2;
  while (bytes[at + 1] !== FRAME_HEADER_PROGRESSIVE) at += 2 + bytes.readUInt16BE(at + 2);
  return { height: bytes.readUInt16BE(at + 5), width: bytes.readUInt16BE(at + 7) };
}

describe("committed star faces", () => {
  test.each([
    ["stars-8k", 2048],
    ["stars-16k", 4096],
  ])("%s has six square JPEG faces of %i pixels", (dir, faceSize) => {
    for (const name of ["px", "nx", "py", "ny", "pz", "nz"]) {
      const bytes = readFileSync(`src/assets/${dir}/${name}.jpg`);
      expect(bytes.readUInt16BE(0)).toBe(0xffd8);
      expect(jpegSize(bytes)).toEqual({ width: faceSize, height: faceSize });
    }
  });
});

describe("cubeFaceDirection", () => {
  test("matches seamlessly along shared cube face edges", () => {
    const pxRight = cubeFaceDirection(0, 1, 0);
    const nzLeft = cubeFaceDirection(5, -1, 0);
    expect(pxRight[0]).toBeCloseTo(nzLeft[0], 6);
    expect(pxRight[1]).toBeCloseTo(nzLeft[1], 6);
    expect(pxRight[2]).toBeCloseTo(nzLeft[2], 6);

    const pyBottom = cubeFaceDirection(2, 0, 1);
    const pzTop = cubeFaceDirection(4, 0, -1);
    expect(pyBottom[0]).toBeCloseTo(pzTop[0], 6);
    expect(pyBottom[1]).toBeCloseTo(pzTop[1], 6);
    expect(pyBottom[2]).toBeCloseTo(pzTop[2], 6);
  });
});
