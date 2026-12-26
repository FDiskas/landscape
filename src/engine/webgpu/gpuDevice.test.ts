import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { GpuDevice } from "./gpuDevice";

const PIPELINE: GPURenderPipelineDescriptor = { layout: "auto", vertex: { module: {} as GPUShaderModule } };

let destroyed = 0;
let compilation = Promise.withResolvers<GPURenderPipeline>();

const device = {
  createBuffer: () => ({ destroy() {} }),
  addEventListener() {},
  lost: new Promise(() => {}),
  createRenderPipelineAsync: () => compilation.promise,
  destroy: () => void destroyed++,
};
const adapter = {
  info: {},
  limits: { maxSampledTexturesPerShaderStage: 16 },
  features: new Set(["float32-filterable"]),
  requestDevice: async () => device,
};

async function requestDevice(): Promise<GpuDevice> {
  const gpu = await GpuDevice.request();
  if (!gpu) throw new Error("The fake adapter was refused.");
  return gpu;
}

describe("GpuDevice.dispose", () => {
  const originals = new Map(["navigator", "GPUBufferUsage"].map((name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)]));

  beforeEach(() => {
    destroyed = 0;
    compilation = Promise.withResolvers();
    Object.defineProperty(globalThis, "navigator", { configurable: true, value: { gpu: { requestAdapter: async () => adapter } } });
    Object.defineProperty(globalThis, "GPUBufferUsage", { configurable: true, value: { UNIFORM: 1, COPY_DST: 2 } });
  });

  afterEach(() => {
    for (const [name, original] of originals) {
      if (original) Object.defineProperty(globalThis, name, original);
      else Reflect.deleteProperty(globalThis, name);
    }
  });

  test("destroys an idle device at once", async () => {
    (await requestDevice()).dispose();
    expect(destroyed).toBe(1);
  });

  test("keeps the device while a pipeline compiles", async () => {
    const gpu = await requestDevice();
    void gpu.compile(PIPELINE);
    gpu.dispose();
    await Bun.sleep(0);
    expect(destroyed).toBe(0);
  });

  test("destroys the device when the last pipeline is done", async () => {
    const gpu = await requestDevice();
    void gpu.compile(PIPELINE);
    gpu.dispose();
    compilation.resolve({} as GPURenderPipeline);
    await Bun.sleep(0);
    expect(destroyed).toBe(1);
  });

  test("destroys the device when the last pipeline fails", async () => {
    const gpu = await requestDevice();
    const failed = gpu.compile(PIPELINE).catch(() => "failed");
    gpu.dispose();
    compilation.reject(new Error("broken shader"));
    await failed;
    await Bun.sleep(0);
    expect(destroyed).toBe(1);
  });
});
