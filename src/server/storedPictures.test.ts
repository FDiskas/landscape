import { describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { POSTERS } from "../app/posters";
import { PREVIEW_RENDERER_VERSION } from "../app/previewKey";
import posterRecord from "../assets/posters/pictures.json";
import previewRecord from "../assets/previews/pictures.json";
import vrRecord from "../assets/vr/pictures.json";
import { getOpeningPoster, getPoster } from "./posters";
import { getPreviewImage } from "./previews";
import { POSTERS_DIR, PREVIEWS_DIR, VR_SCENES_DIR, picturePathsByHash } from "./storedPictures";
import { getVrScene } from "./vrScenes";

const OUTDATED_HASH = "0123456789abcdef";
const [previewHash] = Object.values(previewRecord);
const [vrHash] = Object.values(vrRecord);

const requestFor = (version: string, file: string) => Object.assign(new Request("http://localhost/"), { params: { version, file } });

describe("committed pictures", () => {
  test.each([
    ["previews", PREVIEWS_DIR, previewRecord],
    ["posters", POSTERS_DIR, posterRecord],
    ["VR scenes", VR_SCENES_DIR, vrRecord],
  ])("all recorded %s exist and show different views", (_, dir, record) => {
    const paths = picturePathsByHash(dir, record);
    expect(paths.size).toBe(Object.keys(record).length);
    expect([...paths.values()].filter((path) => !existsSync(path))).toEqual([]);
  });
});

describe("getPreviewImage", () => {
  test("serves a committed preview by the hash of its view", () => {
    expect(getPreviewImage(requestFor(PREVIEW_RENDERER_VERSION, `${previewHash}.jpg`)).status).toBe(200);
  });

  test.each([
    ["a view without a picture", PREVIEW_RENDERER_VERSION, `${OUTDATED_HASH}.jpg`],
    ["another renderer version", "r20200101v1", `${previewHash}.jpg`],
    ["a fixed file name", PREVIEW_RENDERER_VERSION, "alpine-golden.jpg"],
  ])("answers 404 for %s", (_, version, file) => {
    expect(getPreviewImage(requestFor(version, file)).status).toBe(404);
  });
});

describe("getPoster", () => {
  test("serves the picture that the opening address leads to", () => {
    const [opening] = POSTERS;
    const address = getOpeningPoster().headers.get("Location");
    expect(address).toEndWith(`/${PREVIEW_RENDERER_VERSION}/${opening!.hash}.webp`);
    expect(getPoster(requestFor(PREVIEW_RENDERER_VERSION, `${opening!.hash}.webp`)).status).toBe(200);
  });

  test.each([
    ["a view without a picture", PREVIEW_RENDERER_VERSION, `${OUTDATED_HASH}.webp`],
    ["another renderer version", "r20200101v1", `${POSTERS[0]!.hash}.webp`],
  ])("answers 404 for %s", (_, version, file) => {
    expect(getPoster(requestFor(version, file)).status).toBe(404);
  });
});

describe("getVrScene", () => {
  test("serves a committed picture by the hash of its view", async () => {
    expect((await getVrScene(requestFor(PREVIEW_RENDERER_VERSION, `${vrHash}.vrp`))).status).toBe(200);
  });

  test.each([
    ["a view without a picture", PREVIEW_RENDERER_VERSION, `${OUTDATED_HASH}.vrp`],
    ["another renderer version", "r20200101v1", `${vrHash}.vrp`],
    ["a path outside the folder", PREVIEW_RENDERER_VERSION, "../../../package.json"],
  ])("answers 404 for %s", async (_, version, file) => {
    expect((await getVrScene(requestFor(version, file))).status).toBe(404);
  });
});
