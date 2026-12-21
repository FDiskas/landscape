import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import earthDemUrl from "../assets/earth-dem.bin.gz";
import type { CameraState } from "../engine/camera";
import { loadEarthDem, type EarthDem } from "../engine/earthDem";
import type { ViewState } from "./urlState";
import { ViewportController, type SunAngles } from "./viewport";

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
  readonly refinementStore: RefinementStore;
  /** True only while the current main 3D view has finished refining. */
  readonly mainRefined: boolean;
  readonly baking: boolean;
}

/** Loads the bundled Earth DEM, creates the renderer for a canvas once, and reports its progress. */
export function useViewport(canvasRef: RefObject<HTMLCanvasElement | null>, view: ViewState, handlers: ViewportHandlers): ViewportHandle {
  const [controller, setController] = useState<ViewportController | null>(null);
  const [earthDem, setEarthDem] = useState<EarthDem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [baking, setBaking] = useState(false);
  const [mainRefined, setMainRefined] = useState(false);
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

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    let showProgress = true;
    let created: ViewportController | null = null;
    loadEarthDem(earthDemUrl)
      .then((dem) => {
        if (cancelled) return;
        setEarthDem(dem);
        created = new ViewportController(canvas, dem, viewRef.current.settings, viewRef.current.camera, {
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
          onConverge: (samples, total) => {
            const previous = refinementRef.current;
            if (previous && previous.samples === samples && previous.total === total) return;
            // A gesture can interrupt the first pass before it completes.
            if (previous && previous.total > 1 && samples <= previous.samples) showProgress = false;
            refinementRef.current = { samples, total, visible: showProgress };
            for (const listener of listenersRef.current) listener();
            const refined = samples >= total && total > 1;
            if (refined) showProgress = false;
            setMainRefined(refined);
          },
          onError: setError,
        });
        setController(created);
      })
      .catch((problem: unknown) => {
        if (!cancelled) setError(problem instanceof Error ? problem.message : String(problem));
      });
    return () => {
      cancelled = true;
      created?.dispose();
    };
  }, [canvasRef]);

  return { controller, earthDem, error, refinementStore, mainRefined, baking };
}
