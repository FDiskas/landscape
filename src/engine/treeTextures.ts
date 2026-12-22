import type { DeviceClass } from "./capabilities";
import { drawFullscreenTriangle, GpuAllocationError, GpuContextLostError, type ShaderProgram } from "./gl";
import { TREE_ATLAS_TILES, treeAtlasDimensions, type TreeAtlasDimensions } from "./treeAtlas";

export interface TreeVolumeAtlas {
  readonly texture: WebGLTexture;
  readonly dimensions: TreeAtlasDimensions;
}

/**
 * Incrementally bakes the 6 canonical 3D tree archetypes (2 spruce, larch, 2 broadleaf, snag)
 * into one RGBA8 3D atlas across animation frames so startup never hits the mobile GPU watchdog.
 */
export class TreeVolumeBaker {
  readonly texture: WebGLTexture;
  readonly dimensions: TreeAtlasDimensions;
  private framebuffer: WebGLFramebuffer | null;
  private nextLayer = 0;
  private done = false;

  constructor(
    private readonly gl: WebGL2RenderingContext,
    private readonly program: ShaderProgram,
    deviceClass: DeviceClass,
  ) {
    if (gl.isContextLost()) throw new GpuContextLostError();
    this.dimensions = treeAtlasDimensions(deviceClass);
    const texture = gl.createTexture();
    const framebuffer = gl.createFramebuffer();
    if (!texture || !framebuffer) {
      if (texture) gl.deleteTexture(texture);
      if (framebuffer) gl.deleteFramebuffer(framebuffer);
      throw gl.isContextLost() ? new GpuContextLostError() : new GpuAllocationError(0, gl.getError());
    }
    this.texture = texture;
    this.framebuffer = framebuffer;
    gl.bindTexture(gl.TEXTURE_3D, texture);
    while (gl.getError() !== gl.NO_ERROR);
    gl.texStorage3D(gl.TEXTURE_3D, 1, gl.RGBA8, this.dimensions.width, this.dimensions.height, this.dimensions.depth);
    const err = gl.getError();
    if (err !== gl.NO_ERROR) {
      gl.deleteTexture(texture);
      gl.deleteFramebuffer(framebuffer);
      if (gl.isContextLost() || err === gl.CONTEXT_LOST_WEBGL) throw new GpuContextLostError();
      throw new GpuAllocationError(0, err);
    }
    for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) {
      gl.texParameteri(gl.TEXTURE_3D, wrap, gl.CLAMP_TO_EDGE);
    }
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  }

  get isReady(): boolean {
    return this.done;
  }

  /** Bakes up to `sliceBudget` Z-layers in one frame; returns true once every layer is ready. */
  step(sliceBudget: number): boolean {
    if (this.done) return true;
    if (!this.program.isReady()) return false;
    const gl = this.gl;
    if (gl.isContextLost()) throw new GpuContextLostError();
    const end = Math.min(this.dimensions.depth, this.nextLayer + sliceBudget);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.framebuffer);
    gl.viewport(0, 0, this.dimensions.width, this.dimensions.height);
    for (let layer = this.nextLayer; layer < end; layer++) {
      gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, this.texture, 0, layer);
      this.program.use({
        layer,
        tileSize: [this.dimensions.tileWidth, this.dimensions.tileHeight, this.dimensions.tileDepth],
        tileCount: TREE_ATLAS_TILES,
      });
      drawFullscreenTriangle(gl);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.flush();
    this.nextLayer = end;
    if (this.nextLayer >= this.dimensions.depth) {
      if (this.framebuffer) {
        gl.deleteFramebuffer(this.framebuffer);
        this.framebuffer = null;
      }
      this.done = true;
    }
    return this.done;
  }

  dispose(): void {
    if (this.framebuffer) {
      this.gl.deleteFramebuffer(this.framebuffer);
      this.framebuffer = null;
    }
    this.gl.deleteTexture(this.texture);
  }
}
