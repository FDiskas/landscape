import { HEIGHTMAP_SIZE, NOISE_TILE_KM, TILE_KM, UNIT } from "./bakeLayout";
import {
  bindTexture,
  createRenderTexture,
  deleteRenderTexture,
  drawFullscreenTriangle,
  drawInStrips,
  type RenderTexture,
  type ShaderProgram,
  type UniformValues,
} from "./gl";
import type { ErosionParams } from "./settings";

/** Erosion runs on a coarse grid; its height change is added back to the full heightfield. */
const EROSION_SIZE = 1024;
const EROSION_FACTOR = HEIGHTMAP_SIZE / EROSION_SIZE;
/** Drainage area reaches one cell further upstream per pass. */
const EROSION_PASSES = 300;
const EROSION_FLUSH_INTERVAL = 16;

export interface HeightfieldPrograms {
  readonly terrain: ShaderProgram;
  readonly erosionFlow: ShaderProgram;
  readonly erosionStep: ShaderProgram;
  readonly erosionSeed: ShaderProgram;
  readonly erosionResolve: ShaderProgram;
}

/** Textures that live only during a terrain bake. */
interface BakeScratch {
  /** Full-resolution heights before erosion. */
  readonly source: RenderTexture;
  /** Coarse heights before erosion, to measure what erosion changed. */
  readonly original: RenderTexture;
  /** Coarse ping-pong erosion state: height, drainage area, flow terms. */
  readonly state: readonly [RenderTexture, RenderTexture];
}

/** Builds the heightfield from the terrain noise and erodes it. */
export class HeightfieldBake {
  constructor(
    private readonly gl: WebGL2RenderingContext,
    private readonly programs: HeightfieldPrograms,
    private readonly earthDemTexture: WebGLTexture,
    private readonly noiseVolume: WebGLTexture,
  ) {}

  /** Writes the eroded heightfield into `target`, the framebuffer of the height texture. */
  bake(terrain: UniformValues, erosion: ErosionParams, target: WebGLFramebuffer): void {
    const gl = this.gl;
    const scratch = this.createScratch();
    try {
      // Bind after scratch creation because createTexture2D rebinds the active texture unit.
      bindTexture(gl, UNIT.earthDem, gl.TEXTURE_2D, this.earthDemTexture);
      bindTexture(gl, UNIT.noise, gl.TEXTURE_3D, this.noiseVolume);
      this.programs.terrain.use({
        ...terrain,
        earthDemTex: UNIT.earthDem,
        noiseTex: UNIT.noise,
        texSize: [HEIGHTMAP_SIZE, HEIGHTMAP_SIZE],
        tileSize: TILE_KM,
        noiseTileSize: NOISE_TILE_KM,
      });
      drawInStrips(gl, scratch.source.framebuffer, HEIGHTMAP_SIZE);
      this.seed(scratch);
      this.erode(scratch.state, erosion);
      bindTexture(gl, UNIT.bakeSource, gl.TEXTURE_2D, scratch.source.texture);
      bindTexture(gl, UNIT.bakeEroded, gl.TEXTURE_2D, scratch.state[0].texture);
      bindTexture(gl, UNIT.bakeOriginal, gl.TEXTURE_2D, scratch.original.texture);
      this.programs.erosionResolve.use({
        source: UNIT.bakeSource,
        eroded: UNIT.bakeEroded,
        original: UNIT.bakeOriginal,
        areaScale: EROSION_FACTOR * EROSION_FACTOR,
      });
      drawInStrips(gl, target, HEIGHTMAP_SIZE);
    } finally {
      this.disposeScratch(scratch);
    }
  }

  private createScratch(): BakeScratch {
    const gl = this.gl;
    const coarse = () => createRenderTexture(gl, gl.RGBA32F, EROSION_SIZE);
    return {
      source: createRenderTexture(gl, gl.RG32F, HEIGHTMAP_SIZE),
      original: coarse(),
      state: [coarse(), coarse()],
    };
  }

  private disposeScratch(scratch: BakeScratch): void {
    for (const target of [scratch.source, scratch.original, ...scratch.state]) deleteRenderTexture(this.gl, target);
  }

  /** Down-samples the full heightfield into the coarse grid twice: kept as is, and as the erosion start. */
  private seed(scratch: BakeScratch): void {
    const gl = this.gl;
    bindTexture(gl, UNIT.bakeSource, gl.TEXTURE_2D, scratch.source.texture);
    gl.viewport(0, 0, EROSION_SIZE, EROSION_SIZE);
    for (const target of [scratch.original, scratch.state[0]]) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
      this.programs.erosionSeed.use({ source: UNIT.bakeSource, factor: EROSION_FACTOR });
      drawFullscreenTriangle(gl);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  /** Alternates the flow and step passes on the coarse grid; the result ends in `state[0]`. */
  private erode(state: readonly [RenderTexture, RenderTexture], erosion: ErosionParams): void {
    const gl = this.gl;
    const step = { ...erosion, texelKm: TILE_KM / EROSION_SIZE, state: UNIT.bakeSource };
    gl.viewport(0, 0, EROSION_SIZE, EROSION_SIZE);
    for (let pass = 0; pass < EROSION_PASSES; pass++) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, state[1].framebuffer);
      bindTexture(gl, UNIT.bakeSource, gl.TEXTURE_2D, state[0].texture);
      this.programs.erosionFlow.use({ state: UNIT.bakeSource });
      drawFullscreenTriangle(gl);
      gl.bindFramebuffer(gl.FRAMEBUFFER, state[0].framebuffer);
      bindTexture(gl, UNIT.bakeSource, gl.TEXTURE_2D, state[1].texture);
      this.programs.erosionStep.use(step);
      drawFullscreenTriangle(gl);
      if (pass % EROSION_FLUSH_INTERVAL === EROSION_FLUSH_INTERVAL - 1) gl.flush();
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
}
