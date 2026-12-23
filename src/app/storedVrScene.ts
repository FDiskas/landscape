import { BakedPicture } from "../engine/vr/bakedPicture";
import type { VrPicture } from "../engine/vr/vrPicture";

/** After this long, painting the scene in the headset is the faster way to a picture. */
const DOWNLOAD_TIMEOUT_MS = 30_000;

export interface VrSceneSource {
  readonly gl: WebGL2RenderingContext;
  /** Where the picture may be; the first address that has it counts. */
  readonly urls: readonly string[];
  /** Called when there is more of the picture, and when it is ready or has failed. */
  readonly onChange?: () => void;
}

/** A finished VR picture, on its way from the server or ready to be shown. */
export class StoredVrScene {
  private readonly cancellation = new AbortController();
  private loaded: VrPicture | null = null;
  private loading = true;
  private downloaded = 0;

  constructor(private readonly source: VrSceneSource) {
    void this.load();
  }

  get isLoading(): boolean {
    return this.loading;
  }

  get hasFailed(): boolean {
    return !this.loading && this.loaded === null;
  }

  /** Share of the file that has arrived, 0 to 1. */
  get progress(): number {
    return this.downloaded;
  }

  /** Null while it loads, and for good when that fails. */
  get picture(): VrPicture | null {
    return this.loaded;
  }

  dispose(): void {
    this.cancellation.abort();
    this.loaded?.dispose();
    this.loaded = null;
  }

  private async load(): Promise<void> {
    const { signal } = this.cancellation;
    try {
      const file = await this.download(await this.findFile(AbortSignal.any([signal, AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS)])));
      signal.throwIfAborted();
      const picture = await BakedPicture.open(this.source.gl, file);
      if (signal.aborted) picture.dispose();
      else this.loaded = picture;
    } catch (problem) {
      if (!signal.aborted) console.warn("The stored VR picture could not be used.", problem);
    } finally {
      this.loading = false;
      if (!signal.aborted) this.source.onChange?.();
    }
  }

  private async findFile(signal: AbortSignal): Promise<Response> {
    for (const url of this.source.urls) {
      const response = await fetch(url, { signal });
      if (response.ok) return response;
      await response.body?.cancel();
    }
    throw new Error("The server does not have it.");
  }

  private async download(response: Response): Promise<ArrayBuffer> {
    const total = Number(response.headers.get("Content-Length"));
    if (!response.body || !total) return response.arrayBuffer();
    let received = 0;
    const counter = new TransformStream<Uint8Array<ArrayBuffer>, Uint8Array<ArrayBuffer>>({
      transform: (chunk, controller) => {
        received += chunk.byteLength;
        this.downloaded = Math.min(1, received / total);
        this.source.onChange?.();
        controller.enqueue(chunk);
      },
    });
    return new Response(response.body.pipeThrough(counter)).arrayBuffer();
  }
}
