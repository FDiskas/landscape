import {
  clampAltitude,
  clampPitch,
  DEG,
  fovForAspect,
  type CameraState,
} from "../engine/camera";
import {
  BOOST_SPEED_SCALE,
  normalizeCursorOffset,
  stepCameraFlight,
  type CursorOffset,
  type FlightControls,
} from "../engine/cameraFlight";
import { DEVICE_PROFILES, REDUCED_PRECISION_NOTICE, type DeviceClass, type GpuCapabilities } from "../engine/capabilities";
import {
  cameraEarthCoords,
  sampleEarthLocation,
  seedToEarthLocation,
  transportYaw,
  type EarthDem,
  type EarthLocation,
} from "../engine/earthDem";
import { GpuAllocationError } from "../engine/gl";
import type { AccumulationTarget } from "../engine/accumulationTarget";
import { QUALITY, type Frame, type Region } from "../engine/frame";
import { LandscapeRenderer } from "../engine/renderer";
import { resolveScene, type ResolvedScene, type SceneSettings } from "../engine/settings";
import type { BirdView } from "./birds";
import { meanBrightness } from "./exportImage";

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

const PREVIEW_SAMPLES = 40;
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
const SUN_DRAG_BEARING = 0.25;
const SUN_DRAG_ELEVATION = 0.15;
const SUN_ELEVATION_RANGE = [-8, 75] as const;
const LOCAL_RECENTER_RADIUS_KM = 14;
const ORBITAL_RECENTER_ALTITUDE_KM = 35;
const STEER_KEYS = new Set(["KeyW", "KeyA", "KeyS", "KeyD"]);
const MOVE_KEYS = new Set([...STEER_KEYS, "KeyQ", "KeyE", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]);

const nextFrame = () => new Promise<number>((resolve) => requestAnimationFrame(resolve));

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

function isTypingTarget(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));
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

/** Shifts local (x, z) displacement into geographic (lat, lon) with parallel-transported yaw to avoid polar spin. */
function recenterCameraOnEarth(camera: CameraState, origin: EarthLocation): CameraState {
  const distanceKm = Math.hypot(camera.x, camera.z);
  const threshold = camera.altitude >= ORBITAL_RECENTER_ALTITUDE_KM ? 0.05 : LOCAL_RECENTER_RADIUS_KM;
  if (distanceKm < threshold) return camera;
  const baseOrigin = { latDeg: camera.lat ?? origin.latDeg, lonDeg: camera.lon ?? origin.lonDeg };
  const nextCoords = cameraEarthCoords(baseOrigin, camera);
  const nextYaw = transportYaw(baseOrigin, nextCoords, camera.yaw);
  return { ...camera, x: 0, z: 0, yaw: nextYaw, lat: nextCoords.latDeg, lon: nextCoords.lonDeg };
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
  private drag: { pointerId: number; x: number; y: number; bearing: number; elevation: number } | null = null;
  private readonly pointers = new Map<number, { x: number; y: number }>();
  private pinchDistance: number | null = null;
  private contextLost = false;
  private cursorOffset: CursorOffset | null = null;
  private readonly keys = new Set<string>();
  private boost = false;
  private busy = false;
  private stillQueue: Promise<unknown> = Promise.resolve();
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
    this.renderer = LandscapeRenderer.create(canvas, earthDem);
    this.settings = settings;
    this.cameraState = camera;
    this.scene = resolveScene(settings, resolveEarthLocation(earthDem, settings, camera));
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas);
    this.resize();
    this.attachInput();
    this.animation = requestAnimationFrame(this.tick);
  }

  get earthLocation(): EarthLocation {
    return resolveEarthLocation(this.earthDem, this.settings, this.cameraState);
  }

  get camera(): CameraState {
    return this.cameraState;
  }

  /** Ground or water surface elevation (km ASL) directly beneath the camera. */
  get surfaceElevationKm(): number {
    return this.renderer.surfaceLevelForFrame({ scene: this.scene, camera: this.cameraState, time: this.clock });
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
    const frame: Frame = { scene: this.scene, camera: this.cameraState, time: this.clock };
    return decorate ? decorated(image, (context) => decorate(context, this.viewOf(frame, image.width, image.height))) : image;
  }

  setSettings(settings: SceneSettings): void {
    this.settings = settings;
    this.scene = resolveScene(settings, resolveEarthLocation(this.earthDem, settings, this.cameraState));
    this.touch();
  }

  setMode(mode: InteractionMode): void {
    this.mode = mode;
  }

  /** Plays or pauses the animation: drifting clouds (and the birds drawn over the view). */
  setPlaying(playing: boolean): void {
    this.playing = playing;
    this.touch();
  }

  /** The view as the birds see it: drawn into an image of the given size. */
  birdView(width: number, height: number): BirdView {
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

  setCamera(camera: CameraState, recenter = false): void {
    const clamped: CameraState = { ...camera, pitch: clampPitch(camera.pitch), altitude: clampAltitude(camera.altitude) };
    const next = recenter ? recenterCameraOnEarth(clamped, this.scene.earth) : clamped;
    const originChanged = next.lat !== this.cameraState.lat || next.lon !== this.cameraState.lon;
    this.cameraState = next;
    if (originChanged) {
      this.scene = resolveScene(this.settings, resolveEarthLocation(this.earthDem, this.settings, next));
    }
    this.touch();
  }

  /**
   * Renders a still in tiles across animation frames so the page stays
   * responsive. Requests run one after another, never interleaved.
   */
  renderStill(request: StillRequest): Promise<ImageData> {
    const result = this.stillQueue.then(() => this.renderStillNow(request));
    this.stillQueue = result.catch(() => undefined);
    return result;
  }

  private async renderStillNow(request: StillRequest): Promise<ImageData> {
    const scene = resolveScene(request.settings, resolveEarthLocation(this.earthDem, request.settings, request.camera));
    while (!this.renderer.isReady(scene)) await nextFrame();
    if (request.signal?.aborted) throw new DOMException("Render cancelled", "AbortError");
    this.busy = true;
    try {
      this.releasePreviewTarget();
      const target = this.allocateStillTarget(request.width, request.height);
      try {
        return await this.accumulateStill(target, scene, request);
      } finally {
        this.renderer.disposeTarget(target);
      }
    } finally {
      this.busy = false;
      // Restore the live scene's baked heightfield so thumbnails/exports never leave stale terrain bound.
      if (!this.contextLost && this.cameraState.altitude < 28 && this.rendererReady()) {
        this.renderer.prepare(this.scene);
      }
    }
  }

  private async accumulateStill(target: AccumulationTarget, scene: ResolvedScene, request: StillRequest): Promise<ImageData> {
    const { width, height } = target;
    const { samples } = request;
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
        const started = performance.now();
        const end = Math.min(tiles.length, index + perFrame);
        for (; index < end; index++) this.renderer.accumulate(target, frame, QUALITY.final, tiles[index]);
        done += perFrame;
        request.onProgress?.(Math.min(1, done / total));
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
  private allocateStillTarget(requestedWidth: number, requestedHeight: number): AccumulationTarget {
    let width = requestedWidth;
    let height = requestedHeight;
    for (;;) {
      try {
        return this.renderer.createStillTarget(width, height);
      } catch (problem) {
        if (!(problem instanceof GpuAllocationError)) throw problem;
        const smaller = { width: Math.floor(width * STILL_SHRINK), height: Math.floor(height * STILL_SHRINK) };
        if (Math.max(smaller.width, smaller.height) < STILL_SMALLEST_EDGE) throw new StillMemoryError(problem);
        ({ width, height } = smaller);
      }
    }
  }

  dispose(): void {
    cancelAnimationFrame(this.animation);
    this.resizeObserver.disconnect();
    this.detachInput();
    if (this.target) this.renderer.disposeTarget(this.target);
  }

  private touch(): void {
    this.lastInteraction = performance.now();
  }

  private resize(): void {
    const ratio = Math.min(devicePixelRatio, MAX_DEVICE_PIXEL_RATIO);
    this.canvas.width = Math.max(1, Math.round(this.canvas.clientWidth * ratio));
    this.canvas.height = Math.max(1, Math.round(this.canvas.clientHeight * ratio));
    this.targetKey = "";
  }

  private isInteracting(now: number): boolean {
    return this.drag !== null || this.keys.size > 0 || now - this.lastInteraction < SETTLE_MS;
  }

  private readonly tick = (now: number): void => {
    this.animation = requestAnimationFrame(this.tick);
    const dt = Math.min(0.1, (now - (this.lastTick || now)) / 1000);
    this.lastTick = now;
    if (this.busy || this.contextLost || !this.rendererReady()) return;
    this.flyWithKeys(dt);
    if (this.playing) this.clock += dt;
    const moving = this.isInteracting(now);
    const animating = this.playing && !moving;
    const budget = moving ? MOTION_PIXEL_BUDGET : animating ? PLAY_PIXEL_BUDGET : IDLE_PIXEL_BUDGET;
    const pixels = this.canvas.width * this.canvas.height;
    const scale = Math.min(1, Math.sqrt(budget / pixels));
    const width = Math.max(1, Math.round(this.canvas.width * scale));
    const height = Math.max(1, Math.round(this.canvas.height * scale));
    const target = this.ensureTarget(width, height, moving);
    const total = moving || animating ? 1 : PREVIEW_SAMPLES;
    if (!animating && target.samples >= total) return;
    // Playing, the image is a running average of the last few frames, so drifting clouds stay smooth.
    // Stepping back by two keeps the ping-pong texture each sample writes.
    if (animating && target.samples >= PLAY_HISTORY + 2) target.samples -= 2;
    const frame: Frame = { scene: this.scene, camera: this.cameraState, time: this.clock };
    this.renderer.accumulate(target, frame, moving ? QUALITY.motion : QUALITY.preview);
    this.renderer.resolve(target, frame, { framebuffer: null, width: this.canvas.width, height: this.canvas.height });
    this.listener.onConverge(animating ? total : target.samples, total);
  };

  /** False while shaders still build in the background; a failed build stops the loop and reports it. */
  private rendererReady(): boolean {
    try {
      return this.renderer.isReady(this.scene);
    } catch (problem) {
      cancelAnimationFrame(this.animation);
      this.listener.onError(problem instanceof Error ? problem.message : String(problem));
      return false;
    }
  }

  private ensureTarget(width: number, height: number, moving: boolean): AccumulationTarget {
    const key = JSON.stringify([this.settings, this.cameraState, width, height, moving]);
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

  private flyWithKeys(dt: number): void {
    if (this.keys.size === 0) return;
    const has = (...codes: string[]) => codes.some((code) => this.keys.has(code));
    const controls: FlightControls = {
      forward: (has("KeyW", "ArrowUp") ? 1 : 0) - (has("KeyS", "ArrowDown") ? 1 : 0),
      strafe: (has("KeyD", "ArrowRight") ? 1 : 0) - (has("KeyA", "ArrowLeft") ? 1 : 0),
      climb: (has("KeyE") ? 1 : 0) - (has("KeyQ") ? 1 : 0),
      speedScale: this.boost ? BOOST_SPEED_SCALE : 1,
      steering: this.drag === null && this.hasSteeringKey() ? this.cursorOffset : null,
    };
    const nextCamera = stepCameraFlight(this.cameraState, controls, {
      deltaSeconds: dt,
      surfaceLevel: (x, z) => this.renderer.surfaceLevel(this.scene, x, z),
    });
    this.setCamera(nextCamera, true);
    this.listener.onCameraChange(this.cameraState);
  }

  private moveCameraForward(distance: number): void {
    const camera = this.cameraState;
    const cosPitch = Math.cos(camera.pitch);
    const deltaX = Math.sin(camera.yaw) * cosPitch * distance;
    const deltaY = Math.sin(camera.pitch) * distance;
    const deltaZ = Math.cos(camera.yaw) * cosPitch * distance;
    this.setCamera(
      {
        ...camera,
        x: camera.x + deltaX,
        z: camera.z + deltaZ,
        altitude: clampAltitude(camera.altitude + deltaY),
      },
      true,
    );
    this.listener.onCameraChange(this.cameraState);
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
        const step = deltaPx * 0.004 * (0.25 + this.cameraState.altitude * 1.8);
        if (Math.abs(step) > 1e-6) this.moveCameraForward(step);
      }
      this.pinchDistance = nextDist;
      return;
    }
    if (!this.drag || this.drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - this.drag.x;
    const dy = event.clientY - this.drag.y;
    const sunDrag = this.mode === "sun" || (event.buttons & 2) !== 0;
    if (sunDrag) {
      const [low, high] = SUN_ELEVATION_RANGE;
      const bearing = ((this.drag.bearing + dx * SUN_DRAG_BEARING + 540) % 360) - 180;
      const elevation = Math.min(high, Math.max(low, this.drag.elevation - dy * SUN_DRAG_ELEVATION));
      this.listener.onSunDrag({ bearing, elevation });
      return;
    }
    const radiansPerPixel = (this.cameraState.fov * DEG) / Math.max(1, this.canvas.clientHeight);
    this.drag = { ...this.drag, x: event.clientX, y: event.clientY };
    this.setCamera({
      ...this.cameraState,
      yaw: this.cameraState.yaw - dx * radiansPerPixel,
      pitch: this.cameraState.pitch + dy * radiansPerPixel,
    });
    this.listener.onCameraChange(this.cameraState);
  };

  private readonly onPointerUp = (event: PointerEvent): void => {
    if (this.canvas.hasPointerCapture(event.pointerId)) this.canvas.releasePointerCapture(event.pointerId);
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
      };
    } else if (this.pointers.size === 0) {
      this.drag = null;
    }
    this.touch();
  };

  private readonly onWheel = (event: WheelEvent): void => {
    event.preventDefault();
    const distance = -event.deltaY * 0.0006 * (0.25 + this.cameraState.altitude * 2);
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
      this.renderer = LandscapeRenderer.create(this.canvas, this.earthDem);
      this.contextLost = false;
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
    if (isTypingTarget(event.target) || !MOVE_KEYS.has(event.code)) return;
    event.preventDefault();
    this.keys.add(event.code);
  };

  private readonly onKeyUp = (event: KeyboardEvent): void => {
    this.boost = event.shiftKey;
    this.keys.delete(event.code);
    this.touch();
  };

  private readonly onCursorMove = (event: PointerEvent): void => {
    if (event.pointerType === "touch") return;
    this.cursorOffset = normalizeCursorOffset({ x: event.clientX, y: event.clientY }, this.canvas.getBoundingClientRect());
  };

  private readonly onCursorLeave = (): void => {
    this.cursorOffset = null;
  };

  private readonly onBlur = (): void => {
    this.keys.clear();
    this.boost = false;
    this.cursorOffset = null;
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
    document.documentElement.addEventListener("pointerleave", this.onCursorLeave);
    addEventListener("keydown", this.onKeyDown);
    addEventListener("keyup", this.onKeyUp);
    addEventListener("blur", this.onBlur);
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
    document.documentElement.removeEventListener("pointerleave", this.onCursorLeave);
    removeEventListener("keydown", this.onKeyDown);
    removeEventListener("keyup", this.onKeyUp);
    removeEventListener("blur", this.onBlur);
  }
}
