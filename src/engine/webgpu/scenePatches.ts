import { cloudShadowMapSize } from "../bakeLayout";
import type { DeviceClass } from "../capabilities";
import { CLOUD_SHADOW_STRIP_ROWS, needsCloudShadow } from "../cloudShadowMap";
import { showsPatch, type Frame, type Region } from "../frame";
import type { UniformValues } from "../gl";
import { seenRegion, type PlanView } from "../planView";
import { PLANT_GRID_COLUMNS, PLANT_GRID_ROWS, showsTrees, TREE_STRIP_ROWS, treeGridKey, treeGridOrigin } from "../treeGrid";
import { WAVE_CASCADES, WAVE_STRIP_ROWS, waveGrid, waveMarginKm, WaveSchedule, type WaveGrid } from "../wavePatch";
import type { BakePasses } from "./bakePasses";
import { horizontalStrips, wholeOf, type FullscreenPass, type PassInputs } from "./fullscreenPass";
import type { GpuDevice } from "./gpuDevice";
import { GpuTexture } from "./gpuTexture";
import type { ImageCopier } from "./imageCopier";

/** Environment of the frame being drawn: shared uniforms and the baked textures the patches read. */
export type PatchEnvironment = PassInputs;

interface StripDraw {
  readonly pass: FullscreenPass;
  readonly inputs: PassInputs;
  readonly view: GPUTextureView;
  readonly area: Region;
  readonly stripRows: number;
}

function drawStrips(gpu: GpuDevice, { pass, inputs, view, area, stripRows }: StripDraw): void {
  for (const region of horizontalStrips(area, stripRows)) {
    gpu.submit((encoder) => pass.draw(encoder, inputs, { views: [view], region }));
  }
}

interface LayerDraw {
  readonly pass: FullscreenPass;
  readonly target: GpuTexture;
  readonly inputs: PassInputs;
  readonly layers: number;
  readonly view: PlanView | null;
}

/** Breaking-wave cascades around the camera, drawn again only where they are seen and out of date. */
export class GpuWavePatch {
  private readonly grid: WaveGrid;
  private readonly schedule: WaveSchedule;
  private readonly marginKm: number;
  private readonly placeholder: GpuTexture;
  /** The cascades, and the map of the shore that their waves run over. */
  private textures: { readonly waves: GpuTexture; readonly shore: GpuTexture } | null = null;

  constructor(
    private readonly gpu: GpuDevice,
    private readonly passes: Pick<BakePasses, "waves" | "shore">,
    deviceClass: DeviceClass,
  ) {
    this.grid = waveGrid(deviceClass);
    this.schedule = new WaveSchedule(deviceClass);
    this.marginKm = waveMarginKm(deviceClass);
    this.placeholder = this.createLayers("Wave placeholder", 1);
  }

  prepare(frame: Frame, environment: PatchEnvironment, sight: { readonly detail: number; readonly view: PlanView | null }): PassInputs {
    const { centre, visible, layers, shoreLayers, view } = this.schedule.next(frame, sight.detail, sight.view);
    const uniforms: UniformValues = { waveCentre: centre };
    if (!visible) {
      if (!showsPatch(frame)) this.release();
      return { uniforms, textures: { waveTex: this.textures?.waves ?? this.placeholder } };
    }
    const { width } = this.grid;
    const { waves, shore } = (this.textures ??= { waves: this.createLayers("Wave cascades", width), shore: this.createLayers("Shore map", width) });
    const inputs = { uniforms: { ...environment.uniforms, ...uniforms }, textures: environment.textures };
    this.drawLayers({ pass: this.passes.shore, target: shore, inputs, layers: shoreLayers, view: null });
    const onShore = { ...inputs, textures: { ...inputs.textures, shoreTex: shore } };
    this.drawLayers({ pass: this.passes.waves, target: waves, inputs: onShore, layers, view });
    return { uniforms, textures: { waveTex: waves } };
  }

  private drawLayers({ pass, target, inputs, layers, view }: LayerDraw): void {
    const { width, spacingKm } = this.grid;
    for (let layer = 0; layer < layers; layer++) {
      const waveSpacing = spacingKm[layer]!;
      drawStrips(this.gpu, {
        pass,
        inputs: { ...inputs, uniforms: { ...inputs.uniforms, resolution: [width, width], waveSpacing, waveLayer: layer } },
        view: target.levelView(0, layer),
        area: seenRegion(view, { texels: width, spacingKm: waveSpacing, marginKm: this.marginKm }),
        stripRows: WAVE_STRIP_ROWS,
      });
    }
  }

  release(): void {
    this.textures?.waves.destroy();
    this.textures?.shore.destroy();
    this.textures = null;
    this.schedule.reset();
  }

  dispose(): void {
    this.release();
    this.placeholder.destroy();
  }

  private createLayers(label: string, width: number): GpuTexture {
    return new GpuTexture(this.gpu, { label, format: "rgba16float", width, height: width, layers: WAVE_CASCADES, shape: "2d-array" });
  }
}

/** The windows of single trees, shrubs and tufts around the camera. */
export class GpuTreeGrid {
  private readonly placeholder: GpuTexture;
  private window: GpuTexture | null = null;
  private drawnKey = "";

  constructor(
    private readonly gpu: GpuDevice,
    private readonly pass: FullscreenPass,
    private readonly copier: ImageCopier,
  ) {
    this.placeholder = this.createWindow(1, 1);
  }

  prepare(frame: Frame, environment: PatchEnvironment, hasLandAboveWater: boolean): PassInputs {
    const { scene, camera } = frame;
    const treeOrigin = treeGridOrigin(camera.x, camera.z);
    const uniforms: UniformValues = { treeOrigin, fjordPreset: scene.terrain.fjordPreset ?? 0 };
    if (!showsTrees(frame, hasLandAboveWater)) {
      if (!showsPatch(frame) || !hasLandAboveWater) this.release();
      return { uniforms, textures: { treeGridTex: this.placeholder } };
    }
    const window = (this.window ??= this.createWindow(PLANT_GRID_COLUMNS, PLANT_GRID_ROWS));
    const key = treeGridKey(scene, treeOrigin, environment.uniforms);
    if (key !== this.drawnKey) {
      drawStrips(this.gpu, {
        pass: this.pass,
        inputs: { uniforms: { ...environment.uniforms, ...uniforms }, textures: environment.textures },
        view: window.levelView(0),
        area: { x: 0, y: 0, width: PLANT_GRID_COLUMNS, height: PLANT_GRID_ROWS },
        stripRows: TREE_STRIP_ROWS,
      });
      // A filtered height of zero excludes the entire neighbourhood.
      this.gpu.submit((encoder) => this.copier.buildMipmaps(encoder, window));
      this.drawnKey = key;
    }
    return { uniforms, textures: { treeGridTex: window } };
  }

  release(): void {
    this.window?.destroy();
    this.window = null;
    this.drawnKey = "";
  }

  dispose(): void {
    this.release();
    this.placeholder.destroy();
  }

  private createWindow(width: number, height: number): GpuTexture {
    return new GpuTexture(this.gpu, { label: "Tree window", format: "rgba32float", width, height, mipmaps: true });
  }
}

/** One cloud light field for every camera ray, reflection and export tile. */
export class GpuCloudShadow {
  private readonly map: GpuTexture;
  private drawnFor?: Frame;

  constructor(
    private readonly gpu: GpuDevice,
    private readonly pass: BakePasses["cloudShadow"],
    deviceClass: DeviceClass,
  ) {
    const size = cloudShadowMapSize(deviceClass);
    this.map = new GpuTexture(gpu, { label: "Cloud shadow", format: "rg8unorm", width: size, height: size });
  }

  prepare(frame: Frame, environment: PatchEnvironment): PassInputs {
    if (needsCloudShadow(frame, this.drawnFor)) {
      const size = this.map.width;
      drawStrips(this.gpu, {
        pass: this.pass,
        inputs: { uniforms: { ...environment.uniforms, resolution: [size, size], cameraAltitudeKm: 0 }, textures: environment.textures },
        view: this.map.levelView(0),
        area: wholeOf(size),
        stripRows: CLOUD_SHADOW_STRIP_ROWS,
      });
      this.drawnFor = frame;
    }
    return { uniforms: {}, textures: { cloudShadowTex: this.map } };
  }

  dispose(): void {
    this.map.destroy();
  }
}
