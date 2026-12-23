import { useCallback, useEffect, useRef, useState } from "react";
import type { CameraState } from "../engine/camera";
import { outlookFor } from "../engine/vr/roomAnchor";
import { vrContext } from "../engine/vr/vrContext";
import { StoredVrScene } from "./storedVrScene";
import { describeVisit, reasonOf } from "./vrMessages";
import { runVrSession } from "./vrSession";

const NO_PICTURE = "This scene has no finished VR picture.";

export interface StoredVrRequest {
  /** Where the finished picture may be; null while the page has no use for one. */
  readonly urls: readonly string[] | null;
  readonly camera: CameraState;
}

export interface StoredVr {
  /** Share of the picture that has arrived, 0 to 1; null when there is none to wait for. */
  readonly progress: number | null;
  readonly hasFailed: boolean;
  /** What happened last. */
  readonly message: string | null;
  readonly dismissMessage: () => void;
  readonly enter: () => void;
}

interface Stage {
  readonly gl: WebGL2RenderingContext;
  readonly scene: StoredVrScene;
}

type Loading = "loading" | "ready" | "failed";

/** Loads the finished VR picture of a scene and opens it in the headset, without any 3D on the page. */
export function useStoredVr({ urls, camera }: StoredVrRequest): StoredVr {
  const [loading, setLoading] = useState<Loading>("loading");
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const stage = useRef<Stage | null>(null);
  const isInVr = useRef(false);
  const addresses = urls?.join("\n") ?? null;

  useEffect(() => {
    if (addresses === null) return;
    setLoading("loading");
    setProgress(0);
    let gl: WebGL2RenderingContext;
    try {
      gl = vrContext();
    } catch (problem) {
      setLoading("failed");
      setMessage(reasonOf(problem));
      return;
    }
    const scene = new StoredVrScene({
      gl,
      urls: addresses.split("\n"),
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
    };
  }, [addresses]);

  const enter = useCallback(() => {
    const { xr } = navigator;
    if (!stage.current || !xr || isInVr.current) return;
    const { gl, scene } = stage.current;
    isInVr.current = true;
    setMessage(null);
    runVrSession(xr, {
      gl,
      outlook: outlookFor(camera),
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
  }, [camera]);

  const dismissMessage = useCallback(() => setMessage(null), []);
  return { progress: loading === "loading" ? progress : null, hasFailed: loading === "failed", message, dismissMessage, enter };
}
