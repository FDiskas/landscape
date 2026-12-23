import type { WaterModel } from "../engine/waterModel";
import { readViewState, type ViewState } from "./urlState";

export interface GalleryItem {
  readonly id: string;
  readonly name: string;
  readonly caption: string;
  /** The complete scene: landscape, light, every adjustment, seed and camera. */
  readonly view: ViewState;
}

function item(
  id: string,
  name: string,
  caption: string,
  hash: string,
): GalleryItem {
  return { id, name, caption, view: readViewState(hash) };
}

function withWater(scene: GalleryItem, waterModel: WaterModel): GalleryItem {
  return {
    ...scene,
    view: { ...scene.view, settings: { ...scene.view.settings, waterModel } },
  };
}

/** A still lake full of rock flour. The tropical water type comes closest to the turquoise that the flour gives it. */
const ROCK_FLOUR_LAKE: WaterModel = {
  character: "torrent",
  discharge: 0.6,
  gradient: 1.36,
  sediment: 0.3,
  meander: 0.17,
  rapids: 0.93,
  wind: 3,
  swell: {
    direction: 40,
    wavelength: 8,
    height: 0.02,
    steepness: 0.3,
    spread: 0.4,
    group: 0.7,
  },
  chop: {
    direction: -100,
    wavelength: 4,
    height: 0.01,
    steepness: 0.4,
    spread: 0.7,
    group: 0.5,
  },
  scope: "local",
  inland: { type: "tropical", turbidity: 0.62 },
  marine: { type: "ocean", turbidity: 0.2 },
};

/** Long swell from the open Pacific that breaks along the shore. */
const PACIFIC_SWELL: WaterModel = {
  character: "torrent",
  discharge: 0.6,
  gradient: 1.3,
  sediment: 0.2,
  meander: 0.2,
  rapids: 0.5,
  wind: 9,
  swell: {
    direction: 80,
    wavelength: 120,
    height: 3,
    steepness: 0.62,
    spread: 0.3,
    group: 0.76,
  },
  chop: {
    direction: 40,
    wavelength: 28,
    height: 0.75,
    steepness: 0.5,
    spread: 0.7,
    group: 0.5,
  },
  scope: "local",
  inland: { type: "fresh", turbidity: 0.2 },
  marine: { type: "ocean", turbidity: 0.25 },
};

/**
 * Hand-picked views that show what the renderer can do. The page opens with the first one. To add one, frame it in
 * the app and paste the location hash here: settings missing from a hash take their defaults.
 */
export const GALLERY: readonly GalleryItem[] = [
  item(
    "storm-fjord",
    "Storm fjord",
    "A rainbow breaks through storm clouds above a wooded shore",
    "#l=fjord&i=storm&s=67919&t=72.9937&re=1.03&er=2.5&ri=0.34&fo=2&sn=2&h=1.65&f=0.08&ft=0.14&c=1&cs=0.12&ch=3300&v=33.3953,59.9764,2.7289,0.5846,0.14033,4.6224,0.2046,52",
  ),
  item(
    "dolomites-sunset",
    "Dolomites, sunset",
    "Alpenglow on a pale massif, mirrored in a lake under evening mist",
    "#landscape=dolomites&seed=29681&lighting=sunset&bearing=-75&elevation=4.5&relief=1.25&snow=1.5&ripples=0.04&clouds=0.22&fog=0.2&fogHeight=0.07&saturation=1&contrast=0.16&c.lat=46.54&c.lon=12.14&c.x=10.5&c.z=9.65&c.altitude=0.045&c.yaw=1.95&c.pitch=0.06&c.fov=42",
  ),
  withWater(
    item(
      "moraine-lake",
      "Moraine Lake",
      "Turquoise meltwater below the peaks of the Canadian Rockies",
      "#landscape=alpine&seed=7&lighting=morning&bearing=-100&elevation=32&forest=1.35&snow=1.25&ripples=0.04&clouds=0.4&fog=0&saturation=1&contrast=0.16&c.lat=51.32&c.lon=-116.19&c.x=10.6&c.z=6&c.altitude=0.2&c.yaw=1.5&c.pitch=-0.085&c.fov=58",
    ),
    ROCK_FLOUR_LAKE,
  ),
  item(
    "wadi-rum",
    "Wadi Rum",
    "Red sandstone walls above the desert corridors of Jordan",
    "#landscape=dolomites&seed=7&lighting=golden&bearing=-60&elevation=8&water=-1&clouds=0.1&fog=0&saturation=1.12&contrast=0.16&c.lat=29.57&c.lon=35.42&c.x=-9.6&c.z=-4.8&c.altitude=0.2&c.yaw=2.8&c.pitch=-0.015&c.fov=56",
  ),
  item(
    "hoh-rainforest",
    "Hoh Rainforest",
    "Morning mist over a forest river on the Olympic Peninsula",
    "#landscape=alpine&seed=7&lighting=morning&bearing=60&elevation=15&forest=2&greenery=1.5&flowers=0.2&snow=0.3&clouds=0.3&cloudHeight=1300&fog=0.7&fogHeight=0.08&saturation=1.15&contrast=0.22&c.lat=47.86&c.lon=-123.93&c.x=-2.866&c.z=9.542&c.altitude=0.014&c.yaw=1.571&c.pitch=0.035&c.fov=54",
  ),
  withWater(
    item(
      "big-sur",
      "Big Sur",
      "Sea fog and Pacific surf at the foot of the Santa Lucia Range",
      "#landscape=highlands&seed=7&lighting=golden&bearing=-110&elevation=7&relief=1.8&erosion=1.4&greenery=0.8&forest=0.8&snow=0&clouds=0.15&fog=0.7&fogHeight=0.12&saturation=1.1&contrast=0.16&c.lat=36.42&c.lon=-121.93&c.x=-2&c.z=0.8&c.altitude=0.27&c.yaw=-2.88&c.pitch=-0.075&c.fov=56",
    ),
    PACIFIC_SWELL,
  ),
  item(
    "storm-sea",
    "Storm sea",
    "North Atlantic swell and breaking crests in a gale",
    "#landscape=highlands&lighting=storm&seed=7&time=4.25&season=summer&cloudStorminess=1&ripples=0.86&clouds=0.87&fog=0&grain=0.16&c.lat=54&c.lon=-27&c.x=-0.212&c.z=-0.1&c.altitude=0.0105&c.yaw=1.14&c.pitch=-0.093&c.fov=27",
  ),
];

/** Shared links carry the view, including the location, but no gallery id.
 * Use the closest preset when two views share a valley and seed. */
export function galleryCamera({ camera, settings }: ViewState) {
  const candidates = GALLERY.filter(
    ({ view }) =>
      view.settings.landscape === settings.landscape &&
      view.settings.seed === settings.seed &&
      view.camera.lat === camera.lat &&
      view.camera.lon === camera.lon,
  );
  const distance = ({ view }: GalleryItem) =>
    Math.hypot(view.camera.x - camera.x, view.camera.z - camera.z);
  return candidates.sort((a, b) => distance(a) - distance(b))[0]?.view.camera;
}
