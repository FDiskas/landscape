import { readViewState, type ViewState } from "./urlState";

export interface GalleryItem {
  readonly id: string;
  readonly name: string;
  readonly caption: string;
  /** The complete scene: landscape, light, every adjustment, seed and camera. */
  readonly view: ViewState;
}

function item(id: string, name: string, caption: string, hash: string): GalleryItem {
  return { id, name, caption, view: readViewState(hash) };
}

/**
 * Hand-picked views that show what the renderer can do. To add one, frame it in the app and
 * paste the location hash (`#landscape=...`) here: settings missing from a hash take their defaults.
 */
export const GALLERY: readonly GalleryItem[] = [
  item(
    "fjord-golden",
    "Fjord, golden hour",
    "Sunlit water under a wooded rock wall and layered clouds",
    "#landscape=fjord&seed=51147&crowns=solid&relief=1&erosion=1&water=0&snow=1&greenery=1&forest=1&flowers=1&ripples=0.3&haze=1&fogHeight=0.15&cloudHeight=0&contrast=0.12&saturation=1.05&warmth=0&bloom=1&grain=0.3&vignette=0.35&lighting=golden&bearing=60&elevation=7&clouds=0.45&fog=0&exposure=0&c.x=-0.8481&c.z=-8.9194&c.altitude=0.1&c.yaw=0.1&c.pitch=-0.05&c.fov=60",
  ),
];
