import { cloudShadowMapSize, ORBITAL_SKIP_BAKE_KM, UNIT } from "./bakeLayout";
import type { DeviceClass } from "./capabilities";
import type { Frame } from "./frame";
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
/** Total cover below which clouds cast no shadow worth a map. */
const MIN_SHADOWING_COVER = 0.004;

/** Whether the light field drawn for `last` no longer fits this frame. */
export function needsCloudShadow({ scene, camera, time }: Frame, last: Frame | undefined): boolean {
  if (camera.altitude >= ORBITAL_SKIP_BAKE_KM) return false;
  if (scene.cloudSystem.overallCover <= MIN_SHADOWING_COVER) return false;
  return (
    last?.scene !== scene ||
    last.time !== time ||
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
