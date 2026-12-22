import { describe, expect, test } from "bun:test";
import { GpuContextLostError, WebGpuFailureError } from "./gl";
import { RendererChoice, requestedBackend } from "./rendererChoice";

describe("requestedBackend", () => {
  test("reads the renderer named in the page address", () => {
    expect(requestedBackend("?renderer=webgpu")).toBe("webgpu");
    expect(requestedBackend("?tier=low&renderer=webgl")).toBe("webgl2");
  });

  test("ignores a missing or unknown name", () => {
    expect(requestedBackend("")).toBeNull();
    expect(requestedBackend("?renderer=metal")).toBeNull();
  });
});

describe("RendererChoice", () => {
  test("prefers WebGPU unless WebGL is asked for", () => {
    expect(new RendererChoice(null).preferred).toBe("webgpu");
    expect(new RendererChoice("webgl2").preferred).toBe("webgl2");
  });

  test("tries WebGPU again after one lost device, then settles for WebGL", () => {
    const choice = new RendererChoice(null);
    choice.recordWebGpuFailure(new GpuContextLostError());
    expect(choice.preferred).toBe("webgpu");
    choice.recordWebGpuFailure(null);
    expect(choice.preferred).toBe("webgl2");
  });

  test("settles for WebGL at once after a fault that would repeat", () => {
    const choice = new RendererChoice("webgpu");
    choice.recordWebGpuFailure(new WebGpuFailureError("shader"));
    expect(choice.preferred).toBe("webgl2");
  });
});
