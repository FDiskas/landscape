import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PictureStore } from "./pictureStore";

const PICTURE = { file: "gallery/lake.jpg", hash: "aaaaaaaaaaaaaaaa" };
const CONTENT = new Uint8Array([1, 2, 3]);

describe("PictureStore", () => {
  let dir: string;
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "picture-store-"));
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  test("remembers saved pictures in the next run", async () => {
    await new PictureStore(dir).save(PICTURE, CONTENT);
    expect(new PictureStore(dir).isCurrent(PICTURE)).toBe(true);
  });

  test("asks for a new picture when the view or the renderer version changes", async () => {
    const store = new PictureStore(dir);
    await store.save(PICTURE, CONTENT);
    expect(store.isCurrent({ ...PICTURE, hash: "bbbbbbbbbbbbbbbb" })).toBe(false);
  });

  test("asks for a new picture when the file is gone", async () => {
    const store = new PictureStore(dir);
    await store.save(PICTURE, CONTENT);
    rmSync(join(dir, PICTURE.file));
    expect(store.isCurrent(PICTURE)).toBe(false);
  });

  test("removes only the pictures of scenes that no longer exist", async () => {
    const store = new PictureStore(dir);
    const kept = { file: "gallery/sea.jpg", hash: "cccccccccccccccc" };
    await store.save(PICTURE, CONTENT);
    await store.save(kept, CONTENT);
    expect(await store.removeAllExcept([kept])).toEqual([PICTURE.file]);
    expect(existsSync(join(dir, PICTURE.file))).toBe(false);
    expect(new PictureStore(dir).isCurrent(kept)).toBe(true);
  });
});
