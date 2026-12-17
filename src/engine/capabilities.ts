/**
 * What this GPU can really do. Extension names are not proof: some drivers list
 * a float render target and still refuse to draw into it, or clamp it to 0..1.
 * Every format the renderer relies on is tried once at start-up on a tiny texture.
 */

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

export interface GpuCapabilities {
  readonly accumulation: AccumulationFormat;
  /** Internal format of the baked surface texture: half-float, or full float where half-float does not render. */
  readonly surfaceFormat: number;
  readonly deviceClass: DeviceClass;
  /** Debug only (`?stillfail=1`): every still fails to reserve its memory. */
  readonly simulateStillMemoryFailure: boolean;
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
const MOBILE_USER_AGENT = /Android|iPhone|iPad|iPod|Mobile/i;

export const REDUCED_PRECISION_NOTICE =
  "This device cannot keep the full range of light while it renders. The picture still saves, but very bright areas and smooth skies can show faint banding.";

interface DebugFlags {
  readonly accumulation?: AccumulationFormat;
  readonly deviceClass?: DeviceClass;
  readonly simulateStillMemoryFailure: boolean;
}

/** Test switches in the page address: `?accum=f16|f32|u8`, `?device=mobile|desktop`, `?stillfail=1`. */
function readDebugFlags(): DebugFlags {
  const query = new URLSearchParams(location.search);
  const device = query.get("device");
  return {
    accumulation: ACCUMULATION_FLAG_VALUES[query.get("accum") ?? ""],
    deviceClass: device === "mobile" || device === "desktop" ? device : undefined,
    simulateStillMemoryFailure: query.get("stillfail") === "1",
  };
}

export function detectDeviceClass(): DeviceClass {
  const forced = readDebugFlags().deviceClass;
  if (forced) return forced;
  const touchOnly = matchMedia("(pointer: coarse)").matches && matchMedia("(hover: none)").matches;
  return MOBILE_USER_AGENT.test(navigator.userAgent) || touchOnly ? "mobile" : "desktop";
}

export function accumulationInternalFormat(gl: WebGL2RenderingContext, format: AccumulationFormat): number {
  return { rgba16f: gl.RGBA16F, rgba32f: gl.RGBA32F, rgba8: gl.RGBA8 }[format];
}

/** Draws into a small mipmapped texture of this format and checks that it holds light brighter than white. */
function rendersHdr(gl: WebGL2RenderingContext, internalFormat: number): boolean {
  const texture = gl.createTexture();
  const framebuffer = gl.createFramebuffer();
  const levels = 1 + Math.log2(PROBE_EDGE);
  try {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    while (gl.getError() !== gl.NO_ERROR);
    gl.texStorage2D(gl.TEXTURE_2D, levels, internalFormat, PROBE_EDGE, PROBE_EDGE);
    if (gl.getError() !== gl.NO_ERROR) return false;
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) return false;
    gl.clearColor(PROBE_RADIANCE, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.generateMipmap(gl.TEXTURE_2D);
    if (gl.getError() !== gl.NO_ERROR) return false;
    return storedRadiance(gl) >= PROBE_RADIANCE * MIN_STORED_SHARE;
  } finally {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(framebuffer);
    gl.deleteTexture(texture);
  }
}

/** The red value at the corner of the bound target; the target's own value when the driver will not read it back. */
function storedRadiance(gl: WebGL2RenderingContext): number {
  const pixel = new Float32Array(4);
  gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.FLOAT, pixel);
  return gl.getError() === gl.NO_ERROR ? (pixel[0] ?? 0) : PROBE_RADIANCE;
}

function requireBakeFormats(gl: WebGL2RenderingContext): void {
  if (!gl.getExtension("OES_texture_float_linear")) {
    throw new Error("This device's graphics chip cannot smooth 32-bit float textures (missing OES_texture_float_linear), which the terrain needs. Try another browser or device, or turn on hardware acceleration.");
  }
  const needs: readonly (readonly [string, number])[] = [
    ["RG32F", gl.RG32F],
    ["RGBA32F", gl.RGBA32F],
  ];
  const broken = needs.filter(([, format]) => !rendersHdr(gl, format)).map(([name]) => name);
  if (broken.length > 0) {
    throw new Error(
      `This device's graphics chip cannot draw into ${broken.join(" and ")} textures, which the terrain needs (checked by drawing into one). Try another browser or device, or turn on hardware acceleration.`,
    );
  }
}

function workingAccumulationFormats(gl: WebGL2RenderingContext): Set<AccumulationFormat> {
  const working = new Set<AccumulationFormat>(["rgba8"]);
  for (const format of ["rgba16f", "rgba32f"] as const) {
    if (rendersHdr(gl, accumulationInternalFormat(gl, format))) working.add(format);
  }
  return working;
}

/** Throws a plain-words error when the GPU cannot run the renderer at all. */
export function probeCapabilities(gl: WebGL2RenderingContext): GpuCapabilities {
  gl.getExtension("EXT_color_buffer_float");
  gl.getExtension("EXT_color_buffer_half_float");
  requireBakeFormats(gl);
  const flags = readDebugFlags();
  const working = workingAccumulationFormats(gl);
  const accumulation = flags.accumulation ?? ACCUMULATION_PREFERENCE.find((format) => working.has(format)) ?? "rgba8";
  return {
    accumulation,
    surfaceFormat: working.has("rgba16f") ? gl.RGBA16F : gl.RGBA32F,
    deviceClass: detectDeviceClass(),
    simulateStillMemoryFailure: flags.simulateStillMemoryFailure,
  };
}
