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

const CLOUD_SHADOW_STRIP_ROWS = 128;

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
    if (frame.camera.altitude >= ORBITAL_SKIP_BAKE_KM) return;
    if (frame.scene.cloudSystem.overallCover <= 0.004) return;
    const last = this.previous;
    if (
      last &&
      last.scene === frame.scene &&
      last.time === frame.time &&
      last.camera.offsetX === frame.camera.offsetX &&
      last.camera.offsetZ === frame.camera.offsetZ &&
      last.camera.lat === frame.camera.lat &&
      last.camera.lon === frame.camera.lon
    ) {
      return;
    }

    this.program.use({ ...uniforms, resolution: [this.size, this.size], cameraAltitudeKm: 0 });
    drawInStrips(gl, this.target.framebuffer, this.size, CLOUD_SHADOW_STRIP_ROWS);
    this.previous = frame;
  }

  dispose(): void {
    deleteRenderTexture(this.gl, this.target);
  }
}
