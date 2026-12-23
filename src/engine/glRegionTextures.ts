import { bindTexture, createRenderTexture, deleteRenderTexture, drawStripSlice, type RenderTexture, type ShaderProgram, type UniformValues } from "./gl";
import { UNIT } from "./bakeLayout";
import type { RegionTextures } from "./regionRelief";

export interface GlRegionConfig {
  readonly terrain: ShaderProgram;
  /** Holds the map of the Earth in its first rows and the region's map after them. */
  readonly earthTexture: WebGLTexture;
  readonly earthRows: number;
  readonly size: number;
}

/** WebGL 2 side of the region map. */
export class GlRegionTextures implements RegionTextures {
  private draft: RenderTexture | null = null;

  constructor(
    private readonly gl: WebGL2RenderingContext,
    private readonly config: GlRegionConfig,
  ) {}

  drawRows(uniforms: UniformValues, rows: { readonly start: number; readonly count: number }): void {
    const { gl } = this;
    const { terrain, earthTexture, size } = this.config;
    this.draft ??= createRenderTexture(gl, gl.RG32F, size);
    bindTexture(gl, UNIT.earthDem, gl.TEXTURE_2D, earthTexture);
    terrain.use({ ...uniforms, earthDemTex: UNIT.earthDem });
    drawStripSlice(gl, { framebuffer: this.draft.framebuffer, size }, { startRow: rows.start, rowCount: rows.count });
  }

  publish(): void {
    if (!this.draft) return;
    const { gl } = this;
    const { earthTexture, earthRows, size } = this.config;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.draft.framebuffer);
    bindTexture(gl, UNIT.earthDem, gl.TEXTURE_2D, earthTexture);
    gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, earthRows, 0, 0, size, size);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.cancel();
  }

  cancel(): void {
    if (this.draft) deleteRenderTexture(this.gl, this.draft);
    this.draft = null;
  }
}
