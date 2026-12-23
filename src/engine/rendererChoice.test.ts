import { describe, expect, test } from "bun:test";
import type { EarthDem } from "./earthDem";
import { GpuContextLostError, WebGpuFailureError } from "./gl";
import { addressWithBackend, BACKEND_OPTIONS, backendChoiceIn, RendererChoice, requestedBackend } from "./rendererChoice";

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

describe("addressWithBackend", () => {
  const address = "https://example.com/?tier=low&renderer=webgpu#seed=7";

  test("is read back as the same choice", () => {
    for (const { id } of BACKEND_OPTIONS) expect(backendChoiceIn(new URL(addressWithBackend(address, id)).search)).toBe(id);
  });

  test("keeps the rest of the address", () => {
    expect(addressWithBackend(address, "auto")).toBe("https://example.com/?tier=low#seed=7");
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

  test("never settles for WebGL in a headset, whatever the address says", async () => {
    const choice = new RendererChoice("webgl2", false);
    expect(choice.preferred).toBe("webgpu");
    choice.recordWebGpuFailure(new WebGpuFailureError("shader"));
    expect(choice.create({} as HTMLCanvasElement, {} as EarthDem)).rejects.toThrow("needs WebGPU");
  });
});
