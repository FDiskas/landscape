import type { PanelScene, SceneChoice } from "../engine/vr/controlPanel";
import { previewImageUrl } from "./previewKey";
import type { StoredVrScene } from "./storedVrScene";
import { VR_SCENES, vrPictureUrl, type VrScene } from "./vrScenes";

const START_SCENE: PanelScene = { id: "start", name: "Starting view", pictureUrl: null };

/** A finished picture on its way. */
export type PictureSource = Pick<StoredVrScene, "isLoading" | "hasFailed" | "picture" | "dispose">;

export interface GallerySources {
  /** The gallery scene that VR started with; null when it started with a view of the person's own. */
  readonly startId: string | null;
  readonly open: (url: string) => PictureSource;
}

/** A gallery scene that replaces what VR started with. */
export interface GalleryPlace {
  readonly scene: VrScene;
  readonly source: PictureSource;
}

/**
 * Lets the person go to other scenes without leaving VR. The old scene stays until the new one is ready. What VR
 * started with belongs to the page and is never freed here, so the way back to it takes no time.
 */
export class VrGallery implements SceneChoice {
  readonly scenes: readonly PanelScene[];
  failedId: string | null = null;
  private readonly startId: string;
  private readonly preloading = new AbortController();
  private isPreloading = false;
  private current: GalleryPlace | null = null;
  private incoming: GalleryPlace | null = null;
  private goesBack = false;

  constructor(private readonly sources: GallerySources) {
    const stored = VR_SCENES.map(({ id, name, hash }) => ({ id, name, pictureUrl: previewImageUrl(hash) }));
    this.scenes = sources.startId === null ? [START_SCENE, ...stored] : stored;
    this.startId = sources.startId ?? START_SCENE.id;
  }

  /** Null while VR shows what it started with. */
  get place(): GalleryPlace | null {
    return this.current;
  }

  get shownId(): string {
    return this.current?.scene.id ?? this.startId;
  }

  get openingId(): string | null {
    return this.incoming?.scene.id ?? null;
  }

  choose(index: number): void {
    const id = this.scenes[index]?.id;
    if (id === undefined || id === this.openingId) return;
    this.incoming?.source.dispose();
    this.incoming = null;
    this.failedId = null;
    this.goesBack = id === this.startId && this.current !== null;
    if (id === this.startId || id === this.shownId) return;
    const scene = VR_SCENES.find((candidate) => candidate.id === id)!;
    this.incoming = { scene, source: this.sources.open(vrPictureUrl(scene)) };
  }

  /** Call it at the start of each frame. True when another scene is there from now on. */
  advance(): boolean {
    if (this.goesBack) {
      this.goesBack = false;
      this.show(null);
      return true;
    }
    const { incoming } = this;
    if (!incoming || incoming.source.isLoading) return false;
    this.incoming = null;
    if (incoming.source.hasFailed) {
      this.failedId = incoming.scene.id;
      return false;
    }
    this.show(incoming);
    return true;
  }

  /** Brings the files into the browser's cache one by one, so that a press only has to open one. */
  preload(): void {
    if (this.isPreloading) return;
    this.isPreloading = true;
    void this.download().catch(() => undefined); // Opening the scene tries again, and tells when that fails.
  }

  dispose(): void {
    this.preloading.abort();
    this.incoming?.source.dispose();
    this.incoming = null;
    this.show(null);
  }

  private show(place: GalleryPlace | null): void {
    this.current?.source.dispose();
    this.current = place;
  }

  private async download(): Promise<void> {
    const { signal } = this.preloading;
    for (const scene of VR_SCENES) {
      if (scene.id === this.startId) continue;
      const response = await fetch(vrPictureUrl(scene), { signal, priority: "low" });
      await response.arrayBuffer();
    }
  }
}
