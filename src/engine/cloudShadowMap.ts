import { cloudShadowMapSize, UNIT } from "./bakeLayout";
import type { DeviceClass } from "./capabilities";
import { showsPatch, type Frame } from "./frame";
import {
  bindTexture,
  createFramebuffer,
  createTexture2D,
  deleteRenderTexture,
  drawInStrips,
  type RenderTexture,
  type ShaderProgram,
  type UniformValues,
} from "./gl";

export const CLOUD_SHADOW_STRIP_ROWS = 128;
/** Clouds drift about 30 m in a second and a texel is 94 m wide, so in this time (s) no shadow visibly moves. */
const SHADOW_LIFETIME_S = 0.5;

/** Whether the light field drawn for `last` no longer fits this frame. */
export function needsCloudShadow(frame: Frame, last: Frame | undefined): boolean {
  const { scene, camera, time } = frame;
  if (!showsPatch(frame)) return false;
  return (
    last?.scene !== scene ||
    Math.abs(last.time - time) >= SHADOW_LIFETIME_S ||
    last.camera.offsetX !== camera.offsetX ||
    last.camera.offsetZ !== camera.offsetZ ||
    last.camera.lat !== camera.lat ||
    last.camera.lon !== camera.lon
  );
}

/** Reuse the same light field for every camera ray, reflection and export tile. */
export class CloudShadowMap {
  private readonly target: RenderTexture;
  private readonly size: number;
  private previous?: Frame;

  constructor(
    private readonly gl: WebGL2RenderingContext,
    private readonly program: ShaderProgram,
    deviceClass: DeviceClass,
  ) {
    this.size = cloudShadowMapSize(deviceClass);
    const texture = createTexture2D(gl, { internalFormat: gl.RG8, width: this.size, height: this.size });
    this.target = { texture, framebuffer: createFramebuffer(gl, texture) };
  }

  prepare(frame: Frame, uniforms: UniformValues): void {
    const gl = this.gl;
    bindTexture(gl, UNIT.cloudShadow, gl.TEXTURE_2D, this.target.texture);
    if (!needsCloudShadow(frame, this.previous)) return;
    this.program.use({ ...uniforms, resolution: [this.size, this.size], cameraAltitudeKm: 0 });
    drawInStrips(gl, this.target.framebuffer, this.size, CLOUD_SHADOW_STRIP_ROWS);
    this.previous = frame;
  }

  dispose(): void {
    deleteRenderTexture(this.gl, this.target);
  }
}
