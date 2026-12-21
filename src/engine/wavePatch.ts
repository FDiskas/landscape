import { UNIT } from "./bakeLayout";
import type { Frame } from "./frame";
import { bindTexture, drawFullscreenTriangle, type ShaderProgram, type UniformValues } from "./gl";

// Each spacing divides the 6 m snap distance. Moving the window changes
// which samples are resident, never their positions in the wave train.
const SPACING_KM = [.003, .00075, .00025, .0000625] as const;
const WIDTH = 1024;

export class WavePatch {
  private readonly texture: WebGLTexture;
  private readonly framebuffer: WebGLFramebuffer;
  private previous?: Frame;
  private centre: readonly number[] = [];
  private layers = 0;

  constructor(private readonly gl: WebGL2RenderingContext, private readonly program: ShaderProgram, surfaceFormat: number) {
    const texture = gl.createTexture();
    const framebuffer = gl.createFramebuffer();
    if (!texture || !framebuffer) throw new Error("Cannot allocate wave surfaces");
    this.texture = texture;
    this.framebuffer = framebuffer;
    bindTexture(gl, UNIT.wave, gl.TEXTURE_2D_ARRAY, texture);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, surfaceFormat, WIDTH, WIDTH, SPACING_KM.length);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  prepare(frame: Frame, environment: UniformValues, detail: number): UniformValues {
    const { camera, scene, time } = frame;
    const gl = this.gl;
    const snap = (km: number) => Math.round(km / .006) * .006;
    const waveCentre = [snap(camera.x), snap(camera.z)];
    const uniforms = { waveCentre, waveTex: UNIT.wave };
    bindTexture(gl, UNIT.wave, gl.TEXTURE_2D_ARRAY, this.texture);
    if (camera.altitude >= .48) return uniforms;
    const layers = camera.altitude >= .16 ? 2 : camera.altitude >= .06 || detail < .7 ? 3 : 4;
    if (this.previous?.scene !== scene || this.previous.time !== time || this.layers < layers ||
        camera.offsetX !== this.previous.camera.offsetX || camera.offsetZ !== this.previous.camera.offsetZ ||
        waveCentre[0] !== this.centre[0] || waveCentre[1] !== this.centre[1]) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.framebuffer);
      gl.viewport(0, 0, WIDTH, WIDTH);
      for (let layer = 0; layer < layers; layer++) {
        gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, this.texture, 0, layer);
        this.program.use({ ...environment, waveCentre, resolution: [WIDTH, WIDTH], waveSpacing: SPACING_KM[layer]!, surfaceTex: UNIT.surface });
        drawFullscreenTriangle(gl);
      }
      this.layers = layers;
      this.previous = frame;
      this.centre = waveCentre;
    }
    return uniforms;
  }

  dispose(): void {
    this.gl.deleteTexture(this.texture);
    this.gl.deleteFramebuffer(this.framebuffer);
  }
}
