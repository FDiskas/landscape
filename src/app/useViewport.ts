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
}

/** Loads the bundled Earth DEM, creates the renderer for a canvas once, and reports its progress. */
export function useViewport(canvasRef: RefObject<HTMLCanvasElement | null>, initial: ViewState, handlers: ViewportHandlers): ViewportHandle {
  const [controller, setController] = useState<ViewportController | null>(null);
  const [earthDem, setEarthDem] = useState<EarthDem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mainRefined, setMainRefined] = useState(false);
  const refinementRef = useRef<Refinement | null>(null);
  const listenersRef = useRef(new Set<() => void>());
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;
  const initialRef = useRef(initial);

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
    let created: ViewportController | null = null;
    loadEarthDem(earthDemUrl)
      .then((dem) => {
        if (cancelled) return;
        setEarthDem(dem);
        created = new ViewportController(canvas, dem, initialRef.current.settings, initialRef.current.camera, {
          onSunDrag: (angles) => handlersRef.current.onSunDrag(angles),
          onCameraChange: (camera) => handlersRef.current.onCameraChange(camera),
          onConverge: (samples, total) => {
            const previous = refinementRef.current;
            if (previous && previous.samples === samples && previous.total === total) return;
            refinementRef.current = { samples, total };
            for (const listener of listenersRef.current) listener();
            const refined = samples >= total && total > 1;
            setMainRefined((wasRefined) => (wasRefined === refined ? wasRefined : refined));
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

  return { controller, earthDem, error, refinementStore, mainRefined };
}
