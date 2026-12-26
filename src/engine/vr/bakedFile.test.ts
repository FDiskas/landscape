import { describe, expect, test } from "bun:test";
import { compress, decompress, packBaked, unpackBaked, type BakedFile } from "./bakedFile";

const FILE: BakedFile = {
  faces: ["right", "left", "up", "down", "ahead", "behind"].map((text) => new Blob([text])),
  distances: new Blob(["distances"]),
  effects: new Blob(["effects"]),
};

describe("a stored VR picture", () => {
  test("comes back as it was written", async () => {
    const { faces, distances, effects } = unpackBaked(await packBaked(FILE).arrayBuffer());
    expect(await Promise.all([...faces, distances, effects!].map((part) => part.text()))).toEqual(
      await Promise.all([...FILE.faces, FILE.distances, FILE.effects!].map((part) => part.text())),
    );
  });

  test("can still be read when an older version wrote it without effects", async () => {
    const { distances, effects } = unpackBaked(await packBaked({ ...FILE, effects: null }).arrayBuffer());
    expect(effects).toBeNull();
    expect(await distances.text()).toBe("distances");
  });

  test("is refused when it is cut off", async () => {
    const bytes = await packBaked(FILE).arrayBuffer();
    expect(() => unpackBaked(bytes.slice(0, -1))).toThrow("cut off");
    expect(() => unpackBaked(bytes.slice(0, 3))).toThrow("cut off");
  });

  test("is refused when it is something else", () => {
    expect(() => unpackBaked(new TextEncoder().encode("<!DOCTYPE html><html><body>Not found</body></html>").buffer)).toThrow("not a stored VR picture");
  });

  test("keeps its distances through compression", async () => {
    const distances = new Uint16Array([1, 2, 65535]);
    expect(new Uint16Array(await decompress(await compress(new Blob([distances]))))).toEqual(distances);
  });
});
