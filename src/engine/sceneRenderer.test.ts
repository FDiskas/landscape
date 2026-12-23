import { describe, expect, test } from "bun:test";
import type { CameraBasis } from "./camera";
import type { GpuCapabilities } from "./capabilities";
import type { EarthDem } from "./earthDem";
import { QUALITY, type Frame } from "./frame";
import { SceneRenderer } from "./sceneRenderer";
import type { ResolvedScene } from "./settings";
import type { StarMapLoader } from "./starMap";
import type { TerrainBake } from "./terrainBake";

const LIVE_FACE_SIZE = 2048;
const DETAIL_FACE_SIZE = 4096;
const FOUR_K_EDGE = 3840;
const NIGHT = { stars: 1 } as ResolvedScene;
const GROUND_KM = 0.1;

class FakeStarMap {
  readonly canUseDetail = true;
  private hasDetail = false;
  get state() {
    return { texture: "cube", faceSize: this.hasDetail ? DETAIL_FACE_SIZE : LIVE_FACE_SIZE, encoded: 0 };
  }
  requestRuntime(): void {}
  async ensureRuntimeForExport(): Promise<void> {}
  async ensureDetail(): Promise<boolean> {
    this.hasDetail = true;
    return true;
  }
  releaseDetail(): void {
    this.hasDetail = false;
  }
}

class NightRenderer extends SceneRenderer<string> {
  readonly capabilities = {} as GpuCapabilities;
  protected readonly terrain = {} as TerrainBake;
  protected readonly starMap = new FakeStarMap() as unknown as StarMapLoader<string>;

  constructor() {
    super({} as EarthDem);
  }

  protected startUpSteps(): readonly (() => boolean)[] {
    return [];
  }

  override basis(): CameraBasis {
    return { tanHalfFov: 1 } as CameraBasis;
  }

  /** Draws a small picture of the whole view and returns the size of the star map that it used. */
  drawSmallPicture(): number {
    const frame = { scene: NIGHT, camera: { altitude: GROUND_KM } } as Frame;
    return this.starsFor({ width: 960, height: 540 } as Parameters<NightRenderer["starsFor"]>[0], frame, { quality: QUALITY.medium }).faceSize;
  }
}

describe("16K star map of a large still", () => {
  test("stays while the still draws its small guide picture", async () => {
    const renderer = new NightRenderer();
    await renderer.prepareStillStarMap(NIGHT, GROUND_KM, FOUR_K_EDGE);
    expect(renderer.drawSmallPicture()).toBe(DETAIL_FACE_SIZE);
  });

  test("goes when the still is done", async () => {
    const renderer = new NightRenderer();
    await renderer.prepareStillStarMap(NIGHT, GROUND_KM, FOUR_K_EDGE);
    renderer.releaseStillStarMap();
    expect(renderer.drawSmallPicture()).toBe(LIVE_FACE_SIZE);
  });
});
