import { cloudShadowMapSize, ORBITAL_SKIP_BAKE_KM } from "../bakeLayout";
import type { DeviceClass } from "../capabilities";
import { CLOUD_SHADOW_STRIP_ROWS, needsCloudShadow } from "../cloudShadowMap";
import type { Frame } from "../frame";
import type { UniformValues } from "../gl";
import { showsTrees, TREE_GRID_SIZE, TREE_STRIP_ROWS, treeGridKey, treeGridOrigin } from "../treeGrid";
import { WAVE_CASCADES, WAVE_STRIP_ROWS, waveGrid, WaveSchedule, type WaveGrid } from "../wavePatch";
import type { BakePasses } from "./bakePasses";
import { horizontalStrips, type FullscreenPass, type PassInputs } from "./fullscreenPass";
import type { GpuDevice } from "./gpuDevice";
import { GpuTexture } from "./gpuTexture";
import type { ImageCopier } from "./imageCopier";

/** Environment of the frame being drawn: shared uniforms and the baked textures the patches read. */
export type PatchEnvironment = PassInputs;

interface StripDraw {
  readonly pass: FullscreenPass;
  readonly inputs: PassInputs;
  readonly view: GPUTextureView;
  readonly size: number;
  readonly stripRows: number;
}

function drawStrips(gpu: GpuDevice, { pass, inputs, view, size, stripRows }: StripDraw): void {
  for (const region of horizontalStrips(size, stripRows)) {
    gpu.submit((encoder) => pass.draw(encoder, inputs, { views: [view], region }));
  }
}

/** Breaking-wave cascades around the camera, drawn again only when they go out of date. */
export class GpuWavePatch {
  private readonly grid: WaveGrid;
  private readonly schedule: WaveSchedule;
  private readonly placeholder: GpuTexture;
  private cascades: GpuTexture | null = null;

  constructor(
    private readonly gpu: GpuDevice,
    private readonly pass: FullscreenPass,
    deviceClass: DeviceClass,
  ) {
    this.grid = waveGrid(deviceClass);
    this.schedule = new WaveSchedule(deviceClass);
    this.placeholder = this.createCascades(1);
  }

  prepare(frame: Frame, environment: PatchEnvironment, detail: number): PassInputs {
    const { centre, visible, layers } = this.schedule.next(frame, detail);
    const uniforms: UniformValues = { waveCentre: centre };
    if (!visible) {
      if (frame.camera.altitude >= ORBITAL_SKIP_BAKE_KM) this.release();
      return { uniforms, textures: { waveTex: this.cascades ?? this.placeholder } };
    }
    const { width, spacingKm } = this.grid;
    this.cascades ??= this.createCascades(width);
    for (let layer = 0; layer < layers; layer++) {
      drawStrips(this.gpu, {
        pass: this.pass,
        inputs: {
          uniforms: { ...environment.uniforms, ...uniforms, resolution: [width, width], waveSpacing: spacingKm[layer]! },
          textures: environment.textures,
        },
        view: this.cascades.levelView(0, layer),
        size: width,
        stripRows: WAVE_STRIP_ROWS,
      });
    }
    return { uniforms, textures: { waveTex: this.cascades } };
  }

  release(): void {
    this.cascades?.destroy();
    this.cascades = null;
    this.schedule.reset();
  }

  dispose(): void {
    this.release();
    this.placeholder.destroy();
  }

  private createCascades(width: number): GpuTexture {
    return new GpuTexture(this.gpu, {
      label: "Wave cascades",
      format: "rgba16float",
      width,
      height: width,
      layers: WAVE_CASCADES,
      shape: "2d-array",
    });
  }
}

/** The window of single trees around the camera. */
export class GpuTreeGrid {
  private readonly placeholder: GpuTexture;
  private window: GpuTexture | null = null;
  private drawnKey = "";

  constructor(
    private readonly gpu: GpuDevice,
    private readonly pass: FullscreenPass,
    private readonly copier: ImageCopier,
  ) {
    this.placeholder = this.createWindow(1);
  }

  prepare(frame: Frame, environment: PatchEnvironment, hasLandAboveWater: boolean): PassInputs {
    const { scene, camera } = frame;
    const treeOrigin = treeGridOrigin(camera.x, camera.z);
    const uniforms: UniformValues = { treeOrigin, fjordPreset: scene.terrain.fjordPreset ?? 0 };
    if (!showsTrees(frame, hasLandAboveWater)) {
      if (camera.altitude >= ORBITAL_SKIP_BAKE_KM || !hasLandAboveWater) this.release();
      return { uniforms, textures: { treeGridTex: this.placeholder } };
    }
    const window = (this.window ??= this.createWindow(TREE_GRID_SIZE));
    const key = treeGridKey(scene, treeOrigin, environment.uniforms);
    if (key !== this.drawnKey) {
      drawStrips(this.gpu, {
        pass: this.pass,
        inputs: { uniforms: { ...environment.uniforms, ...uniforms }, textures: environment.textures },
        view: window.levelView(0),
        size: TREE_GRID_SIZE,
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

  private createWindow(size: number): GpuTexture {
    return new GpuTexture(this.gpu, { label: "Tree window", format: "rgba32float", width: size, height: size, mipmaps: true });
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
        size,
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
