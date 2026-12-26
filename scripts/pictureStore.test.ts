import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PICTURE_RECORD_FILE, type PictureRecord } from "../src/server/storedPictures";
import { PictureStore } from "./pictureStore";

const LAKE = { file: "gallery/lake.jpg", hash: "aaaaaaaaaaaaaaaa" };
const SEA = { file: "gallery/sea.jpg", hash: "cccccccccccccccc" };
const CONTENT = new Uint8Array([1, 2, 3]);

describe("PictureStore", () => {
  let dir: string;
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "picture-store-"));
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  const readRecord = (): PictureRecord => JSON.parse(readFileSync(join(dir, PICTURE_RECORD_FILE), "utf8"));
  const listFiles = (folder: string): string[] =>
    readdirSync(folder, { withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map(({ name }) => name);

  test("adds to the pictures of an earlier run", async () => {
    await new PictureStore(dir).save(LAKE, CONTENT);
    await new PictureStore(dir).save(SEA, CONTENT);
    expect(readRecord()).toEqual({ [LAKE.file]: LAKE.hash, [SEA.file]: SEA.hash });
  });

  test("records the new view of a replaced picture", async () => {
    const store = new PictureStore(dir);
    await store.save(LAKE, CONTENT);
    await store.save({ ...LAKE, hash: "bbbbbbbbbbbbbbbb" }, CONTENT);
    expect(readRecord()).toEqual({ [LAKE.file]: "bbbbbbbbbbbbbbbb" });
  });

  test("clears pictures in subfolders", async () => {
    const store = new PictureStore(dir);
    await store.save(LAKE, CONTENT);
    await store.clear();
    expect(listFiles(join(dir, "gallery"))).toEqual([]);
  });

  test("clears files that are not in the record, and keeps an empty record", async () => {
    writeFileSync(join(dir, "leftover.jpg.part"), CONTENT);
    await new PictureStore(dir).clear();
    expect(listFiles(dir)).toEqual([PICTURE_RECORD_FILE]);
    expect(readRecord()).toEqual({});
  });

  test("records only new pictures after it was cleared", async () => {
    const store = new PictureStore(dir);
    await store.save(LAKE, CONTENT);
    await store.clear();
    await store.save(SEA, CONTENT);
    expect(readRecord()).toEqual({ [SEA.file]: SEA.hash });
  });

  test("clears a folder that does not exist yet", async () => {
    rmSync(dir, { recursive: true });
    await new PictureStore(dir).clear();
    expect(readRecord()).toEqual({});
  });
});
