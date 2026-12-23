import type { Region } from "../frame";
import { WebGpuFailureError, type UniformValues } from "../gl";
import type { GpuDevice } from "./gpuDevice";
import type { GpuTexture } from "./gpuTexture";
import { FRAGMENT_ENTRY, translateFragmentShader, type TranslatedShader } from "./glsl/translate";
import { componentCount, componentType, type UniformField } from "./glsl/wgslTypes";

export const FULLSCREEN_VERTEX_ENTRY = "fullscreenVertex";
export const FULLSCREEN_VERTEX = /* wgsl */ `
@vertex fn ${FULLSCREEN_VERTEX_ENTRY}(@builtin(vertex_index) index: u32) -> @builtin(position) vec4<f32> {
  return vec4<f32>(select(-1.0, 3.0, index == 1u), select(-1.0, 3.0, index == 2u), 0.0, 1.0);
}`;

const BYTES_PER_COMPONENT = 4;

export interface PassSource {
  readonly label: string;
  /** GLSL ES 3.00 fragment shader, shared with the WebGL 2 engine. */
  readonly glsl: string;
  /** Format of each output, by location. */
  readonly formats: readonly GPUTextureFormat[];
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

function bindGroupLayout(device: GPUDevice, shader: TranslatedShader): GPUBindGroupLayout {
  const visibility = GPUShaderStage.FRAGMENT;
  const entries: GPUBindGroupLayoutEntry[] = [];
  if (shader.uniforms.length > 0) {
    entries.push({ binding: 0, visibility, buffer: { hasDynamicOffset: true, minBindingSize: shader.uniformByteLength } });
  }
  for (const { binding, samplerBinding, dimension } of shader.textures) {
    const isFiltered = samplerBinding !== undefined;
    entries.push({ binding, visibility, texture: { sampleType: isFiltered ? "float" : "unfilterable-float", viewDimension: dimension } });
    if (isFiltered) entries.push({ binding: samplerBinding, visibility, sampler: { type: "filtering" } });
  }
  return device.createBindGroupLayout({ entries });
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
    const { device } = gpu;
    const shader = translateFragmentShader(source.glsl);
    if (shader.outputCount !== source.formats.length) {
      throw new Error(`${source.label} writes ${shader.outputCount} outputs, not ${source.formats.length}`);
    }
    const layout = bindGroupLayout(device, shader);
    const vertex = device.createShaderModule({ label: "Full-screen triangle", code: FULLSCREEN_VERTEX });
    const fragment = device.createShaderModule({ label: source.label, code: shader.code });
    device
      .createRenderPipelineAsync({
        label: source.label,
        layout: device.createPipelineLayout({ bindGroupLayouts: [layout] }),
        vertex: { module: vertex, entryPoint: FULLSCREEN_VERTEX_ENTRY },
        fragment: { module: fragment, entryPoint: FRAGMENT_ENTRY, targets: source.formats.map((format) => ({ format })) },
      })
      .then(
        (pipeline) => {
          this.pipeline = pipeline;
        },
        (problem: unknown) => {
          const detail = problem instanceof Error ? problem.message : String(problem);
          console.error(`${source.label} shader: ${detail}`);
          gpu.fail(new WebGpuFailureError(`${source.label} shader: ${detail}`));
        },
      );
    return { shader, layout };
  }

  get isReady(): boolean {
    this.compiled ??= this.start();
    return this.pipeline !== null;
  }

  draw(encoder: GPUCommandEncoder, inputs: PassInputs, target: PassTarget): void {
    if (!this.pipeline || !this.compiled) throw new Error(`${this.source.label} is still compiling`);
    const { region } = target;
    const pass = encoder.beginRenderPass({
      label: this.source.label,
      colorAttachments: target.views.map((view) => ({
        view,
        depthSlice: target.depthSlice,
        loadOp: region ? "load" : "clear",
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
