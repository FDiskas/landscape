import { ORBITAL_SKIP_BAKE_KM, UNIT } from "./bakeLayout";
import type { ResolvedScene } from "./settings";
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

export const TREE_CELL_KM = 0.006;
export const TREE_GRID_SIZE = 1024;
export const CANOPY_LIMIT_KM = 2.32;
export const TALLEST_TREE_KM = 0.03;
// The fractional part of the tile index stores tree height divided by this scale.
export const TREE_HEIGHT_SCALE_KM = 0.032;
const RECENTER_CELLS = 32;

/** Snap in world cells so moving the window never changes a tree's seed or position. */
export function treeGridOrigin(x: number, z: number): readonly [number, number] {
  const corner = (km: number) => Math.round(km / (TREE_CELL_KM * RECENTER_CELLS)) * RECENTER_CELLS - TREE_GRID_SIZE / 2;
  return [corner(x), corner(z)];
}

/** The land-cover lattice depends on the view's world origin. Sun, wind and grading leave placement intact. */
export function treeGridKey(scene: ResolvedScene, origin: readonly number[], environment: UniformValues): string {
  const { forest, treeLine, aridity, valleyForest, duneStrength, glacier } = scene.shading;
  return [
    scene.terrainKey, origin, environment.cloudOriginFrac, scene.waterLevel,
    forest, treeLine, aridity, valleyForest, duneStrength, glacier,
  ].join("|");
}

/** One RGBA32F texel per potential tree. The 16 MiB window is shared by all rays and export tiles. */
export class TreeGrid {
  private readonly target: RenderTexture;
  private previousKey = "";

  constructor(private readonly gl: WebGL2RenderingContext, private readonly program: ShaderProgram) {
    const texture = createTexture2D(gl, { internalFormat: gl.RGBA32F, width: TREE_GRID_SIZE, height: TREE_GRID_SIZE, mipmaps: true });
    this.target = { texture, framebuffer: createFramebuffer(gl, texture) };
  }

  prepare({ scene, camera }: Frame, environment: UniformValues): UniformValues {
    const gl = this.gl;
    const treeOrigin = treeGridOrigin(camera.x, camera.z);
    const uniforms = { treeOrigin, treeGridTex: UNIT.treeGrid, fjordPreset: scene.terrain.fjordPreset ?? 0 };
    bindTexture(gl, UNIT.treeGrid, gl.TEXTURE_2D, this.target.texture);
    if (!scene.shading.forest || camera.altitude >= ORBITAL_SKIP_BAKE_KM) return uniforms;

    const key = treeGridKey(scene, treeOrigin, environment);
    if (key !== this.previousKey) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.target.framebuffer);
      gl.viewport(0, 0, TREE_GRID_SIZE, TREE_GRID_SIZE);
      this.program.use({ ...environment, ...uniforms, surfaceTex: UNIT.surface });
      drawFullscreenTriangle(gl);
      // A filtered height of zero excludes the entire neighbourhood.
      gl.generateMipmap(gl.TEXTURE_2D);
      this.previousKey = key;
    }
    return uniforms;
  }

  dispose(): void {
    deleteRenderTexture(this.gl, this.target);
  }
}
