import { CLOUD_SHADOW_SIZE, ORBITAL_SKIP_BAKE_KM, UNIT } from "./bakeLayout";
import type { Frame } from "./frame";
import {
  bindTexture,
  createFramebuffer,
  createTexture2D,
  deleteRenderTexture,
  drawFullscreenTriangle,
  type RenderTexture,
  type ShaderProgram,
  type UniformValues,
} from "./gl";

/** Reuse the same light field for every camera ray, reflection and export tile. */
export class CloudShadowMap {
  private readonly target: RenderTexture;
  private previous?: Frame;

  constructor(private readonly gl: WebGL2RenderingContext, private readonly program: ShaderProgram) {
    const texture = createTexture2D(gl, { internalFormat: gl.R8, width: CLOUD_SHADOW_SIZE, height: CLOUD_SHADOW_SIZE });
    this.target = { texture, framebuffer: createFramebuffer(gl, texture) };
  }

  prepare(frame: Frame, uniforms: UniformValues): void {
    const gl = this.gl;
    bindTexture(gl, UNIT.cloudShadow, gl.TEXTURE_2D, this.target.texture);
    if (frame.camera.altitude >= ORBITAL_SKIP_BAKE_KM) return;
    if (frame.scene.cloudSystem.overallCover <= 0.004 || frame.scene.sunDir[1] <= 0.01) return;
    const last = this.previous;
    if (last && last.scene === frame.scene && last.time === frame.time &&
        last.camera.offsetX === frame.camera.offsetX && last.camera.offsetZ === frame.camera.offsetZ &&
        last.camera.lat === frame.camera.lat && last.camera.lon === frame.camera.lon) return;

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.target.framebuffer);
    gl.viewport(0, 0, CLOUD_SHADOW_SIZE, CLOUD_SHADOW_SIZE);
    this.program.use({ ...uniforms, resolution: [CLOUD_SHADOW_SIZE, CLOUD_SHADOW_SIZE], cameraAltitudeKm: 0 });
    drawFullscreenTriangle(gl);
    this.previous = frame;
  }

  dispose(): void {
    deleteRenderTexture(this.gl, this.target);
  }
}
