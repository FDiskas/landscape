import { createMeshProgram, drawFullscreenTriangle, type ShaderProgram, type UniformValues } from "../gl";
import { vrLightningUniforms, type LightningFlash } from "../lightning";
import { BOLT_VERTICES, VR_BOLT_FRAGMENT, VR_BOLT_VERTEX, VR_GLOW_FRAGMENT, VR_GLOW_VERTEX } from "../shaders/vrLightning";
import type { EyeView, VrPicture } from "./vrPicture";

/** Draws a strike over what an eye sees of a picture. */
export class VrLightning {
  private readonly glow: ShaderProgram;
  private readonly bolt: ShaderProgram;

  constructor(private readonly gl: WebGL2RenderingContext) {
    this.glow = createMeshProgram(gl, { vertex: VR_GLOW_VERTEX, fragment: VR_GLOW_FRAGMENT }, "VR lightning glow");
    this.bolt = createMeshProgram(gl, { vertex: VR_BOLT_VERTEX, fragment: VR_BOLT_FRAGMENT }, "VR lightning bolt");
  }

  /** Compiles the shaders in the background, so that they are there when it strikes. */
  prepare(): void {
    this.glow.start();
    this.bolt.start();
  }

  /** Call it after the picture was drawn for the same eye: its depth covers what is behind hills and clouds. */
  drawEye({ framebuffer, viewport, clipFromScene, depth }: EyeView, picture: VrPicture, flash: LightningFlash): void {
    if (!this.glow.isReady() || !this.bolt.isReady()) return;
    const { gl } = this;
    const uniforms = {
      ...vrLightningUniforms(flash),
      ...picture.bindDistances(),
      clipFromScene: Array.from(clipFromScene),
      depthStrength: depth,
    };
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.viewport(viewport.x, viewport.y, viewport.width, viewport.height);
    gl.enable(gl.BLEND);
    this.drawGlow(uniforms);
    this.drawBolt(uniforms);
    gl.disable(gl.BLEND);
  }

  dispose(): void {
    this.glow.dispose();
    this.bolt.dispose();
  }

  private drawGlow(uniforms: UniformValues): void {
    const { gl } = this;
    this.glow.use(uniforms);
    gl.blendFunc(gl.DST_COLOR, gl.ONE);
    drawFullscreenTriangle(gl);
  }

  private drawBolt(uniforms: UniformValues): void {
    const { gl } = this;
    this.bolt.use(uniforms);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(false);
    gl.drawArrays(gl.TRIANGLES, 0, BOLT_VERTICES);
    gl.depthMask(true);
    gl.disable(gl.DEPTH_TEST);
  }
}
