import { UNIT } from "../bakeLayout";
import type { Vec3 } from "../catalog";
import type { Quality } from "../frame";
import { bindTexture, drawFullscreenTriangle, type ShaderProgram, type UniformValues } from "../gl";
import { CUBE_FACES, faceDirection } from "./cubeFaces";
import { createCube, DISTANCE_FACE_SIZE } from "./cubeTexture";
import { DepthSurface } from "./depthSurface";
import type { LightFormat } from "./lightFormat";
import { Refinement, type RefinementTile, type Stage } from "./refinement";
import { EFFECT_CHANNELS, surveyPicture, type Surroundings } from "./surroundings";
import { TileCursor } from "./tileCursor";
import type { TileTracer, TracedView } from "./tileTracer";
import type { EyeView } from "./vrPicture";

export interface PanoramaPrograms {
  readonly store: ShaderProgram;
  readonly mesh: ShaderProgram;
}

export interface PanoramaSource {
  readonly view: TracedView;
  /** From coarse to fine. */
  readonly stages: readonly Stage[];
  /** What keeps the light. It takes most of the memory. */
  readonly light: LightFormat;
  readonly programs: PanoramaPrograms;
  readonly tracer: TileTracer;
}

/** Rays of one kind cost about the same; those on the ground cost up to ten times more than those in the sky. */
export type RayKind = `${"sky" | "ground"} ${Quality}`;

const COLOR_UNIT = UNIT.image;
const DISTANCE_UNIT = UNIT.history;
const EFFECTS_UNIT = UNIT.refinement;
/** Angle (degrees) of the tightest blur in the lens pass, which the glow here repeats. */
const NEAREST_GLOW_DEG = 0.2;
const FACE_DEG = 90;
/** WebGL reads float colours only with all four channels. */
const CHANNELS_READ = 4;
/** Above this (as a sine) a tile usually shows only sky. */
const SKY_HEIGHT = 0.3;

/** A mipmap level of one face of a map, and its edge in texels. */
interface MapFace {
  readonly face: number;
  readonly lod: number;
  readonly size: number;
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
  /** Shares of water, rain and sunlit drops; as large as the distances, and as many levels. */
  private readonly effects: WebGLTexture;
  private readonly distanceFaceSize: number;
  private readonly refinement: Refinement;
  private current: { readonly tile: RefinementTile; readonly cursor: TileCursor } | null = null;
  private readonly framebuffer: WebGLFramebuffer | null;
  private readonly surface: DepthSurface;
  private surveyed: Surroundings | null = null;
  private isDisposed = false;

  constructor(
    private readonly gl: WebGL2RenderingContext,
    private readonly source: PanoramaSource,
  ) {
    const { stages } = source;
    this.refinement = new Refinement(stages);
    const finest = stages.at(-1)!.faceSize;
    this.distanceFaceSize = Math.min(DISTANCE_FACE_SIZE, finest);
    this.color = createCube(gl, {
      internalFormat: source.light.internalFormat,
      faceSize: finest,
      levels: 1 + Math.log2(finest),
      filters: { min: gl.LINEAR_MIPMAP_LINEAR, mag: gl.LINEAR },
    });
    const map = { faceSize: this.distanceFaceSize, levels: 1 + Math.log2(this.distanceFaceSize / stages[0]!.faceSize) };
    this.effects = createCube(gl, { ...map, internalFormat: gl.RGBA8, filters: { min: gl.LINEAR_MIPMAP_NEAREST, mag: gl.LINEAR } });
    this.distance = createCube(gl, {
      ...map,
      internalFormat: gl.R16F,
      // Coarse distances are smoothed, or the ground would lie in steps; the finest keep their outlines.
      filters: { min: gl.LINEAR_MIPMAP_NEAREST, mag: gl.NEAREST },
    });
    this.framebuffer = gl.createFramebuffer();
    this.surface = new DepthSurface(gl);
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

  /** Edge (px) of a face at its sharpest. */
  get faceSize(): number {
    return this.finestStage.faceSize;
  }

  /** Chooses the tile that the next rays belong to and tells their kind; null when `mostStages` are finished there. */
  aim(gaze: Vec3, mostStages?: number): RayKind | null {
    if (!this.current || this.current.cursor.isDone) {
      const tile = this.refinement.next(gaze, mostStages);
      this.current = tile && { tile, cursor: new TileCursor(tile.edge) };
    }
    return this.current && kindOf(this.current.tile);
  }

  /** Traces about this many rays of the tile that `aim` chose, at most until its end. Returns how many it traced. */
  trace(rays: number): number {
    if (!this.current) return 0;
    const { tile, cursor } = this.current;
    const region = cursor.next(rays);
    const { tracer, view } = this.source;
    tracer.trace(view, tile, region);
    if (cursor.isDone) tracer.collect(tile, (inputs) => this.finish(tile, inputs));
    return region.width * region.height;
  }

  /** Waits for traced tiles that are still on their way into the panorama. */
  settle(): Promise<void> {
    return this.source.tracer.settle();
  }

  /** Lets the shown sharpness follow what is finished. */
  fade(seconds: number): void {
    this.refinement.fade(seconds);
  }

  drawEye(view: EyeView): void {
    this.surface.draw(view, {
      program: this.source.programs.mesh,
      uniforms: { ...this.bindLight(), ...this.bindDistances(), ...this.bindEffects(), waterDropKm: this.surroundings.waterDropKm },
      cornerLods: (patch) => this.refinement.cornerLods(patch),
    });
  }

  /** Binds the finished distances (km), and returns the shader inputs that read them. */
  bindDistances(): UniformValues {
    bindTexture(this.gl, DISTANCE_UNIT, this.gl.TEXTURE_CUBE_MAP, this.distance);
    return { distanceTex: DISTANCE_UNIT, distanceLod: this.finishedDistanceLod };
  }

  private bindEffects(): UniformValues {
    bindTexture(this.gl, EFFECTS_UNIT, this.gl.TEXTURE_CUBE_MAP, this.effects);
    return { effectsTex: EFFECTS_UNIT };
  }

  /** Draws a finished face in its final colours, with a program made of `FINISH_FACE`. */
  drawFace(program: ShaderProgram, face: number, { framebuffer, viewport }: Pick<EyeView, "framebuffer" | "viewport">): void {
    const gl = this.gl;
    program.use({ ...this.bindLight(), face, faceResolution: [viewport.width, viewport.height] });
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.viewport(viewport.x, viewport.y, viewport.width, viewport.height);
    drawFullscreenTriangle(gl);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  /**
   * What the first stage tells about the place: its maps are small and never change. Reading them waits for the GPU, so
   * it happens only once.
   */
  get surroundings(): Surroundings {
    const lod = this.coarsestDistanceLod;
    this.surveyed ??= surveyPicture({
      faceSize: this.distanceFaceSize / 2 ** lod,
      distances: CUBE_FACES.flatMap((_, face) => this.readDistances(face, lod)),
      effects: CUBE_FACES.flatMap((_, face) => Array.from(this.readEffects(face, lod))),
    });
    return this.surveyed;
  }

  /** The distances (km) of a face, row by row; the finest ones unless another mipmap level is asked for. */
  readDistances(face: number, lod = 0): number[] {
    const size = this.distanceFaceSize / 2 ** lod;
    const pixels = new Float32Array(size * size * CHANNELS_READ);
    this.readFace(this.distance, { face, lod, size }, pixels);
    return Array.from({ length: size * size }, (_, pixel) => pixels[pixel * CHANNELS_READ]!);
  }

  /** The effects of a face as RGBA bytes, row by row; the finest ones unless another mipmap level is asked for. */
  readEffects(face: number, lod = 0): Uint8Array<ArrayBuffer> {
    const size = this.distanceFaceSize / 2 ** lod;
    const bytes = new Uint8Array(size * size * EFFECT_CHANNELS);
    this.readFace(this.effects, { face, lod, size }, bytes);
    return bytes;
  }

  private readFace(map: WebGLTexture, { face, lod, size }: MapFace, pixels: Float32Array | Uint8Array): void {
    const gl = this.gl;
    const target = gl.TEXTURE_CUBE_MAP_POSITIVE_X + face;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.framebuffer);
    for (const unused of [gl.COLOR_ATTACHMENT1, gl.COLOR_ATTACHMENT2]) gl.framebufferTexture2D(gl.FRAMEBUFFER, unused, target, null, 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, target, map, lod);
    gl.readPixels(0, 0, size, size, gl.RGBA, pixels instanceof Float32Array ? gl.FLOAT : gl.UNSIGNED_BYTE, pixels);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  dispose(): void {
    const gl = this.gl;
    this.isDisposed = true;
    gl.deleteTexture(this.color);
    gl.deleteTexture(this.distance);
    gl.deleteTexture(this.effects);
    gl.deleteFramebuffer(this.framebuffer);
    this.surface.dispose();
  }

  private get finestStage(): Stage {
    return this.refinement.stages.at(-1)!;
  }

  /** The sharpest distances that the whole sphere has. Changing them moves nothing for an eye at the centre. */
  private get finishedDistanceLod(): number {
    const { faceSize } = this.refinement.stages[Math.max(0, this.finishedStages - 1)]!;
    return Math.max(0, this.distanceLodOf(faceSize));
  }

  private get coarsestDistanceLod(): number {
    return this.distanceLodOf(this.refinement.stages[0]!.faceSize);
  }

  /** Below 0 for stages that are too fine to keep distances. */
  private distanceLodOf(faceSize: number): number {
    return Math.log2(this.distanceFaceSize / faceSize);
  }

  /** Binds the light and returns the inputs that turn it into final colours. */
  private bindLight(): UniformValues {
    bindTexture(this.gl, COLOR_UNIT, this.gl.TEXTURE_CUBE_MAP, this.color);
    const glowLod = Math.log2((NEAREST_GLOW_DEG * this.finestStage.faceSize) / FACE_DEG);
    return { ...this.source.view.frame.scene.grade, panoramaTex: COLOR_UNIT, glowLod };
  }

  /** Fills the levels below a finished one, which bloom and local contrast read. */
  private blurFrom(lod: number): void {
    const gl = this.gl;
    bindTexture(gl, COLOR_UNIT, gl.TEXTURE_CUBE_MAP, this.color);
    gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_BASE_LEVEL, lod);
    gl.generateMipmap(gl.TEXTURE_CUBE_MAP);
    gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_BASE_LEVEL, 0);
  }

  private finish(tile: RefinementTile, inputs: UniformValues): void {
    if (this.isDisposed) return;
    this.store(tile, inputs);
    const finishedBefore = this.finishedStages;
    this.refinement.complete(tile);
    if (this.finishedStages > finishedBefore) this.blurFrom(tile.stage.lod);
  }

  /**
   * Copies a finished tile into its level: sample n counts for 1/(n+1) of the average. Only the first sample gives
   * distances, because the average of a near and a far one is no place at all.
   */
  private store({ stage, face, edge, origin }: RefinementTile, inputs: UniformValues): void {
    const gl = this.gl;
    const distanceLod = this.distanceLodOf(stage.faceSize);
    const withEffects = distanceLod >= 0;
    const withDistance = withEffects && stage.sample === 0;
    const mapLod = Math.max(0, distanceLod);
    const target = gl.TEXTURE_CUBE_MAP_POSITIVE_X + face;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, target, this.color, stage.lod);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, target, withDistance ? this.distance : null, mapLod);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT2, target, withEffects ? this.effects : null, mapLod);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, withDistance ? gl.COLOR_ATTACHMENT1 : gl.NONE, withEffects ? gl.COLOR_ATTACHMENT2 : gl.NONE]);
    gl.viewport(0, 0, stage.faceSize, stage.faceSize);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(origin[0], origin[1], edge, edge);
    this.source.programs.store.use({ ...inputs, tileOrigin: origin, noiseBits: this.source.light.noiseBits });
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
