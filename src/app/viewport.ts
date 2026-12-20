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
import { DEVICE_PROFILES, REDUCED_PRECISION_NOTICE, type DeviceClass, type GpuCapabilities } from "../engine/capabilities";
import {
  sampleEarthLocation,
  seedToEarthLocation,
  type EarthDem,
  type EarthLocation,
} from "../engine/earthDem";
import { GpuAllocationError } from "../engine/gl";
import type { AccumulationTarget } from "../engine/accumulationTarget";
import { QUALITY, type Frame, type Region } from "../engine/frame";
import { LandscapeRenderer } from "../engine/renderer";
import { refineScenicCameraOnTerrain } from "../engine/scenicFrame";
import { areSettingsEqual, isGradeOnlyChange, resolveScene, type ResolvedScene, type SceneSettings } from "../engine/settings";
import type { BirdView } from "./birds";
import { meanBrightness } from "./exportImage";
import { isShortcutBlocked } from "./inputGuards";

export type InteractionMode = "look" | "sun";

export interface SunAngles {
  readonly bearing: number;
  readonly elevation: number;
}

export interface ViewportListener {
  onSunDrag(angles: SunAngles): void;
  onCameraChange(camera: CameraState): void;
  onConverge(samples: number, total: number): void;
  /** The renderer cannot draw, for example because a shader failed to build or the WebGL context was lost. */
  onError(message: string | null): void;
}

export interface StillRequest {
  readonly settings: SceneSettings;
  readonly camera: CameraState;
  readonly width: number;
  readonly height: number;
  readonly samples: number;
  readonly onProgress?: (fraction: number) => void;
  readonly signal?: AbortSignal;
  /** Draws over the finished image, for example the birds, in that image's view. */
  readonly decorate?: (context: OffscreenCanvasRenderingContext2D, view: BirdView) => void;
}

const PREVIEW_SAMPLES = 24;
const IDLE_PIXEL_BUDGET = 2_400_000;
const MOTION_PIXEL_BUDGET = 420_000;
/** Pixels drawn per frame while the animation plays, and how many frames its running average holds. */
const PLAY_PIXEL_BUDGET = 900_000;
const PLAY_HISTORY = 16;
const SETTLE_MS = 200;
const MAX_DEVICE_PIXEL_RATIO = 2;
/** The size of the trial still that shows whether the device can render pictures at all. */
const TRIAL_STILL = { width: 640, height: 360 } as const;
/** A still the GPU cannot hold is retried at this share of each side, down to the smallest long edge. */
const STILL_SHRINK = 0.85;
const STILL_SMALLEST_EDGE = 640;
const TARGET_FRAME_MS = 50;
const SLOW_REFINEMENT_FRAME_MS = 40;
const THUMBNAIL_IDLE_GAP_MS = 24;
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

const nextFrame = () => new Promise<number>((resolve) => requestAnimationFrame(resolve));
const yieldToUi = (delayMs = 0) => new Promise<void>((resolve) => setTimeout(resolve, delayMs));

/** No still of a useful size fits in the device's graphics memory. */
export class StillMemoryError extends Error {
  constructor(cause: GpuAllocationError) {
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

/** The image with something drawn over it. */
function decorated(image: ImageData, draw: (context: OffscreenCanvasRenderingContext2D) => void): ImageData {
  const canvas = new OffscreenCanvas(image.width, image.height);
  const context = canvas.getContext("2d");
  if (!context) return image;
  context.putImageData(image, 0, 0);
  draw(context);
  return context.getImageData(0, 0, image.width, image.height);
}

function isControlInputTarget(target: EventTarget | null, code?: string): boolean {
  return isShortcutBlocked(target, code);
}

/**
 * Connects the renderer to a canvas: sizing, pointer and keyboard camera
 * control, progressive refinement while idle, and tiled still renders.
 */
function resolveEarthLocation(dem: EarthDem, settings: SceneSettings, camera: CameraState): EarthLocation {
  if (camera.lat !== undefined && camera.lon !== undefined) {
    return sampleEarthLocation(dem, camera.lat, camera.lon);
  }
  return seedToEarthLocation(dem, settings.seed);
}

export class ViewportController {
  private renderer: LandscapeRenderer;
  private readonly earthDem: EarthDem;
  private settings: SceneSettings;
  private scene: ResolvedScene;
  private cameraState: CameraState;
  private mode: InteractionMode = "look";
  private target: AccumulationTarget | null = null;
  private targetKey = "";
  private lastInteraction = 0;
  private lastTick = 0;
  private drag: { pointerId: number; x: number; y: number; bearing: number; elevation: number; moved: boolean } | null = null;
  private readonly pointers = new Map<number, { x: number; y: number }>();
  private pinchDistance: number | null = null;
  private contextLost = false;
  private pointerClient: { x: number; y: number } | null = null;
  private canvasRect: { left: number; top: number; width: number; height: number } | null = null;
  private readonly keys = new Set<string>();
  private boost = false;
  private busy = false;
  private traceVersion = 0;
  private cameraVersion = 0;
  private gradeDirty = false;
  private liveTerrainStale = false;
  private cachedSurfaceElevationKm = 0;
  private cloudOffset: readonly [number, number] = [0, 0];
  private weatherAnchor: readonly [number, number, number] | null = null;
  private earthCache: { key: string; location: EarthLocation } | null = null;
  private lastIdleSampleAt = 0;
  private yieldIdleFrame = false;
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
    private readonly canvas: HTMLCanvasElement,
    earthDem: EarthDem,
    settings: SceneSettings,
    camera: CameraState,
    private readonly listener: ViewportListener,
  ) {
    this.earthDem = earthDem;
    this.renderer = LandscapeRenderer.create(canvas, earthDem, () => this.onStarMapReady());
    this.settings = settings;
    this.cameraState = camera;
    this.scene = resolveScene(settings, this.resolveLocation(settings, camera));
    this.weatherAnchor = this.scene.weatherAnchor;
    this.cachedSurfaceElevationKm = this.renderer.surfaceLevelForFrame({ scene: this.scene, camera, time: 0 });
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas);
    this.resize();
    this.attachInput();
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
    if (!this.liveTerrainStale || this.contextLost || this.cameraState.altitude >= ORBITAL_SKIP_BAKE_KM || !this.rendererReady()) {
      return;
    }
    this.renderer.prepare(this.scene);
    this.liveTerrainStale = false;
  }

  private scheduleTick(): void {
    if (this.animation === 0 && !this.contextLost) {
      this.animation = requestAnimationFrame(this.tick);
    }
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
    if (this.liveTerrainStale) return this.cachedSurfaceElevationKm;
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
    return meanBrightness(this.renderer.readCanvas());
  }

  /** Reserves a small still and frees it again: the device either can render pictures or says why not. */
  checkStillSupport(): StillSupport {
    if (this.busy) return { available: true, precisionNotice: this.precisionNotice };
    try {
      this.renderer.disposeTarget(this.renderer.createStillTarget(TRIAL_STILL.width, TRIAL_STILL.height));
      return { available: true, precisionNotice: this.precisionNotice };
    } catch (problem) {
      if (!(problem instanceof GpuAllocationError)) throw problem;
      return {
        available: false,
        reason: `This device cannot prepare a picture of any size right now: it ran out of graphics memory. Close other tabs and apps, then open this panel again. (Technical detail: ${problem.message})`,
      };
    }
  }

  private get precisionNotice(): string | null {
    return this.renderer.capabilities.accumulation === "rgba8" ? REDUCED_PRECISION_NOTICE : null;
  }

  /** The view as drawn on screen, at screen size: what a person can still save when no larger picture fits. */
  captureView(decorate?: StillRequest["decorate"]): ImageData {
    const image = this.renderer.readCanvas();
    if (!decorate) return image;
    this.ensureLiveTerrain();
    const frame: Frame = { scene: this.scene, camera: this.cameraState, time: this.clock };
    return decorated(image, (context) => decorate(context, this.viewOf(frame, image.width, image.height)));
  }

  private withCloudOffset(scene: ResolvedScene): ResolvedScene {
    const [offsetX, offsetZ] = this.cloudOffset;
    const weatherAnchor = this.weatherAnchor ?? scene.weatherAnchor;
    if (offsetX === 0 && offsetZ === 0 && weatherAnchor === scene.weatherAnchor) return scene;
    const [baseX, baseZ] = scene.cloudShift;
    return { ...scene, cloudShift: [baseX + offsetX, baseZ + offsetZ], weatherAnchor };
  }

  private resolveCurrentScene(settings: SceneSettings, camera: CameraState): ResolvedScene {
    return this.withCloudOffset(resolveScene(settings, this.resolveLocation(settings, camera)));
  }

  setSettings(settings: SceneSettings): void {
    if (areSettingsEqual(this.settings, settings)) return;
    const gradeOnly = isGradeOnlyChange(this.settings, settings);
    this.settings = settings;
    this.scene = this.resolveCurrentScene(settings, this.cameraState);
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
      clamped.lon !== this.cameraState.lon;
    if (!settingsChanged && !cameraChanged) return this.cameraState;
    const gradeOnly = settingsChanged && !cameraChanged && isGradeOnlyChange(this.settings, settings);
    this.settings = settings;
    this.cameraState = clamped;
    this.cloudOffset = [0, 0];
    this.scene = resolveScene(settings, this.resolveLocation(settings, clamped));
    this.weatherAnchor = this.scene.weatherAnchor;
    if (gradeOnly && this.target && this.target.samples > 0) {
      this.gradeDirty = true;
      this.scheduleTick();
      return this.cameraState;
    }
    if (settingsChanged) this.traceVersion += 1;
    if (cameraChanged) this.cameraVersion += 1;
    this.touch();
    this.notifyViewListeners();
    return this.cameraState;
  }

  /**
   * Applies a newly jumped Real Earth view and refines the camera onto open fjord/lake water when present
   * using the baked CPU height probe so coordinates like Geiranger always frame their water and peaks.
   */
  frameScenicView(settings: SceneSettings, camera: CameraState): CameraState {
    const clamped: CameraState = { ...camera, pitch: clampPitch(camera.pitch), altitude: clampAltitude(camera.altitude) };
    const candidateScene = resolveScene(settings, this.resolveLocation(settings, clamped));
    let framed = clamped;
    if (clamped.altitude < ORBITAL_SKIP_BAKE_KM && !this.contextLost && this.rendererReady()) {
      this.renderer.prepare(candidateScene);
      this.liveTerrainStale = false;
      framed = refineScenicCameraOnTerrain(clamped, candidateScene, (x, z) => this.renderer.groundHeight(x, z));
    }
    return this.setView(settings, framed);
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
    this.scheduleTick();
  }

  /** The view as the birds see it: drawn into an image of the given size. */
  birdView(width: number, height: number): BirdView {
    this.ensureLiveTerrain();
    return this.viewOf({ scene: this.scene, camera: this.cameraState, time: this.clock }, width, height);
  }

  private viewOf(frame: Frame, width: number, height: number): BirdView {
    return {
      basis: this.renderer.basis(frame),
      width,
      height,
      haze: frame.scene.haze,
      groundHeight: (x, z) => this.renderer.groundHeight(x, z),
    };
  }

  setCamera(camera: CameraState): void {
    const clamped: CameraState = { ...camera, pitch: clampPitch(camera.pitch), altitude: clampAltitude(camera.altitude) };
    const originChanged = clamped.lat !== this.cameraState.lat || clamped.lon !== this.cameraState.lon;
    this.cameraState = clamped;
    this.cameraVersion += 1;
    if (originChanged) {
      this.cloudOffset = [0, 0];
      this.scene = resolveScene(this.settings, this.resolveLocation(this.settings, clamped));
      this.weatherAnchor = this.scene.weatherAnchor;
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
    this.cloudOffset = [this.cloudOffset[0] + clamped.x, this.cloudOffset[1] + clamped.z];
    const nextScene = this.resolveCurrentScene(this.settings, recentered);
    let nextCamera = recentered;
    if (recentered.altitude < ORBITAL_SKIP_BAKE_KM && this.rendererReady() && !this.contextLost) {
      const oldSurface = this.renderer.surfaceLevel(this.scene, clamped.x, clamped.z);
      this.renderer.prepare(nextScene);
      this.liveTerrainStale = false;
      const newSurface = this.renderer.surfaceLevel(nextScene, recentered.x, recentered.z);
      nextCamera = { ...recentered, altitude: clampAltitude(oldSurface + clamped.altitude - newSurface) };
    }
    this.scene = nextScene;
    this.cameraState = nextCamera;
    this.cameraVersion += 1;
    this.touch();
    this.notifyViewListeners();
  }

  /**
   * Renders a still in tiles across animation frames so the page stays
   * responsive. Requests run one after another, never interleaved.
   */
  renderStill(request: StillRequest): Promise<ImageData> {
    const result = this.stillQueue.then(() => this.renderStillNow(request, false));
    this.stillQueue = result.catch(() => undefined);
    return result;
  }

  /**
   * Renders a low-priority thumbnail only when the main 3D view has finished refining,
   * preserving the main preview target and yielding immediately if the user interacts.
   */
  renderThumbnail(request: StillRequest): Promise<ImageData> {
    const result = this.thumbnailQueue.then(() => this.renderStillNow(request, true));
    this.thumbnailQueue = result.catch(() => undefined);
    return result;
  }

  private isMainViewPending(): boolean {
    if (this.contextLost || !this.rendererReady()) return true;
    if (this.isInteracting(performance.now())) return true;
    if (this.playing) return false;
    const expectedKey = this.currentIdleTargetKey();
    return !this.target || this.targetKey !== expectedKey || this.target.samples < PREVIEW_SAMPLES;
  }

  private currentIdleTargetKey(): string {
    const pixels = this.canvas.width * this.canvas.height;
    const scale = Math.min(1, Math.sqrt(IDLE_PIXEL_BUDGET / Math.max(1, pixels)));
    const width = Math.max(1, Math.round(this.canvas.width * scale));
    const height = Math.max(1, Math.round(this.canvas.height * scale));
    return `${this.traceVersion}|${this.cameraVersion}|${width}|${height}|0`;
  }

  private async waitForMainPriority(signal?: AbortSignal): Promise<void> {
    while (this.busy || this.isMainViewPending()) {
      if (signal?.aborted) throw new DOMException("Render cancelled", "AbortError");
      await nextFrame();
    }
    if (signal?.aborted) throw new DOMException("Render cancelled", "AbortError");
  }

  private async renderStillNow(request: StillRequest, yieldToMain: boolean): Promise<ImageData> {
    const location =
      request.camera.lat !== undefined && request.camera.lon !== undefined &&
      this.earthCache?.key === `c:${request.camera.lat},${request.camera.lon}`
        ? this.earthCache.location
        : resolveEarthLocation(this.earthDem, request.settings, request.camera);
    const scene = resolveScene(request.settings, location);
    while (!this.renderer.isReady(scene)) {
      if (request.signal?.aborted) throw new DOMException("Render cancelled", "AbortError");
      await nextFrame();
    }
    if (yieldToMain) {
      await yieldToUi(THUMBNAIL_IDLE_GAP_MS);
      await this.waitForMainPriority(request.signal);
    }
    if (request.signal?.aborted) throw new DOMException("Render cancelled", "AbortError");
    this.busy = true;
    try {
      if (!yieldToMain) this.releasePreviewTarget();
      if (!yieldToMain) {
        await this.renderer.prepareStillStarMap(scene, request.camera.altitude, Math.max(request.width, request.height));
      }
      if (request.signal?.aborted) throw new DOMException("Render cancelled", "AbortError");
      const target = this.allocateStillTarget(request.width, request.height, yieldToMain);
      try {
        if (scene.terrainKey !== this.scene.terrainKey || scene.shadowKey !== this.scene.shadowKey) {
          this.liveTerrainStale = true;
        }
        return await this.accumulateStill(target, scene, request, yieldToMain);
      } finally {
        this.renderer.disposeTarget(target);
      }
    } finally {
      if (!yieldToMain) this.renderer.releaseStillStarMap();
      this.busy = false;
      if (this.isMainViewPending() || this.gradeDirty) this.scheduleTick();
    }
  }

  private async accumulateStill(
    target: AccumulationTarget,
    scene: ResolvedScene,
    request: StillRequest,
    yieldToMain: boolean,
  ): Promise<ImageData> {
    const { width, height } = target;
    const { samples } = request;
    const quality = yieldToMain ? QUALITY.preview : QUALITY.final;
    const frame: Frame = {
      scene,
      camera: { ...request.camera, fov: fovForAspect(request.camera.fov, this.aspect, width / height) },
      time: this.clock,
    };
    const tiles = exportTiles(width, height, this.exportTileEdge);
    const total = tiles.length * samples;
    let done = 0;
    let perFrame = 1;
    for (let sample = 0; sample < samples; sample++) {
      for (let index = 0; index < tiles.length; ) {
        if (yieldToMain && this.isMainViewPending()) {
          this.busy = false;
          this.scheduleTick();
          await this.waitForMainPriority(request.signal);
          this.busy = true;
        }
        const started = performance.now();
        const end = Math.min(tiles.length, index + perFrame);
        done += end - index;
        for (; index < end; index++) this.renderer.accumulate(target, frame, { quality, region: tiles[index] });
        request.onProgress?.(Math.min(1, done / total));
        if (yieldToMain) await yieldToUi(0);
        await nextFrame();
        if (request.signal?.aborted) throw new DOMException("Render cancelled", "AbortError");
        const elapsed = performance.now() - started;
        perFrame = elapsed < TARGET_FRAME_MS ? perFrame + 1 : Math.max(1, perFrame - 1);
      }
      this.renderer.completeSample(target);
    }
    const image = this.renderer.readImage(target, frame);
    return request.decorate ? decorated(image, (context) => request.decorate?.(context, this.viewOf(frame, width, height))) : image;
  }

  /** Frees the preview's textures so a large still has the whole GPU budget; the next frame makes a new one. */
  private releasePreviewTarget(): void {
    if (this.target) this.renderer.disposeTarget(this.target);
    this.target = null;
    this.targetKey = "";
  }

  /**
   * Reserves the textures of a still. When the GPU cannot hold them, tries again
   * a little smaller, so the render finishes at the largest size this device
   * allows. The returned target's size says which size that was.
   */
  private allocateStillTarget(requestedWidth: number, requestedHeight: number, preservePreview = false): AccumulationTarget {
    let width = requestedWidth;
    let height = requestedHeight;
    let releasedPreview = !preservePreview;
    for (;;) {
      try {
        return this.renderer.createStillTarget(width, height);
      } catch (problem) {
        if (!(problem instanceof GpuAllocationError)) throw problem;
        if (!releasedPreview) {
          this.releasePreviewTarget();
          releasedPreview = true;
          continue;
        }
        const smaller = { width: Math.floor(width * STILL_SHRINK), height: Math.floor(height * STILL_SHRINK) };
        if (Math.max(smaller.width, smaller.height) < STILL_SMALLEST_EDGE) throw new StillMemoryError(problem);
        ({ width, height } = smaller);
      }
    }
  }

  dispose(): void {
    cancelAnimationFrame(this.animation);
    this.animation = 0;
    if (this.notifyFrame !== 0) {
      cancelAnimationFrame(this.notifyFrame);
      this.notifyFrame = 0;
    }
    this.viewListeners.clear();
    this.resizeObserver.disconnect();
    this.detachInput();
    if (this.target) this.renderer.disposeTarget(this.target);
    this.renderer.dispose();
  }

  /** Restarts idle refinement when the NASA star map finishes loading, only if the active main view shows stars. */
  private onStarMapReady(): void {
    if (this.busy) return;
    const liveNeedsStars =
      this.scene.stars > STAR_MAP_MIN_STRENGTH || this.cameraState.altitude >= STAR_MAP_ACTIVE_ALTITUDE_KM;
    if (!liveNeedsStars) return;
    if (this.target) this.target.samples = 0;
    this.targetKey = "";
    this.scheduleTick();
  }

  private touch(): void {
    this.lastInteraction = performance.now();
    this.yieldIdleFrame = false;
    this.scheduleTick();
  }

  private resize(): void {
    const ratio = Math.min(devicePixelRatio, MAX_DEVICE_PIXEL_RATIO);
    const nextWidth = Math.max(1, Math.round(this.canvas.clientWidth * ratio));
    const nextHeight = Math.max(1, Math.round(this.canvas.clientHeight * ratio));
    const rect = this.canvas.getBoundingClientRect();
    this.canvasRect = { left: rect.left, top: rect.top, width: rect.width, height: rect.height };
    if (nextWidth === this.canvas.width && nextHeight === this.canvas.height) return;
    this.canvas.width = nextWidth;
    this.canvas.height = nextHeight;
    this.targetKey = "";
    this.scheduleTick();
    this.notifyViewListeners();
  }

  private isInteracting(now: number): boolean {
    return this.drag !== null || this.keys.size > 0 || now - this.lastInteraction < SETTLE_MS;
  }

  private readonly tick = (now: number): void => {
    this.animation = 0;
    const dt = Math.min(0.1, (now - (this.lastTick || now)) / 1000);
    this.lastTick = now;
    if (this.contextLost) return;
    if (this.busy || !this.rendererReady()) {
      this.scheduleTick();
      return;
    }
    this.flyWithKeys(dt);
    if (this.playing) this.clock += dt;
    const moving = this.isInteracting(now);
    const animating = this.playing && !moving;
    const budget = moving ? MOTION_PIXEL_BUDGET : animating ? PLAY_PIXEL_BUDGET : IDLE_PIXEL_BUDGET;
    const pixels = this.canvas.width * this.canvas.height;
    const scale = Math.min(1, Math.sqrt(budget / Math.max(1, pixels)));
    const width = Math.max(1, Math.round(this.canvas.width * scale));
    const height = Math.max(1, Math.round(this.canvas.height * scale));
    const target = this.ensureTarget(width, height, moving);
    const total = moving || animating ? 1 : PREVIEW_SAMPLES;
    const frame: Frame = { scene: this.scene, camera: this.cameraState, time: this.clock };

    if (!animating && target.samples >= total) {
      if (this.gradeDirty) {
        this.renderer.resolve(target, frame, { framebuffer: null, width: this.canvas.width, height: this.canvas.height });
        this.gradeDirty = false;
      }
      if (moving || this.playing || this.keys.size > 0 || this.drag !== null) {
        this.scheduleTick();
      }
      return;
    }

    // Give the browser compositor a clean frame after a heavy idle refinement sample so UI clicks stay responsive.
    if (!moving && !animating && target.samples > 0 && this.yieldIdleFrame) {
      this.yieldIdleFrame = false;
      this.scheduleTick();
      return;
    }

    // Playing, the image is a running average of the last few frames, so drifting clouds stay smooth.
    // Stepping back by two keeps the ping-pong texture each sample writes.
    if (animating && target.samples >= PLAY_HISTORY + 2) target.samples -= 2;
    this.renderer.accumulate(target, frame, {
      quality: moving ? QUALITY.motion : QUALITY.preview,
      adaptive: !moving && !animating,
    });
    this.liveTerrainStale = false;
    this.cachedSurfaceElevationKm = this.renderer.surfaceLevelForFrame(frame);
    this.renderer.resolve(target, frame, { framebuffer: null, width: this.canvas.width, height: this.canvas.height });
    this.gradeDirty = false;
    this.listener.onConverge(animating ? total : target.samples, total);

    if (!moving && !animating) {
      if (this.lastIdleSampleAt > 0 && now - this.lastIdleSampleAt > SLOW_REFINEMENT_FRAME_MS) {
        this.yieldIdleFrame = true;
      }
      this.lastIdleSampleAt = now;
    } else {
      this.lastIdleSampleAt = 0;
    }

    if (animating || moving || this.playing || this.keys.size > 0 || this.drag !== null || target.samples < total) {
      this.scheduleTick();
    }
  };

  /** False while shaders still build in the background; a failed build stops the loop and reports it. */
  private rendererReady(): boolean {
    try {
      return this.renderer.isReady(this.scene);
    } catch (problem) {
      cancelAnimationFrame(this.animation);
      this.animation = 0;
      this.listener.onError(problem instanceof Error ? problem.message : String(problem));
      return false;
    }
  }

  private ensureTarget(width: number, height: number, moving: boolean): AccumulationTarget {
    const key = `${this.traceVersion}|${this.cameraVersion}|${width}|${height}|${moving ? 1 : 0}`;
    const sized = this.target && this.target.width === width && this.target.height === height;
    if (!sized) {
      if (this.target) this.renderer.disposeTarget(this.target);
      this.target = this.renderer.createTarget(width, height);
    } else if (key !== this.targetKey && this.target) {
      this.target.samples = 0;
    }
    this.targetKey = key;
    return this.target as AccumulationTarget;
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
      camera.altitude < ORBITAL_RECENTER_ALTITUDE_KM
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
    // Clear stale mouse drags if the button was released outside the window without firing pointerup.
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
    this.contextLost = true;
    this.target = null;
    this.targetKey = "";
    this.listener.onError("Graphics context was reset by the device. Waiting to restore…");
  };

  private readonly onContextRestored = (): void => {
    try {
      this.renderer = LandscapeRenderer.create(this.canvas, this.earthDem, () => this.onStarMapReady());
      this.contextLost = false;
      this.liveTerrainStale = false;
      this.target = null;
      this.targetKey = "";
      this.listener.onError(null);
      this.touch();
    } catch (problem) {
      this.listener.onError(problem instanceof Error ? problem.message : String(problem));
    }
  };

  private readonly onKeyDown = (event: KeyboardEvent): void => {
    this.boost = event.shiftKey;
    // Modifier shortcuts (e.g. Cmd+A on macOS) swallow keyup; drop held flight keys so the camera never keeps spinning.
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
    if (document.hidden) this.clearHeldInput();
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
    document.removeEventListener("visibilitychange", this.onVisibilityChange);
  }
}
