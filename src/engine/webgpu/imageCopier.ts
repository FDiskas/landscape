import { FULLSCREEN_VERTEX, FULLSCREEN_VERTEX_ENTRY } from "./fullscreenPipeline";
import type { GpuDevice } from "./gpuDevice";
import type { GpuTexture } from "./gpuTexture";

/** Reads the source with a linear filter: a 1:1 copy between equal sizes, a 2×2 mean at half size. */
const COPY_IMAGE = /* wgsl */ `
@group(0) @binding(0) var source: texture_2d<f32>;
@group(0) @binding(1) var bilinear: sampler;
struct Extent { size: vec2<f32>, flip: f32 }
@group(0) @binding(2) var<uniform> extent: Extent;
@fragment fn copyImage(@builtin(position) position: vec4<f32>) -> @location(0) vec4<f32> {
  var uv = position.xy / extent.size;
  if (extent.flip > 0.0) { uv.y = 1.0 - uv.y; }
  return textureSampleLevel(source, bilinear, uv, 0.0);
}`;

const HALVE_VOLUME = /* wgsl */ `
@group(0) @binding(0) var source: texture_3d<f32>;
@group(0) @binding(1) var trilinear: sampler;
@group(0) @binding(2) var destination: texture_storage_3d<rgba8unorm, write>;
@compute @workgroup_size(4, 4, 4) fn halveVolume(@builtin(global_invocation_id) id: vec3<u32>) {
  let size = textureDimensions(destination);
  if (any(id >= size)) { return; }
  let uv = (vec3<f32>(id) + 0.5) / vec3<f32>(size);
  textureStore(destination, id, textureSampleLevel(source, trilinear, uv, 0.0));
}`;
const VOLUME_WORKGROUP_EDGE = 4;
const EXTENT_BYTES = 16;

interface CopyTarget {
  readonly view: GPUTextureView;
  readonly format: GPUTextureFormat;
  readonly width: number;
  readonly height: number;
  /** Turns bottom-up GPU rows into a top-down picture. */
  readonly flipped?: boolean;
}

/** Scaled copies between textures, and the mip chains built from them. */
export class ImageCopier {
  private readonly copyModule: GPUShaderModule;
  private readonly copyPipelines = new Map<GPUTextureFormat, GPURenderPipeline>();
  private volumePipeline: GPUComputePipeline | null = null;
  private readonly linear: GPUSampler;

  constructor(private readonly gpu: GpuDevice) {
    this.copyModule = gpu.device.createShaderModule({
      label: "Copy image",
      code: FULLSCREEN_VERTEX + COPY_IMAGE,
    });
    this.linear = gpu.sampler({ magFilter: "linear", minFilter: "linear" });
  }

  copy(encoder: GPUCommandEncoder, source: GPUTextureView, target: CopyTarget): void {
    const pipeline = this.copyPipeline(target.format);
    const { offset, view } = this.gpu.allocateUniforms(EXTENT_BYTES);
    view.setFloat32(0, target.width, true);
    view.setFloat32(4, target.height, true);
    view.setFloat32(8, target.flipped ? 1 : 0, true);
    const pass = encoder.beginRenderPass({
      label: "Copy image",
      colorAttachments: [{ view: target.view, loadOp: "clear", storeOp: "store" }],
    });
    pass.setPipeline(pipeline);
    pass.setBindGroup(
      0,
      this.gpu.device.createBindGroup({
        layout: pipeline.getBindGroupLayout(0),
        entries: [
          { binding: 0, resource: source },
          { binding: 1, resource: this.linear },
          { binding: 2, resource: { buffer: this.gpu.uniformBuffer, offset, size: EXTENT_BYTES } },
        ],
      }),
    );
    pass.draw(3);
    pass.end();
  }

  /** Fills levels 1 and up of a 2D texture, or of one cube face, from its level 0. */
  buildMipmaps(encoder: GPUCommandEncoder, texture: GpuTexture, layer = 0): void {
    for (let level = 1; level < texture.mipLevelCount; level++) {
      this.copy(encoder, texture.levelView(level - 1, layer), {
        view: texture.levelView(level, layer),
        format: texture.format,
        width: Math.max(1, texture.width >> level),
        height: Math.max(1, texture.height >> level),
      });
    }
  }

  /** Fills levels 1 and up of a cubic RGBA8 volume. */
  buildVolumeMipmaps(encoder: GPUCommandEncoder, volume: GpuTexture): void {
    const { device } = this.gpu;
    this.volumePipeline ??= device.createComputePipeline({
      label: "Halve volume",
      layout: "auto",
      compute: { module: device.createShaderModule({ code: HALVE_VOLUME }) },
    });
    const pass = encoder.beginComputePass({ label: "Halve volume" });
    pass.setPipeline(this.volumePipeline);
    for (let level = 1; level < volume.mipLevelCount; level++) {
      pass.setBindGroup(
        0,
        device.createBindGroup({
          layout: this.volumePipeline.getBindGroupLayout(0),
          entries: [
            { binding: 0, resource: volume.volumeLevelView(level - 1) },
            { binding: 1, resource: this.linear },
            { binding: 2, resource: volume.volumeLevelView(level) },
          ],
        }),
      );
      const groups = Math.ceil(Math.max(1, volume.width >> level) / VOLUME_WORKGROUP_EDGE);
      pass.dispatchWorkgroups(groups, groups, groups);
    }
    pass.end();
  }

  private copyPipeline(format: GPUTextureFormat): GPURenderPipeline {
    const known = this.copyPipelines.get(format);
    if (known) return known;
    const pipeline = this.gpu.device.createRenderPipeline({
      label: `Copy image to ${format}`,
      layout: "auto",
      vertex: { module: this.copyModule, entryPoint: FULLSCREEN_VERTEX_ENTRY },
      fragment: { module: this.copyModule, entryPoint: "copyImage", targets: [{ format }] },
    });
    this.copyPipelines.set(format, pipeline);
    return pipeline;
  }
}
