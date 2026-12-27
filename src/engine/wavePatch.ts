import { UNIT } from "./bakeLayout";
import type { DeviceClass } from "./capabilities";
import { showsPatch, type Frame } from "./frame";
import { coversView, type PlanView } from "./planView";
import {
  bindTexture,
  drawInStrips,
  GpuAllocationError,
  GpuContextLostError,
  type ShaderProgram,
  type UniformValues,
} from "./gl";

// Each spacing divides the 6 m snap distance so world spans stay fixed (3.072, 0.768, 0.256, 0.064 km).
const DESKTOP_SPACING_KM = [0.003, 0.00075, 0.00025, 0.0000625] as const;
const MOBILE_SPACING_KM = [0.006, 0.0015, 0.0005, 0.000125] as const;
const DESKTOP_WIDTH = 1024;
const MOBILE_WIDTH = 512;
export const WAVE_CASCADES = DESKTOP_SPACING_KM.length;
export const WAVE_STRIP_ROWS = 128;
const SNAP_KM = 0.006;
/**
 * How far (km) the camera may move before the cascades follow. Drawing them again costs a phone or headset more than
 * it can spare in every frame of a flight. The finest cascade it uses while moving reaches 0.128 km to each side.
 */
const DRIFT_KM: Readonly<Record<DeviceClass, number>> = { desktop: 0, mobile: 0.03 };
/** How far (km) beside the seen water the cascades are read: along the sun's path through a crest, and one snap away. */
const WAVE_READ_REACH_KM = 0.036;
/** Above this altitude (km) breaking waves are finer than a pixel. */
const WAVE_VISIBLE_ALTITUDE_KM = 0.48;

export interface WaveGrid {
  readonly width: number;
  /** Texel spacing (km) of each cascade. */
  readonly spacingKm: readonly number[];
}

export function waveGrid(deviceClass: DeviceClass): WaveGrid {
  return deviceClass === "mobile"
    ? { width: MOBILE_WIDTH, spacingKm: MOBILE_SPACING_KM }
    : { width: DESKTOP_WIDTH, spacingKm: DESKTOP_SPACING_KM };
}

export interface WaveUpdate {
  readonly centre: readonly number[];
  /** Whether this frame can show the cascades at all. */
  readonly visible: boolean;
  /** Cascades to draw again now; zero when the ones on the GPU still fit. */
  readonly layers: number;
  /** Layers of the shore map under them to draw again now, whole: it lasts while only the waves move. */
  readonly shoreLayers: number;
  /** The only part of the cascades that has to be drawn; null for all of it. */
  readonly view: PlanView | null;
}

/** Distance (km) past the seen ground that a drawn part of the cascades must reach. */
export function waveMarginKm(deviceClass: DeviceClass): number {
  return WAVE_READ_REACH_KM + DRIFT_KM[deviceClass];
}

/** Decides when the wave cascades around the camera are out of date. */
export class WaveSchedule {
  private previous?: Frame;
  private centre: readonly number[] = [];
  private layers = 0;
  private drawnView: PlanView | null = null;

  constructor(private readonly deviceClass: DeviceClass) {}

  /**
   * "view" is what the camera sees, null for all round. While the waves move, only that part is drawn. Once they stand
   * still, all of it is drawn at the first turn of the camera, and then lasts.
   */
  next(frame: Frame, detail: number, view: PlanView | null = null): WaveUpdate {
    const { camera, scene, time } = frame;
    const snap = (km: number) => Math.round(km / SNAP_KM) * SNAP_KM;
    const centre = [snap(camera.x), snap(camera.z)];
    if (camera.altitude >= WAVE_VISIBLE_ALTITUDE_KM || !showsPatch(frame)) return { centre, visible: false, layers: 0, shoreLayers: 0, view };
    const layers = camera.altitude >= 0.16 ? 2 : camera.altitude >= 0.06 || detail < 0.7 ? 3 : WAVE_CASCADES;
    const isMoving = this.previous?.scene === scene && this.previous.time !== time;
    const hasNewShore =
      this.previous?.scene !== scene ||
      this.layers < layers ||
      camera.offsetX !== this.previous.camera.offsetX ||
      camera.offsetZ !== this.previous.camera.offsetZ ||
      centre.some((km, axis) => Math.abs(km - this.centre[axis]!) > this.allowedDrift(layers));
    const hasNewWaves = hasNewShore || this.previous?.time !== time || !coversView(this.drawnView, view);
    if (!hasNewWaves) return { centre: this.centre, visible: true, layers: 0, shoreLayers: 0, view };
    // A shore drawn for a camera close by still fits, so the waves on it keep its centre.
    if (hasNewShore) this.centre = centre;
    this.layers = layers;
    this.previous = frame;
    this.drawnView = isMoving ? view : null;
    return { centre: this.centre, visible: true, layers, shoreLayers: hasNewShore ? layers : 0, view: this.drawnView };
  }

  /** The finest cascade of all is too small to stay behind. */
  private allowedDrift(layers: number): number {
    return layers < WAVE_CASCADES ? DRIFT_KM[this.deviceClass] : 0;
  }

  reset(): void {
    this.previous = undefined;
    this.layers = 0;
    this.drawnView = null;
  }
}

interface LayeredTextureSpec {
  readonly unit: number;
  readonly format: number;
  readonly width: number;
}

function createLayers(gl: WebGL2RenderingContext, { unit, format, width }: LayeredTextureSpec): WebGLTexture {
  if (gl.isContextLost()) throw new GpuContextLostError();
  const texture = gl.createTexture();
  if (!texture) throw gl.isContextLost() ? new GpuContextLostError() : new GpuAllocationError(0, gl.getError());
  bindTexture(gl, unit, gl.TEXTURE_2D_ARRAY, texture);
  while (gl.getError() !== gl.NO_ERROR);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, format, width, width, DESKTOP_SPACING_KM.length);
  const err = gl.getError();
  if (err !== gl.NO_ERROR) {
    gl.deleteTexture(texture);
    throw gl.isContextLost() || err === gl.CONTEXT_LOST_WEBGL ? new GpuContextLostError() : new GpuAllocationError(0, err);
  }
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return texture;
}

/** The cascades on the GPU, with the map of the shore that their waves run over. */
interface WaveTextures {
  readonly waves: WebGLTexture;
  readonly shore: WebGLTexture;
  readonly framebuffer: WebGLFramebuffer;
}

interface LayerDraw {
  readonly program: ShaderProgram;
  readonly texture: WebGLTexture;
  readonly framebuffer: WebGLFramebuffer;
  readonly layers: number;
  readonly uniforms: UniformValues;
}

export class WavePatch {
  private readonly placeholder: WebGLTexture;
  private textures: WaveTextures | null = null;
  private readonly grid: WaveGrid;
  private readonly schedule: WaveSchedule;

  constructor(
    private readonly gl: WebGL2RenderingContext,
    private readonly programs: { readonly waves: ShaderProgram; readonly shore: ShaderProgram },
    private readonly config: { readonly surfaceFormat: number; readonly deviceClass: DeviceClass },
  ) {
    this.grid = waveGrid(config.deviceClass);
    this.schedule = new WaveSchedule(config.deviceClass);
    this.placeholder = createLayers(gl, { unit: UNIT.wave, format: config.surfaceFormat, width: 1 });
  }

  prepare(frame: Frame, environment: UniformValues, detail: number): UniformValues {
    const gl = this.gl;
    const { centre, visible, layers, shoreLayers } = this.schedule.next(frame, detail);
    const uniforms = { waveCentre: centre, waveTex: UNIT.wave };
    if (!visible) {
      if (!showsPatch(frame)) this.releaseFull();
      bindTexture(gl, UNIT.wave, gl.TEXTURE_2D_ARRAY, this.textures?.waves ?? this.placeholder);
      return uniforms;
    }
    const { waves, shore, framebuffer } = (this.textures ??= this.createTextures());
    bindTexture(gl, UNIT.wave, gl.TEXTURE_2D_ARRAY, waves);
    const shared = { ...environment, waveCentre: centre, surfaceTex: UNIT.surface };
    this.drawLayers({ program: this.programs.shore, texture: shore, framebuffer, layers: shoreLayers, uniforms: shared });
    bindTexture(gl, UNIT.shore, gl.TEXTURE_2D_ARRAY, shore);
    this.drawLayers({ program: this.programs.waves, texture: waves, framebuffer, layers, uniforms: { ...shared, shoreTex: UNIT.shore } });
    return uniforms;
  }

  private drawLayers({ program, texture, framebuffer, layers, uniforms }: LayerDraw): void {
    const { gl } = this;
    const { width, spacingKm } = this.grid;
    for (let layer = 0; layer < layers; layer++) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
      gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, texture, 0, layer);
      program.use({ ...uniforms, resolution: [width, width], waveSpacing: spacingKm[layer]!, waveLayer: layer });
      drawInStrips(gl, framebuffer, width, WAVE_STRIP_ROWS);
    }
  }

  releaseFull(): void {
    if (this.textures) {
      const { waves, shore, framebuffer } = this.textures;
      this.gl.deleteTexture(waves);
      this.gl.deleteTexture(shore);
      this.gl.deleteFramebuffer(framebuffer);
      this.textures = null;
    }
    this.schedule.reset();
  }

  dispose(): void {
    this.releaseFull();
    this.gl.deleteTexture(this.placeholder);
  }

  private createTextures(): WaveTextures {
    const { gl } = this;
    const spec = { format: this.config.surfaceFormat, width: this.grid.width };
    const waves = createLayers(gl, { ...spec, unit: UNIT.wave });
    try {
      const shore = createLayers(gl, { ...spec, unit: UNIT.shore });
      const framebuffer = gl.createFramebuffer();
      if (framebuffer) return { waves, shore, framebuffer };
      gl.deleteTexture(shore);
    } catch (problem) {
      gl.deleteTexture(waves);
      throw problem;
    }
    gl.deleteTexture(waves);
    throw gl.isContextLost() ? new GpuContextLostError() : new GpuAllocationError(0, gl.getError());
  }
}
