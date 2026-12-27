import { ORBITAL_SKIP_BAKE_KM } from "./bakeLayout";
import { cameraBasis, type CameraBasis } from "./camera";
import type { GpuCapabilities } from "./capabilities";
import { CoastGround, eyeOutOfGround } from "./coastGround";
import { sampleEarthDem, type EarthDem } from "./earthDem";
import { QUALITY, showsPatch, type Frame } from "./frame";
import { viewOrigin } from "./frameUniforms";
import { LandFade } from "./landFade";
import type { AccumulateOptions, ImageTarget, PresentMode, Readiness } from "./landscapeRenderer";
import type { RegionRelief } from "./regionRelief";
import type { ResolvedScene } from "./settings";
import type { StarMapLoader, StarMapState } from "./starMap";
import type { TerrainBake } from "./terrainBake";

const SURFACE_BLEND_START_KM = 14;
/** Altitude (km) above which the orbital sky begins showing space stars. */
const STAR_MAP_ORBIT_ALTITUDE_KM = 8;
const STAR_MAP_MIN_STRENGTH = 0.001;
/** Pixel angular footprint (rad) below which desktop preview benefits from the 16K detail cube map. */
const PREVIEW_DETAIL_PIXEL_ANGLE_RAD = 0.00065;
/** Long edge (px) at which desktop still exports request the optional 16K star detail cube map. */
const STILL_DETAIL_MIN_EDGE = 3840;
const MOBILE_WATER_DETAIL = 0.55;

/** The parts of a renderer that do not depend on the graphics API: terrain queries, camera and star-map policy. */
export abstract class SceneRenderer<StarCube> {
  abstract readonly capabilities: GpuCapabilities;
  protected abstract readonly terrain: TerrainBake;
  protected abstract readonly starMap: StarMapLoader<StarCube>;
  protected abstract readonly region: RegionRelief;
  protected hasBakedTerrain = false;
  private readonly landFade = new LandFade();
  private readonly coastGround = new CoastGround();
  private previewNeedsDetail = false;
  /** A still also draws small helper pictures, which must not drop the 16K map as the live view does. */
  private isDrawingStill = false;

  protected constructor(protected readonly earthDem: EarthDem) {}

  /** What must be there before a frame can be drawn. Each step goes on with its own work and tells whether it is done. */
  protected abstract startUpSteps(frame: Frame): readonly (() => boolean)[];

  /** A desktop compiles everything side by side. A phone or headset stalls on that, so it takes one step after the other. */
  protected get compilesAhead(): boolean {
    return this.capabilities.deviceClass === "desktop";
  }

  /** Works on a simple picture for the time in which the camera shader compiles, and tells whether it can be drawn. */
  protected canDraft(_frame: Frame): boolean {
    return false;
  }

  startUp(frame: Frame): Readiness {
    const steps = this.startUpSteps(frame);
    let done = 0;
    for (const isDone of steps) {
      if (isDone()) done += 1;
      else if (!this.compilesAhead) break;
    }
    const total = steps.length;
    // Asked before the other steps are done too: its shader has to compile beside them.
    const canDraft = done < total && this.canDraft(frame);
    return { done, total, hasDraft: canDraft && done === total - 1 };
  }

  isReady(frame: Frame): boolean {
    const { done, total } = this.startUp(frame);
    return done === total;
  }

  hasTerrain(scene: ResolvedScene): boolean {
    return this.terrain.matches(scene);
  }

  /** Ground height (km) near a point, never below the rendered surface. */
  groundHeight(x: number, z: number): number {
    return this.terrain.groundHeight(x, z);
  }

  surfaceLevel(scene: ResolvedScene, x: number, z: number): number {
    return Math.max(this.terrain.groundHeight(x, z, true), scene.waterLevel);
  }

  surfaceLevelForFrame(frame: Frame): number {
    const { lat, lon } = viewOrigin(frame);
    const globalSurface = Math.max(sampleEarthDem(this.earthDem, lat, lon).elevationKm, frame.scene.waterLevel);
    if (!this.hasBakedTerrain || !showsPatch(frame)) return globalSurface;
    const localSurface = this.surfaceLevel(frame.scene, frame.camera.x, frame.camera.z);
    const t = Math.max(0, (frame.camera.altitude - SURFACE_BLEND_START_KM) / (ORBITAL_SKIP_BAKE_KM - SURFACE_BLEND_START_KM));
    const localShare = (1 - t * t * (3 - 2 * t)) * (frame.patchShare ?? 1);
    return localSurface * localShare + globalSurface * (1 - localShare);
  }

  basis(frame: Frame): CameraBasis {
    return cameraBasis(frame.camera, this.surfaceLevelForFrame(frame) + this.liftOutOfCoast(frame));
  }

  /** Whether the moving view still turns into other land, and so needs more pictures. */
  get isFading(): boolean {
    return this.landFade.isFading(performance.now());
  }

  /** Share (0..1) by which this picture replaces the one before it, while land in a moving view changes; null when it just follows. */
  protected fadeShare(frame: Frame, mode: PresentMode): number | null {
    if (mode === "still") {
      this.landFade.reset();
      return null;
    }
    const land = { patch: showsPatch(frame) ? frame.scene.terrainKey : null, region: this.region.shownIn(frame) };
    return this.landFade.next({ frame, basis: this.basis(frame), land, at: performance.now() });
  }

  /** How far (km) the eye must rise so that it does not stand inside a cliff, which the heightfield does not hold. */
  private liftOutOfCoast(frame: Frame): number {
    const { fields } = this.terrain;
    if (!fields || !this.hasBakedTerrain || !showsPatch(frame)) return 0;
    const eye = this.surfaceLevelForFrame(frame) + frame.camera.altitude;
    return eyeOutOfGround(eye, this.coastGround.heightUnder(frame, eye, fields)) - eye;
  }

  /** Ensures the star map is ready for a dark-sky or orbital still export (plus 16K detail for 4K/5K on desktop). */
  async prepareStillStarMap(scene: ResolvedScene, altitudeKm: number, longEdgePx: number): Promise<void> {
    if (scene.stars <= STAR_MAP_MIN_STRENGTH && altitudeKm < STAR_MAP_ORBIT_ALTITUDE_KM) return;
    this.isDrawingStill = true;
    await this.starMap.ensureRuntimeForExport();
    if (longEdgePx >= STILL_DETAIL_MIN_EDGE && this.starMap.canUseDetail) {
      await this.starMap.ensureDetail();
    }
  }

  /** Frees optional 16K detail after a still export if the live preview does not resolve it. */
  releaseStillStarMap(): void {
    this.isDrawingStill = false;
    if (!this.previewNeedsDetail) this.starMap.releaseDetail();
  }

  /** Requests the star map the frame can show, and returns what is loaded now. */
  protected starsFor(target: ImageTarget, frame: Frame, options: AccumulateOptions): StarMapState<StarCube> {
    const needsStars = frame.scene.stars > STAR_MAP_MIN_STRENGTH || frame.camera.altitude >= STAR_MAP_ORBIT_ALTITUDE_KM;
    if (needsStars) {
      this.starMap.requestRuntime();
      const isPreview = !this.isDrawingStill && options.quality !== QUALITY.final && !options.region && !options.fullResolution;
      if (isPreview) this.matchPreviewDetail((2 * this.basis(frame).tanHalfFov) / Math.max(1, target.height));
    }
    return this.starMap.state;
  }

  private matchPreviewDetail(pixelAngleRad: number): void {
    this.previewNeedsDetail = pixelAngleRad < PREVIEW_DETAIL_PIXEL_ANGLE_RAD && this.starMap.canUseDetail;
    if (this.previewNeedsDetail) void this.starMap.ensureDetail();
    else this.starMap.releaseDetail();
  }

  protected waterDetailFor({ waterDetail, quality }: AccumulateOptions): number {
    return waterDetail ?? (quality >= QUALITY.high || this.capabilities.deviceClass === "desktop" ? 1 : MOBILE_WATER_DETAIL);
  }
}
