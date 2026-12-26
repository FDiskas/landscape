import { useCallback, useRef, useState } from "react";
import { questLaunchUrl, sharedVrPictureUrl } from "./sharedVr";
import type { ViewState } from "./urlState";
import type { ViewportController } from "./viewport";
import { reasonOf } from "./vrMessages";
import { vrSceneUrl } from "./vrScenes";

/** Further rays only calm the picture; nobody should wait much longer for that. */
const BAKE_TIME_LIMIT_MS = 45_000;
const NOT_REACHABLE = "A headset can only open a public https:// address. Open this page through one and share again.";

/** A scene that has a short link already. */
export interface SharedScene {
  readonly id: string;
  readonly url: string;
  readonly view: ViewState;
  readonly hasVrPicture: boolean;
  /** Whether the browser let the page put the link on the clipboard. */
  readonly isCopied: boolean;
}

export type QuestShareState =
  | { readonly status: "idle" }
  /** Nobody can tell how long this takes: a moment, or longer where shaders still compile. */
  | { readonly status: "preparing" }
  | { readonly status: "baking"; readonly progress: number }
  | { readonly status: "uploading" }
  | { readonly status: "ready"; readonly launchUrl: string }
  | { readonly status: "error"; readonly message: string };

const IDLE: QuestShareState = { status: "idle" };

async function isStored(url: string): Promise<boolean> {
  return (await fetch(url, { method: "HEAD" })).ok;
}

async function upload(id: string, picture: Blob, signal: AbortSignal): Promise<void> {
  const response = await fetch(sharedVrPictureUrl(id), { method: "PUT", body: picture, signal });
  if (response.ok) return;
  const { error } = (await response.json().catch(() => ({}))) as { error?: string };
  throw new Error(error ?? `Uploading the VR picture failed (${response.status}).`);
}

/** Opens Meta's page in a new tab where the browser still allows it; the dialog shows a link in any case. */
function openLauncher(launchUrl: string): void {
  const tab = window.open(launchUrl, "_blank");
  if (tab) tab.opener = null;
}

export interface QuestShare {
  readonly state: QuestShareState;
  readonly send: () => void;
  readonly cancel: () => void;
}

/** Makes the finished VR picture of a shared scene and hands the scene over to the person's own Quest. */
export function useQuestShare(controller: ViewportController | null, shared: SharedScene | null): QuestShare {
  // Kept with the scene it belongs to, so that the next share starts over.
  const [work, setWork] = useState<{ readonly id: string; readonly state: QuestShareState } | null>(null);
  const abort = useRef<AbortController | null>(null);
  const state = work && work.id === shared?.id ? work.state : IDLE;

  const send = useCallback(() => {
    if (!controller || !shared || abort.current) return;
    const { id, url, view, hasVrPicture } = shared;
    const setState = (next: QuestShareState) => setWork({ id, state: next });
    const launchUrl = questLaunchUrl(url);
    if (!launchUrl) return setState({ status: "error", message: NOT_REACHABLE });
    const cancellation = new AbortController();
    const { signal } = cancellation;
    abort.current = cancellation;

    setState({ status: "preparing" });
    const prepare = async () => {
      const galleryUrl = vrSceneUrl(view);
      if (!hasVrPicture && !(galleryUrl && (await isStored(galleryUrl)))) {
        const onProgress = (progress: number) => setState({ status: "baking", progress });
        const picture = await controller.bakeVrScene(view, { signal, onProgress, timeLimitMs: BAKE_TIME_LIMIT_MS });
        setState({ status: "uploading" });
        await upload(id, picture, signal);
      }
      signal.throwIfAborted();
      setState({ status: "ready", launchUrl });
      openLauncher(launchUrl);
    };
    prepare()
      .catch((problem) => {
        if (signal.aborted) return setState(IDLE);
        console.error("The scene could not be sent to a headset.", problem);
        setState({ status: "error", message: reasonOf(problem) });
      })
      .finally(() => {
        abort.current = null;
      });
  }, [controller, shared]);

  const cancel = useCallback(() => abort.current?.abort(), []);
  return { state, send, cancel };
}
