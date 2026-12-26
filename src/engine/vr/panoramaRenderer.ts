import type { DeviceClass } from "../capabilities";
import type { Frame } from "../frame";
import { createMeshProgram, createProgram } from "../gl";
import type { GpuFences, VrRendering } from "../landscapeRenderer";
import { FINISH_FACE, LIVE_MESH_FRAGMENT, LIVE_MESH_VERTEX, STORE_TILE } from "../shaders/vr";
import { QUICK_DETAIL } from "./bakeDetail";
import { fullFloatLight, halfFloatLight, smallLight, type LightFormat } from "./lightFormat";
import { Panorama, type PanoramaPrograms } from "./panorama";
import { bakePanorama, type BakeOptions } from "./panoramaBaker";
import { PanoramaPainter } from "./panoramaPainter";
import { bakingStages, stagesFor, type Stage } from "./refinement";
import type { TileTracer } from "./tileTracer";
import type { VrPicture } from "./vrPicture";

export interface PanoramaTracing {
  readonly deviceClass: DeviceClass;
  readonly tracer: TileTracer;
  /** Of the GPU queue that traces. */
  readonly fences: GpuFences;
}

/** Makes the surroundings of a point for VR: a tracer sends the rays, and this context keeps and shows their light. */
export class PanoramaRenderer implements VrRendering {
  private smallPrograms: PanoramaPrograms | null = null;

  constructor(
    readonly gl: WebGL2RenderingContext,
    private readonly tracing: PanoramaTracing,
  ) {}

  isReady(frame: Frame): boolean {
    return this.tracing.tracer.isReady(frame) && Object.values(this.programs).every((program) => program.isReady());
  }

  paint(frame: Frame, mostStages: number): VrPicture {
    const stages = stagesFor(this.tracing.deviceClass, mostStages);
    return new PanoramaPainter(this.tracing.fences, this.createPanorama({ frame, stages, light: smallLight(this.gl) ?? halfFloatLight(this.gl) }));
  }

  /** Traces this view in full quality into a file for `BakedPicture`. */
  async bake(frame: Frame, options: BakeOptions = {}): Promise<Blob> {
    const { gl } = this;
    const { deviceClass, fences } = this.tracing;
    const { samples, keepsFullFloats } = options.detail ?? QUICK_DETAIL;
    const stages = bakingStages(deviceClass, samples);
    const light = (keepsFullFloats ? fullFloatLight(gl) : null) ?? halfFloatLight(gl);
    const panorama = this.createPanorama({ frame, stages, light });
    const faceProgram = createProgram(gl, FINISH_FACE, "VR face");
    try {
      return await bakePanorama({ gl, fences, deviceClass, stages, panorama, faceProgram }, options);
    } finally {
      faceProgram.dispose();
      panorama.dispose();
    }
  }

  private createPanorama({ frame, ...picture }: { readonly frame: Frame; readonly stages: readonly Stage[]; readonly light: LightFormat }): Panorama {
    const { tracer } = this.tracing;
    return new Panorama(this.gl, { ...picture, view: { frame, eye: tracer.eye(frame) }, programs: this.programs, tracer });
  }

  dispose(): void {
    for (const program of Object.values(this.smallPrograms ?? {})) program.dispose();
    this.smallPrograms = null;
    this.tracing.tracer.dispose();
  }

  private get programs(): PanoramaPrograms {
    return (this.smallPrograms ??= {
      store: createProgram(this.gl, STORE_TILE, "VR store"),
      mesh: createMeshProgram(this.gl, { vertex: LIVE_MESH_VERTEX, fragment: LIVE_MESH_FRAGMENT }, "VR eye"),
    });
  }
}
