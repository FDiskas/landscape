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

const alpineGolden = item(
  "alpine-golden",
  "Swiss Alps, golden hour",
  "Snow-capped Bernese Oberland peaks over a glacial lake at golden hour",
  "#landscape=alpine&seed=10202&crowns=solid&relief=1.2&erosion=1&water=0&snow=1.84&greenery=1&forest=1.04&flowers=0.6&ripples=0.026&haze=1.45&fogHeight=0.117&cloudMode=auto&cloudStorminess=0.1&cloudHeight=2000&contrast=0.08&saturation=0.89&warmth=0.04&bloom=0.55&grain=0.14&vignette=0.25&lighting=golden&bearing=-60&elevation=9&clouds=0.192&fog=0.009&exposure=-0.125&c.x=1.299&c.z=0.75&c.altitude=0.093&c.yaw=-2.21&c.pitch=0.089&c.fov=56&c.lat=46.58&c.lon=7.96",
);

/**
 * Hand-picked views that show what the renderer can do. To add one, frame it in the app and
 * paste the location hash (`#landscape=...`) here: settings missing from a hash take their defaults.
 */
export const GALLERY: readonly GalleryItem[] = [
  alpineGolden,
  item(
    "storm-sea",
    "Storm sea",
    "North Atlantic swell and breaking crests in a gale",
    "#landscape=highlands&lighting=storm&seed=7&time=4.25&season=summer&cloudStorminess=1&ripples=0.86&clouds=0.87&fog=0&grain=0.16&c.lat=54&c.lon=-27&c.x=-0.212&c.z=-0.1&c.altitude=0.0105&c.yaw=1.14&c.pitch=-0.093&c.fov=27",
  ),
  {
    id: "alpine-stream",
    name: "Alpine mountain stream",
    caption: "Rapids entering a glacial lake in the Bernese Oberland",
    view: {
      settings: alpineGolden.view.settings,
      camera: { ...alpineGolden.view.camera, x: .38, z: -1.2, altitude: .0539824166, yaw: 3.13, pitch: -.055, fov: 54 },
    },
  },
  item(
    "spring-river",
    "Spring river",
    "Snowmelt in the Columbia River Gorge",
    "#landscape=meadows&lighting=morning&seed=7&time=4.25&season=spring&cloudStorminess=0.14&ripples=0.22&clouds=0.21&fog=0&grain=0.16&relief=0.72&forest=1.13&c.lat=45.7&c.lon=-121.4&c.x=4.96&c.z=-5.05&c.altitude=1.0385767183&c.yaw=0.46&c.pitch=-1.31&c.fov=57",
  ),
  item(
    "river-mouth",
    "River mouth",
    "Spring runoff meets the Pacific",
    "#landscape=meadows&lighting=morning&seed=7&time=4.25&season=spring&cloudStorminess=0.71&ripples=0.22&clouds=0.37&fog=0&grain=0.16&forest=1.22&c.lat=46.15&c.lon=-123.9&c.x=1.73&c.z=-0.87&c.altitude=0.8724984145&c.yaw=-0.16&c.pitch=-0.68&c.fov=46",
  ),
  item(
    "fjord-golden",
    "Geirangerfjord, golden hour",
    "Wide Norwegian fjord water reflecting steep walls and layered golden clouds",
    "#landscape=fjord&seed=51147&crowns=solid&relief=1.12&erosion=1&water=0&snow=1&greenery=1&forest=1&flowers=0.4&ripples=0.22&haze=0.82&fogHeight=0.14&cloudMode=auto&cloudStorminess=0.12&cloudHeight=2000&contrast=0.12&saturation=1.05&warmth=0&bloom=0.75&grain=0.18&vignette=0.28&lighting=golden&bearing=60&elevation=8&clouds=0.44&fog=0.04&exposure=0&c.x=2.4&c.z=-4.157&c.altitude=0.11&c.yaw=2.3562&c.pitch=-0.032&c.fov=56&c.lat=62.10&c.lon=7.09",
  ),
  item(
    "dolomites-sunset",
    "Dolomites, sunset",
    "Warm afterglow on pale Dolomite towers above a misty alpine tarn",
    "#landscape=dolomites&seed=29681&crowns=solid&relief=1.25&erosion=1&water=0.068&snow=1.85&greenery=0.9&forest=0.99&flowers=0.4&ripples=0.075&haze=1.04&fogHeight=0.163&cloudMode=auto&cloudStorminess=0.12&cloudHeight=2200&contrast=0.108&saturation=1.06&warmth=-0.09&bloom=0.45&grain=0.14&vignette=0.28&lighting=sunset&bearing=-39&elevation=8&clouds=0.115&fog=0.026&exposure=-0.25&c.x=0&c.z=-1.5&c.altitude=0.172&c.yaw=-0.87&c.pitch=0.082&c.fov=48&c.lat=46.54&c.lon=12.14",
  ),
  item(
    "highlands-storm",
    "Scottish Highlands, storm",
    "Brooding storm clouds breaking over green moorland glens and a dark loch",
    "#landscape=highlands&seed=66773&crowns=solid&relief=1.35&erosion=1.1&water=0&snow=0.7&greenery=1&forest=0.8&flowers=0.3&ripples=0.32&haze=0.82&fogHeight=0.2&cloudMode=auto&cloudStorminess=0.82&cloudHeight=2000&contrast=0.1&saturation=0.94&warmth=-0.04&bloom=0.4&grain=0.18&vignette=0.32&lighting=storm&bearing=40&elevation=14&clouds=0.74&fog=0.2&exposure=0&c.x=1.5&c.z=0&c.altitude=0.18&c.yaw=1.1781&c.pitch=0.015&c.fov=52&c.lat=56.68&c.lon=-5.0",
  ),
  item(
    "earth-orbit",
    "Earth from orbit",
    "Full planet globe over Europe and Africa with atmosphere and clouds",
    "#landscape=alpine&seed=7&crowns=solid&relief=1&erosion=1&water=0&snow=1&greenery=1&forest=1&flowers=1&ripples=0.3&haze=1&fogHeight=0.15&cloudMode=auto&cloudStorminess=0.15&cloudHeight=2000&contrast=0.12&saturation=1.08&warmth=0&bloom=0.55&grain=0.12&vignette=0.25&lighting=morning&bearing=110&elevation=38&clouds=0.45&fog=0&exposure=-0.15&c.x=0&c.z=0&c.altitude=16500&c.yaw=0&c.pitch=-1.565&c.fov=40&c.lat=36&c.lon=16",
  ),
];

/** Shared links carry the view, including the location, but no gallery id.
 * Use the closest preset when two views share a valley and seed. */
export function galleryCamera({ camera, settings }: ViewState) {
  const candidates = GALLERY.filter(({ view }) =>
    view.settings.landscape === settings.landscape && view.settings.seed === settings.seed &&
    view.camera.lat === camera.lat && view.camera.lon === camera.lon
  );
  const distance = ({ view }: GalleryItem) => Math.hypot(view.camera.x - camera.x, view.camera.z - camera.z);
  return candidates.sort((a, b) => distance(a) - distance(b))[0]?.view.camera;
}
