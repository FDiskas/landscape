import { UNIT } from "../bakeLayout";
import type { Vec3 } from "../catalog";
import type { Frame, Quality, Region } from "../frame";
import { bindTexture, drawFullscreenTriangle, GpuAllocationError, GpuContextLostError, type ShaderProgram } from "../gl";
import { CUBE_FACES, faceDirection } from "./cubeFaces";
import { MESH_PATCHES, patchIndices, visiblePatches } from "./depthMesh";
import { Refinement, type RefinementTile, type Stage } from "./refinement";
import type { Matrix4 } from "./roomAnchor";
import { TileCursor } from "./tileCursor";
import type { TraceTile } from "./traceTile";

export interface PanoramaPrograms {
  readonly store: ShaderProgram;
  readonly mesh: ShaderProgram;
}

export interface PanoramaSource {
  readonly frame: Frame;
  /** From coarse to fine. */
  readonly stages: readonly Stage[];
  /** Format of the light: without alpha and with few bits, because it takes most of the memory. */
  readonly colorFormat: number;
  readonly programs: PanoramaPrograms;
  /** Traces a part of a tile. */
  readonly trace: (tile: RefinementTile, region: Region) => void;
  readonly tile: TraceTile;
}

/** Rays of one kind cost about the same; those on the ground cost up to ten times more than those in the sky. */
export type RayKind = `${"sky" | "ground"} ${Quality}`;

export interface EyeView {
  readonly framebuffer: WebGLFramebuffer | null;
  readonly viewport: Region;
  readonly clipFromScene: Matrix4;
}

interface CubeOptions {
  readonly internalFormat: number;
  readonly faceSize: number;
  readonly levels: number;
  readonly filters: { readonly min: number; readonly mag: number };
}

const COLOR_UNIT = UNIT.image;
const DISTANCE_UNIT = UNIT.history;
const PATCH_ATTRIBUTE = 0;
const LODS_ATTRIBUTE = 1;
const PATCH_FLOATS = 3;
const LODS_FLOATS = 4;
const INSTANCE_FLOATS = PATCH_FLOATS + LODS_FLOATS;
/** Distances need no more pixels than the mesh has corners. */
const DISTANCE_FACE_SIZE = 256;
/** Angle (degrees) of the tightest blur in the lens pass, which the glow here repeats. */
const NEAREST_GLOW_DEG = 0.2;
const FACE_DEG = 90;
/** Above this (as a sine) a tile usually shows only sky. */
const SKY_HEIGHT = 0.3;

function createCube(gl: WebGL2RenderingContext, { internalFormat, faceSize, levels, filters }: CubeOptions): WebGLTexture {
  const texture = gl.createTexture();
  if (!texture) throw gl.isContextLost() ? new GpuContextLostError() : new GpuAllocationError(0, gl.getError());
  bindTexture(gl, COLOR_UNIT, gl.TEXTURE_CUBE_MAP, texture);
  while (!gl.isContextLost() && gl.getError() !== gl.NO_ERROR);
  gl.texStorage2D(gl.TEXTURE_CUBE_MAP, levels, internalFormat, faceSize, faceSize);
  const error = gl.getError();
  if (error !== gl.NO_ERROR) {
    gl.deleteTexture(texture);
    throw gl.isContextLost() ? new GpuContextLostError() : new GpuAllocationError(0, error);
  }
  gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, filters.min);
  gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MAG_FILTER, filters.mag);
  return texture;
}

function tileDirection({ stage, face, edge, origin }: RefinementTile): Vec3 {
  const middle = (corner: number) => (2 * corner + edge) / stage.faceSize - 1;
  return faceDirection(CUBE_FACES[face]!, middle(origin[0]), middle(origin[1]));
}

function kindOf(tile: RefinementTile): RayKind {
  return `${tileDirection(tile)[1] > SKY_HEIGHT ? "sky" : "ground"} ${tile.stage.quality}`;
}

/**
 * The whole sphere of light around one point, with the distance of every part of it. It is traced in small pieces,
 * coarse first; each stage fills a mipmap level of one cube, so every part can be shown as sharp as it is finished.
 * Each eye looks at it as a surface with real depth.
 */
export class Panorama {
  private readonly color: WebGLTexture;
  private readonly distance: WebGLTexture;
  private readonly distanceFaceSize: number;
  private readonly refinement: Refinement;
  private current: { readonly tile: RefinementTile; readonly cursor: TileCursor } | null = null;
  private readonly framebuffer: WebGLFramebuffer | null;
  private readonly vertexArray: WebGLVertexArrayObject | null;
  private readonly instanceBuffer: WebGLBuffer | null;
  private readonly indexBuffer: WebGLBuffer | null;
  private readonly indexCount: number;
  private readonly instances = new Float32Array(MESH_PATCHES.length * INSTANCE_FLOATS);

  constructor(
    private readonly gl: WebGL2RenderingContext,
    private readonly source: PanoramaSource,
  ) {
    const { stages } = source;
    this.refinement = new Refinement(stages);
    const finest = stages.at(-1)!.faceSize;
    this.distanceFaceSize = Math.min(DISTANCE_FACE_SIZE, finest);
    this.color = createCube(gl, {
      internalFormat: source.colorFormat,
      faceSize: finest,
      levels: 1 + Math.log2(finest),
      filters: { min: gl.LINEAR_MIPMAP_LINEAR, mag: gl.LINEAR },
    });
    this.distance = createCube(gl, {
      internalFormat: gl.R16F,
      faceSize: this.distanceFaceSize,
      levels: 1 + Math.log2(this.distanceFaceSize / stages[0]!.faceSize),
      // Coarse distances are smoothed, or the ground would lie in steps; the finest keep their outlines.
      filters: { min: gl.LINEAR_MIPMAP_NEAREST, mag: gl.NEAREST },
    });
    this.framebuffer = gl.createFramebuffer();
    this.vertexArray = gl.createVertexArray();
    this.instanceBuffer = gl.createBuffer();
    this.indexBuffer = gl.createBuffer();
    this.indexCount = this.uploadMesh();
  }

  /** Stages that the whole sphere has finished. */
  get finishedStages(): number {
    return this.refinement.finishedStages;
  }

  /** Whether there is a picture in every direction. */
  get canBeShown(): boolean {
    return this.finishedStages > 0;
  }

  /** How far the sharpness of what is seen has come, 0 to 1; until the first picture, how far that is. */
  progressAt(gaze: Vec3): number {
    if (this.canBeShown) return this.refinement.progressAt(gaze);
    const { current } = this;
    const openTile = current && !current.cursor.isDone ? current.cursor.progress / CUBE_FACES.length : 0;
    return this.refinement.coverage + openTile;
  }

  /** Chooses the tile that the next rays belong to and tells their kind; null when there is nothing to do. */
  aim(gaze: Vec3): RayKind | null {
    if (!this.current || this.current.cursor.isDone) {
      const tile = this.refinement.next(gaze);
      this.current = tile && { tile, cursor: new TileCursor(tile.edge) };
    }
    return this.current && kindOf(this.current.tile);
  }

  /** Traces about this many rays of the tile that `aim` chose, at most until its end. Returns how many it traced. */
  trace(rays: number): number {
    if (!this.current) return 0;
    const { tile, cursor } = this.current;
    const region = cursor.next(rays);
    this.source.trace(tile, region);
    if (cursor.isDone) this.finish(tile);
    return region.width * region.height;
  }

  /** Lets the shown sharpness follow what is finished. */
  fade(seconds: number): void {
    this.refinement.fade(seconds);
  }

  drawEye({ framebuffer, viewport, clipFromScene }: EyeView): void {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.viewport(viewport.x, viewport.y, viewport.width, viewport.height);
    bindTexture(gl, COLOR_UNIT, gl.TEXTURE_CUBE_MAP, this.color);
    bindTexture(gl, DISTANCE_UNIT, gl.TEXTURE_CUBE_MAP, this.distance);
    const patches = visiblePatches(clipFromScene);
    patches.forEach(({ index, face, column, row }, instance) =>
      this.instances.set([face, column, row, ...this.refinement.cornerLods(index)], instance * INSTANCE_FLOATS),
    );
    gl.bindVertexArray(this.vertexArray);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.instanceBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, this.instances, gl.DYNAMIC_DRAW, 0, patches.length * INSTANCE_FLOATS);
    this.source.programs.mesh.use({
      ...this.source.frame.scene.grade,
      clipFromScene: Array.from(clipFromScene),
      panoramaTex: COLOR_UNIT,
      distanceTex: DISTANCE_UNIT,
      distanceLod: this.finishedDistanceLod,
      glowLod: Math.log2((NEAREST_GLOW_DEG * this.finestStage.faceSize) / FACE_DEG),
    });
    gl.enable(gl.DEPTH_TEST);
    // Depth has no digits left for what is hundreds of kilometres away: it equals the empty background.
    gl.depthFunc(gl.LEQUAL);
    gl.drawElementsInstanced(gl.TRIANGLES, this.indexCount, gl.UNSIGNED_SHORT, 0, patches.length);
    gl.disable(gl.DEPTH_TEST);
    gl.bindVertexArray(null);
  }

  dispose(): void {
    const gl = this.gl;
    gl.deleteTexture(this.color);
    gl.deleteTexture(this.distance);
    gl.deleteFramebuffer(this.framebuffer);
    gl.deleteVertexArray(this.vertexArray);
    gl.deleteBuffer(this.instanceBuffer);
    gl.deleteBuffer(this.indexBuffer);
  }

  private get finestStage(): Stage {
    return this.refinement.stages.at(-1)!;
  }

  /** The sharpest distances that the whole sphere has. Changing them moves nothing for an eye at the centre. */
  private get finishedDistanceLod(): number {
    const { faceSize } = this.refinement.stages[Math.max(0, this.finishedStages - 1)]!;
    return Math.max(0, this.distanceLodOf(faceSize));
  }

  /** Below 0 for stages that are too fine to keep distances. */
  private distanceLodOf(faceSize: number): number {
    return Math.log2(this.distanceFaceSize / faceSize);
  }

  private uploadMesh(): number {
    const gl = this.gl;
    const indices = patchIndices();
    gl.bindVertexArray(this.vertexArray);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.indexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.instanceBuffer);
    const attributes = [
      { location: PATCH_ATTRIBUTE, size: PATCH_FLOATS, offset: 0 },
      { location: LODS_ATTRIBUTE, size: LODS_FLOATS, offset: PATCH_FLOATS },
    ];
    for (const { location, size, offset } of attributes) {
      const bytes = Float32Array.BYTES_PER_ELEMENT;
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, INSTANCE_FLOATS * bytes, offset * bytes);
      gl.vertexAttribDivisor(location, 1);
    }
    gl.bindVertexArray(null);
    return indices.length;
  }

  /** Fills the levels below a finished one, which bloom and local contrast read. */
  private blurFrom(lod: number): void {
    const gl = this.gl;
    bindTexture(gl, COLOR_UNIT, gl.TEXTURE_CUBE_MAP, this.color);
    gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_BASE_LEVEL, lod);
    gl.generateMipmap(gl.TEXTURE_CUBE_MAP);
    gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_BASE_LEVEL, 0);
  }

  private finish(tile: RefinementTile): void {
    this.store(tile);
    const finishedBefore = this.finishedStages;
    this.refinement.complete(tile);
    if (this.finishedStages > finishedBefore) this.blurFrom(tile.stage.lod);
  }

  /** Copies a finished tile into its level: sample n counts for 1/(n+1) of the average. */
  private store({ stage, face, edge, origin }: RefinementTile): void {
    const gl = this.gl;
    const distanceLod = this.distanceLodOf(stage.faceSize);
    const withDistance = distanceLod >= 0 && stage.sample === 0;
    const target = gl.TEXTURE_CUBE_MAP_POSITIVE_X + face;
    const inputs = this.source.tile.bindFinished();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, target, this.color, stage.lod);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, target, withDistance ? this.distance : null, Math.max(0, distanceLod));
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, withDistance ? gl.COLOR_ATTACHMENT1 : gl.NONE]);
    gl.viewport(0, 0, stage.faceSize, stage.faceSize);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(origin[0], origin[1], edge, edge);
    this.source.programs.store.use({ ...inputs, tileOrigin: origin });
    if (stage.sample > 0) {
      gl.enable(gl.BLEND);
      gl.blendColor(0, 0, 0, 1 / (stage.sample + 1));
      gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA);
    }
    drawFullscreenTriangle(gl);
    gl.disable(gl.BLEND);
    gl.disable(gl.SCISSOR_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
}
