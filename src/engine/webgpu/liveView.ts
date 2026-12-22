import type { CameraBasis } from "../camera";
import type { Frame } from "../frame";
import { HANDOVER, HANDOVER_SAMPLES, TEMPORAL } from "../shaders/temporal";
import { FullscreenPass } from "./fullscreenPass";
import type { GpuDevice } from "./gpuDevice";
import type { GpuImageTarget, SampleAverage } from "./gpuImageTarget";
import { GpuTexture } from "./gpuTexture";

const LIGHT_FORMAT: GPUTextureFormat = "rgba16float";
const TRACK_FORMAT: GPUTextureFormat = "rg16float";
/** Pictures larger than this are rebuilt at this size and scaled up: more pixels no longer show in motion. */
const MAX_PIXELS = 3_700_000;
/** Longest pause (ms) after which the picture of the moving view still belongs to the one that follows. */
const LONGEST_GAP_MS = 1_500;

interface Picture {
  readonly light: GpuTexture;
  readonly track: GpuTexture;
}

/** What must stay the same for the earlier picture to show the same place. */
function placeOf({ scene, camera }: Frame): string {
  return `${scene.terrainKey}|${camera.lat}|${camera.lon}`;
}

function cameraOf(basis: CameraBasis): string {
  return [...basis.eye, ...basis.forward, basis.tanHalfFov].join();
}

/** The picture of a moving view, rebuilt every frame from new camera rays and the picture before it. */
export class LiveView {
  private readonly temporal: FullscreenPass;
  private readonly handover: FullscreenPass;
  private pictures: readonly [Picture, Picture] | null = null;
  private mixed: GpuTexture | null = null;
  private frames = 0;
  private place = "";
  private basis: CameraBasis | null = null;
  private drawnAt = 0;
  private frame: Frame | null = null;

  constructor(private readonly gpu: GpuDevice) {
    this.temporal = new FullscreenPass(gpu, { label: "Temporal reconstruction", glsl: TEMPORAL, formats: [LIGHT_FORMAT, TRACK_FORMAT] });
    this.handover = new FullscreenPass(gpu, { label: "Handover to still", glsl: HANDOVER, formats: [LIGHT_FORMAT] });
  }

  get isReady(): boolean {
    return this.temporal.isReady && this.handover.isReady;
  }

  /** Number of the frame being drawn, which picks where its rays pass through the pixels. */
  get frameNumber(): number {
    return this.frames;
  }

  /** Adds the rays just traced and returns the rebuilt picture. */
  advance(
    encoder: GPUCommandEncoder,
    frame: Frame,
    view: { readonly traced: SampleAverage; readonly basis: CameraBasis; readonly subpixel: readonly [number, number]; readonly canvas: HTMLCanvasElement },
  ): GpuTexture {
    const { traced, basis, canvas } = view;
    const [next, past] = this.picturesFor(canvas);
    const place = placeOf(frame);
    const follows = this.basis !== null && place === this.place && performance.now() - this.drawnAt < LONGEST_GAP_MS;
    const before = this.basis ?? basis;
    this.temporal.draw(
      encoder,
      {
        uniforms: {
          resolution: [next.light.width, next.light.height],
          subpixel: view.subpixel,
          eye: basis.eye,
          camForward: basis.forward,
          camRight: basis.right,
          camUp: basis.up,
          tanHalfFov: basis.tanHalfFov,
          pastEye: before.eye,
          pastForward: before.forward,
          pastRight: before.right,
          pastUp: before.up,
          pastTanHalfFov: before.tanHalfFov,
          hasPast: follows ? 1 : 0,
          isFrozen: this.shows(frame, basis) ? 1 : 0,
        },
        textures: { traced: traced.light, tracedStats: traced.stats, past: past.light, pastTrack: past.track },
      },
      { views: [next.light.levelView(0), next.track.levelView(0)] },
    );
    this.basis = basis;
    this.place = place;
    this.frame = frame;
    this.drawnAt = performance.now();
    this.frames += 1;
    return next.light;
  }

  /** The picture to show while a still average has few samples: part moving view, part average. */
  handOver(encoder: GPUCommandEncoder, still: GpuImageTarget, view: { readonly frame: Frame; readonly basis: CameraBasis }): GpuTexture | null {
    if (!this.pictures || !this.shows(view.frame, view.basis) || still.samples >= HANDOVER_SAMPLES) return null;
    const moving = this.pictures[((this.frames + 1) % 2) as 0 | 1].light;
    const { width, height } = moving;
    this.mixed ??= new GpuTexture(this.gpu, { label: "Handover", format: LIGHT_FORMAT, width, height });
    this.handover.draw(
      encoder,
      {
        uniforms: { resolution: [width, height], share: still.samples / HANDOVER_SAMPLES },
        textures: { still: still.latest.light, moving },
      },
      { views: [this.mixed.levelView(0)] },
    );
    return this.mixed;
  }

  /** Forgets the earlier frames, for example because the scene has changed. */
  release(): void {
    for (const texture of [...(this.pictures?.flatMap(({ light, track }) => [light, track]) ?? []), this.mixed]) texture?.destroy();
    this.pictures = null;
    this.mixed = null;
    this.basis = null;
  }

  /** Whether the picture already is of this frame: the same scene at the same time from the same camera. */
  private shows({ scene, time }: Frame, basis: CameraBasis): boolean {
    return this.frame?.scene === scene && this.frame.time === time && this.basis !== null && cameraOf(this.basis) === cameraOf(basis);
  }

  private picturesFor(canvas: HTMLCanvasElement): readonly [Picture, Picture] {
    const scale = Math.min(1, Math.sqrt(MAX_PIXELS / (canvas.width * canvas.height)));
    const width = Math.max(1, Math.round(canvas.width * scale));
    const height = Math.max(1, Math.round(canvas.height * scale));
    if (this.pictures?.[0].light.width !== width || this.pictures[0].light.height !== height) {
      this.release();
      const picture = (): Picture => ({
        light: new GpuTexture(this.gpu, { label: "Moving view", format: LIGHT_FORMAT, width, height }),
        track: new GpuTexture(this.gpu, { label: "Moving view track", format: TRACK_FORMAT, width, height }),
      });
      this.pictures = [picture(), picture()];
    }
    const [even, odd] = this.pictures!;
    return this.frames % 2 === 0 ? [even, odd] : [odd, even];
  }
}
