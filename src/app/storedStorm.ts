import type { EarthLocation } from "../engine/earthDem";
import { DEFAULT_EARTH_LOCATION, resolveScene } from "../engine/settings";
import { ViewStorm } from "../engine/vr/viewStorm";
import type { ViewState } from "./urlState";

/** A place whose land nobody has loaded: only where it lies counts for the weather. */
function placeAt(latDeg = DEFAULT_EARTH_LOCATION.latDeg, lonDeg = DEFAULT_EARTH_LOCATION.lonDeg): EarthLocation {
  return { ...DEFAULT_EARTH_LOCATION, latDeg, lonDeg };
}

/** The lightning of a view that is shown as a finished picture, without the elevation map that the page loads. */
export function stormOfStoredView({ settings, camera }: ViewState): ViewStorm {
  const { lat, lon, weatherLat = lat, weatherLon = lon } = camera;
  const sites = {
    active: placeAt(weatherLat, weatherLon),
    left: settings.weatherPlaces.map(({ latDeg, lonDeg }) => placeAt(latDeg, lonDeg)),
  };
  return new ViewStorm(resolveScene(settings, placeAt(lat, lon), sites), camera);
}
