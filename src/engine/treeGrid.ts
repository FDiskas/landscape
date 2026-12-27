import { UNIT } from "./bakeLayout";
import type { ResolvedScene } from "./settings";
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

export const TREE_CELL_KM = 0.006;
/**
 * Trees, shrubs and tufts of grass each have a window of their own, with finer cells the lower they stand. The shrubs lie
 * beside the trees in the same texture, and the tufts above both.
 */
export const TREE_GRID_SIZE = 704;
export const SHRUB_GRID_SIZE = 512;
export const TUFT_GRID_SIZE = 1024;
export const SHRUBS_PER_TREE_CELL = 3;
export const TUFTS_PER_TREE_CELL = 12;
export const PLANT_GRID_COLUMNS = Math.max(TREE_GRID_SIZE + SHRUB_GRID_SIZE, TUFT_GRID_SIZE);
export const PLANT_GRID_ROWS = Math.max(TREE_GRID_SIZE, SHRUB_GRID_SIZE) + TUFT_GRID_SIZE;
/** Farthest (km) that single shrubs and tufts are drawn. */
export const SHRUB_LIMIT_KM = 0.4;
export const TUFT_LIMIT_KM = 0.15;
export const CANOPY_LIMIT_KM = 1.98;
export const TALLEST_TREE_KM = 0.03;
// The fractional part of the tile index stores tree height divided by this scale.
export const TREE_HEIGHT_SCALE_KM = 0.032;
export const RECENTER_CELLS = 32;
export const TREE_STRIP_ROWS = 256;

/** Snap in world cells so moving the window never changes a tree's seed or position. */
export function treeGridOrigin(x: number, z: number): readonly [number, number] {
  const corner = (km: number) => Math.round(km / (TREE_CELL_KM * RECENTER_CELLS)) * RECENTER_CELLS - TREE_GRID_SIZE / 2;
  return [corner(x), corner(z)];
}

/** The land-cover lattice depends on the view's world origin. Sun, wind and grading leave placement intact. */
export function treeGridKey(scene: ResolvedScene, origin: readonly number[], environment: UniformValues): string {
  const { forest, greenery, flowers, treeLine, snowLine, aridity, valleyForest, duneStrength, glacier } = scene.shading;
  return [
    scene.terrainKey, origin, environment.cloudOriginFrac, scene.waterLevel,
    forest, greenery, flowers, treeLine, snowLine, aridity, valleyForest, duneStrength, glacier,
  ].join("|");
}

/** Whether the frame can show single plants, so it needs their window. */
export function showsTrees(frame: Frame, hasLandAboveWater: boolean): boolean {
  const { forest, greenery } = frame.scene.shading;
  return Boolean(forest || greenery) && hasLandAboveWater && showsPatch(frame);
}

/** Lazily allocates the RGBA32F tree window only when land with plants is visible, keeping ocean and orbital scenes lean. */
export class TreeGrid {
  private readonly placeholder: WebGLTexture;
  private target: RenderTexture | null = null;
  private previousKey = "";

  constructor(private readonly gl: WebGL2RenderingContext, private readonly program: ShaderProgram) {
    this.placeholder = createTexture2D(gl, { internalFormat: gl.RGBA32F, width: 1, height: 1, mipmaps: true });
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 1, 1, gl.RGBA, gl.FLOAT, new Float32Array(4));
  }

  prepare(frame: Frame, environment: UniformValues, hasLandAboveWater = true): UniformValues {
    const gl = this.gl;
    const { scene, camera } = frame;
    const treeOrigin = treeGridOrigin(camera.x, camera.z);
    const uniforms = { treeOrigin, treeGridTex: UNIT.treeGrid, fjordPreset: scene.terrain.fjordPreset ?? 0 };
    if (!showsTrees(frame, hasLandAboveWater)) {
      if (!showsPatch(frame) || !hasLandAboveWater) this.releaseFull();
      bindTexture(gl, UNIT.treeGrid, gl.TEXTURE_2D, this.placeholder);
      return uniforms;
    }

    const target = this.ensureFull();
    bindTexture(gl, UNIT.treeGrid, gl.TEXTURE_2D, target.texture);
    const key = treeGridKey(scene, treeOrigin, environment);
    if (key !== this.previousKey) {
      this.program.use({ ...environment, ...uniforms, surfaceTex: UNIT.surface });
      drawInStrips(gl, target.framebuffer, { width: PLANT_GRID_COLUMNS, height: PLANT_GRID_ROWS }, TREE_STRIP_ROWS);
      // A filtered height of zero excludes the entire neighbourhood.
      bindTexture(gl, UNIT.treeGrid, gl.TEXTURE_2D, target.texture);
      gl.generateMipmap(gl.TEXTURE_2D);
      this.previousKey = key;
    }
    return uniforms;
  }

  releaseFull(): void {
    if (!this.target) return;
    deleteRenderTexture(this.gl, this.target);
    this.target = null;
    this.previousKey = "";
  }

  dispose(): void {
    this.releaseFull();
    this.gl.deleteTexture(this.placeholder);
  }

  private ensureFull(): RenderTexture {
    if (this.target) return this.target;
    const texture = createTexture2D(this.gl, { internalFormat: this.gl.RGBA32F, width: PLANT_GRID_COLUMNS, height: PLANT_GRID_ROWS, mipmaps: true });
    try {
      this.target = { texture, framebuffer: createFramebuffer(this.gl, texture) };
      this.previousKey = "";
      return this.target;
    } catch (problem) {
      this.gl.deleteTexture(texture);
      throw problem;
    }
  }
}
