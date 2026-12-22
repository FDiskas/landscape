import { TILE_KM } from "../bakeLayout";
import type { DeviceClass } from "../capabilities";
import { EROSION_FACTOR, patchUniforms, reliefBudget, type ReliefBudget } from "../heightfieldBake";
import type { ResolvedScene } from "../settings";
import type { BakePasses } from "./bakePasses";
import type { GpuDevice } from "./gpuDevice";
import { GpuTexture } from "./gpuTexture";
import { readTexture } from "./readback";

export interface ReliefInputs {
  readonly earthDem: GpuTexture;
}

export interface ReliefConfig extends ReliefInputs {
  readonly size: number;
  readonly deviceClass: DeviceClass;
  readonly passes: BakePasses;
}

/** Textures that live only during one bake. */
interface ReliefScratch {
  /** Full-resolution heights before erosion, and at the end the finished heights. */
  readonly source: GpuTexture;
  /** Coarse heights before erosion, to measure what erosion changed. */
  readonly original: GpuTexture;
  /** Coarse ping-pong erosion state: height, drainage area, flow terms. */
  readonly state: readonly [GpuTexture, GpuTexture];
  readonly eroded: GpuTexture;
  /** Eroded heights packed 2×2 per texel, to read back. */
  readonly probe: GpuTexture;
}

type ReliefStage = "source" | "seed" | "erode" | "resolve" | "talus" | "read";

interface ReliefJob {
  readonly key: string;
  readonly scratch: ReliefScratch;
  stage: ReliefStage;
  row: number;
  pass: number;
  heights: Float32Array | null;
}

/** Builds and erodes the heightfield across frames, then reads it back without blocking. */
export class ReliefBake {
  private readonly budget: ReliefBudget;
  private job: ReliefJob | null = null;

  constructor(
    private readonly gpu: GpuDevice,
    private readonly config: ReliefConfig,
  ) {
    this.budget = reliefBudget(config.deviceClass);
  }

  /** Advances the bake of `scene`; returns the packed heights once they have arrived. */
  step(scene: ResolvedScene): Float32Array | null {
    if (this.job?.key !== scene.reliefKey) {
      this.cancel();
      this.job = { key: scene.reliefKey, scratch: this.createScratch(), stage: "source", row: 0, pass: 0, heights: null };
    }
    const { job } = this;
    if (job.heights) {
      const { heights } = job;
      this.cancel();
      return heights;
    }
    this.advance(job, scene);
    return null;
  }

  cancel(): void {
    if (!this.job) return;
    const { source, original, state, eroded, probe } = this.job.scratch;
    for (const texture of [source, original, ...state, eroded, probe]) texture.destroy();
    this.job = null;
  }

  private advance(job: ReliefJob, scene: ResolvedScene): void {
    switch (job.stage) {
      case "source":
        this.drawSource(job, scene);
        return;
      case "seed":
        this.seed(job);
        return;
      case "erode":
        this.erode(job, scene);
        return;
      case "resolve":
        this.resolve(job, scene);
        return;
      case "talus":
        this.pileTalus(job, scene);
        return;
      case "read":
        return;
    }
  }

  /** Draws the next strip; returns true when the target is complete. */
  private nextStrip(job: ReliefJob, draw: (region: { x: number; y: number; width: number; height: number }) => void): boolean {
    const { size } = this.config;
    draw({ x: 0, y: job.row, width: size, height: Math.min(this.budget.stripRows, size - job.row) });
    job.row += this.budget.stripRows;
    if (job.row < size) return false;
    job.row = 0;
    return true;
  }

  private drawSource(job: ReliefJob, scene: ResolvedScene): void {
    const { size, passes, earthDem } = this.config;
    const inputs = {
      uniforms: patchUniforms(scene.terrain, size),
      textures: { earthDemTex: earthDem },
    };
    const done = this.nextStrip(job, (region) => {
      this.gpu.submit((encoder) => passes.terrain.draw(encoder, inputs, { views: [job.scratch.source.levelView(0)], region }));
    });
    if (done) job.stage = "seed";
  }

  /** Down-samples the heightfield into the coarse grid twice: kept as is, and as the erosion start. */
  private seed(job: ReliefJob): void {
    const { source, original, state } = job.scratch;
    const inputs = { uniforms: { factor: EROSION_FACTOR }, textures: { source } };
    this.gpu.submit((encoder) => {
      for (const target of [original, state[0]]) {
        this.config.passes.erosionSeed.draw(encoder, inputs, { views: [target.levelView(0)] });
      }
    });
    job.stage = "erode";
  }

  private erode(job: ReliefJob, scene: ResolvedScene): void {
    const { erosionFlow, erosionStep } = this.config.passes;
    const [front, back] = job.scratch.state;
    const uniforms = { ...scene.erosion, texelKm: (TILE_KM / this.config.size) * EROSION_FACTOR };
    const end = Math.min(this.budget.passes, job.pass + this.budget.passesPerTick);
    this.gpu.submit((encoder) => {
      const frontView = front.levelView(0);
      const backView = back.levelView(0);
      for (; job.pass < end; job.pass++) {
        erosionFlow.draw(encoder, { uniforms, textures: { state: front } }, { views: [backView] });
        erosionStep.draw(encoder, { uniforms, textures: { state: back } }, { views: [frontView] });
      }
    });
    if (job.pass >= this.budget.passes) job.stage = "resolve";
  }

  private resolve(job: ReliefJob, scene: ResolvedScene): void {
    const { passes, size } = this.config;
    const { source, original, state, eroded } = job.scratch;
    const inputs = {
      uniforms: { ...patchUniforms(scene.terrain, size), areaScale: EROSION_FACTOR * EROSION_FACTOR },
      textures: { source, original, eroded: state[0] },
    };
    const done = this.nextStrip(job, (region) => {
      this.gpu.submit((encoder) => passes.erosionResolve.draw(encoder, inputs, { views: [eroded.levelView(0)], region }));
    });
    if (done) job.stage = "talus";
  }

  private pileTalus(job: ReliefJob, scene: ResolvedScene): void {
    const { passes, size } = this.config;
    const { source, eroded, probe } = job.scratch;
    const inputs = { uniforms: { ...patchUniforms(scene.terrain, size), texelKm: TILE_KM / size }, textures: { source: eroded } };
    const done = this.nextStrip(job, (region) => {
      this.gpu.submit((encoder) => passes.talus.draw(encoder, inputs, { views: [source.levelView(0)], region }));
    });
    if (!done) return;
    this.gpu.submit((encoder) => passes.probe.draw(encoder, { uniforms: {}, textures: { heightTex: source } }, { views: [probe.levelView(0)] }));
    job.stage = "read";
    readTexture(this.gpu, probe).then(
      (bytes) => {
        job.heights = new Float32Array(bytes);
      },
      (problem: unknown) => {
        // A cancelled bake destroys its probe, which also ends the read.
        if (this.job === job) this.gpu.fail(problem instanceof Error ? problem : new Error(String(problem)));
      },
    );
  }

  private createScratch(): ReliefScratch {
    const { size } = this.config;
    const coarse = size / EROSION_FACTOR;
    const create = (label: string, format: GPUTextureFormat, edge: number, usage = 0) =>
      new GpuTexture(this.gpu, { label, format, width: edge, height: edge, wrapX: "repeat", wrapY: "repeat", usage });
    return {
      source: create("Relief source", "rg32float", size),
      original: create("Relief before erosion", "rgba32float", coarse),
      state: [create("Erosion state A", "rgba32float", coarse), create("Erosion state B", "rgba32float", coarse)],
      eroded: create("Eroded relief", "rg32float", size),
      probe: create("Relief probe", "rgba32float", size / 2, GPUTextureUsage.COPY_SRC),
    };
  }
}
