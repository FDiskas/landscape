import { useMemo, useState } from "react";
import type { CameraState } from "../engine/camera";
import { DEVICE_PROFILES, detectDeviceClass } from "../engine/capabilities";
import { LANDSCAPES } from "../engine/catalog";
import type { SceneSettings } from "../engine/settings";
import {
  QUALITY_OPTIONS,
  downloadBlob,
  encodeJpeg,
  fitResolution,
  resolutionOptions,
  type QualityOption,
  type ResolutionOption,
} from "./exportImage";
import type { StillRequest, StillSupport, ViewportController } from "./viewport";

export interface ExportJob {
  readonly label: string;
  readonly progress: number;
  readonly cancel: () => void;
}

function defaultQuality(): QualityOption {
  const id = DEVICE_PROFILES[detectDeviceClass()].stillQuality;
  return (QUALITY_OPTIONS.find((option) => option.id === id) ?? QUALITY_OPTIONS[0]) as QualityOption;
}

function fileName(settings: SceneSettings, size: { readonly width: number; readonly height: number }): string {
  const place = LANDSCAPES[settings.landscape].name.toLowerCase().replace(/\s+/g, "-");
  return `landscape-${place}-${settings.lighting}-${settings.seed}-${size.width}x${size.height}.jpg`;
}

function reducedSizeNotice(asked: ResolutionOption, saved: ImageData): string {
  return `Saved at ${saved.width} × ${saved.height}, not ${asked.width} × ${asked.height}: this device does not have enough graphics memory for the larger size. Pick a smaller size to skip this step.`;
}

/** What a wallpaper shows: the scene, the view and what is drawn over the render. */
export interface WallpaperView {
  readonly settings: SceneSettings;
  readonly camera: CameraState;
  readonly decorate?: StillRequest["decorate"];
}

/** Owns the export choices and runs a tiled render into a downloaded JPG. */
export function useWallpaperExport(controller: ViewportController | null, { settings, camera, decorate }: WallpaperView) {
  const resolutions = useMemo(resolutionOptions, []);
  const [resolution, setResolution] = useState<ResolutionOption>(resolutions[0] as ResolutionOption);
  const [quality, setQuality] = useState<QualityOption>(defaultQuality);
  const [job, setJob] = useState<ExportJob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [support, setSupport] = useState<StillSupport | null>(null);

  async function save(): Promise<void> {
    if (!controller || job) return;
    const target = fitResolution(resolution, controller.maxImageSize);
    const abort = new AbortController();
    const label = `${target.width} × ${target.height} · ${quality.label}`;
    setError(null);
    setNotice(null);
    setJob({ label, progress: 0, cancel: () => abort.abort() });
    try {
      const image = await controller.renderStill({
        settings,
        camera,
        width: target.width,
        height: target.height,
        samples: quality.samples,
        signal: abort.signal,
        decorate,
        onProgress: (progress) => setJob((current) => current && { ...current, progress }),
      });
      downloadBlob(await encodeJpeg(image), fileName(settings, image));
      if (image.width !== target.width) setNotice(reducedSizeNotice(target, image));
    } catch (problem) {
      if (!abort.signal.aborted) setError(problem instanceof Error ? problem.message : String(problem));
    } finally {
      setJob(null);
    }
  }

  /** Asks the device whether it can render a picture; call when the save panel opens. */
  function checkSupport(): void {
    setSupport(controller?.checkStillSupport() ?? null);
  }

  /** The fallback when no larger picture fits: the view on screen, at screen size. */
  async function saveScreenView(): Promise<void> {
    if (!controller) return;
    try {
      const image = controller.captureView(decorate);
      downloadBlob(await encodeJpeg(image), fileName(settings, image));
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : String(problem));
    }
  }

  return { resolutions, resolution, setResolution, qualityOptions: QUALITY_OPTIONS, quality, setQuality, job, error, notice, clearError: () => setError(null), save, support, checkSupport, saveScreenView };
}
