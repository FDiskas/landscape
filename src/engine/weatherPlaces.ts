import type { SceneSettings } from "./settings";
import { distanceKm, type EarthCoords } from "./weatherRegion";

/** The settings that make the clouds of one place. */
export type CloudWeather = Pick<SceneSettings, "clouds" | "cloudStorminess" | "cloudMode" | "cloudHeight" | "cloudLayers">;

/** A place where the user has set the clouds and which the view has left since. */
export interface WeatherPlace extends EarthCoords {
  readonly weather: CloudWeather;
}

/** The settings, and the place whose clouds they show. */
export interface PlacedSettings {
  readonly settings: SceneSettings;
  readonly place: EarthCoords;
}

/** Clouds changed within this distance (km) of a place are still the clouds of that place. */
export const SAME_PLACE_KM = 40;
/** The panel shows the clouds of a place again when the view comes this near (km) to it. */
const ARRIVAL_KM = 26;
/** The oldest places are forgotten: each costs the shader time. */
export const MOST_PLACES_LEFT = 3;

function weatherIn({ clouds, cloudStorminess, cloudMode, cloudHeight, cloudLayers }: SceneSettings): CloudWeather {
  return { clouds, cloudStorminess, cloudMode, cloudHeight, cloudLayers };
}

function left(settings: SceneSettings, { latDeg, lonDeg }: EarthCoords): WeatherPlace {
  return { latDeg, lonDeg, weather: weatherIn(settings) };
}

/** The user has changed the clouds `here`. Clouds set far away from here stay as they were. */
export function withWeatherSetHere(before: PlacedSettings, next: SceneSettings, here: EarthCoords): PlacedSettings {
  if (distanceKm(before.place, here) <= SAME_PLACE_KM) return { settings: next, place: before.place };
  const others = before.settings.weatherPlaces.filter((place) => distanceKm(place, here) > SAME_PLACE_KM);
  const weatherPlaces = [left(before.settings, before.place), ...others].slice(0, MOST_PLACES_LEFT);
  return { settings: { ...next, weatherPlaces }, place: here };
}

/** The settings with the clouds of the place that the view has come back to, or null when it is at none. */
export function withWeatherFoundHere({ settings, place }: PlacedSettings, here: EarthCoords): PlacedSettings | null {
  if (distanceKm(place, here) <= SAME_PLACE_KM) return null;
  const found = settings.weatherPlaces.find((candidate) => distanceKm(candidate, here) <= ARRIVAL_KM);
  if (!found) return null;
  const others = settings.weatherPlaces.filter((candidate) => candidate !== found);
  return {
    settings: { ...settings, ...found.weather, weatherPlaces: [left(settings, place), ...others] },
    place: { latDeg: found.latDeg, lonDeg: found.lonDeg },
  };
}
