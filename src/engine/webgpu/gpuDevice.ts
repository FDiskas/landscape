import { GpuAllocationError, GpuContextLostError, WebGpuFailureError } from "../gl";

/** Without it the terrain's 32-bit height textures cannot be smoothed. */
const REQUIRED_FEATURES: readonly GPUFeatureName[] = ["float32-filterable"];
const OPTIONAL_FEATURES: readonly GPUFeatureName[] = ["rg11b10ufloat-renderable"];
/** Binding offsets inside a uniform buffer must be a multiple of this (WebGPU default limit). */
const UNIFORM_OFFSET_ALIGNMENT = 256;
const UNIFORM_ARENA_BYTES = 1 << 19;
const TEXTURES_PER_STAGE = 16;

/** The adapter for this page, or null when WebGPU is missing, software-only, or lacks a needed feature. */
async function suitableAdapter(): Promise<GPUAdapter | null> {
  if (typeof navigator === "undefined" || !navigator.gpu) return null;
  const adapter = await navigator.gpu.requestAdapter({ powerPreference: "high-performance" });
  if (!adapter || adapter.info.isFallbackAdapter) return null;
  if (adapter.limits.maxSampledTexturesPerShaderStage < TEXTURES_PER_STAGE) return null;
  return REQUIRED_FEATURES.every((feature) => adapter.features.has(feature)) ? adapter : null;
}

/** A device with everything that the shaders need. Null when this browser or GPU cannot run the WebGPU engine. */
export async function requestGpu(): Promise<{ readonly device: GPUDevice; readonly info: GPUAdapterInfo } | null> {
  const adapter = await suitableAdapter();
  if (!adapter) return null;
  const { maxTextureDimension2D, maxBufferSize } = adapter.limits;
  const device = await adapter.requestDevice({
    label: "Landscape Lab",
    requiredFeatures: [...REQUIRED_FEATURES, ...OPTIONAL_FEATURES.filter((feature) => adapter.features.has(feature))],
    requiredLimits: { maxTextureDimension2D, maxBufferSize },
  });
  return { device, info: adapter.info };
}

function describeAdapter({ vendor, architecture, device, description }: GPUAdapterInfo): string {
  return description || [vendor, device || architecture].filter(Boolean).join(" ") || "WebGPU adapter";
}

/**
 * The WebGPU device with what every pass shares: a per-submit uniform arena, a sampler cache and
 * fault tracking. WebGPU reports errors later than the call that caused them, so they are kept
 * and thrown at the next `throwIfFailed`.
 */
export class GpuDevice {
  readonly name: string;
  /** Called once when the device is lost for any reason except `dispose`. */
  onLost: (() => void) | null = null;
  private readonly arena: GPUBuffer;
  private readonly arenaBytes = new ArrayBuffer(UNIFORM_ARENA_BYTES);
  private arenaUsed = 0;
  private readonly samplers = new Map<string, GPUSampler>();
  private readonly compiling = new Set<Promise<GPURenderPipeline>>();
  private failure: Error | null = null;
  private disposed = false;

  private constructor(
    readonly device: GPUDevice,
    info: GPUAdapterInfo,
  ) {
    this.name = describeAdapter(info);
    this.arena = device.createBuffer({
      label: "Uniform arena",
      size: UNIFORM_ARENA_BYTES,
      usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    });
    device.addEventListener("uncapturederror", (event) => this.recordError((event as GPUUncapturedErrorEvent).error));
    void device.lost.then(({ message }) => {
      if (this.disposed) return;
      this.failure = new GpuContextLostError();
      console.warn(`WebGPU device lost: ${message}`);
      this.onLost?.();
    });
  }

  /** Null when this browser or GPU cannot run the WebGPU engine. */
  static async request(): Promise<GpuDevice | null> {
    const gpu = await requestGpu();
    return gpu && new GpuDevice(gpu.device, gpu.info);
  }

  get isDisposed(): boolean {
    return this.disposed;
  }

  get isLost(): boolean {
    return this.failure instanceof GpuContextLostError;
  }

  throwIfFailed(): void {
    if (!this.failure) return;
    const { failure } = this;
    // Running out of memory passes once textures are freed; every other fault stays.
    if (failure instanceof GpuAllocationError) this.failure = null;
    throw failure;
  }

  fail(problem: Error): void {
    this.failure ??= problem;
  }

  sampler(descriptor: GPUSamplerDescriptor): GPUSampler {
    const key = JSON.stringify(descriptor);
    const known = this.samplers.get(key);
    if (known) return known;
    const sampler = this.device.createSampler(descriptor);
    this.samplers.set(key, sampler);
    return sampler;
  }

  /** Compiles a pipeline in the background. `dispose` waits for it. */
  async compile(descriptor: GPURenderPipelineDescriptor): Promise<GPURenderPipeline> {
    const compilation = this.device.createRenderPipelineAsync(descriptor);
    this.compiling.add(compilation);
    try {
      return await compilation;
    } finally {
      this.compiling.delete(compilation);
    }
  }

  get uniformBuffer(): GPUBuffer {
    return this.arena;
  }

  /** Room for one uniform block in the submit being recorded: its offset and a view to fill. */
  allocateUniforms(byteLength: number): { readonly offset: number; readonly view: DataView } {
    const offset = this.arenaUsed;
    this.arenaUsed += Math.ceil(byteLength / UNIFORM_OFFSET_ALIGNMENT) * UNIFORM_OFFSET_ALIGNMENT;
    if (this.arenaUsed > UNIFORM_ARENA_BYTES) throw new Error("Too many draws in one WebGPU submit");
    return { offset, view: new DataView(this.arenaBytes, offset, byteLength) };
  }

  /** Records commands with `encode` and sends them. The uniform arena restarts with every submit. */
  submit(encode: (encoder: GPUCommandEncoder) => void): void {
    this.throwIfFailed();
    this.arenaUsed = 0;
    const encoder = this.device.createCommandEncoder();
    encode(encoder);
    if (this.arenaUsed > 0) this.device.queue.writeBuffer(this.arena, 0, this.arenaBytes, 0, this.arenaUsed);
    this.device.queue.submit([encoder.finish()]);
  }

  /**
   * Frees the device once nothing compiles any more. To destroy it earlier stops the browser's GPU process until the
   * shaders are done, up to a minute, and the page freezes with its next WebGL or canvas call.
   */
  dispose(): void {
    this.disposed = true;
    this.arena.destroy();
    if (this.compiling.size === 0) this.device.destroy();
    else void Promise.allSettled(this.compiling).then(() => this.device.destroy());
  }

  private recordError(error: GPUError): void {
    if (error instanceof GPUOutOfMemoryError) {
      this.fail(new GpuAllocationError(0, 0, `The GPU is out of memory (${error.message}).`));
      return;
    }
    console.error(`WebGPU: ${error.message}`);
    this.fail(new WebGpuFailureError(error.message));
  }
}
