import { NOISE_TILE_KM } from "./bakeLayout";
import type { DeviceClass } from "./capabilities";
import type { Vec3 } from "./catalog";
import { EARTH_RADIUS_KM, enuFrameAt, type EnuFrame } from "./earthDem";
import type { Frame } from "./frame";
import { viewOrigin } from "./frameUniforms";
import type { UniformValues } from "./gl";
import type { ResolvedScene } from "./settings";

/** Edge (km) of the map of the land around the view: what is seen from high up, and past the patch the camera flies in. */
export const REGION_KM = 448;
/** The view may leave the middle of the map by this much (km) before a new map is made. */
const RECENTRE_KM = 90;
/** From this altitude (km) down the map is made. The shader starts to show it a little lower. */
export const REGION_PREPARE_ALTITUDE_KM = 220;
/** Altitudes (km) between which the map gives way to the global one. */
export const REGION_FADE_KM = { full: 60, gone: 170 } as const;
/** Above the middle between them another map makes no visible difference. */
const REGION_NOTICED_BELOW_KM = (REGION_FADE_KM.full + REGION_FADE_KM.gone) / 2;
const MAP_SIZE: Readonly<Record<DeviceClass, number>> = { desktop: 2048, mobile: 1024 };
/** Rows drawn for one frame of a moving view, so that a new map never holds the view up. */
const LIVE_ROWS: Readonly<Record<DeviceClass, number>> = { desktop: 128, mobile: 32 };
const STRIP_ROWS = 256;

/** Whether a view from this altitude (km) needs the map, and with it the shader that makes it. */
export const needsRegionMap = (altitudeKm: number): boolean => altitudeKm <= REGION_PREPARE_ALTITUDE_KM;

export function regionMapSize(deviceClass: DeviceClass): number {
  return MAP_SIZE[deviceClass];
}

/** Rows of the texture that holds the map of the Earth, with the region's map below it. */
export function earthTextureRows(earthRows: number, deviceClass: DeviceClass): number {
  return earthRows + regionMapSize(deviceClass);
}

/** The graphics half of the region map. */
export interface RegionTextures {
  /** Draws some rows of a new map beside the one in use. */
  drawRows(uniforms: UniformValues, rows: { readonly start: number; readonly count: number }): void;
  /** Puts the finished map in the place of the old one. */
  publish(): void;
  /** Drops a map in progress. */
  cancel(): void;
}

interface RegionMap {
  readonly shapeKey: string;
  readonly axes: EnuFrame;
}

interface RegionJob extends RegionMap {
  readonly uniforms: UniformValues;
  row: number;
}

/** Distance (km) along the ground between two directions from the centre of the Earth. */
function groundDistanceKm(a: Vec3, b: Vec3): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) * EARTH_RADIUS_KM;
}

/** Keeps a map of the relief around the view, made by the same rules as the patch in which the camera flies. */
export class RegionRelief {
  private shown: RegionMap | null = null;
  private job: RegionJob | null = null;
  private readonly size: number;

  constructor(
    private readonly textures: RegionTextures,
    private readonly deviceClass: DeviceClass,
  ) {
    this.size = regionMapSize(deviceClass);
  }

  /** Brings the map up to date before a picture that must be right at once. */
  complete(frame: Frame): UniformValues {
    if (this.start(frame)) while (this.job) this.draw(this.job, STRIP_ROWS);
    return this.uniforms(frame);
  }

  /** Works on the map for one frame of a moving view and goes on with the one there is. */
  advance(frame: Frame): UniformValues {
    if (this.start(frame) && this.job) this.draw(this.job, LIVE_ROWS[this.deviceClass]);
    return this.uniforms(frame);
  }

  /** Names the map that a frame shows; null from so high up that nobody notices which. */
  shownIn({ scene, camera }: Frame): string | null {
    if (camera.altitude >= REGION_NOTICED_BELOW_KM) return null;
    if (this.shown?.shapeKey !== scene.shapeKey) return "none";
    return `${this.shown.shapeKey}|${this.shown.axes.up.join()}`;
  }

  dispose(): void {
    this.cancel();
    this.shown = null;
  }

  private cancel(): void {
    if (!this.job) return;
    this.textures.cancel();
    this.job = null;
  }

  /** Whether a map is in progress for this frame. */
  private start({ scene, camera, ...rest }: Frame): boolean {
    const { lat, lon } = viewOrigin({ scene, camera, ...rest });
    const { up } = enuFrameAt(lat, lon);
    const suits = (map: RegionMap | null) =>
      map !== null && map.shapeKey === scene.shapeKey && groundDistanceKm(map.axes.up, up) < RECENTRE_KM;
    if (!needsRegionMap(camera.altitude) || suits(this.shown)) {
      this.cancel();
      return false;
    }
    if (suits(this.job)) return true;
    this.cancel();
    this.job = this.createJob(scene);
    return true;
  }

  private createJob(scene: ResolvedScene): RegionJob {
    const { latDeg, lonDeg } = scene.earth;
    return {
      shapeKey: scene.shapeKey,
      axes: enuFrameAt(latDeg, lonDeg),
      uniforms: { ...scene.terrain, texSize: [this.size, this.size], tileSize: REGION_KM, noiseTileSize: NOISE_TILE_KM, regional: 1 },
      row: 0,
    };
  }

  private draw(job: RegionJob, rows: number): void {
    const count = Math.min(rows, this.size - job.row);
    this.textures.drawRows(job.uniforms, { start: job.row, count });
    job.row += count;
    if (job.row < this.size) return;
    this.textures.publish();
    this.shown = job;
    this.job = null;
  }

  private uniforms({ scene }: Frame): UniformValues {
    const isUsable = this.shown?.shapeKey === scene.shapeKey;
    const { east, up, north } = this.shown?.axes ?? enuFrameAt(0, 0);
    return { regionEast: east, regionUp: up, regionNorth: north, regionTexels: this.size, regionReady: isUsable ? 1 : 0 };
  }
}
