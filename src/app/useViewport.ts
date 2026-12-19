import { useEffect, useRef, useState, type RefObject } from "react";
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

export interface ViewportHandle {
  readonly controller: ViewportController | null;
  readonly earthDem: EarthDem | null;
  readonly error: string | null;
  readonly refinement: Refinement | null;
  /** True only while the current main 3D view has finished refining. */
  readonly mainRefined: boolean;
}

/** Loads the bundled Earth DEM, creates the renderer for a canvas once, and reports its progress. */
export function useViewport(canvasRef: RefObject<HTMLCanvasElement | null>, initial: ViewState, handlers: ViewportHandlers): ViewportHandle {
  const [controller, setController] = useState<ViewportController | null>(null);
  const [earthDem, setEarthDem] = useState<EarthDem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refinement, setRefinement] = useState<Refinement | null>(null);
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;
  const initialRef = useRef(initial);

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
            setRefinement((previous) => (previous?.samples === samples && previous.total === total ? previous : { samples, total }));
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

  const mainRefined = refinement !== null && refinement.samples >= refinement.total && refinement.total > 1;
  return { controller, earthDem, error, refinement, mainRefined };
}
