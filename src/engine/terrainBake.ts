import { TILE_KM } from "./bakeLayout";
import { startWaterBake, type WaterFields } from "./hydrology";
import type { ResolvedScene } from "./settings";
import { VALLEY_FLOOR_SIZE } from "./valleyFloor";

/** Room above the heightfield for outcrops and boulders finer than a texel (km). */
const SUB_TEXEL_RELIEF_KM = 0.002;
/** Pause (ms) that joins a burst of water-slider events into one routing job. */
const ROUTING_DEBOUNCE_MS = 58;

interface PendingBake {
  key: string;
  cancel: () => void;
  result?: WaterFields;
  error?: Error;
}

/** The graphics half of the terrain bake: erosion, the baked textures and the sun's visibility. */
export interface TerrainTextures {
  /** Edge (texels) of the heightfield. */
  readonly size: number;
  /**
   * Advances the relief bake of `scene` a little. Returns the eroded heights packed 2×2 per RGBA
   * texel once they are read back, else null.
   */
  stepRelief(scene: ResolvedScene): Float32Array | null;
  /** Uploads routed heights and water, and bakes the surface layers from them. */
  install(fields: WaterFields): void;
  bakeSunShadow(scene: ResolvedScene, peakKm: number): void;
  /** Drops a relief bake in progress. */
  cancel(): void;
  dispose(): void;
}

/**
 * The baked terrain: the heightfield, the surface layers and the sun's
 * visibility, rebuilt incrementally only when the scene's terrain or sun changes.
 * Also answers height questions from a CPU copy of the heightfield. The graphics
 * work sits behind `TerrainTextures`, one implementation per graphics API.
 */
export class TerrainBake {
  private readonly size: number;
  private installed?: WaterFields;
  private preview?: { key: string; fields: WaterFields };
  private relief?: { readonly key: string; readonly heights: Float32Array };
  private pending?: PendingBake;
  private terrainKey = "";
  private shadowKey = "";
  private peak = 1;

  constructor(private readonly textures: TerrainTextures) {
    this.size = textures.size;
  }

  /** Height (km) of the highest peak. */
  get peakHeight(): number {
    return this.peak;
  }

  /** The heights and rivers that the textures hold now. */
  get fields(): WaterFields | undefined {
    return this.installed;
  }

  matches(scene: ResolvedScene): boolean {
    return scene.terrainKey === this.terrainKey;
  }

  dispose(): void {
    this.cancelInFlight();
    this.textures.dispose();
    this.installed = undefined;
    this.preview = undefined;
  }

  private cancelInFlight(): void {
    this.textures.cancel();
    this.pending?.cancel();
    this.pending = undefined;
  }

  prepare(scene: ResolvedScene, purpose?: "preview"): boolean {
    if (!this.matches(scene)) {
      // Pickers borrow the textures. Restore the exact bank and flow
      // samples of the visible frame without routing the river again.
      if (this.preview?.key === scene.terrainKey) {
        this.cancelInFlight();
        this.install(this.preview.fields);
      } else {
        if (this.pending?.key !== scene.terrainKey) this.start(scene);
        if (this.pending?.error) throw this.pending.error;
        if (!this.pending?.result) return false;
        this.install(this.pending.result);
      }
      this.pending = undefined;
      this.terrainKey = scene.terrainKey;
      this.shadowKey = "";
    }
    if (purpose === "preview" && this.installed && this.preview?.key !== this.terrainKey) {
      this.preview = { key: this.terrainKey, fields: this.installed };
    }
    if (scene.shadowKey !== this.shadowKey) {
      this.textures.bakeSunShadow(scene, this.peak);
      this.shadowKey = scene.shadowKey;
    }
    return true;
  }

  /**
   * Ground height (km) near a point, never below the rendered surface: a
   * bilinear blend of each texel's highest neighbour, plus room for relief
   * finer than a texel. Smooth, so a camera riding on it does not jump.
   */
  groundHeight(x: number, z: number, includeWater = false): number {
    const scale = this.size / TILE_KM;
    const u = x * scale - 0.5;
    const v = z * scale - 0.5;
    const u0 = Math.floor(u);
    const v0 = Math.floor(v);
    const fu = u - u0;
    const fv = v - v0;
    const at = (i: number, j: number) => this.neighbourhoodPeak(i, j, includeWater);
    const top = at(u0, v0) * (1 - fu) + at(u0 + 1, v0) * fu;
    const bottom = at(u0, v0 + 1) * (1 - fu) + at(u0 + 1, v0 + 1) * fu;
    return top * (1 - fv) + bottom * fv;
  }

  /** Highest heightfield texel in the 3×3 block around a texel. */
  private neighbourhoodPeak(i: number, j: number, includeWater: boolean): number {
    let peak = -Infinity;
    for (let dj = -1; dj <= 1; dj++) {
      for (let di = -1; di <= 1; di++) peak = Math.max(peak, this.heightTexel(i + di, j + dj, includeWater));
    }
    return peak;
  }

  private heightTexel(i: number, j: number, includeWater: boolean): number {
    const x = ((i % this.size) + this.size) % this.size;
    const y = ((j % this.size) + this.size) % this.size;
    const offset = (y * this.size + x) * 2;
    const heights = this.installed?.heights;
    const ground = (heights?.[offset] ?? 0) + SUB_TEXEL_RELIEF_KM;
    return includeWater ? Math.max(ground, heights?.[offset + 1] ?? ground) : ground;
  }

  private start(scene: ResolvedScene): void {
    this.pending?.cancel();
    this.pending = undefined;
    const sameRelief = scene.reliefKey === this.relief?.key;
    if (!sameRelief) {
      const heights = this.textures.stepRelief(scene);
      if (!heights) return;
      this.relief = { key: scene.reliefKey, heights };
    }
    // Coalesce slider events before cloning the probe into a worker.
    const pending: PendingBake = { key: scene.terrainKey, cancel: () => {} };
    this.pending = pending;
    if (sameRelief) {
      const timer = setTimeout(() => {
        try {
          this.route(scene, pending);
        } catch (problem) {
          pending.error = problem instanceof Error ? problem : new Error(String(problem));
        }
      }, ROUTING_DEBOUNCE_MS);
      pending.cancel = () => clearTimeout(timer);
    } else {
      this.route(scene, pending);
    }
  }

  private route(scene: ResolvedScene, pending: PendingBake): void {
    if (!this.relief) throw new Error("Water routing needs a finished relief bake");
    const job = startWaterBake(this.relief.heights, {
      size: this.size,
      valleySize: VALLEY_FLOOR_SIZE,
      spanKm: TILE_KM,
      seed: scene.seed,
      coastal: !!scene.terrain.isOcean,
      // Approximate tidal mixing from shelf relief where no gauge data exists.
      tidalRange: 2.4 / (1 + 1.8 * scene.earth.localReliefKm),
      datum: scene.erosion.baseLevel,
      offset: scene.waterLevel - scene.erosion.baseLevel,
      water: scene.waterModel,
    });
    pending.cancel = job.cancel;
    job.fields.then(
      (result) => {
        pending.result = result;
      },
      (error) => {
        pending.error = error;
      },
    );
  }

  private install(fields: WaterFields): void {
    this.installed = fields;
    this.peak = fields.peak;
    this.textures.install(fields);
  }
}
