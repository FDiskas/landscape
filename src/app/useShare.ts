import { useState } from "react";
import { writeViewState } from "./urlState";
import type { WallpaperView } from "./useWallpaperExport";
import { useQuestShare, type SharedScene } from "./useQuestShare";
import type { ViewportController } from "./viewport";

/** The size social networks expect for a large link preview. */
const PREVIEW = { width: 1200, height: 630, samples: 12, quality: 0.85 } as const;

export type ShareState =
  | { readonly status: "rendering"; readonly progress: number; readonly cancel: () => void }
  | { readonly status: "done"; readonly scene: SharedScene }
  | { readonly status: "error"; readonly message: string };

/** A page without https has no clipboard, and some phones refuse one so long after the tap. */
async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** Renders a link preview of the current view, uploads it and returns a short link. */
export function useShare(controller: ViewportController | null, { decorate }: WallpaperView) {
  const [state, setState] = useState<ShareState | null>(null);
  const quest = useQuestShare(controller, state?.status === "done" ? state.scene : null);

  async function share(): Promise<void> {
    if (!controller || state?.status === "rendering") return;
    const abort = new AbortController();
    setState({ status: "rendering", progress: 0, cancel: () => abort.abort() });
    try {
      const snapshot = controller.snapshot();
      const still = await controller.renderStill({
        ...snapshot,
        ...PREVIEW,
        signal: abort.signal,
        decorate,
        onProgress: (progress) => setState((current) => (current?.status === "rendering" ? { ...current, progress } : current)),
      });
      const blob = await still.encode({ type: "image/jpeg", quality: PREVIEW.quality });
      still.dispose();
      const form = new FormData();
      form.set("state", writeViewState(snapshot));
      form.set("image", blob, "preview.jpg");
      const response = await fetch("/api/share", { method: "POST", body: form, signal: abort.signal });
      const body = (await response.json().catch(() => ({}))) as Partial<Omit<SharedScene, "view" | "isCopied">> & { error?: string };
      const { id, url, hasVrPicture = false } = body;
      if (!response.ok || !id || !url) throw new Error(body.error ?? `Sharing failed (${response.status}).`);
      const isCopied = await copyToClipboard(url);
      setState({ status: "done", scene: { id, url, hasVrPicture, view: snapshot, isCopied } });
    } catch (problem) {
      if (abort.signal.aborted) setState(null);
      else setState({ status: "error", message: problem instanceof Error ? problem.message : String(problem) });
    }
  }

  function close(): void {
    quest.cancel();
    setState((current) => (current?.status === "rendering" ? current : null));
  }

  return { state, quest, share, close };
}
