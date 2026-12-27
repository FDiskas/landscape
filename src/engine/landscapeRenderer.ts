import type { CameraBasis } from "./camera";
import type { GpuCapabilities } from "./capabilities";
import type { Frame, Quality, Region } from "./frame";
import type { ResolvedScene } from "./settings";
import type { BakeOptions } from "./vr/panoramaBaker";
import type { VrPicture } from "./vr/vrPicture";

export type RenderBackend = "webgpu" | "webgl2";

/** A running image average. Each backend keeps its own textures behind it. */
export interface ImageTarget {
  readonly width: number;
  readonly height: number;
  samples: number;
}

/** Marks a point in the GPU's queue; opaque to callers. */
export type GpuFence = object;

export interface GpuFences {
  createFence(): GpuFence | null;
  isFenceDone(fence: GpuFence): boolean;
  deleteFence(fence: GpuFence): void;
}

export interface AccumulateOptions {
  readonly quality: Quality;
  readonly waterDetail?: number;
  readonly region?: Region;
  readonly adaptive?: boolean;
  /** A frame of a moving view: its rays should pass through other points than those of the frame before. */
  readonly live?: boolean;
  /** Draw with the simple shader, which `Readiness.hasDraft` offers. */
  readonly draft?: boolean;
  /** Full logical image dimensions when accumulating into a smaller tile buffer. */
  readonly fullResolution?: readonly [number, number];
  /** Pixel origin of this tile inside `fullResolution` (in GL bottom-left coordinates). */
  readonly tileOrigin?: readonly [number, number];
}

export interface TileResolveSpec {
  readonly fullWidth: number;
  readonly fullHeight: number;
  readonly tileX: number;
  readonly tileY: number;
  readonly tileWidth: number;
  readonly tileHeight: number;
  readonly pad: number;
}

/** How the view on screen is being drawn, which decides how much of earlier frames it may reuse. */
export type PresentMode = "still" | "live";

export interface StreamingSupport {
  /** Settles once the GPU has finished everything sent so far. */
  afterWork(): Promise<void>;
}

export interface VrRendering {
  /** The context a headset session draws with. It may differ from the one that draws the page. */
  readonly gl: WebGL2RenderingContext;
  /** Builds the shaders VR needs in the background; true once a panorama can be traced. */
  isReady(frame: Frame): boolean;
  /** Starts a picture of this view that gets sharper in at most this many stages. The view's terrain must be baked. */
  paint(frame: Frame, mostStages: number): VrPicture;
  /** Traces this view in full quality into a file that VR shows at once. The view's terrain must be baked. */
  bake(frame: Frame, options?: BakeOptions): Promise<Blob>;
}

/** How far a renderer has come with what a frame needs before it can be drawn. */
export interface Readiness {
  readonly done: number;
  readonly total: number;
  /** Whether a simple picture of the frame can be drawn already, because only its full shader is missing. */
  readonly hasDraft: boolean;
}

/** What the viewport needs from a graphics backend. Implemented once for WebGL 2 and once for WebGPU. */
export interface LandscapeRenderer extends GpuFences {
  readonly backend: RenderBackend;
  readonly capabilities: GpuCapabilities;
  readonly isContextLost: boolean;
  /** Whether the moving view still fades from one land into another. */
  readonly isFading: boolean;
  readonly maxImageSize: number;
  /** Set when live frames build on each other and work can be sent ahead; null when each piece must be awaited. */
  readonly streaming: StreamingSupport | null;
  /** Null when this backend cannot draw for a headset. */
  readonly vr: VrRendering | null;
  /** Called when a star map has loaded, so a night view can start over with it. */
  onStarMapReady: (() => void) | null;
  /** Called when the backend stops by itself while the view may be idle. */
  onContextLost: (() => void) | null;

  /** Works a little on the shaders and volumes that this frame needs, and tells how many are done. */
  startUp(frame: Frame): Readiness;
  isReady(frame: Frame): boolean;
  /** Whether `prepare` can work already; terrain needs fewer shaders than a picture. */
  readonly canPrepare: boolean;
  hasTerrain(scene: ResolvedScene): boolean;
  prepare(scene: ResolvedScene, purpose?: "preview"): boolean;
  groundHeight(x: number, z: number): number;
  surfaceLevel(scene: ResolvedScene, x: number, z: number): number;
  surfaceLevelForFrame(frame: Frame): number;
  basis(frame: Frame): CameraBasis;

  createTarget(width: number, height: number): ImageTarget;
  createStillTarget(width: number, height: number): ImageTarget;
  createGuideTarget(width: number, height: number): ImageTarget;
  createTileStillTarget(tileWidth: number, tileHeight: number, pad: number): ImageTarget;
  disposeTarget(target: ImageTarget): void;

  /** Adds one jittered sample. With regions, call once per region, then `completeSample`. */
  accumulate(target: ImageTarget, frame: Frame, options: AccumulateOptions): void;
  completeSample(target: ImageTarget): void;
  /** Runs the lens pass into the canvas. */
  present(target: ImageTarget, frame: Frame, mode: PresentMode): void;
  finalizeGuide(guide: ImageTarget): void;
  resolveAndReadTile(tile: ImageTarget, guide: ImageTarget, frame: Frame, spec: TileResolveSpec): Promise<Uint8ClampedArray>;
  readImage(target: ImageTarget, frame: Frame): Promise<ImageData>;
  /** The picture now on the canvas, top row first. */
  readCanvas(): ImageData;

  prepareStillStarMap(scene: ResolvedScene, altitudeKm: number, longEdgePx: number): Promise<void>;
  releaseStillStarMap(): void;
  releaseTransientCaches(): void;

  dispose(): void;
}
