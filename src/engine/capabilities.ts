/**
 * What this GPU can really do. Extension names are not proof: some drivers list
 * a float render target and still refuse to draw into it, or clamp it to 0..1.
 * Every format the renderer relies on is tried once at start-up on a tiny texture.
 */

import { GpuAllocationError, GpuContextLostError } from "./gl";
import type { RenderBackend } from "./landscapeRenderer";

/** The browser or GPU genuinely lacks a required WebGL 2 feature (not a transient reset or memory error). */
export class GpuCapabilityError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GpuCapabilityError";
  }
}

/** How the running image average (the accumulation pair) is stored. */
export type AccumulationFormat = "rgba16f" | "rgba32f" | "rgba8";

export type DeviceClass = "desktop" | "mobile";

export interface DeviceProfile {
  /** Edge (px) of the squares a still is drawn in. Small tiles keep each GPU call short on phones. */
  readonly exportTile: number;
  /** Id of the quality the save panel starts on. */
  readonly stillQuality: string;
}

export const DEVICE_PROFILES: Readonly<Record<DeviceClass, DeviceProfile>> = {
  desktop: { exportTile: 512, stillQuality: "high" },
  mobile: { exportTile: 256, stillQuality: "draft" },
};

/** What one try at drawing into a render-target format showed. */
export interface FormatProbe {
  readonly format: string;
  readonly passed: boolean;
  /** Why the probe stopped; null when it passed. */
  readonly failure: string | null;
  /** Result of `checkFramebufferStatus`; null when the texture could not even be allocated. */
  readonly framebufferStatus: number | null;
  /** Light read back from the target; null when the driver would not read it back. */
  readonly storedRadiance: number | null;
}

export interface GpuCapabilities {
  readonly backend: RenderBackend;
  readonly accumulation: AccumulationFormat;
  /** True when `?accum=` chose the format instead of the probe. */
  readonly accumulationForced: boolean;
  readonly probes: readonly FormatProbe[];
  /** Whether the driver offers each extension the render targets depend on. */
  readonly extensions: Readonly<Record<string, boolean>>;
  /** The graphics chip as the driver names it. */
  readonly gpu: string;
  readonly deviceClass: DeviceClass;
  /** Debug only (`?stillfail=1`): every still fails to reserve its memory. */
  readonly simulateStillMemoryFailure: boolean;
}

export interface WebGlCapabilities extends GpuCapabilities {
  /** Internal format of the baked surface texture: half-float, or full float where half-float does not render. */
  readonly surfaceFormat: number;
}

/** Order of preference: half-float halves memory and bandwidth against float and keeps the quality. */
const ACCUMULATION_PREFERENCE: readonly AccumulationFormat[] = ["rgba16f", "rgba32f", "rgba8"];

const ACCUMULATION_FLAG_VALUES: Readonly<Record<string, AccumulationFormat>> = {
  f16: "rgba16f",
  f32: "rgba32f",
  u8: "rgba8",
};

const PROBE_EDGE = 16;
/** Light well above display white, which a clamped target would lose. */
const PROBE_RADIANCE = 3.5;
const MIN_STORED_SHARE = 0.9;
/** A Quest calls itself desktop Linux by default, yet it has a phone's GPU. */
const HEADSET_USER_AGENT = /OculusBrowser/i;
const MOBILE_USER_AGENT = /Android|iPhone|iPad|iPod|Mobile/i;
const REPORTED_EXTENSIONS = ["EXT_color_buffer_float", "EXT_color_buffer_half_float", "OES_texture_float_linear"] as const;

export const REDUCED_PRECISION_NOTICE =
  "This device cannot keep the full range of light while it renders. The picture still saves, but very bright areas and smooth skies can show faint banding.";

export interface DebugFlags {
  readonly accumulation?: AccumulationFormat;
  readonly deviceClass?: DeviceClass;
  readonly isHeadset: boolean;
  readonly simulateStillMemoryFailure: boolean;
  readonly exportReadout: boolean;
}

/** Test switches in the page address: `?accum=f16|f32|u8`, `?device=mobile|desktop|headset`, `?stillfail=1`, `?debug=export`. */
export function readDebugFlags(): DebugFlags {
  const query = new URLSearchParams(location.search);
  const device = query.get("device");
  return {
    accumulation: ACCUMULATION_FLAG_VALUES[query.get("accum") ?? ""],
    deviceClass: device === "mobile" || device === "desktop" ? device : undefined,
    isHeadset: device === "headset",
    simulateStillMemoryFailure: query.get("stillfail") === "1",
    exportReadout: query.get("debug") === "export",
  };
}

/** True when the page address asks for the technical readout in the save panel (`?debug=export`). */
export function exportReadoutEnabled(): boolean {
  return readDebugFlags().exportReadout;
}

/** Whether the page runs in the browser of a standalone headset, which has less memory left than a phone. */
export function isHeadsetBrowser(): boolean {
  return isHeadsetUserAgent(navigator.userAgent) || readDebugFlags().isHeadset;
}

export const isHeadsetUserAgent = (userAgent: string) => HEADSET_USER_AGENT.test(userAgent);

export function detectDeviceClass(): DeviceClass {
  const forced = readDebugFlags().deviceClass;
  if (forced) return forced;
  const touchOnly = matchMedia("(pointer: coarse)").matches && matchMedia("(hover: none)").matches;
  return isHeadsetBrowser() || MOBILE_USER_AGENT.test(navigator.userAgent) || touchOnly ? "mobile" : "desktop";
}

export function accumulationInternalFormat(gl: WebGL2RenderingContext, format: AccumulationFormat): number {
  return { rgba16f: gl.RGBA16F, rgba32f: gl.RGBA32F, rgba8: gl.RGBA8 }[format];
}

const FRAMEBUFFER_STATUS_NAMES: Readonly<Record<number, string>> = {
  0x8cd5: "COMPLETE",
  0x8cd6: "INCOMPLETE_ATTACHMENT",
  0x8cd7: "INCOMPLETE_MISSING_ATTACHMENT",
  0x8cdd: "UNSUPPORTED",
  0x8d56: "INCOMPLETE_MULTISAMPLE",
};

/** A framebuffer status as `NAME (0xcode)`, for readouts. */
export function describeFramebufferStatus(status: number): string {
  return `${FRAMEBUFFER_STATUS_NAMES[status] ?? "UNKNOWN"} (0x${status.toString(16)})`;
}

/** Draws into a small mipmapped texture of this format and checks that it holds light brighter than white. */
function probeFormat(gl: WebGL2RenderingContext, format: string, internalFormat: number): FormatProbe {
  if (gl.isContextLost()) throw new GpuContextLostError();
  const texture = gl.createTexture();
  const framebuffer = gl.createFramebuffer();
  const levels = 1 + Math.log2(PROBE_EDGE);
  let framebufferStatus: number | null = null;
  let storedRadiance: number | null = null;
  const outcome = (failure: string | null): FormatProbe => ({ format, passed: failure === null, failure, framebufferStatus, storedRadiance });
  try {
    if (!texture || !framebuffer) {
      if (gl.isContextLost()) throw new GpuContextLostError();
      throw new GpuAllocationError(0, gl.getError());
    }
    gl.bindTexture(gl.TEXTURE_2D, texture);
    while (gl.getError() !== gl.NO_ERROR);
    gl.texStorage2D(gl.TEXTURE_2D, levels, internalFormat, PROBE_EDGE, PROBE_EDGE);
    const allocErr = gl.getError();
    if (allocErr !== gl.NO_ERROR) {
      if (gl.isContextLost() || allocErr === gl.CONTEXT_LOST_WEBGL) throw new GpuContextLostError();
      if (allocErr === gl.OUT_OF_MEMORY) throw new GpuAllocationError(0, allocErr);
      return outcome("the texture could not be allocated");
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    framebufferStatus = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
    if (gl.isContextLost()) throw new GpuContextLostError();
    if (framebufferStatus !== gl.FRAMEBUFFER_COMPLETE) return outcome("the framebuffer is incomplete");
    gl.clearColor(PROBE_RADIANCE, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.generateMipmap(gl.TEXTURE_2D);
    const mipErr = gl.getError();
    if (mipErr !== gl.NO_ERROR) {
      if (gl.isContextLost() || mipErr === gl.CONTEXT_LOST_WEBGL) throw new GpuContextLostError();
      if (mipErr === gl.OUT_OF_MEMORY) throw new GpuAllocationError(0, mipErr);
      return outcome("mipmaps cannot be generated");
    }
    storedRadiance = storedRadianceOf(gl);
    if (gl.isContextLost()) throw new GpuContextLostError();
    const stored = storedRadiance ?? PROBE_RADIANCE;
    return outcome(stored >= PROBE_RADIANCE * MIN_STORED_SHARE ? null : "the target clamps light to display white");
  } finally {
    if (!gl.isContextLost()) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      if (framebuffer) gl.deleteFramebuffer(framebuffer);
      if (texture) gl.deleteTexture(texture);
    }
  }
}

/** The red value at the corner of the bound target; null when the driver will not read it back. */
function storedRadianceOf(gl: WebGL2RenderingContext): number | null {
  const pixel = new Float32Array(4);
  gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.FLOAT, pixel);
  return gl.getError() === gl.NO_ERROR ? (pixel[0] ?? 0) : null;
}

/** Probes the two formats the terrain bake needs; throws a plain-words error when either fails. */
function probeBakeFormats(gl: WebGL2RenderingContext): FormatProbe[] {
  if (gl.isContextLost()) throw new GpuContextLostError();
  if (!gl.getExtension("OES_texture_float_linear")) {
    if (gl.isContextLost()) throw new GpuContextLostError();
    throw new GpuCapabilityError(
      "This device's graphics chip cannot smooth 32-bit float textures (missing OES_texture_float_linear), which the terrain needs. Try another browser or device, or turn on hardware acceleration.",
    );
  }
  const probes = [probeFormat(gl, "RG32F", gl.RG32F), probeFormat(gl, "RGBA32F", gl.RGBA32F)];
  const broken = probes.filter((probe) => !probe.passed).map((probe) => probe.format);
  if (broken.length > 0) {
    if (gl.isContextLost()) throw new GpuContextLostError();
    throw new GpuCapabilityError(
      `This device's graphics chip cannot draw into ${broken.join(" and ")} textures, which the terrain needs (checked by drawing into one). Try another browser or device, or turn on hardware acceleration.`,
    );
  }
  return probes;
}

function workingAccumulationFormats(probes: readonly FormatProbe[]): Set<AccumulationFormat> {
  const passed = (format: string) => probes.some((probe) => probe.format === format && probe.passed);
  const working = new Set<AccumulationFormat>(["rgba8"]);
  if (passed("RGBA16F")) working.add("rgba16f");
  if (passed("RGBA32F")) working.add("rgba32f");
  return working;
}

function gpuName(gl: WebGL2RenderingContext): string {
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  return String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
}

/** Throws a plain-words error when the GPU cannot run the renderer at all. */
export function probeCapabilities(gl: WebGL2RenderingContext): WebGlCapabilities {
  const extensions = Object.fromEntries(REPORTED_EXTENSIONS.map((name) => [name, gl.getExtension(name) !== null]));
  const probes = [...probeBakeFormats(gl), probeFormat(gl, "RGBA16F", gl.RGBA16F)];
  const flags = readDebugFlags();
  const working = workingAccumulationFormats(probes);
  const accumulation = flags.accumulation ?? ACCUMULATION_PREFERENCE.find((format) => working.has(format)) ?? "rgba8";
  return {
    backend: "webgl2",
    accumulation,
    accumulationForced: flags.accumulation !== undefined,
    probes,
    extensions,
    gpu: gpuName(gl),
    surfaceFormat: working.has("rgba16f") ? gl.RGBA16F : gl.RGBA32F,
    deviceClass: detectDeviceClass(),
    simulateStillMemoryFailure: flags.simulateStillMemoryFailure,
  };
}
