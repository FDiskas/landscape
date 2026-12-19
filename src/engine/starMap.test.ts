import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { cubeFaceDirection } from "../../scripts/build-star-map";
import { parseStarBundle } from "./starMap";

describe("parseStarBundle", () => {
  test("decodes the shipped 8K star map bundle with six valid JPEG faces", () => {
    const bytes = new Uint8Array(readFileSync("src/assets/stars-8k.bin"));
    const bundle = parseStarBundle(bytes);
    expect(bundle.faceSize).toBe(2048);
    expect(bundle.faces).toHaveLength(6);
    for (const face of bundle.faces) {
      expect(face.byteLength).toBeGreaterThan(100_000);
      // JPEG SOI marker: 0xFF 0xD8
      expect(face[0]).toBe(0xff);
      expect(face[1]).toBe(0xd8);
    }
  });

  test("rejects truncated bundles", () => {
    expect(() => parseStarBundle(new Uint8Array(12))).toThrow();
  });

  test("rejects invalid magic headers", () => {
    const bytes = new Uint8Array(64);
    bytes.set(new TextEncoder().encode("BADMAGIC"), 0);
    expect(() => parseStarBundle(bytes)).toThrow();
  });

  test("rejects non-power-of-two face sizes", () => {
    const bytes = new Uint8Array(64);
    bytes.set(new TextEncoder().encode("STARMAP1"), 0);
    new DataView(bytes.buffer).setUint32(12, 3000, true);
    expect(() => parseStarBundle(bytes)).toThrow();
  });

  test("rejects bundles whose declared face sizes overrun the buffer", () => {
    const bytes = new Uint8Array(48);
    bytes.set(new TextEncoder().encode("STARMAP1"), 0);
    const view = new DataView(bytes.buffer);
    view.setUint32(12, 2048, true);
    view.setUint32(16, 1024, true);
    expect(() => parseStarBundle(bytes)).toThrow();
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
