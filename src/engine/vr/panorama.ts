import { UNIT } from "../bakeLayout";
import type { Frame, Region } from "../frame";
import { bindTexture, drawFullscreenTriangle, GpuAllocationError, GpuContextLostError, type ShaderProgram } from "../gl";
import { MESH_PATCHES, patchIndices, visiblePatches } from "./depthMesh";
import type { PanoramaLevel } from "./panoramaLevels";
import { PanoramaPlan, type TraceStep } from "./panoramaPlan";
import type { Matrix4 } from "./roomAnchor";
import type { TraceTile } from "./traceTile";

export interface PanoramaPrograms {
  readonly merge: ShaderProgram;
  readonly store: ShaderProgram;
  readonly mesh: ShaderProgram;
}

export interface PanoramaSource {
  readonly frame: Frame;
  /** From the smallest to the sharpest. */
  readonly levels: readonly [PanoramaLevel, ...PanoramaLevel[]];
  /** Format of the light: without alpha and with few bits, because it takes most of the memory. */
  readonly colorFormat: number;
  readonly programs: PanoramaPrograms;
  /** Traces a step's rows into the tile. */
  readonly trace: (step: TraceStep, level: PanoramaLevel) => void;
  readonly tile: TraceTile;
}

export interface EyeView {
  readonly framebuffer: WebGLFramebuffer | null;
  readonly viewport: Region;
  readonly clipFromScene: Matrix4;
}

/** A picture that can be shown. */
interface Picture {
  readonly color: WebGLTexture;
  readonly level: PanoramaLevel;
}

/** A picture that is being traced. */
interface Draft extends Picture {
  readonly plan: PanoramaPlan;
}

const COLOR_UNIT = UNIT.image;
const DISTANCE_UNIT = UNIT.history;
const PATCH_ATTRIBUTE = 0;
const PATCH_FLOATS = 3;
/** Angle (degrees) of the tightest blur in the lens pass, which the glow here repeats. */
const NEAREST_GLOW_DEG = 0.2;
const FACE_DEG = 90;

interface CubeOptions {
  readonly internalFormat: number;
  readonly faceSize: number;
  readonly mipmaps: boolean;
}

function createCube(gl: WebGL2RenderingContext, { internalFormat, faceSize, mipmaps }: CubeOptions): WebGLTexture {
  const texture = gl.createTexture();
  if (!texture) throw gl.isContextLost() ? new GpuContextLostError() : new GpuAllocationError(0, gl.getError());
  bindTexture(gl, COLOR_UNIT, gl.TEXTURE_CUBE_MAP, texture);
  while (!gl.isContextLost() && gl.getError() !== gl.NO_ERROR);
  const levels = mipmaps ? 1 + Math.floor(Math.log2(faceSize)) : 1;
  gl.texStorage2D(gl.TEXTURE_CUBE_MAP, levels, internalFormat, faceSize, faceSize);
  const error = gl.getError();
  if (error !== gl.NO_ERROR) {
    gl.deleteTexture(texture);
    throw gl.isContextLost() ? new GpuContextLostError() : new GpuAllocationError(0, error);
  }
  gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, mipmaps ? gl.LINEAR_MIPMAP_LINEAR : gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MAG_FILTER, mipmaps ? gl.LINEAR : gl.NEAREST);
  return texture;
}

/**
 * The whole sphere of light around one point, with the distance of every part of it. It is traced on the page, level
 * by level; in the headset each eye only looks at the last finished one, as a surface with real depth.
 */
export class Panorama {
  private readonly distance: WebGLTexture;
  private shown: Picture | null = null;
  private draft: Draft | null = null;
  private readonly framebuffer: WebGLFramebuffer | null;
  private readonly vertexArray: WebGLVertexArrayObject | null;
  private readonly patchBuffer: WebGLBuffer | null;
  private readonly indexBuffer: WebGLBuffer | null;
  private readonly indexCount: number;
  private readonly patchData = new Float32Array(MESH_PATCHES.length * PATCH_FLOATS);

  constructor(
    private readonly gl: WebGL2RenderingContext,
    private readonly source: PanoramaSource,
  ) {
    this.distance = createCube(gl, { internalFormat: gl.R16F, faceSize: source.levels[0].faceSize, mipmaps: false });
    this.framebuffer = gl.createFramebuffer();
    this.vertexArray = gl.createVertexArray();
    this.patchBuffer = gl.createBuffer();
    this.indexBuffer = gl.createBuffer();
    this.indexCount = this.uploadMesh();
  }

  get levelCount(): number {
    return this.source.levels.length;
  }

  /** How many levels are finished. */
  get finishedLevels(): number {
    return this.shown ? this.source.levels.indexOf(this.shown.level) + 1 : 0;
  }

  /** The level that VR shows; null before the first one is finished. */
  get shownLevel(): PanoramaLevel | null {
    return this.shown?.level ?? null;
  }

  /** Share of the current level that is traced, 0 to 1. */
  get progress(): number {
    return this.draft?.plan.progress ?? 0;
  }

  /** Reserves the memory of the next level. The finished one stays until the next one can replace it. */
  startNextLevel(): void {
    const level = this.source.levels[this.finishedLevels];
    if (!level) throw new Error("The panorama has no further level.");
    const color = createCube(this.gl, { internalFormat: this.source.colorFormat, faceSize: level.faceSize, mipmaps: true });
    this.draft = { color, level, plan: new PanoramaPlan(level) };
  }

  /** Traces about this many pixels more of the current level; true once it is finished and shown. */
  trace(pixels: number): boolean {
    const { draft } = this;
    if (!draft) return true;
    for (let left = pixels; left > 0; ) {
      const step = draft.plan.next(left);
      if (!step) break;
      this.source.trace(step, draft.level);
      this.source.tile.merge(this.source.programs.merge, step.sample, rowsOf(step));
      if (step.completesTile) this.storeTile(step, draft);
      left -= step.region.width * step.region.height;
    }
    if (!draft.plan.isFinished) return false;
    this.show(draft);
    return true;
  }

  drawEye({ framebuffer, viewport, clipFromScene }: EyeView): void {
    if (!this.shown) return;
    const { color, level } = this.shown;
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.viewport(viewport.x, viewport.y, viewport.width, viewport.height);
    bindTexture(gl, COLOR_UNIT, gl.TEXTURE_CUBE_MAP, color);
    bindTexture(gl, DISTANCE_UNIT, gl.TEXTURE_CUBE_MAP, this.distance);
    const patches = visiblePatches(clipFromScene);
    patches.forEach(({ face, column, row }, index) => this.patchData.set([face, column, row], index * PATCH_FLOATS));
    gl.bindVertexArray(this.vertexArray);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.patchBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, this.patchData, gl.DYNAMIC_DRAW, 0, patches.length * PATCH_FLOATS);
    this.source.programs.mesh.use({
      ...this.source.frame.scene.grade,
      clipFromScene: Array.from(clipFromScene),
      panoramaTex: COLOR_UNIT,
      distanceTex: DISTANCE_UNIT,
      glowLod: Math.log2((NEAREST_GLOW_DEG * level.faceSize) / FACE_DEG),
    });
    gl.enable(gl.DEPTH_TEST);
    // Depth has no digits left for what is hundreds of kilometres away: it equals the empty background.
    gl.depthFunc(gl.LEQUAL);
    gl.drawElementsInstanced(gl.TRIANGLES, this.indexCount, gl.UNSIGNED_SHORT, 0, patches.length);
    gl.disable(gl.DEPTH_TEST);
    gl.bindVertexArray(null);
  }

  /** Drops an unfinished level and keeps the one that is shown. */
  dropUnfinishedLevel(): void {
    if (this.draft) this.gl.deleteTexture(this.draft.color);
    this.draft = null;
  }

  dispose(): void {
    const gl = this.gl;
    this.dropUnfinishedLevel();
    if (this.shown) gl.deleteTexture(this.shown.color);
    this.shown = null;
    gl.deleteTexture(this.distance);
    gl.deleteFramebuffer(this.framebuffer);
    gl.deleteVertexArray(this.vertexArray);
    gl.deleteBuffer(this.patchBuffer);
    gl.deleteBuffer(this.indexBuffer);
  }

  private uploadMesh(): number {
    const gl = this.gl;
    const indices = patchIndices();
    gl.bindVertexArray(this.vertexArray);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.indexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.patchBuffer);
    gl.enableVertexAttribArray(PATCH_ATTRIBUTE);
    gl.vertexAttribPointer(PATCH_ATTRIBUTE, PATCH_FLOATS, gl.FLOAT, false, 0, 0);
    gl.vertexAttribDivisor(PATCH_ATTRIBUTE, 1);
    gl.bindVertexArray(null);
    return indices.length;
  }

  private show(draft: Draft): void {
    const gl = this.gl;
    // The blurred copies that bloom and local contrast read.
    bindTexture(gl, COLOR_UNIT, gl.TEXTURE_CUBE_MAP, draft.color);
    gl.generateMipmap(gl.TEXTURE_CUBE_MAP);
    if (this.shown) gl.deleteTexture(this.shown.color);
    this.shown = { color: draft.color, level: draft.level };
    this.draft = null;
  }

  /** Copies a finished tile into its face. The first level also gives the distances. */
  private storeTile({ face, region, tileOrigin }: TraceStep, { color, level }: Draft): void {
    const gl = this.gl;
    const withDistance = this.shown === null;
    const target = gl.TEXTURE_CUBE_MAP_POSITIVE_X + face;
    const inputs = this.source.tile.bindFinished();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, target, color, 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, target, withDistance ? this.distance : null, 0);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, withDistance ? gl.COLOR_ATTACHMENT1 : gl.NONE]);
    gl.viewport(0, 0, level.faceSize, level.faceSize);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(tileOrigin[0], tileOrigin[1], region.width, region.y + region.height - tileOrigin[1]);
    this.source.programs.store.use({ ...inputs, tileOrigin });
    drawFullscreenTriangle(gl);
    gl.disable(gl.SCISSOR_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
}

/** A step's rows, counted from the lower edge of its tile. */
export function rowsOf({ region, tileOrigin }: TraceStep): { from: number; count: number; width: number } {
  return { from: region.y - tileOrigin[1], count: region.height, width: region.width };
}
