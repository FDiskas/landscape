import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import earthDemUrl from "../assets/earth-dem.bin.gz";
import type { CameraState } from "../engine/camera";
import { GpuCapabilityError } from "../engine/capabilities";
import { loadEarthDem, type EarthDem } from "../engine/earthDem";
import type { PreviewTierChoice, QualitySnapshot } from "../engine/qualityTier";
import type { ViewState } from "./urlState";
import { addressWithBackend, backendChoiceIn, backendForPage, RendererChoice, type BackendChoice } from "../engine/rendererChoice";
import { ViewportController, type SunAngles } from "./viewport";
import { prefersVrRenderer } from "./vrSupport";

export interface ViewportHandlers {
  readonly onSunDrag: (angles: SunAngles) => void;
  readonly onCameraChange: (camera: CameraState) => void;
}

export interface Refinement {
  readonly visible: boolean;
  readonly samples: number;
  readonly total: number;
}

export interface RefinementStore {
  readonly getSnapshot: () => Refinement | null;
  readonly subscribe: (listener: () => void) => () => void;
}

export interface ViewportHandle {
  readonly controller: ViewportController | null;
  readonly earthDem: EarthDem | null;
  readonly error: string | null;
  /** True when the browser genuinely lacks WebGL 2 support (shows still poster fallback). */
  readonly fatalWebGlError: boolean;
  /** Changes when the page needs a fresh canvas: after a hard GPU context loss, or for another renderer. */
  readonly canvasKey: string;
  readonly backendChoice: BackendChoice;
  /** Starts the view again with another graphics interface. */
  readonly setBackendChoice: (choice: BackendChoice) => void;
  readonly quality: QualitySnapshot | null;
  readonly setPreviewTier: (choice: PreviewTierChoice) => void;
  readonly refinementStore: RefinementStore;
  /** True only while the current main 3D view has finished refining. */
  readonly mainRefined: boolean;
  readonly baking: boolean;
}

const MAX_CONTEXT_REMOUNTS = 2;

/** Loads the bundled Earth DEM, creates the renderer for a canvas, manages quality tiers and context recovery. */
export function useViewport(canvasRef: RefObject<HTMLCanvasElement | null>, view: ViewState, handlers: ViewportHandlers): ViewportHandle {
  const [controller, setController] = useState<ViewportController | null>(null);
  const [earthDem, setEarthDem] = useState<EarthDem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fatalWebGlError, setFatalWebGlError] = useState(false);
  const [baking, setBaking] = useState(false);
  const [mainRefined, setMainRefined] = useState(false);
  const [quality, setQuality] = useState<QualitySnapshot | null>(null);
  const [remounts, setRemounts] = useState(0);
  const [backendChoice, setBackendChoiceState] = useState(() => backendChoiceIn(location.search));
  // A canvas keeps its graphics interface for life.
  const canvasKey = `${backendChoice}-${remounts}`;
  const demRef = useRef<EarthDem | null>(null);
  const rendererChoiceRef = useRef<RendererChoice | null>(null);
  const refinementRef = useRef<Refinement | null>(null);
  const listenersRef = useRef(new Set<() => void>());
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;
  const viewRef = useRef(view);
  viewRef.current = view;

  const refinementStore = useMemo<RefinementStore>(
    () => ({
      getSnapshot: () => refinementRef.current,
      subscribe: (listener) => {
        listenersRef.current.add(listener);
        return () => listenersRef.current.delete(listener);
      },
    }),
    [],
  );

  const setPreviewTier = useCallback(
    (choice: PreviewTierChoice) => {
      controller?.setPreviewTier(choice);
    },
    [controller],
  );

  const setBackendChoice = useCallback(
    (choice: BackendChoice) => {
      if (choice === backendChoice) return;
      history.replaceState(history.state, "", addressWithBackend(location.href, choice));
      rendererChoiceRef.current = null;
      refinementRef.current = null;
      setController(null);
      setMainRefined(false);
      setRemounts(0);
      setBackendChoiceState(choice);
    },
    [backendChoice],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    let showProgress = true;
    let created: ViewportController | null = null;
    const demPromise = demRef.current ? Promise.resolve(demRef.current) : loadEarthDem(earthDemUrl);
    Promise.all([demPromise, prefersVrRenderer()])
      .then(async ([dem, hasHeadset]) => {
        if (cancelled) return;
        const rendererChoice = (rendererChoiceRef.current ??= new RendererChoice(backendForPage(location.search, hasHeadset)));
        demRef.current = dem;
        setEarthDem(dem);
        const renderer = await rendererChoice.create(canvas, dem);
        if (cancelled) {
          renderer.dispose();
          return;
        }
        created = new ViewportController({ canvas, earthDem: dem, renderer }, viewRef.current, {
          onBaking: (active) => {
            setBaking(active);
            if (active) {
              showProgress = true;
              refinementRef.current = null;
              setMainRefined(false);
            }
          },
          onSunDrag: (angles) => handlersRef.current.onSunDrag(angles),
          onCameraChange: (camera) => handlersRef.current.onCameraChange(camera),
          onQualityChange: setQuality,
          onConverge: (samples, total) => {
            const previous = refinementRef.current;
            if (previous && previous.samples === samples && previous.total === total) return;
            if (previous && previous.total > 1 && samples <= previous.samples) showProgress = false;
            refinementRef.current = { samples, total, visible: showProgress };
            for (const listener of listenersRef.current) listener();
            const refined = samples >= total && total > 1;
            if (refined) showProgress = false;
            setMainRefined(refined);
          },
          onContextRecoveryNeeded: (problem) => {
            if (cancelled) return;
            if (renderer.backend === "webgpu") rendererChoice.recordWebGpuFailure(problem);
            setRemounts((current) => {
              if (current >= MAX_CONTEXT_REMOUNTS) {
                setError("Graphics context could not be restored automatically. Showing still preview.");
                setFatalWebGlError(true);
                return current;
              }
              return current + 1;
            });
          },
          onError: (message, fatal = false) => {
            setError(message);
            if (message === null) setFatalWebGlError(false);
            else if (fatal) setFatalWebGlError(true);
          },
        });
        setController(created);
        setError(null);
        setFatalWebGlError(false);
      })
      .catch((problem: unknown) => {
        if (cancelled) return;
        setError(problem instanceof Error ? problem.message : String(problem));
        setFatalWebGlError(problem instanceof GpuCapabilityError);
      });
    return () => {
      cancelled = true;
      created?.dispose();
    };
  }, [canvasRef, canvasKey]);

  return {
    controller,
    earthDem,
    error,
    fatalWebGlError,
    canvasKey,
    backendChoice,
    setBackendChoice,
    quality,
    setPreviewTier,
    refinementStore,
    mainRefined,
    baking,
  };
}
