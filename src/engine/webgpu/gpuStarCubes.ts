import { DECODE_STAR_FACE, STAR_FACE_COUNT, type StarCubeStore } from "../starMap";
import { FullscreenPass } from "./fullscreenPass";
import type { GpuDevice } from "./gpuDevice";
import { GpuTexture } from "./gpuTexture";
import type { ImageCopier } from "./imageCopier";

/** Star cubes in linear light: a packed 32-bit format where the GPU can draw it, else half floats. */
export class GpuStarCubes implements StarCubeStore<GpuTexture> {
  readonly encoded = 0;
  readonly placeholder: GpuTexture;
  private readonly format: GPUTextureFormat;
  private readonly decode: FullscreenPass;

  constructor(
    private readonly gpu: GpuDevice,
    private readonly copier: ImageCopier,
  ) {
    this.format = gpu.device.features.has("rg11b10ufloat-renderable") ? "rg11b10ufloat" : "rgba16float";
    this.decode = new FullscreenPass(gpu, { label: "Star face decode", glsl: DECODE_STAR_FACE, formats: [this.format] });
    this.placeholder = this.allocate(1);
  }

  get isReady(): boolean {
    return this.decode.isReady;
  }

  create(faceSize: number): GpuTexture | null {
    return this.allocate(faceSize);
  }

  uploadFace(cube: GpuTexture, faceIndex: number, bitmap: ImageBitmap): void {
    const { width, height } = bitmap;
    const staging = new GpuTexture(this.gpu, { label: "Star face", format: "rgba8unorm", width, height, usage: GPUTextureUsage.COPY_DST });
    this.gpu.device.queue.copyExternalImageToTexture({ source: bitmap }, { texture: staging.raw }, [width, height]);
    const inputs = { uniforms: { faceSize: cube.width }, textures: { sourceTex: staging } };
    this.gpu.submit((encoder) => this.decode.draw(encoder, inputs, { views: [cube.levelView(0, faceIndex)] }));
    staging.destroy();
  }

  finish(cube: GpuTexture): void {
    this.gpu.submit((encoder) => {
      for (let face = 0; face < STAR_FACE_COUNT; face++) this.copier.buildMipmaps(encoder, cube, face);
    });
  }

  delete(cube: GpuTexture): void {
    cube.destroy();
  }

  dispose(): void {
    this.placeholder.destroy();
  }

  private allocate(faceSize: number): GpuTexture {
    return new GpuTexture(this.gpu, {
      label: "Star cube",
      format: this.format,
      width: faceSize,
      height: faceSize,
      layers: STAR_FACE_COUNT,
      shape: "cube",
      mipmaps: faceSize > 1,
    });
  }
}
