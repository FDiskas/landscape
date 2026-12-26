import { useEffect } from "react";
import { requestedBackend } from "../engine/rendererChoice";
import { FINEST_DETAIL } from "../engine/vr/bakeDetail";
import type { ImageFormat } from "./exportImage";
import { POSTERS, POSTER_SIZE } from "./posters";
import { allPreRenderedPreviews } from "./previewKey";
import type { StillRequest, ViewportController } from "./viewport";
import { VR_SCENES } from "./vrScenes";

const PREVIEW_FORMAT: ImageFormat = { type: "image/jpeg", quality: 0.86 };
const POSTER_FORMAT: ImageFormat = { type: "image/webp", quality: 0.84 };

/** The function that the scripts add to the page, to hear how much of a picture is done (0 to 1, as text). */
export const PROGRESS_BINDING = "__reportPrerenderProgress";

/** What the scripts that make files in advance call on a page opened with `?prerender=1`. All return data URLs. */
export interface PrerenderHost {
  readonly preview: (hash: string) => Promise<string>;
  readonly poster: (hash: string) => Promise<string>;
  readonly vrScene: (hash: string) => Promise<string>;
}

declare global {
  interface Window {
    __prerender?: PrerenderHost;
    [PROGRESS_BINDING]?: (share: string) => void;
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

async function renderPicture(controller: ViewportController, request: StillRequest, format: ImageFormat): Promise<string> {
  const still = await controller.renderStill(request);
  try {
    return await toDataUrl(await still.encode(format));
  } finally {
    still.dispose();
  }
}

async function renderPreview(controller: ViewportController, hash: string): Promise<string> {
  const entry = allPreRenderedPreviews().find((candidate) => candidate.hash === hash);
  if (!entry) throw new Error(`Unknown preview hash: ${hash}`);
  const { view, width, height, samples } = entry;
  return renderPicture(controller, { ...view, width, height, samples }, PREVIEW_FORMAT);
}

async function renderPoster(controller: ViewportController, hash: string): Promise<string> {
  const poster = POSTERS.find((candidate) => candidate.hash === hash);
  if (!poster) throw new Error(`Unknown poster hash: ${hash}`);
  const aspect = POSTER_SIZE.width / POSTER_SIZE.height;
  return renderPicture(controller, { ...poster.view, ...POSTER_SIZE, aspect }, POSTER_FORMAT);
}

async function bakeVrScene(controller: ViewportController, hash: string): Promise<string> {
  const scene = VR_SCENES.find((candidate) => candidate.hash === hash);
  if (!scene) throw new Error(`Unknown VR scene: ${hash}`);
  if (requestedBackend(location.search) === "webgpu" && controller.capabilities.backend !== "webgpu") {
    throw new Error("WebGPU could not start in this Chrome, and WebGL may never finish here.");
  }
  const onProgress = (share: number) => window[PROGRESS_BINDING]?.(String(share));
  return toDataUrl(await controller.bakeVrScene(scene.view, { onProgress, detail: FINEST_DETAIL }));
}

/** Whether a script opened this page to make pictures with it. */
export const isPrerenderPage = (): boolean => new URLSearchParams(location.search).get("prerender") === "1";

export function usePrerenderHook(controller: ViewportController | null): void {
  useEffect(() => {
    if (!controller || !isPrerenderPage()) return;
    window.__prerender = {
      preview: (hash) => renderPreview(controller, hash),
      poster: (hash) => renderPoster(controller, hash),
      vrScene: (hash) => bakeVrScene(controller, hash),
    };
    return () => {
      delete window.__prerender;
    };
  }, [controller]);
}
