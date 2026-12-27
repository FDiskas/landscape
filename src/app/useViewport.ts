import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import earthDemUrl from "../assets/earth-dem.bin.gz";
import type { CameraState } from "../engine/camera";
import { GpuCapabilityError } from "../engine/capabilities";
import { loadEarthDem, type EarthDem } from "../engine/earthDem";
import type { PreviewTierChoice, QualitySnapshot } from "../engine/qualityTier";
import type { Readiness } from "../engine/landscapeRenderer";
import type { SceneSettings } from "../engine/settings";
import type { ViewState } from "./urlState";
import {
  addressWithBackend,
  addressWithSplitTrace,
  avoidsWebGl,
  backendChoiceIn,
  requestedBackend,
  RendererChoice,
  splitsTraceIn,
  type BackendChoice,
} from "../engine/rendererChoice";
import { ViewportController, type SunAngles } from "./viewport";

export interface ViewportHandlers {
  readonly onSunDrag: (angles: SunAngles) => void;
  readonly onCameraChange: (camera: CameraState) => void;
  readonly onWeatherPlaced: (settings: SceneSettings) => void;
}

export interface Refinement {
  /** Passes done, with the finished share of the pass in progress. */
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
  /** Whether WebGPU draws the camera pass with several small shaders. */
  readonly splitsTrace: boolean;
  /** The small shaders did not work here, so the page turned them off. */
  readonly hasSplitTraceFailed: boolean;
  /** Starts the view again with several small shaders or with a single one. */
  readonly setSplitsTrace: (splitsTrace: boolean) => void;
  readonly quality: QualitySnapshot | null;
  readonly setPreviewTier: (choice: PreviewTierChoice) => void;
  readonly refinementStore: RefinementStore;
  /** True only while the current main 3D view has finished refining. */
  readonly mainRefined: boolean;
  readonly baking: boolean;
  /** Whether the view is on its way to another one. */
  readonly isFlying: boolean;
  /** What the first picture still waits for; null once it can be drawn, and before the renderer starts. */
  readonly startUp: Readiness | null;
}

/** Enough for WebGPU to lose its device, then to give up its split shader, and for WebGL to take over. */
const MAX_CONTEXT_REMOUNTS = 3;

export interface ViewportRequest {
  readonly canvasRef: RefObject<HTMLCanvasElement | null>;
  readonly view: ViewState;
  /** False keeps the graphics chip idle: nothing is loaded, compiled or drawn. */
  readonly isWanted: boolean;
}

/** Loads the bundled Earth DEM, creates the renderer for a canvas, manages quality tiers and context recovery. */
export function useViewport({ canvasRef, view, isWanted }: ViewportRequest, handlers: ViewportHandlers): ViewportHandle {
  const [controller, setController] = useState<ViewportController | null>(null);
  const [earthDem, setEarthDem] = useState<EarthDem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fatalWebGlError, setFatalWebGlError] = useState(false);
  const [baking, setBaking] = useState(false);
  const [isFlying, setIsFlying] = useState(false);
  const [startUp, setStartUp] = useState<Readiness | null>(null);
  const [mainRefined, setMainRefined] = useState(false);
  const [quality, setQuality] = useState<QualitySnapshot | null>(null);
  const [remounts, setRemounts] = useState(0);
  const [backendChoice, setBackendChoiceState] = useState(() => (avoidsWebGl() ? "auto" : backendChoiceIn(location.search)));
  const [maySplitTrace, setMaySplitTrace] = useState(() => splitsTraceIn(location.search));
  const [hasSplitTraceFailed, setHasSplitTraceFailed] = useState(false);
  // A canvas keeps its graphics interface for life.
  const canvasKey = `${backendChoice}-${maySplitTrace ? "split" : "single"}-${remounts}`;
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

  /** Forgets what failed so far and has the page start a new renderer, as this address asks for. */
  const startAgain = useCallback((address: string) => {
    history.replaceState(history.state, "", address);
    rendererChoiceRef.current = null;
    refinementRef.current = null;
    setController(null);
    setMainRefined(false);
    setRemounts(0);
    setHasSplitTraceFailed(false);
  }, []);

  const setBackendChoice = useCallback(
    (choice: BackendChoice) => {
      if (choice === backendChoice) return;
      startAgain(addressWithBackend(location.href, choice));
      setBackendChoiceState(choice);
    },
    [backendChoice, startAgain],
  );

  const splitsTrace = maySplitTrace && !hasSplitTraceFailed;
  const setSplitsTrace = useCallback(
    (choice: boolean) => {
      if (choice === splitsTrace) return;
      startAgain(addressWithSplitTrace(location.href, choice));
      setMaySplitTrace(choice);
    },
    [splitsTrace, startAgain],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !isWanted) return;
    let cancelled = false;
    let created: ViewportController | null = null;
    const demPromise = demRef.current ? Promise.resolve(demRef.current) : loadEarthDem(earthDemUrl);
    demPromise
      .then(async (dem) => {
        if (cancelled) return;
        const rendererChoice = (rendererChoiceRef.current ??= new RendererChoice({
          backend: requestedBackend(location.search),
          mayUseWebGl: !avoidsWebGl(),
          splitsTrace: splitsTraceIn(location.search),
        }));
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
              refinementRef.current = null;
              setMainRefined(false);
            }
          },
          onSunDrag: (angles) => handlersRef.current.onSunDrag(angles),
          onCameraChange: (camera) => handlersRef.current.onCameraChange(camera),
          onWeatherPlaced: (settings) => handlersRef.current.onWeatherPlaced(settings),
          onQualityChange: setQuality,
          onFlight: setIsFlying,
          onStartUp: setStartUp,
          onConverge: (samples, total) => {
            const previous = refinementRef.current;
            if (previous && previous.samples === samples && previous.total === total) return;
            refinementRef.current = { samples, total };
            for (const listener of listenersRef.current) listener();
            setMainRefined(samples >= total && total > 1);
          },
          onContextRecoveryNeeded: (problem) => {
            if (cancelled) return;
            if (renderer.backend === "webgpu") rendererChoice.recordWebGpuFailure(problem);
            setHasSplitTraceFailed(rendererChoice.hasSplitTraceFailed);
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
      setIsFlying(false);
      created?.dispose();
    };
  }, [canvasRef, canvasKey, isWanted]);

  return {
    controller,
    earthDem,
    error,
    fatalWebGlError,
    canvasKey,
    backendChoice,
    setBackendChoice,
    splitsTrace,
    hasSplitTraceFailed,
    setSplitsTrace,
    quality,
    setPreviewTier,
    refinementStore,
    mainRefined,
    baking,
    isFlying,
    startUp,
  };
}
