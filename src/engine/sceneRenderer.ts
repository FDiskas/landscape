import { ORBITAL_SKIP_BAKE_KM } from "./bakeLayout";
import { cameraBasis, type CameraBasis } from "./camera";
import type { GpuCapabilities } from "./capabilities";
import { sampleEarthDem, type EarthDem } from "./earthDem";
import { QUALITY, type Frame } from "./frame";
import { viewOrigin } from "./frameUniforms";
import type { AccumulateOptions, ImageTarget } from "./landscapeRenderer";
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
  protected hasBakedTerrain = false;
  private previewNeedsDetail = false;

  protected constructor(protected readonly earthDem: EarthDem) {}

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
    if (!this.hasBakedTerrain || frame.camera.altitude >= ORBITAL_SKIP_BAKE_KM) {
      return globalSurface;
    }
    const localSurface = this.surfaceLevel(frame.scene, frame.camera.x, frame.camera.z);
    if (frame.camera.altitude <= SURFACE_BLEND_START_KM) return localSurface;
    const t = (frame.camera.altitude - SURFACE_BLEND_START_KM) / (ORBITAL_SKIP_BAKE_KM - SURFACE_BLEND_START_KM);
    const blend = t * t * (3 - 2 * t);
    return localSurface * (1 - blend) + globalSurface * blend;
  }

  basis(frame: Frame): CameraBasis {
    return cameraBasis(frame.camera, this.surfaceLevelForFrame(frame));
  }

  /** Ensures the star map is ready for a dark-sky or orbital still export (plus 16K detail for 4K/5K on desktop). */
  async prepareStillStarMap(scene: ResolvedScene, altitudeKm: number, longEdgePx: number): Promise<void> {
    if (scene.stars <= STAR_MAP_MIN_STRENGTH && altitudeKm < STAR_MAP_ORBIT_ALTITUDE_KM) return;
    await this.starMap.ensureRuntimeForExport();
    if (longEdgePx >= STILL_DETAIL_MIN_EDGE && this.starMap.canUseDetail) {
      await this.starMap.ensureDetail();
    }
  }

  /** Frees optional 16K detail after a still export if the live preview does not resolve it. */
  releaseStillStarMap(): void {
    if (!this.previewNeedsDetail) this.starMap.releaseDetail();
  }

  /** Requests the star map the frame can show, and returns what is loaded now. */
  protected starsFor(target: ImageTarget, frame: Frame, options: AccumulateOptions): StarMapState<StarCube> {
    const needsStars = frame.scene.stars > STAR_MAP_MIN_STRENGTH || frame.camera.altitude >= STAR_MAP_ORBIT_ALTITUDE_KM;
    if (needsStars) {
      this.starMap.requestRuntime();
      const isPreview = options.quality !== QUALITY.final && !options.region && !options.fullResolution;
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
