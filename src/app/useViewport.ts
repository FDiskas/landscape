import { useEffect, useRef, useState, type RefObject } from "react";
import type { CameraState } from "../engine/camera";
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
  readonly error: string | null;
  readonly refinement: Refinement | null;
  /** True once the first view has fully refined; stays true afterwards. */
  readonly settled: boolean;
}

/** Creates the renderer for a canvas once and reports its progress. */
export function useViewport(canvasRef: RefObject<HTMLCanvasElement | null>, initial: ViewState, handlers: ViewportHandlers): ViewportHandle {
  const [controller, setController] = useState<ViewportController | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refinement, setRefinement] = useState<Refinement | null>(null);
  const [settled, setSettled] = useState(false);
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;
  const initialRef = useRef(initial);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let created: ViewportController | null = null;
    try {
      created = new ViewportController(canvas, initialRef.current.settings, initialRef.current.camera, {
        onSunDrag: (angles) => handlersRef.current.onSunDrag(angles),
        onCameraChange: (camera) => handlersRef.current.onCameraChange(camera),
        onConverge: (samples, total) => {
          setRefinement((previous) => (previous?.samples === samples && previous.total === total ? previous : { samples, total }));
          if (samples >= total && total > 1) setSettled(true);
        },
        onError: setError,
      });
      setController(created);
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : String(problem));
    }
    return () => created?.dispose();
  }, [canvasRef]);

  return { controller, error, refinement, settled };
}
