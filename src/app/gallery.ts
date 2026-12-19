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
    "alpine-golden",
    "Swiss Alps, golden hour",
    "Real Alpine relief around the Bernese Oberland at golden hour",
    "#landscape=alpine&seed=10202&crowns=solid&relief=1.1&erosion=1&water=0&snow=1&greenery=1&forest=0.9&flowers=0.6&ripples=0.15&haze=0.8&fogHeight=0.15&cloudHeight=0.45&contrast=0.08&saturation=1&warmth=0.05&bloom=0.6&grain=0.15&vignette=0.25&lighting=golden&bearing=34&elevation=11&clouds=0.28&fog=0.2&exposure=-0.08&c.x=0&c.z=-6.5&c.altitude=0.55&c.yaw=-0.0143&c.pitch=-0.06&c.fov=55&c.lat=46.58&c.lon=7.96",
  ),
  item(
    "fjord-golden",
    "Geirangerfjord, golden hour",
    "Sunlit Norwegian fjord under steep mountain walls and layered clouds",
    "#landscape=fjord&seed=51147&crowns=solid&relief=1.15&erosion=1&water=0&snow=1&greenery=1&forest=1&flowers=0.4&ripples=0.22&haze=0.9&fogHeight=0.15&cloudHeight=0.15&contrast=0.12&saturation=1.05&warmth=0&bloom=0.8&grain=0.2&vignette=0.3&lighting=golden&bearing=60&elevation=8&clouds=0.42&fog=0.15&exposure=0&c.x=0&c.z=-4.6&c.altitude=0.18&c.yaw=0.04&c.pitch=0.04&c.fov=56&c.lat=62.10&c.lon=7.09",
  ),
  item(
    "dolomites-sunset",
    "Dolomites, sunset",
    "Warm light on pale Alpine towers above wooded Italian valleys",
    "#landscape=dolomites&seed=29681&crowns=solid&relief=1.1&erosion=1&water=0&snow=1&greenery=0.9&forest=0.85&flowers=0.4&ripples=0.12&haze=0.85&fogHeight=0.2&cloudHeight=0.35&contrast=0.08&saturation=0.86&warmth=-0.03&bloom=0.45&grain=0.15&vignette=0.3&lighting=sunset&bearing=-32&elevation=4&clouds=0.18&fog=0.3&exposure=0&c.x=0&c.z=-4&c.altitude=0.35&c.yaw=0.08&c.pitch=-0.04&c.fov=50&c.lat=46.54&c.lon=12.14",
  ),
  item(
    "highlands-storm",
    "Scottish Highlands, storm",
    "Heavy storm cloud over moorland glens and wet ridges",
    "#landscape=highlands&seed=66773&crowns=solid&relief=1.15&erosion=1.1&water=0&snow=0.7&greenery=0.9&forest=0.8&flowers=0.3&ripples=0.35&haze=0.9&fogHeight=0.25&cloudHeight=0.2&contrast=0.1&saturation=0.92&warmth=-0.05&bloom=0.4&grain=0.2&vignette=0.35&lighting=storm&bearing=40&elevation=14&clouds=0.78&fog=0.35&exposure=0.05&c.x=0&c.z=-4.2&c.altitude=0.25&c.yaw=-0.0661&c.pitch=-0.02&c.fov=52&c.lat=56.68&c.lon=-5.0",
  ),
  item(
    "earth-orbit",
    "Earth from orbit",
    "Full planet globe over Europe and Africa with atmosphere and clouds",
    "#landscape=alpine&seed=7&crowns=solid&relief=1&erosion=1&water=0&snow=1&greenery=1&forest=1&flowers=1&ripples=0.3&haze=1&fogHeight=0.15&cloudHeight=0&contrast=0.12&saturation=1.08&warmth=0&bloom=0.55&grain=0.12&vignette=0.25&lighting=morning&bearing=110&elevation=38&clouds=0.45&fog=0&exposure=-0.25&c.x=0&c.z=0&c.altitude=16500&c.yaw=0&c.pitch=-1.565&c.fov=40&c.lat=36&c.lon=16",
  ),
];
