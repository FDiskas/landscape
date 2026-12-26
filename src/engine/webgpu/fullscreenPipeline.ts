import { FRAGMENT_ENTRY, type TranslatedShader } from "./glsl/translate";

export const FULLSCREEN_VERTEX_ENTRY = "fullscreenVertex";
export const FULLSCREEN_VERTEX = /* wgsl */ `
@vertex fn ${FULLSCREEN_VERTEX_ENTRY}(@builtin(vertex_index) index: u32) -> @builtin(position) vec4<f32> {
  return vec4<f32>(select(-1.0, 3.0, index == 1u), select(-1.0, 3.0, index == 2u), 0.0, 1.0);
}`;

/** A fragment shader over a full-screen triangle. Plain data, so that a worker can compile it too. */
export interface PipelineSource {
  readonly label: string;
  readonly shader: TranslatedShader;
  /** Format of each output, by location. */
  readonly formats: readonly GPUTextureFormat[];
}

export interface PipelinePlan {
  readonly layout: GPUBindGroupLayout;
  readonly descriptor: GPURenderPipelineDescriptor;
}

function bindGroupLayout(device: GPUDevice, shader: TranslatedShader): GPUBindGroupLayout {
  const visibility = GPUShaderStage.FRAGMENT;
  const entries: GPUBindGroupLayoutEntry[] = [];
  if (shader.uniforms.length > 0) {
    entries.push({ binding: 0, visibility, buffer: { hasDynamicOffset: true, minBindingSize: shader.uniformByteLength } });
  }
  for (const { binding, samplerBinding, dimension, isInteger } of shader.textures) {
    const isFiltered = samplerBinding !== undefined;
    entries.push({ binding, visibility, texture: { sampleType: isInteger ? "uint" : isFiltered ? "float" : "unfilterable-float", viewDimension: dimension } });
    if (isFiltered) entries.push({ binding: samplerBinding, visibility, sampler: { type: "filtering" } });
  }
  return device.createBindGroupLayout({ entries });
}

export function planPipeline(device: GPUDevice, { label, shader, formats }: PipelineSource): PipelinePlan {
  const layout = bindGroupLayout(device, shader);
  const vertex = device.createShaderModule({ label: "Full-screen triangle", code: FULLSCREEN_VERTEX });
  const fragment = device.createShaderModule({ label, code: shader.code });
  const descriptor: GPURenderPipelineDescriptor = {
    label,
    layout: device.createPipelineLayout({ bindGroupLayouts: [layout] }),
    vertex: { module: vertex, entryPoint: FULLSCREEN_VERTEX_ENTRY },
    fragment: { module: fragment, entryPoint: FRAGMENT_ENTRY, targets: formats.map((format) => ({ format })) },
  };
  return { layout, descriptor };
}
