import { isHeadsetBrowser } from "./capabilities";
import type { EarthDem } from "./earthDem";
import { GpuAllocationError, WebGpuFailureError } from "./gl";
import type { LandscapeRenderer, RenderBackend } from "./landscapeRenderer";
import { WebGlRenderer } from "./webglRenderer";

/** How often the graphics device may vanish under WebGPU before the page settles for something simpler. */
const MAX_WEBGPU_LOSSES = 2;

const BACKEND_FLAG = "renderer";
const BACKEND_FLAG_VALUES: Readonly<Record<string, RenderBackend>> = { webgpu: "webgpu", webgl: "webgl2", webgl2: "webgl2" };

/** The backend named in the page address (`?renderer=webgpu|webgl`), or null. */
export function requestedBackend(query: string): RenderBackend | null {
  return BACKEND_FLAG_VALUES[new URLSearchParams(query).get(BACKEND_FLAG) ?? ""] ?? null;
}

/** What a person can choose; Auto leaves it to the page. */
export type BackendChoice = RenderBackend | "auto";

export const BACKEND_OPTIONS: readonly { readonly id: BackendChoice; readonly label: string }[] = [
  { id: "auto", label: "Auto" },
  { id: "webgpu", label: "WebGPU" },
  { id: "webgl2", label: "WebGL" },
];

export const backendChoiceIn = (query: string): BackendChoice => requestedBackend(query) ?? "auto";

/** The page address that asks for this backend, so that a reload keeps the choice. */
export function addressWithBackend(address: string, choice: BackendChoice): string {
  const url = new URL(address);
  if (choice === "auto") url.searchParams.delete(BACKEND_FLAG);
  else url.searchParams.set(BACKEND_FLAG, choice === "webgpu" ? "webgpu" : "webgl");
  return url.href;
}

const TRACE_FLAG = "trace";
const SINGLE_TRACE = "single";

/** Whether WebGPU may split its camera shader into several small ones. It does, unless the page address says `?trace=single`. */
export const splitsTraceIn = (query: string): boolean => new URLSearchParams(query).get(TRACE_FLAG) !== SINGLE_TRACE;

/** The page address that keeps this choice across a reload. */
export function addressWithSplitTrace(address: string, splitsTrace: boolean): string {
  const url = new URL(address);
  if (splitsTrace) url.searchParams.delete(TRACE_FLAG);
  else url.searchParams.set(TRACE_FLAG, SINGLE_TRACE);
  return url.href;
}

/**
 * Whether live 3D must keep away from WebGL. A headset's browser compiles WebGL shaders on the thread that draws all of
 * its windows, so ours stop the whole browser for minutes. Its WebGPU compiles beside that thread.
 */
export const avoidsWebGl = (): boolean => isHeadsetBrowser() && "gpu" in navigator;

const ONLY_WEBGPU = "Live 3D needs WebGPU in this headset, and it stopped working. Reload the page to try again.";

export interface RendererRequest {
  /** Null leaves it to the page. */
  readonly backend: RenderBackend | null;
  readonly mayUseWebGl?: boolean;
  readonly splitsTrace?: boolean;
}

/**
 * Picks the graphics backend. WebGPU with a split camera shader comes first. Where that proves unreliable, WebGPU goes on
 * with the single shader, and after that WebGL 2 takes over for good.
 */
export class RendererChoice {
  private losses = 0;
  private hasGivenUpWebGpu = false;
  private hasGivenUpSplitTrace = false;
  private readonly requested: RenderBackend | null;
  private readonly mayUseWebGl: boolean;
  private readonly maySplitTrace: boolean;

  constructor({ backend, mayUseWebGl = true, splitsTrace = true }: RendererRequest) {
    this.requested = backend;
    this.mayUseWebGl = mayUseWebGl;
    this.maySplitTrace = splitsTrace;
  }

  get preferred(): RenderBackend {
    return (this.requested === "webgl2" && this.mayUseWebGl) || this.hasGivenUpWebGpu ? "webgl2" : "webgpu";
  }

  /** Whether the split camera shader was allowed and has failed. */
  get hasSplitTraceFailed(): boolean {
    return this.hasGivenUpSplitTrace;
  }

  recordWebGpuFailure(problem: Error | null): void {
    this.losses += 1;
    const wouldRepeat = problem instanceof WebGpuFailureError || problem instanceof GpuAllocationError || this.losses >= MAX_WEBGPU_LOSSES;
    if (!wouldRepeat) return;
    if (this.splitsTrace) this.hasGivenUpSplitTrace = true;
    else this.hasGivenUpWebGpu = true;
  }

  private get splitsTrace(): boolean {
    return this.maySplitTrace && !this.hasGivenUpSplitTrace;
  }

  async create(canvas: HTMLCanvasElement, earthDem: EarthDem): Promise<LandscapeRenderer> {
    if (this.preferred === "webgpu") {
      const renderer = await this.tryWebGpu(canvas, earthDem);
      if (renderer) return renderer;
      this.hasGivenUpWebGpu = true;
    }
    if (!this.mayUseWebGl) throw new Error(ONLY_WEBGPU);
    return WebGlRenderer.create(canvas, earthDem);
  }

  /** Null when WebGPU cannot start. The canvas is then still free for WebGL. */
  private async tryWebGpu(canvas: HTMLCanvasElement, earthDem: EarthDem): Promise<LandscapeRenderer | null> {
    if (!("gpu" in navigator)) return null;
    try {
      const { createWebGpuRenderer } = await import("./webgpu/webgpuRenderer");
      return await createWebGpuRenderer({ canvas, earthDem, splitsTrace: this.splitsTrace });
    } catch (problem) {
      console.warn("WebGPU could not start; using WebGL 2.", problem);
      return null;
    }
  }
}
