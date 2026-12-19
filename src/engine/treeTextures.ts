import type { DeviceClass } from "./capabilities";
import { drawFullscreenTriangle, type ShaderProgram } from "./gl";
import { TREE_ATLAS_TILES, treeAtlasDimensions, type TreeAtlasDimensions } from "./treeAtlas";

export interface TreeVolumeAtlas {
  readonly texture: WebGLTexture;
  readonly dimensions: TreeAtlasDimensions;
}

/**
 * Bakes the 6 canonical 3D tree archetypes (2 spruce, larch, 2 broadleaf, snag)
 * into one RGBA8 3D atlas at startup: R foliage SDF, G wood SDF, B internal crown AO,
 * A foliage density/tip mask. Uses LINEAR filtering with NO mipmaps so zero-crossings
 * stay sharp and adjacent tiles never bleed.
 */
export function bakeTreeVolume(
  gl: WebGL2RenderingContext,
  program: ShaderProgram,
  deviceClass: DeviceClass,
): TreeVolumeAtlas {
  const dimensions = treeAtlasDimensions(deviceClass);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_3D, texture);
  gl.texStorage3D(gl.TEXTURE_3D, 1, gl.RGBA8, dimensions.width, dimensions.height, dimensions.depth);
  for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) {
    gl.texParameteri(gl.TEXTURE_3D, wrap, gl.CLAMP_TO_EDGE);
  }
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  const framebuffer = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
  gl.viewport(0, 0, dimensions.width, dimensions.height);
  for (let layer = 0; layer < dimensions.depth; layer++) {
    gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, texture, 0, layer);
    program.use({
      layer,
      tileSize: [dimensions.tileWidth, dimensions.tileHeight, dimensions.tileDepth],
      tileCount: TREE_ATLAS_TILES,
    });
    drawFullscreenTriangle(gl);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.deleteFramebuffer(framebuffer);
  return { texture, dimensions };
}
