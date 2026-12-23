import type { GpuDevice } from "./gpuDevice";
import type { GpuTexture } from "./gpuTexture";

/** WebGPU copies texture rows at offsets that are multiples of this many bytes. */
const ROW_ALIGNMENT = 256;
const BYTES_PER_TEXEL: Partial<Record<GPUTextureFormat, number>> = { rgba8unorm: 4, rgba32float: 16 };

/** Reads level 0 of a texture back, rows packed tightly, first row first. */
export async function readTexture(gpu: GpuDevice, texture: GpuTexture): Promise<ArrayBuffer> {
  const { width, height, format } = texture;
  const texelBytes = BYTES_PER_TEXEL[format];
  if (!texelBytes) throw new Error(`Cannot read back ${format}`);
  const packedRow = width * texelBytes;
  const bytesPerRow = Math.ceil(packedRow / ROW_ALIGNMENT) * ROW_ALIGNMENT;
  const buffer = gpu.device.createBuffer({
    label: "Readback",
    size: bytesPerRow * height,
    usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ,
  });
  try {
    gpu.submit((encoder) => encoder.copyTextureToBuffer({ texture: texture.raw }, { buffer, bytesPerRow }, [width, height]));
    await buffer.mapAsync(GPUMapMode.READ);
    const mapped = new Uint8Array(buffer.getMappedRange());
    if (bytesPerRow === packedRow) return mapped.slice().buffer;
    const packed = new Uint8Array(packedRow * height);
    for (let y = 0; y < height; y++) packed.set(mapped.subarray(y * bytesPerRow, y * bytesPerRow + packedRow), y * packedRow);
    return packed.buffer;
  } finally {
    buffer.destroy();
  }
}
