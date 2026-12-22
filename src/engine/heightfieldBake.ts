import { NOISE_TILE_KM, TILE_KM, UNIT } from "./bakeLayout";
import type { DeviceClass } from "./capabilities";
import {
  bindTexture,
  createRenderTexture,
  deleteRenderTexture,
  drawFullscreenTriangle,
  drawStripSlice,
  GpuContextLostError,
  type RenderTexture,
  type ShaderProgram,
  type UniformValues,
} from "./gl";
import type { ErosionParams } from "./settings";

export const EROSION_FACTOR = 2;
const DESKTOP_EROSION_PASSES = 300;
const MOBILE_EROSION_PASSES = 150;
const DESKTOP_PASSES_PER_TICK = 24;
const MOBILE_PASSES_PER_TICK = 12;
const DESKTOP_STRIP_ROWS = 512;
const MOBILE_STRIP_ROWS = 256;
const EROSION_FLUSH_INTERVAL = 8;

export interface ReliefBudget {
  /** Erosion iterations; half the grid needs half as many for the same watershed reach. */
  readonly passes: number;
  readonly passesPerTick: number;
  readonly stripRows: number;
}

export function reliefBudget(deviceClass: DeviceClass): ReliefBudget {
  return deviceClass === "mobile"
    ? { passes: MOBILE_EROSION_PASSES, passesPerTick: MOBILE_PASSES_PER_TICK, stripRows: MOBILE_STRIP_ROWS }
    : { passes: DESKTOP_EROSION_PASSES, passesPerTick: DESKTOP_PASSES_PER_TICK, stripRows: DESKTOP_STRIP_ROWS };
}

/** Uniforms of the passes that place relief on the Earth, for the patch in which the camera flies. */
export function patchUniforms(terrain: UniformValues, size: number): UniformValues {
  return { ...terrain, texSize: [size, size], tileSize: TILE_KM, noiseTileSize: NOISE_TILE_KM, regional: 0 };
}

export interface HeightfieldPrograms {
  readonly terrain: ShaderProgram;
  readonly erosionFlow: ShaderProgram;
  readonly erosionStep: ShaderProgram;
  readonly erosionSeed: ShaderProgram;
  readonly erosionResolve: ShaderProgram;
  readonly talus: ShaderProgram;
}

export interface HeightfieldBakeConfig {
  readonly programs: HeightfieldPrograms;
  readonly earthDemTexture: WebGLTexture;
  readonly heightmapSize: number;
  readonly deviceClass: DeviceClass;
}

/** Textures that live only during a terrain bake. */
interface BakeScratch {
  /** Full-resolution heights before erosion. */
  readonly source: RenderTexture;
  /** Coarse heights before erosion, to measure what erosion changed. */
  readonly original: RenderTexture;
  /** Coarse ping-pong erosion state: height, drainage area, flow terms. */
  readonly state: readonly [RenderTexture, RenderTexture];
  /** Full-resolution heights after erosion, before debris piles up below the walls. */
  readonly eroded: RenderTexture;
}

type BakeStage = "source" | "seed" | "erode" | "resolve" | "talus";

interface ActiveBake {
  readonly key: string;
  readonly terrain: UniformValues;
  readonly erosion: ErosionParams;
  readonly target: WebGLFramebuffer;
  readonly scratch: BakeScratch;
  stage: BakeStage;
  row: number;
  pass: number;
}

/** Incrementally builds and erodes the heightfield across frames so no single GPU turn triggers a watchdog reset. */
export class HeightfieldBake {
  private readonly programs: HeightfieldPrograms;
  private readonly earthDemTexture: WebGLTexture;
  private readonly heightmapSize: number;
  private readonly erosionSize: number;
  private readonly budget: ReliefBudget;
  private active: ActiveBake | null = null;

  constructor(
    private readonly gl: WebGL2RenderingContext,
    config: HeightfieldBakeConfig,
  ) {
    this.programs = config.programs;
    this.earthDemTexture = config.earthDemTexture;
    this.heightmapSize = config.heightmapSize;
    this.erosionSize = config.heightmapSize / EROSION_FACTOR;
    this.budget = reliefBudget(config.deviceClass);
  }

  /** Starts or advances an incremental bake into `target`. Returns true once complete and scratch is freed. */
  step(request: {
    readonly key: string;
    readonly terrain: UniformValues;
    readonly erosion: ErosionParams;
    readonly target: WebGLFramebuffer;
  }): boolean {
    if (this.gl.isContextLost()) throw new GpuContextLostError();
    if (!this.active || this.active.key !== request.key) {
      this.cancel();
      this.active = {
        key: request.key,
        terrain: request.terrain,
        erosion: request.erosion,
        target: request.target,
        scratch: this.createScratch(),
        stage: "source",
        row: 0,
        pass: 0,
      };
    }

    const job = this.active;
    try {
      if (job.stage === "source") {
        this.stepSource(job);
        return false;
      }
      if (job.stage === "seed") {
        this.seed(job.scratch);
        job.stage = "erode";
        return false;
      }
      if (job.stage === "erode") {
        this.stepErode(job);
        return false;
      }
      if (job.stage === "resolve") {
        this.stepResolve(job);
        return false;
      }
      if (this.stepTalus(job)) {
        this.cancel();
        return true;
      }
      return false;
    } catch (problem) {
      this.cancel();
      throw problem;
    }
  }

  /** Frees any in-flight scratch textures immediately. */
  cancel(): void {
    if (!this.active) return;
    this.disposeScratch(this.active.scratch);
    this.active = null;
  }

  dispose(): void {
    this.cancel();
  }

  private stepSource(job: ActiveBake): void {
    const gl = this.gl;
    bindTexture(gl, UNIT.earthDem, gl.TEXTURE_2D, this.earthDemTexture);
    this.programs.terrain.use({
      ...patchUniforms(job.terrain, this.heightmapSize),
      earthDemTex: UNIT.earthDem,
    });
    drawStripSlice(
      gl,
      { framebuffer: job.scratch.source.framebuffer, size: this.heightmapSize },
      { startRow: job.row, rowCount: this.budget.stripRows },
    );
    job.row += this.budget.stripRows;
    if (job.row >= this.heightmapSize) {
      job.row = 0;
      job.stage = "seed";
    }
  }

  private stepErode(job: ActiveBake): void {
    const gl = this.gl;
    const state = job.scratch.state;
    const step = { ...job.erosion, texelKm: TILE_KM / this.erosionSize, state: UNIT.bakeSource };
    const end = Math.min(this.budget.passes, job.pass + this.budget.passesPerTick);
    gl.viewport(0, 0, this.erosionSize, this.erosionSize);
    for (let pass = job.pass; pass < end; pass++) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, state[1].framebuffer);
      bindTexture(gl, UNIT.bakeSource, gl.TEXTURE_2D, state[0].texture);
      this.programs.erosionFlow.use({ state: UNIT.bakeSource });
      drawFullscreenTriangle(gl);
      gl.bindFramebuffer(gl.FRAMEBUFFER, state[0].framebuffer);
      bindTexture(gl, UNIT.bakeSource, gl.TEXTURE_2D, state[1].texture);
      this.programs.erosionStep.use(step);
      drawFullscreenTriangle(gl);
      if (pass % EROSION_FLUSH_INTERVAL === EROSION_FLUSH_INTERVAL - 1) gl.flush();
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.flush();
    job.pass = end;
    if (job.pass >= this.budget.passes) {
      job.row = 0;
      job.stage = "resolve";
    }
  }

  private stepResolve(job: ActiveBake): void {
    const gl = this.gl;
    bindTexture(gl, UNIT.bakeSource, gl.TEXTURE_2D, job.scratch.source.texture);
    bindTexture(gl, UNIT.bakeEroded, gl.TEXTURE_2D, job.scratch.state[0].texture);
    bindTexture(gl, UNIT.bakeOriginal, gl.TEXTURE_2D, job.scratch.original.texture);
    this.programs.erosionResolve.use({
      ...patchUniforms(job.terrain, this.heightmapSize),
      source: UNIT.bakeSource,
      eroded: UNIT.bakeEroded,
      original: UNIT.bakeOriginal,
      areaScale: EROSION_FACTOR * EROSION_FACTOR,
    });
    drawStripSlice(
      gl,
      { framebuffer: job.scratch.eroded.framebuffer, size: this.heightmapSize },
      { startRow: job.row, rowCount: this.budget.stripRows },
    );
    job.row += this.budget.stripRows;
    if (job.row >= this.heightmapSize) {
      job.row = 0;
      job.stage = "talus";
    }
  }

  private stepTalus(job: ActiveBake): boolean {
    const gl = this.gl;
    bindTexture(gl, UNIT.bakeSource, gl.TEXTURE_2D, job.scratch.eroded.texture);
    this.programs.talus.use({
      ...patchUniforms(job.terrain, this.heightmapSize),
      texelKm: TILE_KM / this.heightmapSize,
      source: UNIT.bakeSource,
    });
    drawStripSlice(
      gl,
      { framebuffer: job.target, size: this.heightmapSize },
      { startRow: job.row, rowCount: this.budget.stripRows },
    );
    job.row += this.budget.stripRows;
    return job.row >= this.heightmapSize;
  }

  private createScratch(): BakeScratch {
    const gl = this.gl;
    const created: RenderTexture[] = [];
    const alloc = (format: number, size: number): RenderTexture => {
      const target = createRenderTexture(gl, format, size);
      created.push(target);
      return target;
    };
    try {
      const source = alloc(gl.RG32F, this.heightmapSize);
      const original = alloc(gl.RGBA32F, this.erosionSize);
      const stateA = alloc(gl.RGBA32F, this.erosionSize);
      const stateB = alloc(gl.RGBA32F, this.erosionSize);
      const eroded = alloc(gl.RG32F, this.heightmapSize);
      return { source, original, state: [stateA, stateB], eroded };
    } catch (problem) {
      for (const target of created) deleteRenderTexture(gl, target);
      throw problem;
    }
  }

  private disposeScratch(scratch: BakeScratch): void {
    for (const target of [scratch.source, scratch.original, ...scratch.state, scratch.eroded]) deleteRenderTexture(this.gl, target);
  }

  /** Down-samples the full heightfield into the coarse grid twice: kept as is, and as the erosion start. */
  private seed(scratch: BakeScratch): void {
    const gl = this.gl;
    bindTexture(gl, UNIT.bakeSource, gl.TEXTURE_2D, scratch.source.texture);
    gl.viewport(0, 0, this.erosionSize, this.erosionSize);
    for (const target of [scratch.original, scratch.state[0]]) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
      this.programs.erosionSeed.use({ source: UNIT.bakeSource, factor: EROSION_FACTOR });
      drawFullscreenTriangle(gl);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.flush();
  }
}
