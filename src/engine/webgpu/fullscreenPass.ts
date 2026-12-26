import type { Region } from "../frame";
import { WebGpuFailureError, type UniformValues } from "../gl";
import { planPipeline, type PipelineSource } from "./fullscreenPipeline";
import type { GpuDevice } from "./gpuDevice";
import type { GpuTexture } from "./gpuTexture";
import { translateFragmentShader, type TranslatedShader } from "./glsl/translate";
import { componentCount, componentType, type UniformField } from "./glsl/wgslTypes";
import { warmUpShader } from "./shaderWarmUp";

const BYTES_PER_COMPONENT = 4;

export interface PassSource {
  readonly label: string;
  /** GLSL ES 3.00 fragment shader, shared with the WebGL 2 engine. */
  readonly glsl: string;
  /** Format of each output, by location. */
  readonly formats: readonly GPUTextureFormat[];
  /** Compiles for many seconds, so a reload of the page must not have to wait for it. */
  readonly isSlowToCompile?: boolean;
}

export interface PassInputs {
  readonly uniforms: UniformValues;
  readonly textures: Readonly<Record<string, GpuTexture>>;
}

export interface PassTarget {
  readonly views: readonly GPUTextureView[];
  /** Slice of a volume to draw into. */
  readonly depthSlice?: number;
  /** Draws only this part and keeps the rest. */
  readonly region?: Region;
  /** Keeps what was drawn before wherever the shader discards a pixel. */
  readonly drawsOver?: boolean;
}

function writeUniform(view: DataView, { name, type, offset, arraySize = 1 }: UniformField, value: number | readonly number[] | undefined): void {
  if (value === undefined) throw new Error(`missing uniform ${name}`);
  const component = componentType(type);
  for (let index = 0; index < componentCount(type) * arraySize; index++) {
    const at = offset + index * BYTES_PER_COMPONENT;
    const number = typeof value === "number" ? value : (value[index] ?? 0);
    if (component === "float") view.setFloat32(at, number, true);
    else if (component === "int") view.setInt32(at, number, true);
    else view.setUint32(at, number, true);
  }
}

interface CompiledPass {
  readonly shader: TranslatedShader;
  readonly layout: GPUBindGroupLayout;
}

/**
 * One GLSL fragment program running over a full-screen triangle on WebGPU. It compiles in the background, from the
 * first time that somebody asks whether it is ready.
 */
export class FullscreenPass {
  private compiled: CompiledPass | null = null;
  private pipeline: GPURenderPipeline | null = null;

  constructor(
    private readonly gpu: GpuDevice,
    private readonly source: PassSource,
  ) {}

  private start(): CompiledPass {
    const { gpu, source } = this;
    const { label, formats } = source;
    const shader = translateFragmentShader(source.glsl);
    if (shader.outputCount !== formats.length) throw new Error(`${label} writes ${shader.outputCount} outputs, not ${formats.length}`);
    const { layout, descriptor } = planPipeline(gpu.device, { label, shader, formats });
    this.compile({ label, shader, formats }, descriptor).catch((problem: unknown) => {
      const detail = problem instanceof Error ? problem.message : String(problem);
      console.error(`${label} shader: ${detail}`);
      gpu.fail(new WebGpuFailureError(`${label} shader: ${detail}`));
    });
    return { shader, layout };
  }

  private async compile(pipeline: PipelineSource, descriptor: GPURenderPipelineDescriptor): Promise<void> {
    if (this.source.isSlowToCompile) await warmUpShader(pipeline);
    if (this.gpu.isDisposed) return;
    this.pipeline = await this.gpu.compile(descriptor);
  }

  get isReady(): boolean {
    this.compiled ??= this.start();
    return this.pipeline !== null;
  }

  draw(encoder: GPUCommandEncoder, inputs: PassInputs, target: PassTarget): void {
    if (!this.pipeline || !this.compiled) throw new Error(`${this.source.label} is still compiling`);
    const { region, drawsOver } = target;
    const pass = encoder.beginRenderPass({
      label: this.source.label,
      colorAttachments: target.views.map((view) => ({
        view,
        depthSlice: target.depthSlice,
        loadOp: region || drawsOver ? "load" : "clear",
        storeOp: "store",
      })),
    });
    pass.setPipeline(this.pipeline);
    const { group, offsets } = this.bind(this.compiled, inputs);
    pass.setBindGroup(0, group, offsets);
    if (region) pass.setScissorRect(region.x, region.y, region.width, region.height);
    pass.draw(3);
    pass.end();
  }

  private bind({ shader, layout }: CompiledPass, { uniforms, textures }: PassInputs): { readonly group: GPUBindGroup; readonly offsets: number[] } {
    const { gpu } = this;
    const entries: GPUBindGroupEntry[] = [];
    const offsets: number[] = [];
    if (shader.uniforms.length > 0) {
      offsets.push(this.uploadUniforms(shader, uniforms));
      entries.push({ binding: 0, resource: { buffer: gpu.uniformBuffer, size: shader.uniformByteLength } });
    }
    for (const { name, binding, samplerBinding } of shader.textures) {
      const texture = textures[name];
      if (!texture) throw new Error(`${this.source.label} program: missing texture ${name}`);
      entries.push({ binding, resource: texture.view });
      if (samplerBinding !== undefined) entries.push({ binding: samplerBinding, resource: texture.sampler });
    }
    return { group: gpu.device.createBindGroup({ layout, entries }), offsets };
  }

  private uploadUniforms(shader: TranslatedShader, values: UniformValues): number {
    const { offset, view } = this.gpu.allocateUniforms(shader.uniformByteLength);
    try {
      for (const field of shader.uniforms) writeUniform(view, field, values[field.name]);
    } catch (problem) {
      throw new Error(`${this.source.label} program: ${(problem as Error).message}`);
    }
    return offset;
  }
}

export function wholeOf(size: number): Region {
  return { x: 0, y: 0, width: size, height: size };
}

/** Splits an area into horizontal bands, so no single draw holds the GPU for long. */
export function horizontalStrips({ x, y, width, height }: Region, rows: number): Region[] {
  const strips: Region[] = [];
  for (let row = 0; row < height; row += rows) strips.push({ x, y: y + row, width, height: Math.min(rows, height - row) });
  return strips;
}
