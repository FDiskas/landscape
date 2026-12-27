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
  type EarthCoords,
} from "../engine/earthDem";
import { GpuAllocationError, GpuContextLostError } from "../engine/gl";
import { QUALITY, showsPatch, type Frame, type Quality, type Region } from "../engine/frame";
import {
  loadSavedPreviewTier,
  QualityGovernor,
  savePreviewTier,
  type PreviewTierChoice,
  type QualitySnapshot,
  type TierBudget,
} from "../engine/qualityTier";
import type { AccumulateOptions, GpuFence, ImageTarget, LandscapeRenderer, PresentMode, Readiness, StreamingSupport, VrRendering } from "../engine/landscapeRenderer";
import { WebGlRenderer } from "../engine/webglRenderer";
import { refineScenicCameraOnTerrain } from "../engine/scenicFrame";
import { LightningStorm, type LightningFlash } from "../engine/lightning";
import { areSettingsEqual, isGradeOnlyChange, isWeatherChange, resolveScene, type ResolvedScene, type WeatherSites, type SceneSettings } from "../engine/settings";
import { patchOrigin, placeUnder } from "../engine/patchFrame";
import { withWeatherFoundHere, withWeatherSetHere, type PlacedSettings } from "../engine/weatherPlaces";
import { calmMotion } from "./calmMotion";
import type { ViewState } from "./urlState";
import { outlookFor } from "../engine/vr/roomAnchor";
import type { VrPicture } from "../engine/vr/vrPicture";
import type { BakeOptions } from "../engine/vr/panoramaBaker";
import { StoredVrScene } from "./storedVrScene";
import { TerrainPatches, type PatchView } from "./terrainPatches";
import { isWorthFlying, ViewFlight, type FlightMoment } from "./viewFlight";
import { vrSceneUrl } from "./vrScenes";
import { VrSafety } from "./vrSafety";
import type { VrVisit } from "./vrVisit";
import type { BirdView } from "./birds";
import {
  encodeCanvas,
  encodeImage,
  meanBrightness,
  sampleBufferBrightness,
  type RenderedStill,
} from "./exportImage";
import { AnswerDelay, GpuPacer, LIVE_PIXEL_FLOOR, LiveResolution, STRIP_LIMITS, StripSize } from "./gpuPacer";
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
  /** The clouds that the settings show are now those of another place. */
  onWeatherPlaced(settings: SceneSettings): void;
  onConverge(samples: number, total: number): void;
  /** The view sets off to another one, or has arrived there. */
  onFlight(isFlying: boolean): void;
  /** How far the shaders and volumes are that the view waits for; null once it can be drawn. */
  onStartUp(readiness: Readiness | null): void;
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
  /** Shape of the view whose framing the still keeps: by default the one on screen. */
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
/** Simple pictures drawn of a view that stands still: each adds other rays, and more of them no longer show. */
const FRAMES_OF_RESTING_DRAFT = 24;
/** The first samples of a view also make its waves, tree grid and cloud shadows. */
const SAMPLES_WITH_BAKES = 2;
const VR_WARM_UP_POLL_MS = 400;
/** Asks for the sharpest stars there are: a stored VR picture is made once. */
const VR_BAKE_STAR_EDGE_PX = 8192;

const nextFrame = () => new Promise<number>((resolve) => requestAnimationFrame(resolve));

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

/** Longest time (s) that one step of a flight to another view makes up for, after a frame that took long. */
const LONGEST_FLIGHT_STEP_S = 1;
/** Altitude (km) at which only the shader for the planet draws. A flight needs that one too. */
const SPACE_ALTITUDE_KM = 1_000;

/** Pause (ms) after a flight step that ends the flight. */
const ARRIVAL_DELAY_MS = 700;

function cameraWeather({ latDeg, lonDeg }: EarthCoords): Pick<CameraState, "weatherLat" | "weatherLon"> {
  return { weatherLat: latDeg, weatherLon: lonDeg };
}

/** The land at the places where the user set clouds. The first is the place in view, unless the view has left it since. */
function weatherSitesOf(dem: EarthDem, { settings, camera }: ViewState, viewed: EarthLocation): WeatherSites {
  const { weatherLat, weatherLon } = camera;
  return {
    active: weatherLat === undefined || weatherLon === undefined ? viewed : sampleEarthLocation(dem, weatherLat, weatherLon),
    left: settings.weatherPlaces.map(({ latDeg, lonDeg }) => sampleEarthLocation(dem, latDeg, lonDeg)),
  };
}

export interface ViewportHost {
  readonly canvas: HTMLCanvasElement;
  readonly earthDem: EarthDem;
  readonly renderer: LandscapeRenderer;
}

/** A view that needs the GPU for itself. */
interface GpuRequest extends ViewState {
  readonly longEdgePx: number;
  readonly signal?: AbortSignal;
}

/** How much of the ring in the headset stands for shaders; the land and the first rays come after them. */
const START_UP_SHARE = 0.9;

/** What VR shows for one view of the page. */
interface VrView {
  /** The context that holds its pictures. */
  readonly gl: WebGL2RenderingContext;
  readonly frame: Frame;
  /** The finished picture of an unchanged gallery scene. */
  readonly stored: StoredVrScene | null;
  /** The picture that the headset paints itself when there is no stored one. */
  painted: VrPicture | null;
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
  readonly vrSafety = new VrSafety(() => localStorage);
  /** The view that VR would show and its picture. It stays after a visit, so that the next one goes on with it. */
  private vrView: VrView | null = null;
  /** Whether a headset is here, so that stored pictures are worth loading. */
  private isVrExpected = false;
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
  private readonly patches: TerrainPatches;
  /** The flight to another view, and what it shows now. */
  private flight: { readonly course: ViewFlight; moment: Pick<FlightMoment, "patchShare" | "cut"> } | null = null;
  private disposed = false;
  private earthCache: { key: string; location: EarthLocation } | null = null;
  private weatherCache: { key: string; sites: WeatherSites } | null = null;
  private pendingWeatherNotify = false;
  private arrivalTimer: ReturnType<typeof setTimeout> | undefined;
  private readonly pacer = new GpuPacer();
  /** What the view still waited for last; null once the renderer could draw it. */
  private startUp: Readiness | null = { done: 0, total: 1, hasDraft: false };
  private readonly storm = new LightningStorm();
  private flash: LightningFlash | null = null;
  private strikeTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly prefersCalm = calmMotion();
  private readonly liveResolution: LiveResolution;
  /** Apart from the one above: the simple shader is so fast that the full one would start with far too many rays. */
  private readonly draftResolution: LiveResolution;
  /** The view that the last drafts showed, and how many of them there were. */
  private draftKey = "";
  private draftFrames = 0;
  private readonly stripSize: StripSize;
  private readonly answerDelay = new AnswerDelay();
  private idleSampleMs = 0;
  private idleStripRow = 0;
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
    this.liveResolution = new LiveResolution(LIVE_PIXEL_FLOOR[this.deviceClass]);
    this.draftResolution = new LiveResolution(LIVE_PIXEL_FLOOR[this.deviceClass]);
    this.stripSize = new StripSize(STRIP_LIMITS[isHeadsetBrowser() ? "headset" : this.deviceClass]);
    this.quality = new QualityGovernor(this.renderer.capabilities.deviceClass, {
      initialChoice: loadSavedPreviewTier(),
      gpuName: this.renderer.capabilities.gpu,
      cores: typeof navigator !== "undefined" ? navigator.hardwareConcurrency : undefined,
      streamsSamples: renderer.streaming !== null,
      isHeadset: isHeadsetBrowser(),
    });
    this.settings = settings;
    this.cameraState = camera;
    this.scene = this.resolveCurrentScene(settings, camera);
    this.patches = new TerrainPatches({
      renderer: this.renderer,
      resolveScene: (origin) => this.resolveCurrentScene(this.settings, { ...origin, ...cameraWeather(this.weatherPlace) }),
      hasRoom: () => !this.pacer.isFull && this.renderer.canPrepare,
    });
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
    if (this.busy || !this.liveTerrainStale || this.contextLost || !showsPatch(this.currentFrame) || !this.rendererReady()) {
      return;
    }
    if (this.renderer.prepare(this.scene)) this.liveTerrainStale = false;
  }

  private scheduleTick(): void {
    if (this.disposed || this.animation !== 0 || this.contextLost || document.hidden) return;
    this.animation = requestAnimationFrame(this.tick);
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
    if (this.pendingWeatherNotify) {
      this.pendingWeatherNotify = false;
      this.listener.onWeatherPlaced(this.settings);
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
    this.cachedSurfaceElevationKm = this.renderer.surfaceLevelForFrame(this.currentFrame);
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
    const viewed = this.resolveLocation(settings, camera);
    return resolveScene(settings, viewed, this.resolveWeatherSites(settings, camera, viewed));
  }

  private resolveWeatherSites(settings: SceneSettings, camera: CameraState, viewed: EarthLocation): WeatherSites {
    if (camera.weatherLat === undefined && settings.weatherPlaces.length === 0) return { active: viewed, left: [] };
    const key = JSON.stringify([
      camera.weatherLat ?? viewed.latDeg,
      camera.weatherLon ?? viewed.lonDeg,
      settings.weatherPlaces.map(({ latDeg, lonDeg }) => [latDeg, lonDeg]),
    ]);
    if (this.weatherCache?.key !== key) this.weatherCache = { key, sites: weatherSitesOf(this.earthDem, { settings, camera }, viewed) };
    return this.weatherCache.sites;
  }

  /** The place whose clouds the settings show. */
  private get weatherPlace(): EarthCoords {
    const { weatherLat, weatherLon } = this.cameraState;
    if (weatherLat !== undefined && weatherLon !== undefined) return { latDeg: weatherLat, lonDeg: weatherLon };
    return patchOrigin({ scene: this.scene, camera: this.cameraState });
  }

  private get placeInView(): EarthCoords {
    return placeUnder({ scene: this.scene, camera: this.cameraState });
  }

  /** Keeps the settings and the place that they are for together, and tells the page about both. */
  private placeWeather({ settings, place }: PlacedSettings): SceneSettings {
    this.cameraState = { ...this.cameraState, ...cameraWeather(place) };
    this.pendingCameraNotify = true;
    this.pendingWeatherNotify = true;
    this.scheduleUiNotify();
    return settings;
  }

  /** Once a flight has ended at a place that has clouds of its own, the panel shows those. */
  private scheduleArrival(): void {
    clearTimeout(this.arrivalTimer);
    if (this.settings.weatherPlaces.length === 0) return;
    this.arrivalTimer = setTimeout(() => {
      const found = withWeatherFoundHere({ settings: this.settings, place: this.weatherPlace }, this.placeInView);
      if (!found) return;
      this.settings = this.placeWeather(found);
      this.changeScene(this.settings, this.cameraState);
      this.traceVersion += 1;
      this.touch();
    }, ARRIVAL_DELAY_MS);
  }

  /** Flies to another view. False when that is not possible here, or when the views are too close: the caller then shows it at once. */
  flyTo(destination: ViewState): boolean {
    if (!this.canFly) return false;
    const { scene, cameraState: camera, clock: time } = this;
    const target = this.resolveLocation(destination.settings, destination.camera);
    const goal = placeUnder({ scene: { ...scene, earth: target }, camera: destination.camera });
    if (!isWorthFlying(this.placeInView, goal)) return false;
    this.setPlaying(false);
    this.clearHeldInput();
    clearTimeout(this.arrivalTimer);
    const host = {
      renderer: this.renderer,
      resolveScene: (view: ViewState) => this.resolveCurrentScene(view.settings, view.camera),
      hasRoom: () => !this.pacer.isFull && this.renderer.canPrepare,
    };
    const course = new ViewFlight(host, { settings: this.settings, camera, scene, time }, destination);
    this.flight = { course, moment: { patchShare: this.patches.share, cut: 0 } };
    this.settings = destination.settings;
    this.patches.reset();
    this.listener.onFlight(true);
    this.touch();
    return true;
  }

  /** Ends the flight and shows the view that it leads to. */
  land(): CameraState {
    if (!this.flight) return this.cameraState;
    const { settings, camera } = this.flight.course.destination;
    return this.setView(settings, camera);
  }

  private endFlight(): void {
    if (!this.flight) return;
    this.flight = null;
    this.listener.onFlight(false);
  }

  /** Only a desktop draws fast enough to fly far, and all of its shaders must be there. */
  private get canFly(): boolean {
    if (this.deviceClass !== "desktop" || isHeadsetBrowser() || this.prefersCalm.matches) return false;
    if (this.contextLost || this.vrActive || this.busy || this.baking || this.startUp || document.hidden) return false;
    return this.renderer.isReady({ ...this.currentFrame, camera: { ...this.cameraState, altitude: SPACE_ALTITUDE_KM } });
  }

  private followFlight({ course }: NonNullable<ViewportController["flight"]>, seconds: number): void {
    const { scene, camera, time, patchShare, cut, isOver } = course.advance(seconds);
    if (isOver) {
      this.land();
      this.pendingCameraNotify = true;
      this.scheduleUiNotify();
      return;
    }
    this.flight = { course, moment: { patchShare, cut } };
    this.clock = time;
    this.applyPatchView({ scene, camera });
    this.pendingCameraNotify = true;
    this.scheduleUiNotify();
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
    if (next.terrainKey === this.scene.terrainKey) {
      this.patches.refresh();
    } else {
      this.patches.reset();
      this.beginBake();
    }
    this.scene = next;
  }

  setSettings(wanted: SceneSettings): void {
    // The page does not know of a place that was left a moment ago, so the places here count.
    let settings = { ...wanted, weatherPlaces: this.settings.weatherPlaces };
    if (areSettingsEqual(this.settings, settings)) return;
    if (this.flight) {
      this.settings = settings;
      this.flight.course.changeSettings(settings);
      return;
    }
    const gradeOnly = isGradeOnlyChange(this.settings, settings);
    if (settings.time !== this.settings.time) this.clock = settings.time;
    if (isWeatherChange(this.settings, settings)) {
      const before = { settings: this.settings, place: this.weatherPlace };
      const placed = withWeatherSetHere(before, settings, this.placeInView);
      if (placed.place !== before.place) settings = this.placeWeather(placed);
    }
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
      clamped.weatherLat !== this.cameraState.weatherLat ||
      clamped.weatherLon !== this.cameraState.weatherLon ||
      clamped.offsetX !== this.cameraState.offsetX ||
      clamped.offsetZ !== this.cameraState.offsetZ;
    this.setPlaying(false);
    this.clock = settings.time;
    const wasFlying = this.flight !== null;
    this.endFlight();
    if (!wasFlying && !settingsChanged && !cameraChanged && this.activeFrame?.time === this.clock) return this.cameraState;
    this.pendingCameraNotify = false;
    this.pendingSunNotify = null;
    this.clearHeldInput();
    const gradeOnly = settingsChanged && !cameraChanged && !wasFlying && isGradeOnlyChange(this.settings, settings);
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
    const clamped: CameraState = { ...camera, pitch: clampPitch(camera.pitch), altitude: clampAltitude(camera.altitude) };
    const originChanged = clamped.lat !== this.cameraState.lat || clamped.lon !== this.cameraState.lon;
    this.cameraState = clamped;
    this.cameraVersion += 1;
    const wasFlying = this.flight !== null;
    this.endFlight();
    if (originChanged || wasFlying) this.changeScene(this.settings, clamped);
    else if (!this.renderer.hasTerrain(this.scene)) this.patches.reset();
    this.touch();
    this.notifyViewListeners();
  }

  /** Applies flight movement. `seconds` is how long it took, or 0 when it was a single step. */
  private applyFlightCamera(camera: CameraState, seconds = 0): void {
    const clamped: CameraState = { ...camera, pitch: clampPitch(camera.pitch), altitude: clampAltitude(camera.altitude) };
    this.applyPatchView(this.patches.move(this.currentFrame, clamped, seconds));
    this.scheduleArrival();
    this.touch();
  }

  /** Makes the terrain that the view will need next, and moves onto it when it is done. */
  private followPatches(seconds: number): void {
    const { scene, cameraState } = this;
    this.applyPatchView(this.patches.advance(this.currentFrame, seconds));
    if (this.scene === scene && this.cameraState === cameraState) return;
    this.pendingCameraNotify = true;
    this.scheduleUiNotify();
  }

  private applyPatchView({ scene, camera }: PatchView): void {
    if (scene === this.scene && camera === this.cameraState) return;
    this.scene = scene;
    this.cameraState = camera;
    this.cameraVersion += 1;
    this.notifyViewListeners();
  }

  private surfaceLevelAt(x: number, z: number): number {
    return this.renderer.surfaceLevelForFrame({ ...this.currentFrame, camera: { ...this.cameraState, x, z } });
  }

  /**
   * Renders a wallpaper or share still progressively with strictly bounded GPU memory.
   * Requests run one after another, never interleaved, and cancel cleanly on abort.
   */
  renderStill(request: StillRequest): Promise<RenderedStill> {
    const frozen = { ...request, aspect: request.aspect ?? this.aspect };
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

  /** Builds what VR needs while the page is idle, so that little is left to do in the headset. */
  async warmUpVr(): Promise<void> {
    const rendering = this.renderer.vr;
    if (!rendering) return;
    // Connecting the context to the headset may reset it, so it happens before anything can be lost.
    await rendering.gl.makeXRCompatible();
    if (this.disposed) return;
    this.isVrExpected = true;
    this.followVrView(rendering);
    while (!this.disposed && (this.isMainViewPending() || !rendering.isReady(this.currentFrame))) await yieldToMain(VR_WARM_UP_POLL_MS);
  }

  /**
   * Shows the current view in the headset and paints it there, coarse first. Whatever the renderer still needs for it
   * is made meanwhile. The scene and its clock wait until the visit ends.
   */
  beginVrVisit(): VrVisit {
    const rendering = this.renderer.vr;
    if (!rendering) throw new Error("This renderer cannot draw for a headset.");
    if (this.vrActive) throw new Error("VR is already running.");
    if (this.stillRequests > 0) throw new Error("A picture is being saved. Wait until it is done.");
    const { gl } = rendering;
    this.vrActive = true;
    return {
      gl,
      outlook: outlookFor(this.cameraState),
      findPicture: () => this.findVrPicture(rendering),
      findScenery: () => ({ scene: this.scene, camera: this.cameraState }),
      loadingProgress: () => this.vrLoadingProgress,
      onProgress: (step, percent) => this.vrSafety.note({ step, percent }),
      end: () => this.endVrVisit(),
    };
  }

  private endVrVisit(): void {
    this.vrSafety.clear();
    this.vrActive = false;
    this.lastTick = 0;
    if (this.disposed) return;
    this.resize();
    this.touch();
  }

  /** How far a stored picture has come, or else what the renderer needs before it can paint one. */
  private get vrLoadingProgress(): number {
    const stored = this.vrView?.stored;
    if (stored?.isLoading) return stored.progress;
    return this.startUp ? (this.startUp.done / this.startUp.total) * START_UP_SHARE : START_UP_SHARE;
  }

  /** The picture of the current view; null while it is loaded, or while its terrain or the shaders are still being made. */
  private findVrPicture(rendering: VrRendering): VrPicture | null {
    const view = this.followVrView(rendering);
    if (view.stored?.isLoading) return null;
    return view.stored?.picture ?? (view.painted ??= this.paintVrPicture(rendering));
  }

  private paintVrPicture(rendering: VrRendering): VrPicture | null {
    if (!this.finishStartUp() || !rendering.isReady(this.currentFrame) || !this.preparePreview()) return null;
    if (this.cameraState.altitude < ORBITAL_SKIP_BAKE_KM && !this.renderer.prepare(this.scene)) return null;
    // The new terrain may have moved the camera.
    if (!this.isVrViewCurrent) return null;
    return rendering.paint({ ...this.currentFrame, patchShare: 1 }, this.vrSafety.allowedSteps);
  }

  /** Keeps to the page's view. A gallery scene that nobody changed starts to load its stored picture. */
  private followVrView(rendering: VrRendering): VrView {
    const { gl } = rendering;
    // A headset that dropped its context gets a new one, which has none of the old pictures.
    if (this.vrView?.gl === gl && this.isVrViewCurrent) return this.vrView;
    this.discardVr();
    const { settings, cameraState: camera, clock: time } = this;
    const url = vrSceneUrl({ settings: { ...settings, time }, camera });
    this.vrView = {
      gl,
      frame: this.currentFrame,
      stored: url === null ? null : new StoredVrScene({ gl, urls: [url] }),
      painted: null,
    };
    return this.vrView;
  }

  private get currentFrame(): Frame {
    const { patchShare, cut } = this.flight?.moment ?? { patchShare: this.patches.share, cut: 0 };
    return { scene: this.scene, camera: this.cameraState, time: this.clock, patchShare, cut };
  }

  /** A picture belongs to one view: after any change it would show the wrong place. */
  private get isVrViewCurrent(): boolean {
    if (!this.vrView) return false;
    const { scene, camera, time } = this.vrView.frame;
    return scene === this.scene && camera === this.cameraState && time === this.clock;
  }

  private discardVr(): void {
    this.vrView?.stored?.dispose();
    this.vrView?.painted?.dispose();
    this.vrView = null;
  }

  private isMainViewPending(): boolean {
    if (this.vrActive || document.hidden || this.baking || this.contextLost || !this.rendererReady()) return true;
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

  private async waitUntilSceneReady(scene: ResolvedScene, camera: CameraState, signal?: AbortSignal): Promise<void> {
    while (!this.renderer.isReady({ scene, camera, time: 0 })) {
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
    const scene = resolveScene(request.settings, location, weatherSitesOf(this.earthDem, request, location));
    await this.waitUntilSceneReady(scene, request.camera, request.signal);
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
    const { settings, camera, width, height, signal } = request;
    const isLarge = width * height > TILED_EXPORT_MIN_PIXELS;
    return this.withWholeGpu({ settings, camera, longEdgePx: Math.max(width, height), signal }, (scene) => {
      if (isLarge) this.discardVr();
      return isLarge ? this.renderBoundedTiledStill(scene, request) : this.renderSmallStill(scene, request);
    });
  }

  /** Traces the surroundings of a view in full quality into a file that VR shows at once. */
  async bakeVrScene({ settings, camera }: ViewState, options: BakeOptions = {}): Promise<Blob> {
    const { signal } = options;
    // Thumbnails make room, and VR does not start meanwhile.
    this.stillRequests++;
    try {
      // The page first shows that the work has begun.
      await nextFrame();
      await yieldToMain();
      return await this.withWholeGpu({ settings, camera, longEdgePx: VR_BAKE_STAR_EDGE_PX, signal }, async (scene) => {
        const { vr } = this.renderer;
        if (!vr) throw new Error("This browser cannot draw for a headset.");
        const frame: Frame = { scene, camera, time: settings.time };
        while (!vr.isReady(frame)) {
          if (this.disposed || signal?.aborted) throw new DOMException("Render cancelled", "AbortError");
          await nextFrame();
        }
        const picture = await vr.bake(frame, options);
        // Tiles that arrive after the end of the renderer are dropped, so this picture may have holes.
        if (this.disposed) throw new DOMException("Render cancelled", "AbortError");
        return picture;
      });
    } finally {
      this.stillRequests--;
    }
  }

  /** Stops the page's own view, prepares the terrain and the stars of another one, and works with them. */
  private async withWholeGpu<Result>(
    { settings, camera, longEdgePx, signal }: GpuRequest,
    work: (scene: ResolvedScene) => Promise<Result>,
  ): Promise<Result> {
    const location =
      camera.lat !== undefined && camera.lon !== undefined && this.earthCache?.key === `c:${camera.lat},${camera.lon}`
        ? this.earthCache.location
        : resolveEarthLocation(this.earthDem, settings, camera);
    const scene = resolveScene(settings, location, weatherSitesOf(this.earthDem, { settings, camera }, location));
    const stopIfCancelled = () => {
      if (this.disposed || signal?.aborted) throw new DOMException("Render cancelled", "AbortError");
    };
    await this.waitUntilSceneReady(scene, camera, signal);
    while (this.busy) {
      stopIfCancelled();
      await nextFrame();
    }
    stopIfCancelled();
    this.busy = true;
    try {
      this.releasePreviewTarget();
      await this.renderer.prepareStillStarMap(scene, camera.altitude, longEdgePx);
      stopIfCancelled();
      const isAnotherTerrain = scene.terrainKey !== this.scene.terrainKey || scene.shadowKey !== this.scene.shadowKey;
      if (isAnotherTerrain) this.liveTerrainStale = true;
      while (camera.altitude < ORBITAL_SKIP_BAKE_KM && !this.renderer.prepare(scene)) {
        stopIfCancelled();
        await nextFrame();
      }
      return await work(scene);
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
        encode: (format) => encodeImage(image, format),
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
              adaptive: true,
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
        encode: (format) => encodeCanvas(canvas, format),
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
    if (this.target) this.renderer.disposeTarget(this.target);
    this.target = null;
    this.targetKey = "";
    this.idleStripRow = 0;
  }

  dispose(): void {
    this.disposed = true;
    this.discardVr();
    clearTimeout(this.arrivalTimer);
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
    if (this.strikeTimer !== null) clearTimeout(this.strikeTimer);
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
    // A new size empties the canvas, and nothing is drawn on the page during VR.
    if (this.vrActive) return;
    if (nextWidth === this.canvas.width && nextHeight === this.canvas.height) return;
    this.canvas.width = nextWidth;
    this.canvas.height = nextHeight;
    this.targetKey = "";
    this.idleStripRow = 0;
    this.scheduleTick();
    this.notifyViewListeners();
  }

  private isInteracting(now: number): boolean {
    return this.flight !== null || this.drag !== null || this.keys.size > 0 || now - this.lastInteraction < SETTLE_MS;
  }

  private rememberFrame(frame: Frame): void {
    this.activeFrame = frame;
    this.activeSettings = this.settings;
    this.notifyViewListeners();
  }

  /** Whether a phone or headset still works on earlier pieces: more of them would hold up its whole browser. */
  private get isBehind(): boolean {
    return this.deviceClass === "mobile" && this.pacer.isFull;
  }

  /** Counts the piece of start-up work or terrain that was just sent to the GPU of a phone or headset. */
  private paceMobile(): void {
    if (this.deviceClass === "mobile") this.pacer.track(this.renderer.streaming?.afterWork() ?? this.afterLiveFrame(), () => {});
  }

  /** Whether the view can be drawn with the simple shader only, because the full one still compiles. */
  private get isDrafting(): boolean {
    return this.startUp?.hasDraft ?? false;
  }

  /** Goes on with what the renderer needs before it can draw this view. True once all of it is there. */
  private finishStartUp(): boolean {
    if (this.startUp && this.isBehind) return false;
    const readiness = this.renderer.startUp(this.currentFrame);
    const isReady = readiness.done === readiness.total;
    if (!isReady) this.paceMobile();
    const next = isReady ? null : readiness;
    const { startUp: last } = this;
    if (next?.done !== last?.done || next?.total !== last?.total || next?.hasDraft !== last?.hasDraft) this.listener.onStartUp(next);
    this.startUp = next;
    if (!isReady && showsPatch(this.currentFrame) && !this.isBehind && this.renderer.canPrepare) this.preparePreview();
    return isReady;
  }

  /** Bakes a piece of the terrain, or on a GPU that takes work ahead as many as keep it busy: no picture is waiting. */
  private prepareTerrain(streaming: StreamingSupport | null): boolean {
    if (!streaming && !this.renderer.hasTerrain(this.scene)) {
      if (this.isBehind) return false;
      this.paceMobile();
    }
    let ready = this.renderer.prepare(this.scene, "preview");
    while (streaming && !ready && !this.pacer.isFull) {
      this.pacer.track(streaming.afterWork(), () => {});
      ready = this.renderer.prepare(this.scene, "preview");
    }
    return ready;
  }

  private preparePreview(): boolean {
    const ready = !showsPatch(this.currentFrame) || this.prepareTerrain(this.renderer.streaming);
    if (!ready) {
      if (this.activeFrame?.scene.terrainKey !== this.scene.terrainKey) this.beginBake();
      return false;
    }
    if (this.baking) {
      this.baking = false;
      this.listener.onBaking(false);
    }
    return true;
  }

  private handleRecoverableContextLoss(problem: Error | null): void {
    if (this.contextLost) return;
    this.contextLost = true;
    this.vrSafety.recordCrash();
    this.discardVr();
    cancelAnimationFrame(this.animation);
    this.animation = 0;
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
    const elapsed = (now - (this.lastTick || now)) / 1000;
    const dt = Math.min(0.1, elapsed);
    this.lastTick = now;
    if (this.busy || this.vrActive) {
      this.scheduleTick();
      return;
    }
    if ((this.isVrExpected || this.vrView) && this.renderer.vr) this.followVrView(this.renderer.vr);

    try {
      if (!this.finishStartUp() && !this.isDrafting) {
        this.scheduleTick();
        return;
      }
      if (!this.preparePreview()) {
        this.scheduleTick();
        return;
      }
      if (this.flight) {
        this.followFlight(this.flight, Math.min(LONGEST_FLIGHT_STEP_S, elapsed));
      } else {
        this.flyWithKeys(dt);
        this.followPatches(dt);
      }
      if (showsPatch(this.currentFrame) && !this.renderer.hasTerrain(this.scene)) {
        this.scheduleTick();
        return;
      }

      this.followStorm(now / 1000);
      const moving = this.isInteracting(now) || this.patches.isSettling(this.currentFrame) || this.renderer.isFading;
      if (this.renderer.streaming) {
        this.drawStreamed(this.renderer.streaming, { moving, deltaSeconds: dt });
        return;
      }
      if ((moving || this.playing) && this.pacer.isFull) {
        // More frames would only wait in the GPU's queue, and the view would trail behind the input.
        this.scheduleTick();
        return;
      }
      if (!moving && !this.playing && this.pacer.isBusy) {
        this.scheduleTick();
        return;
      }

      if (this.playing) this.clock += dt;
      const animating = this.playing && !moving;
      const draft = this.isDrafting;
      const snapshot = this.quality.getSnapshot();
      const budget = snapshot.budget;
      const livePixels = moving ? budget.motionPixelBudget : budget.playPixelBudget;
      const isLive = moving || animating;
      const pixelBudget = !isLive && !draft
        ? budget.idlePixelBudget
        : this.deviceClass === "mobile"
          ? this.liveResolution.pixels(livePixels)
          : livePixels;
      const pixels = this.canvas.width * this.canvas.height;
      const scale = Math.min(1, Math.sqrt(pixelBudget / Math.max(1, pixels)));
      const width = Math.max(1, Math.round(this.canvas.width * scale));
      const height = Math.max(1, Math.round(this.canvas.height * scale));
      const quality = moving ? QUALITY.motion : budget.quality;
      const target = this.ensureTarget(width, height, moving, quality);
      const stillSamples = draft ? FRAMES_OF_RESTING_DRAFT : budget.previewSamples;
      const total = isLive ? 1 : stillSamples;
      const frame = this.currentFrame;
      if (this.playing) target.samples = 0;

      if (!animating && target.samples >= total) {
        if (this.gradeDirty) {
          this.present(target, frame, isLive ? "live" : "still");
          this.rememberFrame(frame);
          this.gradeDirty = false;
        }
        if (draft || moving || this.playing || this.keys.size > 0 || this.drag !== null) {
          this.scheduleTick();
        }
        return;
      }

      const isFirstSampleLight = !isLive && target.samples === 0 && this.deviceClass === "mobile";
      const sampleQuality = isFirstSampleLight ? QUALITY.low : quality;
      if (isLive) {
        this.idleStripRow = 0;
        this.renderer.accumulate(target, frame, { quality, waterDetail: moving ? 0.5 : budget.waterDetail, live: true, draft });
      } else {
        this.drawStrip(target, frame, { quality: sampleQuality, waterDetail: budget.waterDetail, draft });
      }
      if (this.idleStripRow === 0) {
        this.liveTerrainStale = false;
        this.cachedSurfaceElevationKm = this.renderer.surfaceLevelForFrame(frame);
        this.present(target, frame, isLive ? "live" : "still");
        this.rememberFrame(frame);
        this.gradeDirty = false;
        this.reportConvergence(animating ? total : target.samples, total);
      }
      if (isLive) this.pacer.track(this.afterLiveFrame(), (milliseconds) => this.liveResolution.record(milliseconds, livePixels));

      if (draft || isLive || this.playing || this.keys.size > 0 || this.drag !== null || target.samples < total || this.idleStripRow > 0) {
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
        if (this.renderer.backend === "webgpu") {
          // No smaller preview is left, but a simpler renderer may still fit.
          this.handleRecoverableContextLoss(problem);
          return;
        }
      }
      this.listener.onBaking(false);
      const fatal = problem instanceof GpuCapabilityError;
      this.listener.onError(problem instanceof Error ? problem.message : String(problem), fatal);
    }
  };

  /** A draft counts as one live frame: were it refined, the finished picture over the view would give way to it. */
  private reportConvergence(samples: number, total: number): void {
    if (this.isDrafting) this.listener.onConverge(1, 1);
    else this.listener.onConverge(samples, total);
  }

  /** Whether the time of the last sample tells how fast this GPU is. A draft is faster, and the first samples include one-time bakes. */
  private isTypicalSample(target: ImageTarget): boolean {
    return !this.isDrafting && target.samples > SAMPLES_WITH_BAKES;
  }

  /** Lets lightning strike. A still view then only repeats the lens pass, and rests between two strikes. */
  private followStorm(now: number): void {
    if (this.prefersCalm.matches) return;
    const { eye, forward } = this.renderer.basis(this.currentFrame);
    const wasLit = this.flash !== null;
    this.flash = this.storm.flashAt(now, this.scene, { eye, forward, groundHeight: (x, z) => this.renderer.surfaceLevel(this.scene, x, z) });
    if (this.strikeTimer !== null) clearTimeout(this.strikeTimer);
    this.strikeTimer = null;
    if (this.flash || wasLit) {
      this.gradeDirty = true;
      this.scheduleTick();
      return;
    }
    const wait = this.storm.secondsToNext(now);
    if (wait !== null) this.strikeTimer = setTimeout(() => this.scheduleTick(), wait * 1000);
  }

  private present(target: ImageTarget, frame: Frame, mode: PresentMode): void {
    this.renderer.present(target, this.flash ? { ...frame, flash: this.flash } : frame, mode);
  }

  /** Settles once the GPU has drawn the frame just sent. Looks more often than once per frame, to measure it well. */
  private async afterLiveFrame(): Promise<void> {
    const fence = this.renderer.createFence();
    if (!fence) return;
    while (!this.contextLost && !this.disposed && !this.renderer.isFenceDone(fence)) await yieldToMain(FENCE_POLL_MS);
    this.renderer.deleteFence(fence);
  }

  /** One tick on a renderer that takes work ahead: a live frame, or as many strips of the still average as fit. */
  private drawStreamed(streaming: StreamingSupport, { moving, deltaSeconds }: { readonly moving: boolean; readonly deltaSeconds: number }): void {
    if (this.playing) this.clock += deltaSeconds;
    if (this.pacer.isFull) {
      this.scheduleTick();
      return;
    }
    const { budget } = this.quality.getSnapshot();
    const frame = this.currentFrame;
    if (this.isDrafting) this.drawDraft(streaming, frame, budget);
    else if (moving || this.playing) this.drawLiveFrame(streaming, frame, budget);
    else this.refineStill(streaming, frame, budget);
  }

  /** Follows the view with the simple shader. A view at rest gets the few frames that make it smooth, then waits. */
  private drawDraft(streaming: StreamingSupport, frame: Frame, budget: TierBudget): void {
    const key = [this.traceVersion, this.cameraVersion, this.canvas.width, this.canvas.height].join("|");
    if (key !== this.draftKey || this.playing || this.gradeDirty) this.draftFrames = 0;
    this.draftKey = key;
    if (this.draftFrames >= FRAMES_OF_RESTING_DRAFT) {
      this.scheduleTick();
      return;
    }
    this.draftFrames += 1;
    this.drawLiveFrame(streaming, frame, budget);
  }

  private drawLiveFrame(streaming: StreamingSupport, frame: Frame, budget: TierBudget): void {
    this.idleStripRow = 0;
    this.idleSampleMs = 0;
    const mostPixels = budget.playPixelBudget;
    const quality = Math.min(budget.quality, QUALITY.medium) as Quality;
    const draft = this.isDrafting;
    const resolution = draft ? this.draftResolution : this.liveResolution;
    const target = this.targetWithin(resolution.pixels(mostPixels), "live", quality);
    target.samples = 0;
    this.renderer.accumulate(target, frame, { quality, waterDetail: budget.waterDetail, live: true, draft });
    this.present(target, frame, "live");
    this.pacer.track(streaming.afterWork(), (milliseconds) => resolution.record(milliseconds, mostPixels));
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
    if (!this.pacer.isBusy && target.samples < budget.previewSamples) {
      this.drawStrip(target, frame, { quality: budget.quality, waterDetail: budget.waterDetail });
    }
    this.liveTerrainStale = false;
    if (target.samples > samplesBefore || (this.gradeDirty && target.samples > 0)) {
      this.cachedSurfaceElevationKm = this.renderer.surfaceLevelForFrame(frame);
      this.present(target, frame, "still");
      this.rememberFrame(frame);
      this.gradeDirty = false;
    }
    this.listener.onConverge(target.samples + this.idleStripRow / target.height, budget.previewSamples);
    if (target.samples < budget.previewSamples) this.scheduleTick();
  }

  /**
   * Adds the next strip to the average of a still view. Callers send one per tick, and none while the GPU is busy:
   * the browser needs the time between two strips to draw its own page.
   */
  private drawStrip(target: ImageTarget, frame: Frame, options: AccumulateOptions): void {
    if (target.samples === 0 && this.idleStripRow === 0) {
      this.stripSize.startView();
      this.idleSampleMs = 0;
    }
    const { height } = target;
    const firstRow = this.idleStripRow;
    const rows = this.stripSize.rows(height, firstRow);
    this.renderer.accumulate(target, frame, { ...options, adaptive: true, region: { x: 0, y: firstRow, width: target.width, height: rows } });
    const completesSample = firstRow + rows >= height;
    this.idleStripRow = completesSample ? 0 : firstRow + rows;
    if (completesSample) this.renderer.completeSample(target);
    const isTypicalSample = completesSample && this.isTypicalSample(target);
    this.pacer.track(this.renderer.streaming?.afterWork() ?? this.afterLiveFrame(), (milliseconds) => {
      const workMs = this.answerDelay.workIn(milliseconds);
      this.stripSize.record(workMs, { firstRow, rows, height });
      this.idleSampleMs += workMs;
      if (!completesSample) return;
      const sampleMs = this.quality.judgesWholeSamples ? this.idleSampleMs : milliseconds;
      this.idleSampleMs = 0;
      if (isTypicalSample) this.recordSampleTime(sampleMs);
    });
  }

  private recordSampleTime(milliseconds: number): void {
    const changesBudget = !this.disposed && this.quality.recordSampleTime(milliseconds);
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
    return this.renderer.isReady(this.currentFrame);
  }

  private ensureTarget(width: number, height: number, moving: boolean, quality: number): ImageTarget {
    // A picture in full detail must not build on a draft.
    const detail = this.isDrafting ? "draft" : quality;
    const key = `${this.traceVersion}|${this.cameraVersion}|${width}|${height}|${moving ? 1 : 0}|${detail}`;
    const sized = this.target && this.target.width === width && this.target.height === height;
    if (!sized || key !== this.targetKey) this.idleStripRow = 0;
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
      surfaceLevel: (x, z) => this.surfaceLevelAt(x, z),
    });
    this.applyFlightCamera(nextCamera, dt);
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
    const surfaceDelta = this.surfaceLevelAt(nextX, nextZ) - this.surfaceLevelAt(camera.x, camera.z);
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
    if (this.flight || (event.pointerType === "mouse" && event.button !== 0 && event.button !== 2)) return;
    this.canvas.setPointerCapture(event.pointerId);
    this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    this.lastInteraction = performance.now();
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
    if (this.flight || Math.abs(deltaPx) < WHEEL_MIN_PX) return;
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
    if (this.flight) return;
    this.keys.add(event.code);
    this.lastInteraction = performance.now();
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
