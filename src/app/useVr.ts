import { useCallback, useEffect, useState } from "react";
import type { ViewportController, VrPreparation, VrVisit } from "./viewport";
import type { VrRun } from "./vrSafety";
import { detectVrSupport, type VrSupport } from "./vrSupport";

const WEBGPU_REASON = "VR needs the WebGL 2 renderer. Reload this page with ?renderer=webgl in the address.";
const OUTCOME_MESSAGES: Readonly<Record<VrPreparation, string | null>> = {
  ready: null,
  cancelled: null,
  "view-changed": "The view changed, so preparing it for VR stopped. Press the headset again for the new view.",
  "graphics-lost": "The graphics system restarted while VR was prepared. The next try stops at a smaller picture.",
};

export interface VrControl {
  /** Whether a headset is here. */
  readonly available: boolean;
  /** What happened last, or why VR cannot start. */
  readonly message: string | null;
  /** Prepares the view, stops preparing it, or enters VR, whichever comes next. */
  readonly press: () => void;
  readonly dismissMessage: () => void;
}

function describeVisit({ pace, picture, preparationSeconds }: VrVisit): string {
  const { framesPerSecond, displayRate, lateFrames, frames, eyeDetail } = pace;
  const rate = displayRate === null ? "too short a visit to measure" : `${framesPerSecond.toFixed(1)} of ${displayRate} frames per second`;
  const size = picture ? `Picture ${picture.faceSize} px, ${picture.samples} passes, first shown after ${Math.round(preparationSeconds)} s. ` : "";
  return `VR: ${rate}, ${lateFrames} late of ${frames}. ${size}Eye pictures at ${Math.round(eyeDetail.scale * 100)}%.`;
}

function describeCrash({ step, percent, inHeadset }: VrRun): string {
  const place = inHeadset ? `in VR, with the picture of step ${step}` : `while VR was prepared, in step ${step} at ${percent}%`;
  return `The page closed unexpectedly ${place}. VR now stops at a smaller picture.`;
}

const reasonOf = (problem: unknown) => (problem instanceof Error ? problem.message : String(problem));

/** Finds out whether VR can start, prepares the view when asked, and shows it in the headset. */
export function useVr(controller: ViewportController | null, pause: () => void): VrControl {
  const [support, setSupport] = useState<VrSupport | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    void detectVrSupport().then(setSupport);
  }, []);

  useEffect(() => {
    if (controller?.vrSafety.crash) setMessage(describeCrash(controller.vrSafety.crash));
  }, [controller]);

  const press = useCallback(() => {
    if (!support) return setMessage("Still looking for a headset. Try again in a moment.");
    if (!support.available) return setMessage(support.reason);
    const { xr } = navigator;
    if (!controller || !xr) return setMessage("The view is still loading. Try again in a moment.");
    if (!controller.canDrawVr) return setMessage(WEBGPU_REASON);
    setMessage(null);

    const enter = async () => {
      const summary = describeVisit(await controller.enterVr(xr));
      console.info(summary);
      setMessage(summary);
    };
    const prepare = async () => {
      pause();
      const news = OUTCOME_MESSAGES[await controller.prepareVr()];
      // Preparing goes on after a visit to VR, whose report must stay.
      if (news) setMessage(news);
    };
    const stopWith = (problem: unknown) => {
      console.error("VR stopped.", problem);
      setMessage(`VR stopped: ${reasonOf(problem)}`);
    };

    if (controller.canEnterVr) enter().catch(stopWith);
    else if (controller.vrStatus.getSnapshot().phase === "working") controller.cancelVrPreparation();
    else prepare().catch(stopWith);
  }, [controller, pause, support]);

  const dismissMessage = useCallback(() => setMessage(null), []);
  return { available: support?.available ?? false, message, press, dismissMessage };
}
