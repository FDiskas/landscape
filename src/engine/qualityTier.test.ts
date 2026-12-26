import { describe, expect, test } from "bun:test";
import type { GpuCapabilities } from "./capabilities";
import { describeRendererInfo, initialAutoTier, isSoftwareGpu, QualityGovernor, shortAdapterName } from "./qualityTier";

function makeCapabilities(overrides: Partial<GpuCapabilities> = {}): GpuCapabilities {
  return {
    backend: "webgl2",
    accumulation: "rgba16f",
    accumulationForced: false,
    probes: [],
    extensions: {},
    gpu: "ANGLE (Apple, Apple M3 Max, Unspecified Version)",
    deviceClass: "desktop",
    simulateStillMemoryFailure: false,
    ...overrides,
  };
}

describe("initialAutoTier", () => {
  test("starts mobile devices at Low so initial GPU work stays safe", () => {
    expect(initialAutoTier({ deviceClass: "mobile", cores: 8 })).toBe("low");
  });

  test("starts software renderers at Low", () => {
    expect(initialAutoTier({ deviceClass: "desktop", gpuName: "Google SwiftShader" })).toBe("low");
  });

  test("starts capable desktops at High", () => {
    expect(initialAutoTier({ deviceClass: "desktop", gpuName: "Apple M3", cores: 8 })).toBe("high");
  });

  test("starts low-core desktops at Medium", () => {
    expect(initialAutoTier({ deviceClass: "desktop", gpuName: "Intel Iris", cores: 4 })).toBe("medium");
  });
});

describe("QualityGovernor", () => {
  test("stays at the lightest tier in a headset, however fast it is", () => {
    const governor = new QualityGovernor("mobile", { isHeadset: true });
    for (let sample = 0; sample < 20; sample++) governor.recordSampleTime(5);
    expect(governor.getSnapshot().activeTier).toBe("low");
  });

  test.each([true, false])("keeps the tier of a desktop through slow samples, which come in short pieces (streamed: %p)", (streamsSamples) => {
    const governor = new QualityGovernor("desktop", { initialChoice: "high", streamsSamples });
    for (let sample = 0; sample < 10; sample++) governor.recordSampleTime(900);
    expect(governor.getSnapshot().stabilityCapped).toBe(false);
  });

  test("steps down Auto tier after sustained slow frames and explains why", () => {
    const gov = new QualityGovernor("desktop", { initialChoice: "auto", cores: 8 });
    expect(gov.getSnapshot().activeTier).toBe("high");
    expect(gov.recordSampleTime(1800)).toBe(false);
    expect(gov.recordSampleTime(1800)).toBe(false);
    expect(gov.recordSampleTime(1800)).toBe(true);
    const snap = gov.getSnapshot();
    expect(snap.activeTier).toBe("medium");
    expect(snap.notice).toContain("Medium");
  });

  test("caps manually selected High on slow devices without crashing or dropping label", () => {
    const gov = new QualityGovernor("mobile", { initialChoice: "high" });
    const initialBudget = gov.getSnapshot().budget.idlePixelBudget;
    expect(gov.recordSampleTime(240)).toBe(true);
    const snap = gov.getSnapshot();
    expect(snap.activeTier).toBe("high");
    expect(snap.stabilityCapped).toBe(true);
    expect(snap.budget.idlePixelBudget).toBeLessThan(initialBudget);
    expect(snap.notice).toContain("Capped High");
  });

  test("promotes fast mobile Auto devices from Low to Medium but caps at Medium", () => {
    const gov = new QualityGovernor("mobile", { initialChoice: "auto" });
    expect(gov.getSnapshot().activeTier).toBe("low");
    for (let i = 0; i < 4; i++) expect(gov.recordSampleTime(20)).toBe(false);
    expect(gov.recordSampleTime(20)).toBe(true);
    expect(gov.getSnapshot().activeTier).toBe("medium");
    for (let i = 0; i < 10; i++) expect(gov.recordSampleTime(15)).toBe(false);
    expect(gov.getSnapshot().activeTier).toBe("medium");
  });

  test("steps down and locks Auto after a context reset", () => {
    const gov = new QualityGovernor("desktop", { initialChoice: "auto", cores: 8 });
    expect(gov.recordFailure("context-lost")).toBe(true);
    expect(gov.getSnapshot().activeTier).toBe("medium");
    for (let i = 0; i < 10; i++) expect(gov.recordSampleTime(15)).toBe(false);
    expect(gov.getSnapshot().activeTier).toBe("medium");
  });

  test("caps DPR strictly by tier", () => {
    const gov = new QualityGovernor("desktop", { initialChoice: "low" });
    expect(gov.getSnapshot().budget.maxDpr).toBe(1);
    gov.setChoice("medium");
    expect(gov.getSnapshot().budget.maxDpr).toBe(1.5);
    gov.setChoice("high");
    expect(gov.getSnapshot().budget.maxDpr).toBe(2);
  });
});

describe("shortAdapterName", () => {
  test("extracts GPU name from ANGLE Metal renderer strings", () => {
    expect(shortAdapterName("ANGLE (Apple, ANGLE Metal Renderer: Apple M4 Pro, Unspecified Version)")).toBe("Apple M4 Pro");
  });

  test("extracts GPU name from ANGLE Qualcomm Adreno strings with nested parentheses", () => {
    expect(shortAdapterName("ANGLE (Qualcomm, Adreno (TM) 840, OpenGL ES 3.2)")).toBe("Adreno (TM) 840");
  });

  test("strips Direct3D shader model and PCI hex suffixes", () => {
    expect(shortAdapterName("ANGLE (NVIDIA, NVIDIA GeForce RTX 4090 (0x00002684) Direct3D11 vs_5_0 ps_5_0, D3D11)")).toBe(
      "NVIDIA GeForce RTX 4090",
    );
  });

  test("unwraps ANGLE Vulkan SwiftShader device names", () => {
    expect(shortAdapterName("ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)")).toBe(
      "SwiftShader Device (Subzero)",
    );
  });

  test("preserves plain non-ANGLE GPU strings", () => {
    expect(shortAdapterName("Apple M4 Pro")).toBe("Apple M4 Pro");
  });
});

describe("describeRendererInfo", () => {
  test("names WebGPU, whose full floats are no fallback", () => {
    const info = describeRendererInfo(makeCapabilities({ backend: "webgpu", accumulation: "rgba32f" }), false);
    expect(info.renderer).toBe("WebGPU");
    expect(info.fallbackWarning).toBeNull();
  });

  test("reports WebGL 2, short adapter, full adapter tooltip, and no fallback warning on standard hardware", () => {
    const info = describeRendererInfo(makeCapabilities(), false);
    expect(info.renderer).toBe("WebGL 2");
    expect(info.adapter).toBe("Apple M3 Max");
    expect(info.adapterFull).toBe("ANGLE (Apple, Apple M3 Max, Unspecified Version)");
    expect(info.fallbackWarning).toBeNull();
  });

  test("says so when the renderer that was chosen could not start", () => {
    expect(describeRendererInfo(makeCapabilities(), false, "webgpu").fallbackWarning).toContain("WebGPU could not start");
    expect(describeRendererInfo(makeCapabilities({ backend: "webgpu" }), false, "webgpu").fallbackWarning).toBeNull();
  });

  test("reports explicit software fallback warning for SwiftShader", () => {
    const info = describeRendererInfo(makeCapabilities({ gpu: "Google SwiftShader" }), false);
    expect(isSoftwareGpu(info.adapterFull ?? undefined)).toBe(true);
    expect(info.fallbackWarning).toContain("Software renderer fallback");
  });

  test("reports explicit 8-bit fallback warning when float targets fail", () => {
    const info = describeRendererInfo(makeCapabilities({ accumulation: "rgba8" }), false);
    expect(info.fallbackWarning).toContain("8-bit buffer fallback");
  });

  test("reports 32-bit float fallback only when not manually forced", () => {
    const automatic = describeRendererInfo(makeCapabilities({ accumulation: "rgba32f", accumulationForced: false }), false);
    const forced = describeRendererInfo(makeCapabilities({ accumulation: "rgba32f", accumulationForced: true }), false);
    expect(automatic.fallbackWarning).toContain("32-bit float fallback");
    expect(forced.fallbackWarning).toBeNull();
  });

  test("reports still poster fallback when WebGL 2 is unavailable", () => {
    const info = describeRendererInfo(null, true);
    expect(info.renderer).toBe("Still poster");
    expect(info.fallbackWarning).toContain("WebGL 2 is unavailable");
  });
});
