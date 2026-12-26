import { createMeshProgram, type ShaderProgram } from "../gl";
import { smoothstep } from "../mathUtil";
import { VERTICES_PER_DROP, VR_RAIN_FRAGMENT, VR_RAIN_VERTEX } from "../shaders/vrRain";
import { eyePlace } from "./roomAnchor";
import type { EyeView } from "./vrPicture";

const MOST_DROPS = 2400;
/** Shares of the sky that rain takes: from the first one drops fall around the person, at the second as many as there can be. */
const RAIN_RANGE: readonly [number, number] = [0.04, 0.5];

/** How many drops to draw when rain takes this share of the sky overhead. */
export const dropsFor = (rainOverhead: number): number => Math.round(MOST_DROPS * smoothstep(...RAIN_RANGE, rainOverhead));

/** Draws the rain close to the person, with real depth, over what an eye sees of a picture. */
export class VrRain {
  private readonly program: ShaderProgram;

  constructor(private readonly gl: WebGL2RenderingContext) {
    this.program = createMeshProgram(gl, { vertex: VR_RAIN_VERTEX, fragment: VR_RAIN_FRAGMENT }, "VR rain");
  }

  /** Call it after the picture was drawn for the same eye: its depth hides the drops behind the ground. */
  drawEye({ framebuffer, viewport, clipFromScene, depth, motion }: EyeView, rainOverhead: number): void {
    const drops = dropsFor(rainOverhead);
    if (drops === 0 || !this.program.isReady()) return;
    const { gl } = this;
    this.program.use({ ...motion, clipFromScene: Array.from(clipFromScene), eyePlace: eyePlace(clipFromScene), depthStrength: depth });
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.viewport(viewport.x, viewport.y, viewport.width, viewport.height);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(false);
    gl.drawArrays(gl.TRIANGLES, 0, drops * VERTICES_PER_DROP);
    gl.depthMask(true);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
  }

  dispose(): void {
    this.program.dispose();
  }
}
