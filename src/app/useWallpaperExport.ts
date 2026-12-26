import { useCallback, useMemo, useState, type RefObject } from "react";
import { DEVICE_PROFILES, detectDeviceClass, exportReadoutEnabled } from "../engine/capabilities";
import { LANDSCAPES } from "../engine/catalog";
import type { SceneSettings } from "../engine/settings";
import {
  QUALITY_OPTIONS,
  downloadBlob,
  encodeImage,
  fitResolution,
  looksBlank,
  resolutionOptions,
  type QualityOption,
  type ResolutionOption,
} from "./exportImage";
import { describeExport, type ExportRun } from "./exportReadout";
import { describeTimeLeft } from "./timeLeft";
import type { StillRequest, StillSupport, ViewportController } from "./viewport";

export interface ExportJob {
  readonly label: string;
  readonly progress: number;
  readonly timeLeft: string | null;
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

export interface SavedNotice {
  readonly message: string;
  /** The file is not what the person asked for, so the message must not go away unread. */
  readonly isReduced: boolean;
}

const BYTES_PER_MEGABYTE = 1_000_000;

function savedMessage(saved: { readonly width: number; readonly height: number }, file: Blob): string {
  return `Wallpaper saved: ${saved.width} × ${saved.height}, ${(file.size / BYTES_PER_MEGABYTE).toFixed(1)} MB.`;
}

function reducedSizeMessage(asked: ResolutionOption, saved: { readonly width: number; readonly height: number }): string {
  return `Saved at ${saved.width} × ${saved.height}, not ${asked.width} × ${asked.height}: this device does not have enough graphics memory for the larger size. Pick a smaller size to skip this step.`;
}

/** The render finished but the picture is far darker than the screen, so it is not saved. */
class BlankPictureError extends Error {
  constructor() {
    super(
      "The picture came out black, so it was not saved. The screen shows the landscape correctly, but this device could not draw the large picture. " +
        "Save the view on screen instead: it has a smaller size, but it looks the way you see it now.",
    );
    this.name = "BlankPictureError";
  }
}

export interface WallpaperView {
  readonly decorate?: StillRequest["decorate"];
  readonly overlay?: RefObject<HTMLCanvasElement | null>;
}

interface ExportOptions extends WallpaperView {
  /** Called once a file was handed to the browser. */
  readonly onSaved: () => void;
}

/** Owns the export choices and runs a tiled render into a downloaded JPG. */
export function useWallpaperExport(controller: ViewportController | null, { decorate, overlay, onSaved }: ExportOptions) {
  const resolutions = useMemo(resolutionOptions, []);
  const [resolution, setResolution] = useState<ResolutionOption>(resolutions[0] as ResolutionOption);
  const [quality, setQuality] = useState<QualityOption>(defaultQuality);
  const [job, setJob] = useState<ExportJob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<SavedNotice | null>(null);
  const [support, setSupport] = useState<StillSupport | null>(null);
  const [run, setRun] = useState<ExportRun | null>(null);
  const [readoutEnabled] = useState(exportReadoutEnabled);

  function finish(notice: SavedNotice): void {
    setSavedNotice(notice);
    onSaved();
  }

  async function save(): Promise<void> {
    if (!controller || job) return;
    const snapshot = controller.snapshot();
    const target = fitResolution(resolution, controller.maxImageSize);
    const abort = new AbortController();
    const label = `${target.width} × ${target.height} · ${quality.label}`;
    let attempt: ExportRun = {
      requested: `${target.width} × ${target.height}`,
      rendered: null,
      tileEdge: controller.exportTileEdge,
      samples: quality.samples,
      screenBrightness: null,
      pictureBrightness: null,
      renderMs: null,
      fileBytes: null,
      result: "rendering",
    };
    const record = (changes: Partial<ExportRun>) => {
      attempt = { ...attempt, ...changes };
      setRun(attempt);
    };
    setError(null);
    setSavedNotice(null);
    setJob({ label, progress: 0, timeLeft: null, cancel: () => abort.abort() });
    try {
      record({ screenBrightness: controller.screenBrightness() });
      const started = performance.now();
      const still = await controller.renderStill({
        ...snapshot,
        width: target.width,
        height: target.height,
        samples: quality.samples,
        signal: abort.signal,
        decorate,
        onProgress: (progress) =>
          setJob((current) => current && { ...current, progress, timeLeft: describeTimeLeft(progress, performance.now() - started) }),
      });
      try {
        const pictureBrightness = still.brightness;
        record({ rendered: `${still.width} × ${still.height}`, renderMs: performance.now() - started, pictureBrightness });
        if (looksBlank(pictureBrightness, attempt.screenBrightness ?? 0)) throw new BlankPictureError();
        const file = await still.encode();
        downloadBlob(file, fileName(snapshot.settings, still));
        record({ fileBytes: file.size, result: "saved" });
        const isReduced = still.width !== target.width;
        finish({ message: isReduced ? reducedSizeMessage(target, still) : savedMessage(still, file), isReduced });
      } finally {
        still.dispose();
      }
    } catch (problem) {
      if (abort.signal.aborted) {
        record({ result: "cancelled" });
        return;
      }
      const message = problem instanceof Error ? problem.message : String(problem);
      record({ result: problem instanceof BlankPictureError ? "NOT SAVED: picture far darker than the screen" : `FAILED: ${message}` });
      setError(message);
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
      const snapshot = controller.snapshot();
      const image = controller.captureView(overlay?.current);
      const file = await encodeImage(image);
      downloadBlob(file, fileName(snapshot.settings, image));
      setError(null);
      finish({ message: savedMessage(image, file), isReduced: false });
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : String(problem));
    }
  }

  const clearSavedNotice = useCallback(() => setSavedNotice(null), []);

  const readout =
    readoutEnabled && controller
      ? describeExport({ capabilities: controller.capabilities, maxImageSize: controller.maxImageSize, tileEdge: controller.exportTileEdge }, run)
      : null;

  return {
    resolutions,
    resolution,
    setResolution,
    qualityOptions: QUALITY_OPTIONS,
    quality,
    setQuality,
    job,
    error,
    clearError: () => setError(null),
    savedNotice,
    clearSavedNotice,
    save,
    support,
    checkSupport,
    saveScreenView,
    readout,
  };
}
