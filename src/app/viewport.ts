import { ORBITAL_SKIP_BAKE_KM } from "../engine/bakeLayout";
import {
  clampAltitude,
  clampPitch,
  DEG,
  fovForAspect,
  type CameraState,
} from "../engine/camera";
import {
  BOOST_SPEED_SCALE,
  MAX_SPEED_ALTITUDE_KM,
  normalizeCursorOffset,
  ORBITAL_RECENTER_ALTITUDE_KM,
  recenterCameraOnEarth,
  stepCameraFlight,
  type CursorOffset,
  type FlightControls,
} from "../engine/cameraFlight";
import {
  DEVICE_PROFILES,
  GpuCapabilityError,
  REDUCED_PRECISION_NOTICE,
  type DeviceClass,
  type GpuCapabilities,
  isHeadsetBrowser,
} from "../engine/capabilities";
import {
  sampleEarthLocation,
  seedToEarthLocation,
  type EarthDem,
  type EarthLocation,
} from "../engine/earthDem";
import { GpuAllocationError, GpuContextLostError } from "../engine/gl";
import { QUALITY, type Frame, type Quality, type Region } from "../engine/frame";
import {
  loadSavedPreviewTier,
  QualityGovernor,
  savePreviewTier,
  type PreviewTierChoice,
  type QualitySnapshot,
  type TierBudget,
} from "../engine/qualityTier";
import type { GpuFence, ImageTarget, LandscapeRenderer, StreamingSupport, VrRendering } from "../engine/landscapeRenderer";
import { WebGlRenderer } from "../engine/webglRenderer";
import { refineScenicCameraOnTerrain } from "../engine/scenicFrame";
import { areSettingsEqual, isGradeOnlyChange, resolveScene, type ResolvedScene, type SceneSettings } from "../engine/settings";
import type { ViewState } from "./urlState";
import type { PaceReport } from "../engine/vr/comfortPacer";
import { BatchSize } from "../engine/vr/batchSize";
import type { Panorama } from "../engine/vr/panorama";
import type { PanoramaSize } from "../engine/vr/panoramaPlan";
import { outlookFor, type Outlook } from "../engine/vr/roomAnchor";
import { VrSafety } from "./vrSafety";
import { runVrSession } from "./vrSession";
import { secondsLeft, VrStatusStore } from "./vrStatus";
import type { BirdView } from "./birds";
import {
  encodeCanvasJpeg,
  encodeJpeg,
  meanBrightness,
  sampleBufferBrightness,
  type RenderedStill,
} from "./exportImage";
import { GpuPacer, LiveResolution, StripSize } from "./gpuPacer";
import { isShortcutBlocked } from "./inputGuards";

export type InteractionMode = "look" | "sun";

export interface SunAngles {
  readonly bearing: number;
  readonly elevation: number;
}

export interface ViewportListener {
  onBaking(active: boolean): void;
  onSunDrag(angles: SunAngles): void;
  onCameraChange(camera: CameraState): void;
  onConverge(samples: number, total: number): void;
  onQualityChange(snapshot: QualitySnapshot): void;
  /** Called when context recovery needs the host to remount a fresh canvas or show a still fallback. */
  onContextRecoveryNeeded?(problem: Error | null): void;
  /** The renderer cannot draw, for example because a shader failed to build or the WebGL context was lost. */
  onError(message: string | null, fatal?: boolean): void;
}

export interface StillRequest {
  readonly settings: SceneSettings;
  readonly camera: CameraState;
  readonly width: number;
  readonly height: number;
  readonly samples: number;
  readonly aspect?: number;
  readonly onProgress?: (fraction: number) => void;
  readonly signal?: AbortSignal;
  /** Draws over the finished image, for example the birds, in that image's view. */
  readonly decorate?: (context: OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D, view: BirdView) => void;
}

const SETTLE_MS = 180;
/** Pixel threshold above which still renders use the bounded-memory tiled pipeline. */
const TILED_EXPORT_MIN_PIXELS = 640 * 360;
const EXPORT_TILE_PAD = 2;
const DESKTOP_GUIDE_MAX_EDGE = 960;
const MOBILE_GUIDE_MAX_EDGE = 640;
const GUIDE_MAX_SAMPLES = 6;
const TRIAL_TILE_EDGE = 256;
/** A still the GPU or 2D canvas cannot hold is retried at this share of each side, down to the smallest long edge. */
const STILL_SHRINK = 0.85;
const STILL_SMALLEST_EDGE = 640;
const TARGET_BATCH_MS = 42;
const SLOW_BATCH_MS = 75;
const DESKTOP_MAX_SAMPLE_BATCH = 8;
const MOBILE_MAX_SAMPLE_BATCH = 3;
const THUMBNAIL_IDLE_GAP_MS = 40;
const CONTEXT_RESTORE_FALLBACK_MS = 2_500;
const STAR_MAP_ACTIVE_ALTITUDE_KM = 8;
const STAR_MAP_MIN_STRENGTH = 0.001;
const SUN_DRAG_BEARING = 0.25;
const SUN_DRAG_ELEVATION = 0.15;
const SUN_ELEVATION_RANGE = [-8, 75] as const;
const WHEEL_LINE_PX = 16;
const WHEEL_PAGE_PX = 400;
const WHEEL_MIN_PX = 1.5;
const WHEEL_MAX_PX = 120;
const STEER_KEYS = new Set(["KeyW", "KeyA", "KeyS", "KeyD"]);
const MOVE_KEYS = new Set([...STEER_KEYS, "KeyQ", "KeyE", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]);

function normalizeWheelPixels(event: WheelEvent): number {
  const scale = event.deltaMode === 1 ? WHEEL_LINE_PX : event.deltaMode === 2 ? WHEEL_PAGE_PX : 1;
  return Math.max(-WHEEL_MAX_PX, Math.min(WHEEL_MAX_PX, event.deltaY * scale));
}

const FENCE_POLL_MS = 2;
/** An image edge too short for the extra star detail: a cube face has fewer pixels than the standard map. */
const STANDARD_STAR_MAP = 0;

const nextFrame = () => new Promise<number>((resolve) => requestAnimationFrame(resolve));

/** Settles with the promise, or rejects as soon as the signal aborts. */
function untilAborted<T>(promise: Promise<T>, signal: AbortSignal): Promise<T> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) reject(signal.reason);
    signal.addEventListener("abort", () => reject(signal.reason), { once: true });
    promise.then(resolve, reject);
  });
}

async function yieldToMain(delayMs = 0): Promise<void> {
  if (delayMs > 0) {
    await new Promise<void>((resolve) => setTimeout(resolve, delayMs));
    return;
  }
  const maybeScheduler = (globalThis as { scheduler?: { yield?: () => Promise<void> } }).scheduler;
  if (maybeScheduler?.yield) {
    await maybeScheduler.yield();
    return;
  }
  await new Promise<void>((resolve) => setTimeout(resolve, 0));
}

/** Why preparing a view for VR ended. */
export type VrPreparation = "ready" | "cancelled" | "view-changed" | "graphics-lost";

/** What one stay in VR was like, for the person to read afterwards. */
export interface VrVisit {
  readonly pace: PaceReport;
  readonly picture: PanoramaSize | null;
  /** Time until VR could open. */
  readonly preparationSeconds: number;
}

interface PreparedVr {
  readonly panorama: Panorama;
  readonly outlook: Outlook;
  readonly preparationSeconds: number;
}

/** No still of a useful size fits in the device's graphics memory. */
export class StillMemoryError extends Error {
  constructor(cause: Error) {
    super(
      "This device ran out of graphics memory while preparing the picture, even at a small size. " +
        "Close other tabs and apps, then try Draft quality at \u201cThis screen\u201d. " +
        `(Technical detail: ${cause.message})`,
    );
    this.name = "StillMemoryError";
  }
}

/** Whether this device can render a still, found before the person presses Render. */
export type StillSupport =
  | { readonly available: true; readonly precisionNotice: string | null }
  | { readonly available: false; readonly reason: string };

function exportTiles(width: number, height: number, edge: number): Region[] {
  const tiles: Region[] = [];
  for (let y = 0; y < height; y += edge) {
    for (let x = 0; x < width; x += edge) {
      tiles.push({ x, y, width: Math.min(edge, width - x), height: Math.min(edge, height - y) });
    }
  }
  return tiles;
}

function guideDimensions(width: number, height: number, maxEdge: number): { readonly width: number; readonly height: number } {
  const scale = Math.min(1, maxEdge / Math.max(width, height));
  return {
    width: Math.max(16, Math.round(width * scale)),
    height: Math.max(16, Math.round(height * scale)),
  };
}

function createOutputCanvas(
  width: number,
  height: number,
): {
  readonly canvas: OffscreenCanvas | HTMLCanvasElement;
  readonly context: OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D;
} {
  if (typeof OffscreenCanvas !== "undefined") {
    const canvas = new OffscreenCanvas(width, height);
    const context = canvas.getContext("2d");
    if (context) return { canvas, context };
  }
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Cannot allocate 2D canvas for wallpaper export.");
  return { canvas, context };
}

/** The image with something drawn over it. */
function decorated(
  image: ImageData,
  draw: (context: OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D) => void,
): ImageData {
  const { context } = createOutputCanvas(image.width, image.height);
  context.putImageData(image, 0, 0);
  draw(context);
  return context.getImageData(0, 0, image.width, image.height);
}

function isControlInputTarget(target: EventTarget | null, code?: string): boolean {
  return isShortcutBlocked(target, code);
}

function resolveEarthLocation(dem: EarthDem, settings: SceneSettings, camera: CameraState): EarthLocation {
  if (camera.lat !== undefined && camera.lon !== undefined) {
    return sampleEarthLocation(dem, camera.lat, camera.lon);
  }
  return seedToEarthLocation(dem, settings.seed);
}

export interface ViewportHost {
  readonly canvas: HTMLCanvasElement;
  readonly earthDem: EarthDem;
  readonly renderer: LandscapeRenderer;
}

/**
 * Connects the renderer to a canvas: adaptive preview tiers, input-first camera
 * control, GPU-fence-paced refinement, hidden-tab pausing, context-loss recovery,
 * and bounded-memory tiled still renders.
 */
export class ViewportController {
  private renderer: LandscapeRenderer;
  private readonly canvas: HTMLCanvasElement;
  private readonly earthDem: EarthDem;
  private readonly quality: QualityGovernor;
  private settings: SceneSettings;
  private scene: ResolvedScene;
  private cameraState: CameraState;
  private mode: InteractionMode = "look";
  private target: ImageTarget | null = null;
  private targetKey = "";
  private lastInteraction = 0;
  private lastTick = 0;
  private drag: { pointerId: number; x: number; y: number; bearing: number; elevation: number; moved: boolean } | null = null;
  private readonly pointers = new Map<number, { x: number; y: number }>();
  private pinchDistance: number | null = null;
  private contextLost = false;
  private contextRestoreTimer: ReturnType<typeof setTimeout> | null = null;
  private pointerClient: { x: number; y: number } | null = null;
  private canvasRect: { left: number; top: number; width: number; height: number } | null = null;
  private readonly keys = new Set<string>();
  private boost = false;
  private busy = false;
  private stillRequests = 0;
  readonly vrStatus = new VrStatusStore();
  readonly vrSafety = new VrSafety(() => localStorage);
  private vrJob: AbortController | null = null;
  /** The view that is or was prepared for VR. */
  private vrFrame: Frame | null = null;
  private preparedVr: PreparedVr | null = null;
  /** From the click that opens VR until the person is back; the page's own view waits. */
  private vrActive = false;
  private traceVersion = 0;
  private cameraVersion = 0;
  private gradeDirty = false;
  private liveTerrainStale = false;
  private cachedSurfaceElevationKm = 0;
  private activeFrame?: Frame;
  private activeSettings?: SceneSettings;
  private baking = false;
  private recenterElevation?: number;
  private disposed = false;
  private earthCache: { key: string; location: EarthLocation } | null = null;
  private previewFence: GpuFence | null = null;
  private previewFenceStart = 0;
  private previewFenceIsSample = false;
  private readonly pacer = new GpuPacer();
  private readonly liveResolution = new LiveResolution();
  private readonly stripSize = new StripSize();
  private idleSampleMs = 0;
  private idleStripRow = 0;
  private idleStripTargetKey = "";
  private pendingCameraNotify = false;
  private pendingSunNotify: SunAngles | null = null;
  private notifyFrame = 0;
  private readonly viewListeners = new Set<() => void>();
  private stillQueue: Promise<unknown> = Promise.resolve();
  private thumbnailQueue: Promise<unknown> = Promise.resolve();
  private animation = 0;
  /** Seconds of animation played; it stands still while paused. */
  private clock = 0;
  private playing = false;
  private readonly resizeObserver: ResizeObserver;

  constructor(
    { canvas, earthDem, renderer }: ViewportHost,
    { settings, camera }: ViewState,
    private readonly listener: ViewportListener,
  ) {
    this.canvas = canvas;
    this.earthDem = earthDem;
    this.renderer = this.adoptRenderer(renderer);
    this.quality = new QualityGovernor(this.renderer.capabilities.deviceClass, {
      initialChoice: loadSavedPreviewTier(),
      gpuName: this.renderer.capabilities.gpu,
      cores: typeof navigator !== "undefined" ? navigator.hardwareConcurrency : undefined,
      streamsSamples: renderer.streaming !== null,
      isHeadset: isHeadsetBrowser(),
    });
    this.settings = settings;
    this.cameraState = camera;
    this.scene = resolveScene(settings, this.resolveLocation(settings, camera));
    this.clock = settings.time;
    this.cachedSurfaceElevationKm = this.renderer.surfaceLevelForFrame({ scene: this.scene, camera, time: 0 });
    this.listener.onQualityChange(this.quality.getSnapshot());
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas);
    this.resize();
    this.attachInput();
    this.scheduleTick();
  }

  private adoptRenderer(renderer: LandscapeRenderer): LandscapeRenderer {
    renderer.onStarMapReady = () => this.onStarMapReady();
    renderer.onContextLost = () => this.handleRecoverableContextLoss(null);
    return renderer;
  }

  get previewQuality(): QualitySnapshot {
    return this.quality.getSnapshot();
  }

  setPreviewTier(choice: PreviewTierChoice): void {
    savePreviewTier(choice);
    if (!this.quality.setChoice(choice)) return;
    this.clearPreviewFence();
    this.idleStripRow = 0;
    this.targetKey = "";
    const snap = this.quality.getSnapshot();
    this.listener.onQualityChange(snap);
    this.listener.onConverge(0, snap.budget.previewSamples);
    this.resize();
    this.scheduleTick();
  }

  private resolveLocation(settings: SceneSettings, camera: CameraState): EarthLocation {
    const key =
      camera.lat !== undefined && camera.lon !== undefined
        ? `c:${camera.lat},${camera.lon}`
        : `s:${settings.seed}`;
    if (this.earthCache && this.earthCache.key === key) return this.earthCache.location;
    const location = resolveEarthLocation(this.earthDem, settings, camera);
    this.earthCache = { key, location };
    return location;
  }

  private ensureLiveTerrain(): void {
    if (this.busy || !this.liveTerrainStale || this.contextLost || this.cameraState.altitude >= ORBITAL_SKIP_BAKE_KM || !this.rendererReady()) {
      return;
    }
    if (this.renderer.prepare(this.scene)) this.liveTerrainStale = false;
  }

  private scheduleTick(): void {
    if (this.disposed || this.animation !== 0 || this.contextLost || document.hidden) return;
    this.animation = requestAnimationFrame(this.tick);
  }

  private clearPreviewFence(): void {
    if (!this.previewFence) return;
    this.renderer.deleteFence(this.previewFence);
    this.previewFence = null;
    this.previewFenceIsSample = false;
  }

  private notifyViewListeners(): void {
    for (const listener of this.viewListeners) listener();
  }

  subscribeView(listener: () => void): () => void {
    this.viewListeners.add(listener);
    return () => this.viewListeners.delete(listener);
  }

  private scheduleUiNotify(): void {
    if (this.notifyFrame !== 0) return;
    this.notifyFrame = requestAnimationFrame(() => {
      this.notifyFrame = 0;
      this.flushUiNotifications();
    });
  }

  private flushUiNotifications(): void {
    if (this.notifyFrame !== 0) {
      cancelAnimationFrame(this.notifyFrame);
      this.notifyFrame = 0;
    }
    if (this.pendingSunNotify) {
      const angles = this.pendingSunNotify;
      this.pendingSunNotify = null;
      this.listener.onSunDrag(angles);
    }
    if (this.pendingCameraNotify) {
      this.pendingCameraNotify = false;
      this.listener.onCameraChange(this.cameraState);
    }
  }

  get earthLocation(): EarthLocation {
    return this.resolveLocation(this.settings, this.cameraState);
  }

  get resolvedScene(): ResolvedScene {
    return this.scene;
  }

  get camera(): CameraState {
    return this.cameraState;
  }

  /** Ground or water surface elevation (km ASL) directly beneath the camera. */
  get surfaceElevationKm(): number {
    if (this.liveTerrainStale || this.baking) return this.cachedSurfaceElevationKm;
    this.cachedSurfaceElevationKm = this.renderer.surfaceLevelForFrame({
      scene: this.scene,
      camera: this.cameraState,
      time: this.clock,
    });
    return this.cachedSurfaceElevationKm;
  }

  get aspect(): number {
    return this.canvas.width / Math.max(1, this.canvas.height);
  }

  get maxImageSize(): number {
    return this.renderer.maxImageSize;
  }

  get deviceClass(): DeviceClass {
    return this.renderer.capabilities.deviceClass;
  }

  get capabilities(): GpuCapabilities {
    return this.renderer.capabilities;
  }

  /** Edge (px) of the squares a still is drawn in on this device. */
  get exportTileEdge(): number {
    return DEVICE_PROFILES[this.deviceClass].exportTile;
  }

  /** Mean brightness (0..255) of the picture on screen: what a finished still is compared with. */
  screenBrightness(): number {
    if (this.contextLost) return 0;
    return meanBrightness(this.renderer.readCanvas());
  }

  /** Reserves a small export tile target and frees it: proves whether bounded tiled export fits in VRAM. */
  checkStillSupport(): StillSupport {
    if (this.contextLost) {
      return {
        available: false,
        reason: "Graphics context is currently restoring. Wait a moment and try again.",
      };
    }
    if (this.busy) return { available: true, precisionNotice: this.precisionNotice };
    try {
      const trial = this.renderer.createTileStillTarget(TRIAL_TILE_EDGE, TRIAL_TILE_EDGE, EXPORT_TILE_PAD);
      this.renderer.disposeTarget(trial);
      return { available: true, precisionNotice: this.precisionNotice };
    } catch (problem) {
      if (problem instanceof GpuContextLostError) {
        return { available: false, reason: "Graphics context reset. Wait a moment and open this panel again." };
      }
      if (!(problem instanceof GpuAllocationError)) throw problem;
      return {
        available: false,
        reason: `This device cannot prepare a picture right now: it ran out of graphics memory. Close other tabs and apps, then open this panel again. (Technical detail: ${problem.message})`,
      };
    }
  }

  private get precisionNotice(): string | null {
    return this.renderer.capabilities.accumulation === "rgba8" ? REDUCED_PRECISION_NOTICE : null;
  }

  /** The view as drawn on screen, at screen size: what a person can still save when no larger picture fits. */
  captureView(overlay?: HTMLCanvasElement | null): ImageData {
    const image = this.renderer.readCanvas();
    if (!overlay?.width || !overlay.height) return image;
    return decorated(image, (context) => context.drawImage(overlay, 0, 0, image.width, image.height));
  }

  /** Shared links and queued exports capture the last displayed frame before yielding. */
  snapshot(): ViewState {
    return {
      settings: { ...(this.activeSettings ?? this.settings), time: this.activeFrame?.time ?? this.clock },
      camera: this.activeFrame?.camera ?? this.cameraState,
    };
  }

  get time(): number {
    return this.clock;
  }

  private resolveCurrentScene(settings: SceneSettings, camera: CameraState): ResolvedScene {
    return resolveScene(settings, this.resolveLocation(settings, camera));
  }

  private beginBake(): void {
    if (this.baking || this.cameraState.altitude >= ORBITAL_SKIP_BAKE_KM) return;
    this.baking = true;
    this.activeFrame = undefined;
    this.activeSettings = undefined;
    this.listener.onBaking(true);
  }

  private changeScene(settings: SceneSettings, camera: CameraState): void {
    const next = this.resolveCurrentScene(settings, camera);
    if (next.terrainKey !== this.scene.terrainKey) this.beginBake();
    this.scene = next;
  }

  setSettings(settings: SceneSettings): void {
    if (areSettingsEqual(this.settings, settings)) return;
    const gradeOnly = isGradeOnlyChange(this.settings, settings);
    if (settings.time !== this.settings.time) this.clock = settings.time;
    this.settings = settings;
    this.changeScene(settings, this.cameraState);
    if (gradeOnly && this.target && this.target.samples > 0) {
      this.gradeDirty = true;
      this.scheduleTick();
      return;
    }
    this.traceVersion += 1;
    this.touch();
  }

  /** Atomically applies both settings and camera (used by gallery, presets, and history). */
  setView(settings: SceneSettings, camera: CameraState): CameraState {
    const clamped: CameraState = { ...camera, pitch: clampPitch(camera.pitch), altitude: clampAltitude(camera.altitude) };
    const settingsChanged = !areSettingsEqual(this.settings, settings);
    const cameraChanged =
      clamped.x !== this.cameraState.x ||
      clamped.z !== this.cameraState.z ||
      clamped.altitude !== this.cameraState.altitude ||
      clamped.yaw !== this.cameraState.yaw ||
      clamped.pitch !== this.cameraState.pitch ||
      clamped.fov !== this.cameraState.fov ||
      clamped.lat !== this.cameraState.lat ||
      clamped.lon !== this.cameraState.lon ||
      clamped.offsetX !== this.cameraState.offsetX ||
      clamped.offsetZ !== this.cameraState.offsetZ;
    this.setPlaying(false);
    this.clock = settings.time;
    if (!settingsChanged && !cameraChanged && this.activeFrame?.time === this.clock) return this.cameraState;
    this.pendingCameraNotify = false;
    this.pendingSunNotify = null;
    this.clearHeldInput();
    this.recenterElevation = undefined;
    const gradeOnly = settingsChanged && !cameraChanged && isGradeOnlyChange(this.settings, settings);
    this.settings = settings;
    this.cameraState = clamped;
    this.changeScene(settings, clamped);
    if (gradeOnly && this.target && this.target.samples > 0) {
      this.gradeDirty = true;
      this.scheduleTick();
      return this.cameraState;
    }
    if (settingsChanged || this.activeFrame?.time !== this.clock) this.traceVersion += 1;
    if (cameraChanged) this.cameraVersion += 1;
    this.touch();
    this.notifyViewListeners();
    return this.cameraState;
  }

  /** Only explicit resets may reframe a view using the loaded terrain. */
  scenicCamera(camera: CameraState): CameraState {
    if (!this.renderer.hasTerrain(this.scene)) return camera;
    return refineScenicCameraOnTerrain(camera, this.scene, (x, z) => this.renderer.groundHeight(x, z));
  }

  setMode(mode: InteractionMode): void {
    this.mode = mode;
  }

  /** Plays or pauses the animation: drifting clouds (and the birds drawn over the view). */
  setPlaying(playing: boolean): void {
    if (this.playing === playing) return;
    this.playing = playing;
    // A paused frame needs a fresh history before classifying stable pixels.
    if (!playing && this.target) this.target.samples = 0;
    this.idleStripRow = 0;
    this.scheduleTick();
  }

  /** The view as the birds see it: drawn into an image of the given size. */
  birdView(width: number, height: number): BirdView | null {
    if (!this.activeFrame || this.liveTerrainStale || this.contextLost) return null;
    return this.viewOf(this.activeFrame, width, height);
  }

  private viewOf(frame: Frame, width: number, height: number): BirdView {
    const basis = this.renderer.basis(frame);
    return {
      basis,
      time: frame.time,
      seed: frame.scene.seed,
      altitude: frame.camera.altitude,
      viewTanHalfFov: basis.tanHalfFov * Math.max(1, width / height / (frame.viewAspect ?? width / height)),
      width,
      height,
      haze: frame.scene.haze,
      groundHeight: (x, z) => this.renderer.surfaceLevel(frame.scene, x, z),
    };
  }

  setCamera(camera: CameraState): void {
    this.recenterElevation = undefined;
    const clamped: CameraState = { ...camera, pitch: clampPitch(camera.pitch), altitude: clampAltitude(camera.altitude) };
    const originChanged = clamped.lat !== this.cameraState.lat || clamped.lon !== this.cameraState.lon;
    this.cameraState = clamped;
    this.cameraVersion += 1;
    if (originChanged) {
      this.changeScene(this.settings, clamped);
    }
    this.touch();
    this.notifyViewListeners();
  }

  /** Applies flight movement, recentering seamlessly onto Earth while keeping world altitude and cloud phase intact. */
  private applyFlightCamera(camera: CameraState): void {
    const clamped: CameraState = { ...camera, pitch: clampPitch(camera.pitch), altitude: clampAltitude(camera.altitude) };
    const recentered = recenterCameraOnEarth(clamped, this.scene.earth);
    const originChanged = recentered.lat !== this.cameraState.lat || recentered.lon !== this.cameraState.lon;
    if (!originChanged) {
      this.cameraState = recentered;
      this.cameraVersion += 1;
      this.touch();
      this.notifyViewListeners();
      return;
    }
    if (recentered.altitude < ORBITAL_SKIP_BAKE_KM) {
      this.recenterElevation = this.renderer.surfaceLevel(this.scene, clamped.x, clamped.z) + clamped.altitude;
    }
    this.scene = this.resolveCurrentScene(this.settings, recentered);
    this.cameraState = {
      ...recentered,
      offsetX: (clamped.offsetX ?? 0) + clamped.x,
      offsetZ: (clamped.offsetZ ?? 0) + clamped.z,
    };
    this.cameraVersion += 1;
    this.touch();
    this.notifyViewListeners();
  }

  /**
   * Renders a wallpaper or share still progressively with strictly bounded GPU memory.
   * Requests run one after another, never interleaved, and cancel cleanly on abort.
   */
  renderStill(request: StillRequest): Promise<RenderedStill> {
    const frozen = { ...request, aspect: this.aspect };
    this.cancelVrPreparation();
    this.stillRequests++;
    const result = this.stillQueue
      .then(() => this.runExport(frozen))
      .finally(() => {
        this.stillRequests--;
      });
    this.stillQueue = result.catch(() => undefined);
    return result;
  }

  /**
   * Renders a low-priority thumbnail only when the main 3D view is idle and refined,
   * preserving the main preview target and yielding immediately if the user interacts.
   */
  renderThumbnail(request: StillRequest): Promise<ImageData> {
    const result = this.thumbnailQueue.then(() => this.runThumbnail(request));
    this.thumbnailQueue = result.catch(() => undefined);
    return result;
  }

  get canDrawVr(): boolean {
    return this.renderer.vr !== null;
  }

  /** Whether a finished picture of this view is waiting for the headset. */
  get canEnterVr(): boolean {
    return this.preparedVr !== null;
  }

  /**
   * Traces everything around the camera, so that VR only has to show it: first a small picture, then sharper ones.
   * VR can open once the first is finished. Settles after the last one; the page's view waits until then.
   */
  async prepareVr(): Promise<VrPreparation> {
    const rendering = this.renderer.vr;
    if (!rendering) throw new Error("This renderer cannot draw for a headset.");
    if (this.vrJob || this.vrActive) return "cancelled";
    if (this.stillRequests > 0) throw new Error("A picture is being saved. Wait until it is done.");
    const job = new AbortController();
    this.vrJob = job;
    const steps = Math.min(rendering.levelCount, this.vrSafety.allowedSteps);
    this.vrStatus.show({ phase: "working", step: 1, steps, percent: 0, secondsLeft: null, canEnter: false });
    try {
      await this.traceSurroundings(rendering, job.signal);
      return "ready";
    } catch (problem) {
      if (!job.signal.aborted) throw problem;
      return job.signal.reason as VrPreparation;
    } finally {
      this.vrJob = null;
      this.vrSafety.clear();
      const { panorama } = this.preparedVr ?? {};
      if (panorama) this.vrStatus.show({ phase: "ready", step: panorama.finishedLevels, steps: panorama.levelCount });
      else this.vrStatus.showIdle();
      if (!this.disposed) {
        this.resize();
        this.scheduleTick();
      }
    }
  }

  cancelVrPreparation(): void {
    this.vrJob?.abort("cancelled" satisfies VrPreparation);
  }

  /** Shows the prepared view in the headset. The scene, its clock and any further preparation wait meanwhile. */
  async enterVr(xr: XRSystem): Promise<VrVisit> {
    const rendering = this.renderer.vr;
    const prepared = this.preparedVr;
    if (!rendering || !prepared) throw new Error("This view is not prepared for VR yet.");
    if (this.vrActive) throw new Error("VR is already running.");
    if (this.stillRequests > 0) throw new Error("A picture is being saved. Wait until it is done.");
    this.vrActive = true;
    const isGpuReserved = this.vrJob !== null;
    try {
      // A thumbnail gives way between two of its samples. The page draws no frames in VR, so it must finish first.
      while (this.busy && !isGpuReserved) await nextFrame();
      this.busy = true;
      this.clearPreviewFence();
      const { panorama, outlook, preparationSeconds } = prepared;
      this.vrSafety.note({ step: panorama.finishedLevels, percent: 100, inHeadset: true });
      const pace = await runVrSession(xr, { gl: rendering.gl, panorama, outlook });
      return { pace, picture: panorama.shownLevel, preparationSeconds };
    } finally {
      this.vrSafety.clear();
      this.vrActive = false;
      if (!isGpuReserved) this.busy = false;
      this.lastTick = 0;
      if (!this.disposed) {
        this.resize();
        this.touch();
      }
    }
  }

  private async traceSurroundings(rendering: VrRendering, signal: AbortSignal): Promise<void> {
    const startedAt = performance.now();
    this.vrSafety.note({ step: 1, percent: 0, inHeadset: false });
    // Connecting the context to the headset may reset it, so it comes before the work that would be lost.
    await untilAborted(rendering.gl.makeXRCompatible(), signal);
    // At least one frame: the click may also have paused the animation, which changes the scene's time.
    do await this.nextJobFrame(signal);
    while (this.busy || this.baking || this.recenterElevation !== undefined || !this.rendererReady());
    this.busy = true;
    this.clearPreviewFence();
    const frame: Frame = { scene: this.scene, camera: this.cameraState, time: this.clock };
    this.vrFrame = frame;
    let panorama: Panorama | null = null;
    try {
      await this.prepareVrScene(rendering, frame, signal);
      panorama = rendering.createPanorama(frame);
      const steps = Math.min(panorama.levelCount, this.vrSafety.allowedSteps);
      while (panorama.finishedLevels < steps) {
        if (!this.startNextVrLevel(panorama)) break;
        await this.traceVrLevel(panorama, steps, signal);
        this.preparedVr ??= { panorama, outlook: outlookFor(frame.camera), preparationSeconds: (performance.now() - startedAt) / 1000 };
      }
    } finally {
      panorama?.dropUnfinishedLevel();
      if (this.preparedVr?.panorama !== panorama) panorama?.dispose();
      this.renderer.releaseStillStarMap();
      this.busy = false;
      this.lastTick = 0;
    }
  }

  /** False when there is no memory for a sharper picture than the finished one. */
  private startNextVrLevel(panorama: Panorama): boolean {
    try {
      panorama.startNextLevel();
      return true;
    } catch (problem) {
      if (problem instanceof GpuAllocationError && panorama.finishedLevels > 0) return false;
      throw problem;
    }
  }

  private async traceVrLevel(panorama: Panorama, steps: number, signal: AbortSignal): Promise<void> {
    const batch = new BatchSize();
    const step = panorama.finishedLevels + 1;
    let workedMs = 0;
    for (let isFinished = false; !isFinished; ) {
      const roundStart = performance.now();
      // The frame between two batches belongs to the browser.
      await this.nextJobFrame(signal);
      if (this.vrActive) continue;
      const percent = Math.floor(panorama.progress * 100);
      this.vrSafety.note({ step, percent, inHeadset: false });
      this.vrStatus.show({ phase: "working", step, steps, percent, secondsLeft: secondsLeft(workedMs, panorama.progress), canEnter: step > 1 });
      const batchStart = performance.now();
      isFinished = panorama.trace(batch.pixels);
      await this.untilGpuDone(signal);
      batch.record(performance.now() - batchStart);
      workedMs += performance.now() - roundStart;
    }
  }

  /** Looks more often than once per frame, because the batches of VR are shorter than one. */
  private async untilGpuDone(signal: AbortSignal): Promise<void> {
    const fence = this.renderer.createFence();
    if (!fence) return;
    try {
      while (!this.renderer.isFenceDone(fence)) {
        await yieldToMain(FENCE_POLL_MS);
        signal.throwIfAborted();
      }
    } finally {
      this.renderer.deleteFence(fence);
    }
  }

  private async prepareVrScene(rendering: VrRendering, { scene, camera }: Frame, signal: AbortSignal): Promise<void> {
    while (!rendering.isReady(scene)) await this.nextJobFrame(signal);
    await untilAborted(this.renderer.prepareStillStarMap(scene, camera.altitude, STANDARD_STAR_MAP), signal);
    while (camera.altitude < ORBITAL_SKIP_BAKE_KM && !this.renderer.prepare(scene)) await this.nextJobFrame(signal);
  }

  private async nextJobFrame(signal: AbortSignal): Promise<void> {
    await nextFrame();
    signal.throwIfAborted();
  }

  /** A panorama belongs to one view: after any change it would show the wrong place. */
  private discardStaleVr(): void {
    if (!this.vrFrame || this.vrActive) return;
    const { scene, camera, time } = this.vrFrame;
    const isViewSame = scene === this.scene && camera === this.cameraState && time === this.clock;
    // The keys cannot move the camera before the preparation gives the page back.
    const wantsToMove = this.vrJob !== null && this.hasSteeringKey();
    if (!isViewSame || wantsToMove) this.discardVr("view-changed");
  }

  private discardVr(reason: VrPreparation): void {
    this.vrFrame = null;
    this.vrJob?.abort(reason);
    if (!this.preparedVr) return;
    this.preparedVr.panorama.dispose();
    this.preparedVr = null;
    this.vrStatus.showIdle();
  }

  private isMainViewPending(): boolean {
    if (this.vrActive || this.vrJob || document.hidden || this.baking || this.contextLost || !this.rendererReady()) return true;
    if (this.isInteracting(performance.now())) return true;
    if (this.playing) return true;
    const budget = this.quality.getSnapshot().budget;
    const expectedKey = this.currentIdleTargetKey(budget.idlePixelBudget, budget.quality);
    return !this.target || this.targetKey !== expectedKey || this.target.samples < budget.previewSamples;
  }

  private currentIdleTargetKey(idleBudget: number, quality: number): string {
    const pixels = this.canvas.width * this.canvas.height;
    const scale = Math.min(1, Math.sqrt(idleBudget / Math.max(1, pixels)));
    const width = Math.max(1, Math.round(this.canvas.width * scale));
    const height = Math.max(1, Math.round(this.canvas.height * scale));
    return `${this.traceVersion}|${this.cameraVersion}|${width}|${height}|0|${quality}`;
  }

  private async waitForMainPriority(signal?: AbortSignal): Promise<void> {
    while (this.busy || this.stillRequests > 0 || this.isMainViewPending()) {
      if (this.disposed || signal?.aborted) throw new DOMException("Render cancelled", "AbortError");
      if (document.hidden) await yieldToMain(120);
      else await nextFrame();
    }
    if (signal?.aborted) throw new DOMException("Render cancelled", "AbortError");
  }

  private async waitForGpuFence(fence: GpuFence | null, signal?: AbortSignal): Promise<void> {
    if (this.renderer.streaming) {
      await this.renderer.streaming.afterWork();
      if (this.disposed || signal?.aborted) throw new DOMException("Render cancelled", "AbortError");
      return;
    }
    if (!fence) {
      await nextFrame();
      return;
    }
    try {
      while (!this.renderer.isFenceDone(fence)) {
        if (this.disposed || signal?.aborted) throw new DOMException("Render cancelled", "AbortError");
        await nextFrame();
      }
    } finally {
      this.renderer.deleteFence(fence);
    }
  }

  private async waitUntilSceneReady(scene: ResolvedScene, signal?: AbortSignal): Promise<void> {
    while (!this.renderer.isReady(scene)) {
      if (this.disposed || signal?.aborted) throw new DOMException("Render cancelled", "AbortError");
      await nextFrame();
    }
  }

  private async runThumbnail(request: StillRequest): Promise<ImageData> {
    const location =
      request.camera.lat !== undefined &&
      request.camera.lon !== undefined &&
      this.earthCache?.key === `c:${request.camera.lat},${request.camera.lon}`
        ? this.earthCache.location
        : resolveEarthLocation(this.earthDem, request.settings, request.camera);
    const scene = resolveScene(request.settings, location);
    await this.waitUntilSceneReady(scene, request.signal);
    await yieldToMain(THUMBNAIL_IDLE_GAP_MS);
    await this.waitForMainPriority(request.signal);
    if (request.signal?.aborted) throw new DOMException("Render cancelled", "AbortError");
    this.busy = true;
    try {
      const target = this.renderer.createStillTarget(request.width, request.height);
      try {
        if (scene.terrainKey !== this.scene.terrainKey || scene.shadowKey !== this.scene.shadowKey) {
          this.liveTerrainStale = true;
        }
        const frame: Frame = {
          scene,
          camera: {
            ...request.camera,
            fov: fovForAspect(request.camera.fov, request.aspect ?? request.width / request.height, request.width / request.height),
          },
          time: request.settings.time,
          viewAspect: request.aspect,
        };
        for (let sample = 0; sample < request.samples; sample++) {
          if (this.stillRequests > 0 || this.isMainViewPending()) {
            this.busy = false;
            this.scheduleTick();
            await this.waitForMainPriority(request.signal);
            this.busy = true;
          }
          while (frame.camera.altitude < ORBITAL_SKIP_BAKE_KM && !this.renderer.prepare(scene)) {
            if (this.disposed || request.signal?.aborted) throw new DOMException("Render cancelled", "AbortError");
            await nextFrame();
          }
          this.renderer.accumulate(target, frame, { quality: QUALITY.low, waterDetail: 0.55 });
          const fence = this.renderer.createFence();
          await this.waitForGpuFence(fence, request.signal);
          await yieldToMain(0);
        }
        return await this.renderer.readImage(target, frame);
      } finally {
        this.renderer.disposeTarget(target);
      }
    } finally {
      this.busy = false;
      if (this.isMainViewPending() || this.gradeDirty) this.scheduleTick();
    }
  }

  private async runExport(request: StillRequest): Promise<RenderedStill> {
    const location =
      request.camera.lat !== undefined &&
      request.camera.lon !== undefined &&
      this.earthCache?.key === `c:${request.camera.lat},${request.camera.lon}`
        ? this.earthCache.location
        : resolveEarthLocation(this.earthDem, request.settings, request.camera);
    const scene = resolveScene(request.settings, location);
    await this.waitUntilSceneReady(scene, request.signal);
    while (this.busy) {
      if (this.disposed || request.signal?.aborted) throw new DOMException("Render cancelled", "AbortError");
      await nextFrame();
    }
    if (request.signal?.aborted) throw new DOMException("Render cancelled", "AbortError");
    this.busy = true;
    this.clearPreviewFence();
    if (request.width * request.height > TILED_EXPORT_MIN_PIXELS) this.discardVr("cancelled");
    try {
      this.releasePreviewTarget();
      await this.renderer.prepareStillStarMap(scene, request.camera.altitude, Math.max(request.width, request.height));
      if (this.disposed || request.signal?.aborted) throw new DOMException("Render cancelled", "AbortError");
      if (scene.terrainKey !== this.scene.terrainKey || scene.shadowKey !== this.scene.shadowKey) {
        this.liveTerrainStale = true;
      }
      while (request.camera.altitude < ORBITAL_SKIP_BAKE_KM && !this.renderer.prepare(scene)) {
        if (this.disposed || request.signal?.aborted) throw new DOMException("Render cancelled", "AbortError");
        await nextFrame();
      }
      if (request.width * request.height <= TILED_EXPORT_MIN_PIXELS) {
        return await this.renderSmallStill(scene, request);
      }
      return await this.renderBoundedTiledStill(scene, request);
    } finally {
      this.renderer.releaseStillStarMap();
      this.busy = false;
      if (!this.contextLost && (this.isMainViewPending() || this.gradeDirty)) this.scheduleTick();
    }
  }

  private async renderSmallStill(scene: ResolvedScene, request: StillRequest): Promise<RenderedStill> {
    const target = this.renderer.createStillTarget(request.width, request.height);
    try {
      const frame: Frame = {
        scene,
        camera: {
          ...request.camera,
          fov: fovForAspect(request.camera.fov, request.aspect ?? request.width / request.height, request.width / request.height),
        },
        time: request.settings.time,
        viewAspect: request.aspect,
      };
      for (let sample = 0; sample < request.samples; sample++) {
        this.renderer.accumulate(target, frame, { quality: QUALITY.final, waterDetail: 1 });
        request.onProgress?.(Math.min(1, (sample + 1) / request.samples));
        await this.waitForGpuFence(this.renderer.createFence(), request.signal);
      }
      const raw = await this.renderer.readImage(target, frame);
      const image = request.decorate
        ? decorated(raw, (context) => request.decorate?.(context, this.viewOf(frame, raw.width, raw.height)))
        : raw;
      const brightness = meanBrightness(image);
      return {
        width: image.width,
        height: image.height,
        brightness,
        encodeJpeg: (q) => encodeJpeg(image, q),
        dispose: () => {},
      };
    } finally {
      this.renderer.disposeTarget(target);
    }
  }

  /**
   * Bounded-memory progressive export for Full HD up to 5K Ultra:
   * 1) Small mipmapped global guide (<= 960 px desktop / 640 px mobile) for exact bloom & light shafts.
   * 2) One reusable tile pair + RGBA8 readback (<= 512 px desktop / 256 px mobile) accumulated tile-by-tile,
   *    fence-paced so the browser stays responsive, cancellable, and within a few MB of GPU memory.
   */
  private async renderBoundedTiledStill(scene: ResolvedScene, request: StillRequest): Promise<RenderedStill> {
    let width = request.width;
    let height = request.height;
    const isMobile = this.deviceClass === "mobile";
    const guideMaxEdge = isMobile ? MOBILE_GUIDE_MAX_EDGE : DESKTOP_GUIDE_MAX_EDGE;
    const tileEdge = this.exportTileEdge;

    let output: ReturnType<typeof createOutputCanvas> | null = null;
    for (;;) {
      try {
        output = createOutputCanvas(width, height);
        break;
      } catch (problem) {
        const nextW = Math.floor(width * STILL_SHRINK);
        const nextH = Math.floor(height * STILL_SHRINK);
        if (Math.max(nextW, nextH) < STILL_SMALLEST_EDGE) {
          throw new StillMemoryError(problem instanceof Error ? problem : new Error(String(problem)));
        }
        width = nextW;
        height = nextH;
      }
    }

    const guideSize = guideDimensions(width, height, guideMaxEdge);
    let guideTarget: ImageTarget | null = null;
    let tileTarget: ImageTarget | null = null;
    try {
      guideTarget = this.renderer.createGuideTarget(guideSize.width, guideSize.height);
      tileTarget = this.renderer.createTileStillTarget(tileEdge, tileEdge, EXPORT_TILE_PAD);
    } catch (problem) {
      if (guideTarget) this.renderer.disposeTarget(guideTarget);
      if (tileTarget) this.renderer.disposeTarget(tileTarget);
      if (problem instanceof GpuAllocationError) throw new StillMemoryError(problem);
      throw problem;
    }

    try {
      const frame: Frame = {
        scene,
        camera: {
          ...request.camera,
          fov: fovForAspect(request.camera.fov, request.aspect ?? width / height, width / height),
        },
        time: request.settings.time,
        viewAspect: request.aspect,
      };
      const guideSamples = Math.min(request.samples, GUIDE_MAX_SAMPLES);
      const tiles = exportTiles(width, height, tileEdge);
      const totalSteps = guideSamples + tiles.length * request.samples;
      let doneSteps = 0;

      // Pass 1: global bloom & light-shaft pyramid
      for (let s = 0; s < guideSamples; s++) {
        if (this.disposed || request.signal?.aborted) throw new DOMException("Render cancelled", "AbortError");
        this.renderer.accumulate(guideTarget, frame, { quality: QUALITY.medium, waterDetail: 0.8 });
        doneSteps += 1;
        request.onProgress?.(Math.min(0.99, doneSteps / totalSteps));
        await this.waitForGpuFence(this.renderer.createFence(), request.signal);
      }
      this.renderer.finalizeGuide(guideTarget);

      // Pass 2: tile-by-tile full-spp accumulation with adaptive fence-paced sample batching
      const maxBatch = isMobile ? MOBILE_MAX_SAMPLE_BATCH : DESKTOP_MAX_SAMPLE_BATCH;
      let batchSize = isMobile ? 1 : 2;
      let brightnessSum = 0;
      let brightnessCount = 0;
      const sampleStride = Math.max(1, Math.floor((width * height) / 1_000_000));

      for (const tile of tiles) {
        if (this.disposed || request.signal?.aborted) throw new DOMException("Render cancelled", "AbortError");
        tileTarget.samples = 0;
        const paddedRegion: Region = {
          x: 0,
          y: 0,
          width: tile.width + EXPORT_TILE_PAD * 2,
          height: tile.height + EXPORT_TILE_PAD * 2,
        };
        const tileOrigin: readonly [number, number] = [tile.x - EXPORT_TILE_PAD, tile.y - EXPORT_TILE_PAD];
        const fullResolution: readonly [number, number] = [width, height];

        for (let sample = 0; sample < request.samples; ) {
          if (this.disposed || request.signal?.aborted) throw new DOMException("Render cancelled", "AbortError");
          const batchEnd = Math.min(request.samples, sample + batchSize);
          const started = performance.now();
          for (; sample < batchEnd; sample++) {
            this.renderer.accumulate(tileTarget, frame, {
              quality: QUALITY.final,
              waterDetail: 1,
              region: paddedRegion,
              fullResolution,
              tileOrigin,
            });
            this.renderer.completeSample(tileTarget);
            doneSteps += 1;
          }
          const fence = this.renderer.createFence();
          request.onProgress?.(Math.min(0.99, doneSteps / totalSteps));
          await this.waitForGpuFence(fence, request.signal);
          const elapsed = performance.now() - started;
          if (elapsed < TARGET_BATCH_MS) batchSize = Math.min(maxBatch, batchSize + 1);
          else if (elapsed > SLOW_BATCH_MS) batchSize = Math.max(1, batchSize - 1);
        }

        const tilePixels = await this.renderer.resolveAndReadTile(tileTarget, guideTarget, frame, {
          fullWidth: width,
          fullHeight: height,
          tileX: tile.x,
          tileY: tile.y,
          tileWidth: tile.width,
          tileHeight: tile.height,
          pad: EXPORT_TILE_PAD,
        });
        const sampled = sampleBufferBrightness(tilePixels, tile.width * tile.height, sampleStride);
        brightnessSum += sampled.sum;
        brightnessCount += sampled.count;
        const tileData = new ImageData(tilePixels as Uint8ClampedArray<ArrayBuffer>, tile.width, tile.height);
        output.context.putImageData(tileData, tile.x, height - tile.y - tile.height);
        await yieldToMain(0);
      }

      if (request.decorate) {
        request.decorate(output.context, this.viewOf(frame, width, height));
      }
      request.onProgress?.(1);

      const canvas = output.canvas;
      const brightness = brightnessCount === 0 ? 0 : brightnessSum / brightnessCount;
      return {
        width,
        height,
        brightness,
        encodeJpeg: (q) => encodeCanvasJpeg(canvas, q),
        dispose: () => {
          canvas.width = 0;
          canvas.height = 0;
        },
      };
    } catch (problem) {
      output.canvas.width = 0;
      output.canvas.height = 0;
      throw problem;
    } finally {
      this.renderer.disposeTarget(tileTarget);
      this.renderer.disposeTarget(guideTarget);
    }
  }

  /** Frees the preview's textures so a large still has the whole GPU budget; the next frame makes a new one. */
  private releasePreviewTarget(): void {
    this.clearPreviewFence();
    if (this.target) this.renderer.disposeTarget(this.target);
    this.target = null;
    this.targetKey = "";
    this.idleStripRow = 0;
  }

  dispose(): void {
    this.disposed = true;
    this.discardVr("cancelled");
    cancelAnimationFrame(this.animation);
    this.animation = 0;
    if (this.notifyFrame !== 0) {
      cancelAnimationFrame(this.notifyFrame);
      this.notifyFrame = 0;
    }
    if (this.contextRestoreTimer !== null) {
      clearTimeout(this.contextRestoreTimer);
      this.contextRestoreTimer = null;
    }
    this.clearPreviewFence();
    this.viewListeners.clear();
    this.resizeObserver.disconnect();
    this.detachInput();
    if (this.target) this.renderer.disposeTarget(this.target);
    this.target = null;
    this.renderer.dispose();
  }

  /** Restarts idle refinement when the NASA star map finishes loading, only if the active main view shows stars. */
  private onStarMapReady(): void {
    if (this.busy || this.contextLost) return;
    const liveNeedsStars =
      this.scene.stars > STAR_MAP_MIN_STRENGTH || this.cameraState.altitude >= STAR_MAP_ACTIVE_ALTITUDE_KM;
    if (!liveNeedsStars) return;
    if (this.target) this.target.samples = 0;
    this.targetKey = "";
    this.idleStripRow = 0;
    this.scheduleTick();
  }

  private touch(): void {
    this.lastInteraction = performance.now();
    this.clearPreviewFence();
    this.idleStripRow = 0;
    this.scheduleTick();
  }

  private resize(): void {
    const maxDpr = this.quality.getSnapshot().budget.maxDpr;
    const ratio = Math.min(devicePixelRatio || 1, maxDpr);
    const nextWidth = Math.max(1, Math.round(this.canvas.clientWidth * ratio));
    const nextHeight = Math.max(1, Math.round(this.canvas.clientHeight * ratio));
    const rect = this.canvas.getBoundingClientRect();
    this.canvasRect = { left: rect.left, top: rect.top, width: rect.width, height: rect.height };
    // A new size empties the canvas, and nothing is drawn on the page while VR needs the GPU.
    if (this.vrJob || this.vrActive) return;
    if (nextWidth === this.canvas.width && nextHeight === this.canvas.height) return;
    this.canvas.width = nextWidth;
    this.canvas.height = nextHeight;
    this.targetKey = "";
    this.idleStripRow = 0;
    this.scheduleTick();
    this.notifyViewListeners();
  }

  private isInteracting(now: number): boolean {
    return this.drag !== null || this.keys.size > 0 || now - this.lastInteraction < SETTLE_MS;
  }

  private rememberFrame(frame: Frame): void {
    this.activeFrame = frame;
    this.activeSettings = this.settings;
    this.notifyViewListeners();
  }

  private preparePreview(): boolean {
    const camera = this.cameraState;
    const ready = camera.altitude >= ORBITAL_SKIP_BAKE_KM || this.renderer.prepare(this.scene, "preview");
    if (!ready) {
      if (this.activeFrame?.scene.terrainKey !== this.scene.terrainKey) this.beginBake();
      return false;
    }
    if (this.recenterElevation !== undefined) {
      const surface = this.renderer.surfaceLevel(this.scene, camera.x, camera.z);
      this.cameraState = { ...camera, altitude: clampAltitude(this.recenterElevation - surface) };
    }
    this.recenterElevation = undefined;
    if (this.baking) {
      this.baking = false;
      this.listener.onBaking(false);
    }
    if (this.cameraState !== camera) {
      this.cameraVersion++;
      this.listener.onCameraChange(this.cameraState);
    }
    return true;
  }

  private handleRecoverableContextLoss(problem: Error | null): void {
    if (this.contextLost) return;
    this.contextLost = true;
    this.vrSafety.recordCrash();
    this.discardVr("graphics-lost");
    cancelAnimationFrame(this.animation);
    this.animation = 0;
    this.previewFence = null;
    this.target = null;
    this.targetKey = "";
    this.idleStripRow = 0;
    this.quality.recordFailure("context-lost");
    this.listener.onQualityChange(this.quality.getSnapshot());
    this.listener.onBaking(false);
    this.listener.onError("Graphics context was reset by the device. Restoring view…", false);
    if (this.renderer.backend === "webgpu") {
      // Browsers never restore a lost WebGPU device, so there is nothing to wait for.
      this.listener.onContextRecoveryNeeded?.(problem);
      return;
    }
    if (this.contextRestoreTimer === null) {
      this.contextRestoreTimer = setTimeout(() => {
        this.contextRestoreTimer = null;
        if (this.contextLost && !this.disposed) {
          this.listener.onContextRecoveryNeeded?.(problem);
        }
      }, CONTEXT_RESTORE_FALLBACK_MS);
    }
  }

  private readonly tick = (now: number): void => {
    this.animation = 0;
    if (this.disposed || this.contextLost || document.hidden) return;
    const dt = Math.min(0.1, (now - (this.lastTick || now)) / 1000);
    this.lastTick = now;
    this.discardStaleVr();

    if (this.busy) {
      this.scheduleTick();
      return;
    }

    try {
      if (!this.rendererReady()) {
        this.scheduleTick();
        return;
      }
      if (!this.preparePreview()) {
        this.scheduleTick();
        return;
      }
      this.flyWithKeys(dt);
      if (this.cameraState.altitude < ORBITAL_SKIP_BAKE_KM && !this.renderer.hasTerrain(this.scene)) {
        this.scheduleTick();
        return;
      }

      const moving = this.isInteracting(now);
      if (this.renderer.streaming) {
        this.drawStreamed(this.renderer.streaming, { moving, deltaSeconds: dt });
        return;
      }
      // Input wins immediately: drop any idle GPU fence wait and draw the latest camera right now.
      if (this.previewFence) {
        if (moving) {
          this.clearPreviewFence();
        } else if (!this.renderer.isFenceDone(this.previewFence)) {
          this.scheduleTick();
          return;
        } else {
          const sampleElapsedMs = now - this.previewFenceStart;
          const recordSample = this.previewFenceIsSample;
          this.clearPreviewFence();
          if (recordSample && this.quality.recordSampleTime(sampleElapsedMs)) {
            this.listener.onQualityChange(this.quality.getSnapshot());
            this.resize();
          }
        }
      }

      if (this.playing) this.clock += dt;
      const animating = this.playing && !moving;
      const snapshot = this.quality.getSnapshot();
      const budget = snapshot.budget;
      const pixelBudget = moving
        ? budget.motionPixelBudget
        : animating
          ? budget.playPixelBudget
          : budget.idlePixelBudget;
      const pixels = this.canvas.width * this.canvas.height;
      const scale = Math.min(1, Math.sqrt(pixelBudget / Math.max(1, pixels)));
      const width = Math.max(1, Math.round(this.canvas.width * scale));
      const height = Math.max(1, Math.round(this.canvas.height * scale));
      const quality = moving ? QUALITY.motion : budget.quality;
      const target = this.ensureTarget(width, height, moving, quality);
      const total = moving || animating ? 1 : budget.previewSamples;
      const frame: Frame = { scene: this.scene, camera: this.cameraState, time: this.clock };
      if (this.playing) target.samples = 0;

      if (!animating && target.samples >= total) {
        if (this.gradeDirty) {
          this.renderer.present(target, frame, moving || animating ? "live" : "still");
          this.rememberFrame(frame);
          this.gradeDirty = false;
        }
        if (moving || this.playing || this.keys.size > 0 || this.drag !== null) {
          this.scheduleTick();
        }
        return;
      }

      const useStrips = !moving && !animating && budget.idleStripHeight > 0 && target.samples > 0;
      if (useStrips) {
        if (this.idleStripTargetKey !== this.targetKey) {
          this.idleStripRow = 0;
          this.idleStripTargetKey = this.targetKey;
        }
        const stripHeight = Math.min(budget.idleStripHeight, target.height - this.idleStripRow);
        const region: Region = { x: 0, y: this.idleStripRow, width: target.width, height: stripHeight };
        this.renderer.accumulate(target, frame, {
          quality,
          waterDetail: budget.waterDetail,
          region,
          adaptive: true,
        });
        this.idleStripRow += stripHeight;
        if (this.idleStripRow >= target.height) {
          this.idleStripRow = 0;
          this.renderer.completeSample(target);
          this.renderer.present(target, frame, moving || animating ? "live" : "still");
          this.rememberFrame(frame);
          this.gradeDirty = false;
          this.listener.onConverge(target.samples, total);
          this.previewFence = this.renderer.createFence();
          this.previewFenceStart = now;
          this.previewFenceIsSample = target.samples >= 3;
        } else {
          this.previewFence = this.renderer.createFence();
          this.previewFenceStart = now;
          this.previewFenceIsSample = false;
        }
      } else {
        this.idleStripRow = 0;
        const firstSampleFast = !moving && !animating && target.samples === 0 && this.deviceClass === "mobile";
        this.renderer.accumulate(target, frame, {
          quality: firstSampleFast ? QUALITY.low : quality,
          waterDetail: moving ? 0.5 : budget.waterDetail,
          adaptive: !moving && !animating,
        });
        this.liveTerrainStale = false;
        this.cachedSurfaceElevationKm = this.renderer.surfaceLevelForFrame(frame);
        this.renderer.present(target, frame, moving || animating ? "live" : "still");
        this.rememberFrame(frame);
        this.gradeDirty = false;
        this.listener.onConverge(animating ? total : target.samples, total);
        if (!moving && !animating) {
          this.previewFence = this.renderer.createFence();
          this.previewFenceStart = now;
          // Ignore samples 1..2 which include one-time wave, tree-grid, and cloud-shadow bakes.
          this.previewFenceIsSample = target.samples >= 3;
        }
      }

      if (animating || moving || this.playing || this.keys.size > 0 || this.drag !== null || target.samples < total || this.idleStripRow > 0) {
        this.scheduleTick();
      }
    } catch (problem) {
      if (problem instanceof GpuContextLostError || this.renderer.isContextLost) {
        this.handleRecoverableContextLoss(problem as Error);
        return;
      }
      if (problem instanceof GpuAllocationError) {
        this.releasePreviewTarget();
        this.renderer.releaseTransientCaches();
        if (this.quality.recordFailure("oom")) {
          this.listener.onQualityChange(this.quality.getSnapshot());
          this.resize();
          this.scheduleTick();
          return;
        }
      }
      this.listener.onBaking(false);
      const fatal = problem instanceof GpuCapabilityError;
      this.listener.onError(problem instanceof Error ? problem.message : String(problem), fatal);
    }
  };

  /** One tick on a renderer that takes work ahead: a live frame, or as many strips of the still average as fit. */
  private drawStreamed(streaming: StreamingSupport, { moving, deltaSeconds }: { readonly moving: boolean; readonly deltaSeconds: number }): void {
    if (this.playing) this.clock += deltaSeconds;
    if (this.pacer.isFull) {
      this.scheduleTick();
      return;
    }
    const { budget } = this.quality.getSnapshot();
    const frame: Frame = { scene: this.scene, camera: this.cameraState, time: this.clock };
    if (moving || this.playing) this.drawLiveFrame(streaming, frame, budget);
    else this.refineStill(streaming, frame, budget);
  }

  private drawLiveFrame(streaming: StreamingSupport, frame: Frame, budget: TierBudget): void {
    this.idleStripRow = 0;
    this.idleSampleMs = 0;
    const mostPixels = budget.playPixelBudget;
    const quality = Math.min(budget.quality, QUALITY.medium) as Quality;
    const target = this.targetWithin(this.liveResolution.pixels(mostPixels), "live", quality);
    target.samples = 0;
    this.renderer.accumulate(target, frame, { quality, waterDetail: budget.waterDetail, live: true });
    this.renderer.present(target, frame, "live");
    this.pacer.track(streaming.afterWork(), (milliseconds) => this.liveResolution.record(milliseconds, mostPixels));
    this.liveTerrainStale = false;
    this.cachedSurfaceElevationKm = this.renderer.surfaceLevelForFrame(frame);
    this.rememberFrame(frame);
    this.gradeDirty = false;
    this.listener.onConverge(1, 1);
    this.scheduleTick();
  }

  private refineStill(streaming: StreamingSupport, frame: Frame, budget: TierBudget): void {
    const target = this.targetWithin(budget.idlePixelBudget, "still", budget.quality);
    const samplesBefore = target.samples;
    while (!this.pacer.isFull && target.samples < budget.previewSamples) {
      const rows = this.stripSize.rows(target.height, target.height - this.idleStripRow);
      this.renderer.accumulate(target, frame, {
        quality: budget.quality,
        waterDetail: budget.waterDetail,
        region: { x: 0, y: this.idleStripRow, width: target.width, height: rows },
        adaptive: true,
      });
      this.idleStripRow += rows;
      const completesSample = this.idleStripRow >= target.height;
      if (completesSample) {
        this.idleStripRow = 0;
        this.renderer.completeSample(target);
      }
      this.pacer.track(streaming.afterWork(), (milliseconds) => {
        this.stripSize.record(milliseconds, rows, target.height);
        this.recordStripTime(milliseconds, completesSample);
      });
    }
    this.liveTerrainStale = false;
    if (target.samples > samplesBefore || (this.gradeDirty && target.samples > 0)) {
      this.cachedSurfaceElevationKm = this.renderer.surfaceLevelForFrame(frame);
      this.renderer.present(target, frame, "still");
      this.rememberFrame(frame);
      this.gradeDirty = false;
      this.listener.onConverge(target.samples, budget.previewSamples);
    }
    if (target.samples < budget.previewSamples) this.scheduleTick();
  }

  private recordStripTime(milliseconds: number, completesSample: boolean): void {
    this.idleSampleMs += milliseconds;
    if (!completesSample) return;
    const changesBudget = !this.disposed && this.quality.recordSampleTime(this.idleSampleMs);
    this.idleSampleMs = 0;
    if (!changesBudget) return;
    this.listener.onQualityChange(this.quality.getSnapshot());
    this.resize();
    this.scheduleTick();
  }

  /** The preview's image, as large as the canvas unless that has more pixels than allowed. */
  private targetWithin(pixelBudget: number, use: "live" | "still", quality: Quality): ImageTarget {
    const scale = Math.min(1, Math.sqrt(pixelBudget / Math.max(1, this.canvas.width * this.canvas.height)));
    const width = Math.max(1, Math.round(this.canvas.width * scale));
    const height = Math.max(1, Math.round(this.canvas.height * scale));
    return this.ensureTarget(width, height, use === "live", quality);
  }

  /** False while shaders or startup volumes still build incrementally; throws on build failure. */
  private rendererReady(): boolean {
    return this.renderer.isReady(this.scene);
  }

  private ensureTarget(width: number, height: number, moving: boolean, quality: number): ImageTarget {
    const key = `${this.traceVersion}|${this.cameraVersion}|${width}|${height}|${moving ? 1 : 0}|${quality}`;
    const sized = this.target && this.target.width === width && this.target.height === height;
    if (!sized) {
      if (this.target) this.renderer.disposeTarget(this.target);
      this.target = this.renderer.createTarget(width, height);
    } else if (key !== this.targetKey && this.target) {
      this.target.samples = 0;
    }
    this.targetKey = key;
    return this.target as ImageTarget;
  }

  private hasSteeringKey(): boolean {
    for (const code of STEER_KEYS) {
      if (this.keys.has(code)) return true;
    }
    return false;
  }

  private currentCursorOffset(): CursorOffset | null {
    if (!this.pointerClient || !this.canvasRect) return null;
    return normalizeCursorOffset(this.pointerClient, this.canvasRect);
  }

  private flyWithKeys(dt: number): void {
    if (this.keys.size === 0) return;
    this.ensureLiveTerrain();
    const has = (...codes: string[]) => codes.some((code) => this.keys.has(code));
    const controls: FlightControls = {
      forward: (has("KeyW", "ArrowUp") ? 1 : 0) - (has("KeyS", "ArrowDown") ? 1 : 0),
      strafe: (has("KeyD", "ArrowRight") ? 1 : 0) - (has("KeyA", "ArrowLeft") ? 1 : 0),
      climb: (has("KeyE") ? 1 : 0) - (has("KeyQ") ? 1 : 0),
      speedScale: this.boost ? BOOST_SPEED_SCALE : 1,
      steering: this.drag === null && this.hasSteeringKey() ? this.currentCursorOffset() : null,
    };
    const nextCamera = stepCameraFlight(this.cameraState, controls, {
      deltaSeconds: dt,
      surfaceLevel: (x, z) => this.renderer.surfaceLevel(this.scene, x, z),
    });
    this.applyFlightCamera(nextCamera);
    this.pendingCameraNotify = true;
    this.scheduleUiNotify();
  }

  private moveCameraForward(distance: number): void {
    this.ensureLiveTerrain();
    const camera = this.cameraState;
    const cosPitch = Math.cos(camera.pitch);
    const deltaX = Math.sin(camera.yaw) * cosPitch * distance;
    const deltaY = Math.sin(camera.pitch) * distance;
    const deltaZ = Math.cos(camera.yaw) * cosPitch * distance;
    const nextX = camera.x + deltaX;
    const nextZ = camera.z + deltaZ;
    // Compensate for terrain slope change so scrolling horizontally over hills stays level instead of drifting vertically.
    const surfaceDelta =
      camera.altitude < ORBITAL_RECENTER_ALTITUDE_KM && this.renderer.hasTerrain(this.scene)
        ? this.renderer.surfaceLevel(this.scene, nextX, nextZ) - this.renderer.surfaceLevel(this.scene, camera.x, camera.z)
        : 0;
    this.applyFlightCamera({
      ...camera,
      x: nextX,
      z: nextZ,
      altitude: clampAltitude(camera.altitude + deltaY - surfaceDelta),
    });
    this.pendingCameraNotify = true;
    this.scheduleUiNotify();
  }

  private currentPinchDistance(): number | null {
    if (this.pointers.size < 2) return null;
    const [first, second] = [...this.pointers.values()];
    if (!first || !second) return null;
    return Math.hypot(second.x - first.x, second.y - first.y);
  }

  private readonly onPointerDown = (event: PointerEvent): void => {
    if (event.pointerType === "mouse" && event.button !== 0 && event.button !== 2) return;
    this.canvas.setPointerCapture(event.pointerId);
    this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    this.lastInteraction = performance.now();
    this.clearPreviewFence();
    if (this.pointers.size >= 2) {
      this.drag = null;
      this.pinchDistance = this.currentPinchDistance();
      return;
    }
    this.drag = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      bearing: this.settings.bearing,
      elevation: this.settings.elevation,
      moved: false,
    };
  };

  private readonly onPointerMove = (event: PointerEvent): void => {
    if (this.pointers.has(event.pointerId)) {
      this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    }
    if (this.pointers.size >= 2) {
      const nextDist = this.currentPinchDistance();
      if (nextDist !== null && this.pinchDistance !== null) {
        const deltaPx = nextDist - this.pinchDistance;
        const step = deltaPx * 0.004 * (0.25 + Math.min(this.cameraState.altitude, MAX_SPEED_ALTITUDE_KM) * 1.8);
        if (Math.abs(step) > 1e-6) this.moveCameraForward(step);
      }
      this.pinchDistance = nextDist;
      return;
    }
    if (!this.drag || this.drag.pointerId !== event.pointerId) return;
    if (event.pointerType === "mouse" && event.buttons === 0) {
      this.drag = null;
      this.pointers.delete(event.pointerId);
      return;
    }
    const dx = event.clientX - this.drag.x;
    const dy = event.clientY - this.drag.y;
    if (dx === 0 && dy === 0) return;
    const sunDrag = this.mode === "sun" || (event.buttons & 2) !== 0;
    if (sunDrag) {
      this.drag = { ...this.drag, moved: true };
      const [low, high] = SUN_ELEVATION_RANGE;
      const bearing = ((this.drag.bearing + dx * SUN_DRAG_BEARING + 540) % 360) - 180;
      const elevation = Math.min(high, Math.max(low, this.drag.elevation - dy * SUN_DRAG_ELEVATION));
      this.setSettings({ ...this.settings, bearing, elevation });
      this.pendingSunNotify = { bearing, elevation };
      this.scheduleUiNotify();
      return;
    }
    const radiansPerPixel = (this.cameraState.fov * DEG) / Math.max(1, this.canvasRect?.height || this.canvas.clientHeight);
    this.drag = { ...this.drag, x: event.clientX, y: event.clientY, moved: true };
    this.setCamera({
      ...this.cameraState,
      yaw: this.cameraState.yaw - dx * radiansPerPixel,
      pitch: this.cameraState.pitch + dy * radiansPerPixel,
    });
    this.pendingCameraNotify = true;
    this.scheduleUiNotify();
  };

  private readonly onPointerUp = (event: PointerEvent): void => {
    if (this.canvas.hasPointerCapture(event.pointerId)) this.canvas.releasePointerCapture(event.pointerId);
    const hadMovedDrag = this.drag?.moved ?? false;
    const hadPinch = this.pointers.size >= 2;
    this.pointers.delete(event.pointerId);
    this.pinchDistance = this.currentPinchDistance();
    if (this.pointers.size === 1) {
      const [remainingId, pos] = [...this.pointers.entries()][0]!;
      this.drag = {
        pointerId: remainingId,
        x: pos.x,
        y: pos.y,
        bearing: this.settings.bearing,
        elevation: this.settings.elevation,
        moved: false,
      };
    } else if (this.pointers.size === 0) {
      this.drag = null;
    }
    this.flushUiNotifications();
    if (hadMovedDrag || hadPinch) this.touch();
  };

  private readonly onWheel = (event: WheelEvent): void => {
    event.preventDefault();
    const deltaPx = normalizeWheelPixels(event);
    if (Math.abs(deltaPx) < WHEEL_MIN_PX) return;
    const effectiveAltitude = Math.min(this.cameraState.altitude, MAX_SPEED_ALTITUDE_KM);
    const distance = -deltaPx * 0.0006 * (0.25 + effectiveAltitude * 1.5);
    this.moveCameraForward(distance);
  };

  private readonly onContextLost = (event: Event): void => {
    event.preventDefault();
    this.renderer.dispose();
    this.handleRecoverableContextLoss(null);
  };

  private readonly onContextRestored = (): void => {
    if (this.contextRestoreTimer !== null) {
      clearTimeout(this.contextRestoreTimer);
      this.contextRestoreTimer = null;
    }
    try {
      this.renderer = this.adoptRenderer(WebGlRenderer.create(this.canvas, this.earthDem));
      this.contextLost = false;
      this.liveTerrainStale = false;
      this.target = null;
      this.targetKey = "";
      this.idleStripRow = 0;
      this.listener.onError(null, false);
      this.resize();
      this.touch();
    } catch (problem) {
      if (problem instanceof GpuContextLostError) {
        this.handleRecoverableContextLoss(problem);
        return;
      }
      this.listener.onError(problem instanceof Error ? problem.message : String(problem), problem instanceof GpuCapabilityError);
    }
  };

  private readonly onKeyDown = (event: KeyboardEvent): void => {
    this.boost = event.shiftKey;
    if (event.metaKey || event.ctrlKey || event.altKey) {
      this.clearHeldInput();
      return;
    }
    if (isControlInputTarget(event.target, event.code)) {
      this.keys.clear();
      return;
    }
    if (!MOVE_KEYS.has(event.code)) return;
    event.preventDefault();
    this.keys.add(event.code);
    this.lastInteraction = performance.now();
    this.clearPreviewFence();
    this.scheduleTick();
  };

  private readonly onKeyUp = (event: KeyboardEvent): void => {
    this.boost = event.shiftKey;
    if (event.key === "Meta") {
      this.clearHeldInput();
      return;
    }
    if (this.keys.delete(event.code)) {
      this.flushUiNotifications();
      this.touch();
    }
  };

  private readonly onFocusIn = (event: FocusEvent): void => {
    if (isControlInputTarget(event.target)) this.keys.clear();
  };

  private readonly onWindowPointerDown = (event: PointerEvent): void => {
    if (event.target !== this.canvas && this.keys.size > 0) {
      this.keys.clear();
    }
  };

  private readonly onCursorMove = (event: PointerEvent): void => {
    if (event.pointerType === "touch") return;
    this.pointerClient = { x: event.clientX, y: event.clientY };
  };

  private readonly onCursorLeave = (): void => {
    this.pointerClient = null;
  };

  private clearHeldInput(): void {
    const hadKeys = this.keys.size > 0;
    this.keys.clear();
    this.boost = false;
    this.drag = null;
    this.pointers.clear();
    this.pinchDistance = null;
    this.pointerClient = null;
    this.flushUiNotifications();
    if (hadKeys) this.touch();
  }

  private readonly onBlur = (): void => {
    this.clearHeldInput();
  };

  private readonly onVisibilityChange = (): void => {
    if (document.hidden) {
      this.clearHeldInput();
      cancelAnimationFrame(this.animation);
      this.animation = 0;
      this.clearPreviewFence();
      return;
    }
    this.lastTick = 0;
    if (this.playing || this.baking || this.gradeDirty || this.isMainViewPending()) {
      this.scheduleTick();
    }
  };

  private readonly onPageHide = (): void => {
    this.dispose();
  };

  private readonly onContextMenu = (event: Event): void => event.preventDefault();

  private attachInput(): void {
    this.canvas.addEventListener("pointerdown", this.onPointerDown);
    this.canvas.addEventListener("pointermove", this.onPointerMove);
    this.canvas.addEventListener("pointerup", this.onPointerUp);
    this.canvas.addEventListener("pointercancel", this.onPointerUp);
    this.canvas.addEventListener("wheel", this.onWheel, { passive: false });
    this.canvas.addEventListener("contextmenu", this.onContextMenu);
    this.canvas.addEventListener("webglcontextlost", this.onContextLost);
    this.canvas.addEventListener("webglcontextrestored", this.onContextRestored);
    addEventListener("pointermove", this.onCursorMove);
    addEventListener("pointerdown", this.onWindowPointerDown, true);
    document.documentElement.addEventListener("pointerleave", this.onCursorLeave);
    addEventListener("keydown", this.onKeyDown);
    addEventListener("keyup", this.onKeyUp);
    addEventListener("focusin", this.onFocusIn);
    addEventListener("blur", this.onBlur);
    addEventListener("pagehide", this.onPageHide);
    document.addEventListener("visibilitychange", this.onVisibilityChange);
  }

  private detachInput(): void {
    this.canvas.removeEventListener("pointerdown", this.onPointerDown);
    this.canvas.removeEventListener("pointermove", this.onPointerMove);
    this.canvas.removeEventListener("pointerup", this.onPointerUp);
    this.canvas.removeEventListener("pointercancel", this.onPointerUp);
    this.canvas.removeEventListener("wheel", this.onWheel);
    this.canvas.removeEventListener("contextmenu", this.onContextMenu);
    this.canvas.removeEventListener("webglcontextlost", this.onContextLost);
    this.canvas.removeEventListener("webglcontextrestored", this.onContextRestored);
    removeEventListener("pointermove", this.onCursorMove);
    removeEventListener("pointerdown", this.onWindowPointerDown, true);
    document.documentElement.removeEventListener("pointerleave", this.onCursorLeave);
    removeEventListener("keydown", this.onKeyDown);
    removeEventListener("keyup", this.onKeyUp);
    removeEventListener("focusin", this.onFocusIn);
    removeEventListener("blur", this.onBlur);
    removeEventListener("pagehide", this.onPageHide);
    document.removeEventListener("visibilitychange", this.onVisibilityChange);
  }
}
