import type { DeviceClass } from "../capabilities";
import type { CrownModel, Vec3 } from "../catalog";
import type { Frame } from "../frame";
import { cameraUniforms, sampleSequenceUniforms, subpixelOffset } from "../frameUniforms";
import { createMeshProgram, createProgram, type ShaderProgram, type UniformValues } from "../gl";
import type { AccumulateOptions, ImageTarget, VrRendering } from "../landscapeRenderer";
import type { ResolvedScene } from "../settings";
import { panoramaShader } from "../shaders/trace";
import { DEPTH_MESH_FRAGMENT, DEPTH_MESH_VERTEX, MERGE_TILE, STORE_TILE } from "../shaders/vr";
import { CUBE_FACES } from "./cubeFaces";
import { Panorama, rowsOf, type PanoramaPrograms } from "./panorama";
import { PANORAMA_LEVELS, type PanoramaLevel } from "./panoramaLevels";
import type { TraceStep } from "./panoramaPlan";
import { TraceTile } from "./traceTile";

/** What the panorama needs from the renderer that owns the terrain, the weather and their textures. */
export interface SceneTracer {
  readonly deviceClass: DeviceClass;
  isReady(scene: ResolvedScene): boolean;
  eye(frame: Frame): Vec3;
  /** Binds the scene's textures and returns the inputs that do not depend on where a ray points. */
  sceneUniforms(target: ImageTarget, frame: Frame, options: AccumulateOptions): UniformValues;
}

/** Half of a cube face spans 45 degrees. */
const FACE_TAN_HALF_FOV = 1;

/** Traces the surroundings of a point for VR, with programs that are built only when VR is asked for. */
export class PanoramaRenderer implements VrRendering {
  private readonly tracePrograms = new Map<CrownModel, ShaderProgram>();
  private smallPrograms: PanoramaPrograms | null = null;
  private traceTile: TraceTile | null = null;

  constructor(
    readonly gl: WebGL2RenderingContext,
    private readonly tracer: SceneTracer,
  ) {}

  get levelCount(): number {
    return PANORAMA_LEVELS[this.tracer.deviceClass].length;
  }

  isReady(scene: ResolvedScene): boolean {
    if (!this.tracer.isReady(scene)) return false;
    const programs = [this.traceProgram(scene.crowns), ...Object.values(this.programs)];
    return programs.map((program) => program.isReady()).every(Boolean);
  }

  createPanorama(frame: Frame): Panorama {
    const eye = this.tracer.eye(frame);
    return new Panorama(this.gl, {
      frame,
      levels: PANORAMA_LEVELS[this.tracer.deviceClass],
      colorFormat: this.gl.getExtension("EXT_color_buffer_float") ? this.gl.R11F_G11F_B10F : this.gl.RGBA16F,
      programs: this.programs,
      tile: this.tile,
      trace: (step, level) => this.trace({ frame, eye, level }, step),
    });
  }

  dispose(): void {
    for (const program of [...this.tracePrograms.values(), ...Object.values(this.smallPrograms ?? {})]) program.dispose();
    this.traceTile?.dispose();
    this.tracePrograms.clear();
    this.smallPrograms = null;
    this.traceTile = null;
  }

  private trace(
    { frame, eye, level }: { readonly frame: Frame; readonly eye: Vec3; readonly level: PanoramaLevel },
    step: TraceStep,
  ): void {
    const { faceSize, quality, waterDetail } = level;
    const { face, sample, tileOrigin } = step;
    const image: ImageTarget = { width: faceSize, height: faceSize, samples: sample };
    const uniforms = {
      ...this.tracer.sceneUniforms(image, frame, { quality, waterDetail, tileOrigin }),
      ...cameraUniforms({ eye, ...CUBE_FACES[face]!, tanHalfFov: FACE_TAN_HALF_FOV }, frame.camera.altitude),
      ...sampleSequenceUniforms(sample * CUBE_FACES.length + face),
      // Every face shifts by the same share of a pixel, so that they still meet.
      subpixel: subpixelOffset(sample),
    };
    this.tile.trace(this.traceProgram(frame.scene.crowns), uniforms, rowsOf(step));
  }

  private get tile(): TraceTile {
    return (this.traceTile ??= new TraceTile(this.gl));
  }

  private traceProgram(crowns: CrownModel): ShaderProgram {
    const built = this.tracePrograms.get(crowns);
    if (built) return built;
    const program = createProgram(this.gl, panoramaShader(crowns), "VR panorama");
    this.tracePrograms.set(crowns, program);
    return program;
  }

  private get programs(): PanoramaPrograms {
    return (this.smallPrograms ??= {
      merge: createProgram(this.gl, MERGE_TILE, "VR merge"),
      store: createProgram(this.gl, STORE_TILE, "VR store"),
      mesh: createMeshProgram(this.gl, { vertex: DEPTH_MESH_VERTEX, fragment: DEPTH_MESH_FRAGMENT }, "VR eye"),
    });
  }
}
