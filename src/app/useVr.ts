import { useCallback, useEffect, useState } from "react";
import type { ViewportController } from "./viewport";
import type { VrRun } from "./vrSafety";
import type { VrReport } from "./vrSession";
import { detectVrSupport, type VrSupport } from "./vrSupport";

const WEBGPU_REASON = "VR needs the WebGL 2 renderer. Reload this page with ?renderer=webgl in the address.";

export interface VrControl {
  /** Whether a headset is here. */
  readonly available: boolean;
  /** What happened last, or why VR cannot start. */
  readonly message: string | null;
  /** Opens the current view in the headset, or says why that is not possible. */
  readonly press: () => void;
  readonly dismissMessage: () => void;
}

function describeVisit({ pace, pictureAfterSeconds, sharpnessPercent }: VrReport): string {
  if (pictureAfterSeconds === null) return "VR closed before the first picture was finished.";
  const { framesPerSecond, displayRate, lateFrames, frames, eyeDetail } = pace;
  const rate = displayRate === null ? "too short a visit to measure" : `${framesPerSecond.toFixed(1)} of ${displayRate} frames per second`;
  return `VR: ${rate}, ${lateFrames} late of ${frames}. First picture after ${pictureAfterSeconds.toFixed(1)} s, ${sharpnessPercent}% sharp at the end. Eye pictures at ${Math.round(eyeDetail.scale * 100)}%.`;
}

const describeCrash = ({ step, percent }: VrRun) =>
  `The page closed unexpectedly in VR, in step ${step} at ${percent}%. VR now stops at a softer picture.`;

const reasonOf = (problem: unknown) => (problem instanceof Error ? problem.message : String(problem));

/** Finds out whether VR can start, and opens the view in the headset when asked. */
export function useVr(controller: ViewportController | null, pause: () => void): VrControl {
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
    if (!controller || !xr) return setMessage("The view is still loading. Try again in a moment.");
    if (!controller.canDrawVr) return setMessage(WEBGPU_REASON);
    setMessage(null);
    pause();
    controller.enterVr(xr).then(
      (visit) => {
        const summary = describeVisit(visit);
        console.info(summary);
        setMessage(summary);
      },
      (problem) => {
        console.error("VR stopped.", problem);
        setMessage(`VR stopped: ${reasonOf(problem)}`);
      },
    );
  }, [controller, pause, support]);

  const dismissMessage = useCallback(() => setMessage(null), []);
  return { available: support?.available ?? false, message, press, dismissMessage };
}
