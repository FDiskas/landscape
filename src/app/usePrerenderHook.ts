import { useEffect } from "react";
import { allPreRenderedPreviews } from "./previewKey";
import type { ViewportController } from "./viewport";
import { VR_SCENES } from "./vrScenes";

const PREVIEW_JPEG_QUALITY = 0.86;

/** What the scripts that make files in advance call on a page opened with `?prerender=1`. Both return data URLs. */
export interface PrerenderHost {
  readonly preview: (hash: string) => Promise<string>;
  readonly vrScene: (file: string) => Promise<string>;
}

declare global {
  interface Window {
    __prerender?: PrerenderHost;
  }
}

function toDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("FileReader failed"));
    reader.readAsDataURL(blob);
  });
}

async function renderPreview(controller: ViewportController, hash: string): Promise<string> {
  const entry = allPreRenderedPreviews().find((candidate) => candidate.hash === hash);
  if (!entry) throw new Error(`Unknown preview hash: ${hash}`);
  const { view, width, height, samples } = entry;
  const still = await controller.renderStill({ ...view, width, height, samples });
  try {
    return await toDataUrl(await still.encodeJpeg(PREVIEW_JPEG_QUALITY));
  } finally {
    still.dispose();
  }
}

async function bakeVrScene(controller: ViewportController, file: string): Promise<string> {
  const scene = VR_SCENES.find((candidate) => candidate.file === file);
  if (!scene) throw new Error(`Unknown VR scene: ${file}`);
  return toDataUrl(await controller.bakeVrScene(scene.view));
}

export function usePrerenderHook(controller: ViewportController | null): void {
  useEffect(() => {
    if (!controller || new URLSearchParams(location.search).get("prerender") !== "1") return;
    window.__prerender = {
      preview: (hash) => renderPreview(controller, hash),
      vrScene: (file) => bakeVrScene(controller, file),
    };
    return () => {
      delete window.__prerender;
    };
  }, [controller]);
}
