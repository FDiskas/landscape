import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { isHeadsetBrowser } from "../engine/capabilities";
import { outlookFor } from "../engine/vr/roomAnchor";
import { sharedVrPictureUrl } from "./sharedVr";
import { StoredVrScene } from "./storedVrScene";
import { readViewState } from "./urlState";
import { describeVisit, reasonOf } from "./vrMessages";
import { runVrSession } from "./vrSession";
import { detectVrSupport, type VrSupport } from "./vrSupport";
import { vrSceneUrl } from "./vrScenes";

const NO_WEBGL = "This browser cannot draw for a headset.";
const NO_PICTURE = "This link has no finished VR picture.";

export interface VrLandingControl {
  /** Share of the picture that has arrived, 0 to 1; null when there is none to wait for. */
  readonly progress: number | null;
  readonly canEnter: boolean;
  /** What happened last, or why VR cannot start. */
  readonly message: string | null;
  readonly enter: () => void;
}

interface Stage {
  readonly gl: WebGL2RenderingContext;
  readonly scene: StoredVrScene;
}

type Loading = "loading" | "ready" | "failed";

/** Loads the finished VR picture of a shared scene and opens it in the headset, without any 3D on the page. */
export function useVrLanding(sharedId: string, onNoHeadset: () => void): VrLandingControl {
  const [support, setSupport] = useState<VrSupport | null>(null);
  const [loading, setLoading] = useState<Loading>("loading");
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const stage = useRef<Stage | null>(null);
  const isInVr = useRef(false);
  const view = useMemo(() => readViewState(location.hash), []);

  useEffect(() => {
    void detectVrSupport().then((found) => {
      if (!found.available && !isHeadsetBrowser()) onNoHeadset();
      else setSupport(found);
    });
  }, [onNoHeadset]);

  useEffect(() => {
    const gl = document.createElement("canvas").getContext("webgl2", { alpha: false, antialias: false, xrCompatible: true });
    if (!gl) {
      setLoading("failed");
      setMessage(NO_WEBGL);
      return;
    }
    const galleryUrl = vrSceneUrl(view);
    const scene = new StoredVrScene({
      gl,
      urls: [...(galleryUrl ? [galleryUrl] : []), sharedVrPictureUrl(sharedId)],
      onChange: () => {
        setProgress(scene.progress);
        if (scene.isLoading) return;
        setLoading(scene.hasFailed ? "failed" : "ready");
        if (scene.hasFailed) setMessage(NO_PICTURE);
      },
    });
    stage.current = { gl, scene };
    return () => {
      stage.current = null;
      scene.dispose();
      // The page's own renderer may start next and needs the memory.
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [sharedId, view]);

  const enter = useCallback(() => {
    const { xr } = navigator;
    if (!stage.current || !xr || isInVr.current) return;
    const { gl, scene } = stage.current;
    isInVr.current = true;
    setMessage(null);
    runVrSession(xr, {
      gl,
      outlook: outlookFor(view.camera),
      findPicture: () => {
        if (scene.hasFailed) throw new Error(NO_PICTURE);
        return scene.picture;
      },
      loadingProgress: () => scene.progress,
      onProgress: () => undefined,
    })
      .then(
        (visit) => setMessage(describeVisit(visit)),
        (problem) => {
          console.error("VR stopped.", problem);
          setMessage(`VR stopped: ${reasonOf(problem)}`);
        },
      )
      .finally(() => {
        isInVr.current = false;
      });
  }, [view]);

  useEffect(() => {
    // Browsers that let a page open in VR at once say so with this event; all others wait for a tap.
    const { xr } = navigator;
    xr?.addEventListener("sessiongranted", enter);
    return () => xr?.removeEventListener("sessiongranted", enter);
  }, [enter]);

  const unavailable = support && !support.available ? support.reason : null;
  return {
    progress: loading === "loading" ? progress : null,
    canEnter: support?.available === true && loading !== "failed",
    message: message ?? unavailable,
    enter,
  };
}
