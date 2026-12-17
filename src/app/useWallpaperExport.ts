import { useMemo, useState } from "react";
import type { CameraState } from "../engine/camera";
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
import type { ViewportController } from "./viewport";

export interface ExportJob {
  readonly label: string;
  readonly progress: number;
  readonly cancel: () => void;
}

const DEFAULT_QUALITY_INDEX = 1;

function fileName(settings: SceneSettings, option: ResolutionOption): string {
  const place = LANDSCAPES[settings.landscape].name.toLowerCase().replace(/\s+/g, "-");
  return `landscape-${place}-${settings.lighting}-${settings.seed}-${option.width}x${option.height}.jpg`;
}

/** Owns the export choices and runs a tiled render into a downloaded JPG. */
export function useWallpaperExport(controller: ViewportController | null, settings: SceneSettings, camera: CameraState) {
  const resolutions = useMemo(resolutionOptions, []);
  const [resolution, setResolution] = useState<ResolutionOption>(resolutions[0] as ResolutionOption);
  const [quality, setQuality] = useState<QualityOption>(QUALITY_OPTIONS[DEFAULT_QUALITY_INDEX] as QualityOption);
  const [job, setJob] = useState<ExportJob | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function save(): Promise<void> {
    if (!controller || job) return;
    const target = fitResolution(resolution, controller.maxImageSize);
    const abort = new AbortController();
    const label = `${target.width} × ${target.height} · ${quality.label}`;
    setError(null);
    setJob({ label, progress: 0, cancel: () => abort.abort() });
    try {
      const image = await controller.renderStill({
        settings,
        camera,
        width: target.width,
        height: target.height,
        samples: quality.samples,
        signal: abort.signal,
        onProgress: (progress) => setJob((current) => current && { ...current, progress }),
      });
      downloadBlob(await encodeJpeg(image), fileName(settings, target));
    } catch (problem) {
      if (!abort.signal.aborted) setError(problem instanceof Error ? problem.message : String(problem));
    } finally {
      setJob(null);
    }
  }

  return { resolutions, resolution, setResolution, qualityOptions: QUALITY_OPTIONS, quality, setQuality, job, error, clearError: () => setError(null), save };
}
