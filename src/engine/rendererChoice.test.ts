import { describe, expect, test } from "bun:test";
import { GpuContextLostError, WebGpuFailureError } from "./gl";
import { addressWithBackend, BACKEND_OPTIONS, backendChoiceIn, backendForPage, RendererChoice, requestedBackend } from "./rendererChoice";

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
});

describe("backendForPage", () => {
  test("starts with WebGL 2 where a headset can open the page", () => {
    expect(backendForPage("", true)).toBe("webgl2");
  });

  test("lets the address win over the headset", () => {
    expect(backendForPage("?renderer=webgpu", true)).toBe("webgpu");
  });

  test("leaves the choice open without a headset", () => {
    expect(backendForPage("", false)).toBeNull();
  });
});
