import { useEffect, useMemo, useState } from "react";
import { isHeadsetBrowser } from "../engine/capabilities";
import { sharedVrPictureUrl } from "./sharedVr";
import { readViewState } from "./urlState";
import { useStoredVr } from "./useStoredVr";
import { vrSceneUrl } from "./vrScenes";
import { detectVrSupport, type VrSupport } from "./vrSupport";

export interface VrLandingControl {
  /** Share of the picture that has arrived, 0 to 1; null when there is none to wait for. */
  readonly progress: number | null;
  readonly canEnter: boolean;
  /** What happened last, or why VR cannot start. */
  readonly message: string | null;
  readonly enter: () => void;
}

/** Opens a shared scene in the headset, and hands over to the normal page where there is no headset. */
export function useVrLanding(sharedId: string, onNoHeadset: () => void): VrLandingControl {
  const [support, setSupport] = useState<VrSupport | null>(null);
  const view = useMemo(() => readViewState(location.hash), []);
  const urls = useMemo(() => {
    const galleryUrl = vrSceneUrl(view);
    return [...(galleryUrl ? [galleryUrl] : []), sharedVrPictureUrl(sharedId)];
  }, [sharedId, view]);
  const { progress, hasFailed, message, enter } = useStoredVr({ urls, camera: view.camera });

  useEffect(() => {
    void detectVrSupport().then((found) => {
      if (!found.available && !isHeadsetBrowser()) onNoHeadset();
      else setSupport(found);
    });
  }, [onNoHeadset]);

  useEffect(() => {
    // Browsers that let a page open in VR at once say so with this event; all others wait for a tap.
    const { xr } = navigator;
    xr?.addEventListener("sessiongranted", enter);
    return () => xr?.removeEventListener("sessiongranted", enter);
  }, [enter]);

  const unavailable = support && !support.available ? support.reason : null;
  return { progress, canEnter: support?.available === true && !hasFailed, message: message ?? unavailable, enter };
}
