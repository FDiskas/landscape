import { useCallback, useEffect, useRef, useState } from "react";
import type { ViewState } from "./urlState";
import type { ViewportController } from "./viewport";
import { describeCrash, describeVisit, reasonOf } from "./vrMessages";
import { vrSceneOf } from "./vrScenes";
import { detectVrSupport, type VrSupport } from "./vrSupport";
import { visitInVr } from "./vrVisit";

const NO_FLOAT_REASON = "This graphics chip cannot draw this view for a headset.";

export interface VrPage {
  readonly view: ViewState;
  /** Why the page cannot draw live 3D; null when nothing went wrong. */
  readonly problem: string | null;
  readonly pause: () => void;
  /** Starts the page's renderer where it waits to be asked for. */
  readonly startLive: () => void;
  /** The person left VR in another gallery scene than the page shows. */
  readonly onSceneChosen: (id: string) => void;
}

export interface VrControl {
  /** Whether a headset is here. */
  readonly available: boolean;
  /** What happened last, or why VR cannot start. */
  readonly message: string | null;
  /** Opens the current view in the headset, or says why that is not possible. */
  readonly press: () => void;
  readonly dismissMessage: () => void;
}

/** Finds out whether VR can start, and opens the view in the headset when asked. */
export function useVr(controller: ViewportController | null, page: VrPage): VrControl {
  const isInVr = useRef(false);
  const latest = useRef({ controller, page });
  latest.current = { controller, page };
  const [support, setSupport] = useState<VrSupport | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    void detectVrSupport().then(setSupport);
  }, []);

  useEffect(() => {
    if (controller?.vrSafety.crash) setMessage(describeCrash(controller.vrSafety.crash));
  }, [controller]);

  useEffect(() => {
    if (!controller || !support?.available) return;
    controller.warmUpVr().catch((problem) => console.warn("VR could not be prepared.", problem));
  }, [controller, support]);

  const press = useCallback(() => {
    if (!support) return setMessage("Still looking for a headset. Try again in a moment.");
    if (!support.available) return setMessage(support.reason);
    const { xr } = navigator;
    if (!xr || isInVr.current) return;
    const { controller, page } = latest.current;
    if (controller && !controller.canDrawVr) return setMessage(NO_FLOAT_REASON);
    isInVr.current = true;
    setMessage(null);
    page.pause();
    page.startLive();
    const view = controller?.snapshot() ?? page.view;
    visitInVr(xr, {
      camera: view.camera,
      startSceneId: vrSceneOf(view)?.id ?? null,
      findHost: () => latest.current.controller,
      findProblem: () => latest.current.page.problem,
    })
      .then(
        (visit) => {
          const summary = describeVisit(visit);
          console.info(summary);
          setMessage(summary);
          if (visit.chosenSceneId !== null) latest.current.page.onSceneChosen(visit.chosenSceneId);
        },
        (problem) => {
          console.error("VR stopped.", problem);
          setMessage(`VR stopped: ${reasonOf(problem)}`);
        },
      )
      .finally(() => {
        isInVr.current = false;
      });
  }, [support]);

  const dismissMessage = useCallback(() => setMessage(null), []);
  return { available: support?.available ?? false, message, press, dismissMessage };
}
