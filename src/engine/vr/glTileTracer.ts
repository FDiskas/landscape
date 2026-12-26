import { UNIT } from "../bakeLayout";
import type { Vec3 } from "../catalog";
import type { Frame, Region } from "../frame";
import { bindTexture, createFramebuffer, createProgram, createTexture2D, deleteRenderTexture, drawFullscreenTriangle, type RenderTexture, type ShaderProgram, type UniformValues } from "../gl";
import type { AccumulateOptions, ImageTarget } from "../landscapeRenderer";
import { panoramaShader } from "../shaders/trace";
import { TraceChoice } from "../traceChoice";
import { LARGEST_TILE, type RefinementTile } from "./refinement";
import { tileRays, type TileTracer, type TracedView } from "./tileTracer";

/** Light with its distance, and the effects beside them. */
interface TileTarget extends RenderTexture {
  readonly effects: WebGLTexture;
}

/** What the tracer needs from the renderer that owns the terrain, the weather and their textures. */
export interface GlScene {
  isReady(frame: Frame): boolean;
  eye(frame: Frame): Vec3;
  /** Binds the scene's textures and returns the inputs that do not depend on where a ray points. */
  sceneUniforms(target: ImageTarget, frame: Frame, options: AccumulateOptions): UniformValues;
}

/**
 * Traces with the context that also shows the panorama, so a finished tile is there at once. Every ray passes through
 * one small target: the trace shader is huge, and drivers build it again for each new kind of target or blending,
 * which can take seconds.
 */
export class GlTileTracer implements TileTracer {
  private readonly traceChoice: TraceChoice<ShaderProgram>;
  private target: TileTarget | null = null;

  constructor(
    private readonly gl: WebGL2RenderingContext,
    private readonly scene: GlScene,
  ) {
    this.traceChoice = new TraceChoice({
      build: (scope, crowns) => {
        const program = createProgram(gl, panoramaShader(crowns, scope), `VR panorama (${scope})`);
        program.start();
        return program;
      },
      isReady: (program) => program.isReady(),
      compilesAhead: false,
    });
  }

  isReady(frame: Frame): boolean {
    return this.scene.isReady(frame) && this.traceChoice.find(frame) !== null;
  }

  eye(frame: Frame): Vec3 {
    return this.scene.eye(frame);
  }

  trace(view: TracedView, tile: RefinementTile, { x, y, width, height }: Region): void {
    const { gl } = this;
    const { frame } = view;
    const { image, options, uniforms } = tileRays(view, tile);
    const program = this.traceChoice.find(frame);
    if (!program) throw new Error("The VR shader is still compiling");
    const { framebuffer } = (this.target ??= this.createTarget());
    program.use({ ...this.scene.sceneUniforms(image, frame, options), ...uniforms });
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.viewport(0, 0, LARGEST_TILE, LARGEST_TILE);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(x, y, width, height);
    drawFullscreenTriangle(gl);
    gl.disable(gl.SCISSOR_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  collect(_tile: RefinementTile, store: (inputs: UniformValues) => void): void {
    if (!this.target) throw new Error("No tile was traced");
    bindTexture(this.gl, UNIT.image, this.gl.TEXTURE_2D, this.target.texture);
    bindTexture(this.gl, UNIT.refinement, this.gl.TEXTURE_2D, this.target.effects);
    store({ tileTex: UNIT.image, tileEffectsTex: UNIT.refinement });
  }

  /** `collect` stores each tile at once. */
  async settle(): Promise<void> {}

  dispose(): void {
    for (const program of this.traceChoice.programs) program.dispose();
    this.traceChoice.clear();
    if (this.target) {
      deleteRenderTexture(this.gl, this.target);
      this.gl.deleteTexture(this.target.effects);
    }
    this.target = null;
  }

  private createTarget(): TileTarget {
    const { gl } = this;
    gl.activeTexture(gl.TEXTURE0 + UNIT.image);
    const size = { width: LARGEST_TILE, height: LARGEST_TILE };
    const texture = createTexture2D(gl, { ...size, internalFormat: gl.RGBA16F });
    const effects = createTexture2D(gl, { ...size, internalFormat: gl.RGBA8 });
    const framebuffer = createFramebuffer(gl, texture);
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, effects, 0);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { texture, effects, framebuffer };
  }
}
