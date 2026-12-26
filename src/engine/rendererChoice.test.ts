import { describe, expect, test } from "bun:test";
import type { EarthDem } from "./earthDem";
import { GpuAllocationError, GpuContextLostError, WebGpuFailureError } from "./gl";
import {
  addressWithBackend,
  addressWithSplitTrace,
  BACKEND_OPTIONS,
  backendChoiceIn,
  RendererChoice,
  requestedBackend,
  splitsTraceIn,
} from "./rendererChoice";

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

describe("splitsTraceIn", () => {
  test("splits the camera shader by default", () => {
    expect(splitsTraceIn("")).toBe(true);
  });

  test.each([true, false])("reads back the choice %p from the address", (choice) => {
    expect(splitsTraceIn(new URL(addressWithSplitTrace("https://example.com/?trace=single#seed=7", choice)).search)).toBe(choice);
  });

  test("keeps the rest of the address", () => {
    expect(addressWithSplitTrace("https://example.com/?trace=single&renderer=webgpu#seed=7", true)).toBe("https://example.com/?renderer=webgpu#seed=7");
  });
});

describe("RendererChoice", () => {
  test("prefers WebGPU unless WebGL is asked for", () => {
    expect(new RendererChoice({ backend: null }).preferred).toBe("webgpu");
    expect(new RendererChoice({ backend: "webgl2" }).preferred).toBe("webgl2");
  });

  test("tries WebGPU again after one lost device, then settles for WebGL", () => {
    const choice = new RendererChoice({ backend: null, splitsTrace: false });
    choice.recordWebGpuFailure(new GpuContextLostError());
    expect(choice.preferred).toBe("webgpu");
    choice.recordWebGpuFailure(null);
    expect(choice.preferred).toBe("webgl2");
  });

  test("settles for WebGL at once after a fault that would repeat", () => {
    const choice = new RendererChoice({ backend: "webgpu", splitsTrace: false });
    choice.recordWebGpuFailure(new WebGpuFailureError("shader"));
    expect(choice.preferred).toBe("webgl2");
  });

  test("gives up the split camera shader before WebGPU after a fault", () => {
    const choice = new RendererChoice({ backend: null });
    choice.recordWebGpuFailure(new WebGpuFailureError("shader"));
    expect(choice).toMatchObject({ preferred: "webgpu", hasSplitTraceFailed: true });
  });

  test("gives up the split camera shader where its layers do not fit in memory", () => {
    const choice = new RendererChoice({ backend: null });
    choice.recordWebGpuFailure(new GpuAllocationError(0, 0));
    expect(choice).toMatchObject({ preferred: "webgpu", hasSplitTraceFailed: true });
  });

  test("keeps the split camera shader after one lost device", () => {
    const choice = new RendererChoice({ backend: null });
    choice.recordWebGpuFailure(new GpuContextLostError());
    expect(choice.hasSplitTraceFailed).toBe(false);
  });

  test("gives up the split camera shader after two lost devices", () => {
    const choice = new RendererChoice({ backend: null });
    choice.recordWebGpuFailure(new GpuContextLostError());
    choice.recordWebGpuFailure(new GpuContextLostError());
    expect(choice).toMatchObject({ preferred: "webgpu", hasSplitTraceFailed: true });
  });

  test("settles for WebGL once the single camera shader fails as well", () => {
    const choice = new RendererChoice({ backend: null });
    choice.recordWebGpuFailure(new WebGpuFailureError("split shader"));
    choice.recordWebGpuFailure(new WebGpuFailureError("single shader"));
    expect(choice.preferred).toBe("webgl2");
  });

  test("never settles for WebGL in a headset, whatever the address says", async () => {
    const choice = new RendererChoice({ backend: "webgl2", mayUseWebGl: false, splitsTrace: false });
    expect(choice.preferred).toBe("webgpu");
    choice.recordWebGpuFailure(new WebGpuFailureError("shader"));
    expect(choice.create({} as HTMLCanvasElement, {} as EarthDem)).rejects.toThrow("needs WebGPU");
  });
});
