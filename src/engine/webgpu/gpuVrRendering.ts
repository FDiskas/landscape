import type { DeviceClass } from "../capabilities";
import type { Frame } from "../frame";
import type { GpuFences, VrRendering } from "../landscapeRenderer";
import type { BakeOptions } from "../vr/panoramaBaker";
import { PanoramaRenderer } from "../vr/panoramaRenderer";
import { vrContext } from "../vr/vrContext";
import type { VrPicture } from "../vr/vrPicture";
import type { GpuDevice } from "./gpuDevice";
import { GpuTileTracer, type GpuScene } from "./gpuTileTracer";

export interface GpuVrSource {
  readonly gpu: GpuDevice;
  readonly deviceClass: DeviceClass;
  readonly scene: GpuScene;
  readonly fences: GpuFences;
}

/** VR for a page that draws with WebGPU. The headset's WebGL context opens only when somebody asks for VR. */
export class GpuVrRendering implements VrRendering {
  private current: PanoramaRenderer | null = null;

  constructor(private readonly source: GpuVrSource) {}

  get gl(): WebGL2RenderingContext {
    return this.renderer.gl;
  }

  isReady(frame: Frame): boolean {
    return this.renderer.isReady(frame);
  }

  paint(frame: Frame, mostStages: number): VrPicture {
    return this.renderer.paint(frame, mostStages);
  }

  bake(frame: Frame, options?: BakeOptions): Promise<Blob> {
    return this.renderer.bake(frame, options);
  }

  dispose(): void {
    this.current?.dispose();
    this.current = null;
  }

  private get renderer(): PanoramaRenderer {
    const gl = vrContext();
    if (this.current?.gl === gl) return this.current;
    this.dispose();
    const { gpu, deviceClass, scene, fences } = this.source;
    this.current = new PanoramaRenderer(gl, { deviceClass, fences, tracer: new GpuTileTracer(gpu, gl, scene) });
    return this.current;
  }
}
