import { describe, expect, test } from "bun:test";
import { readViewState, writeViewState } from "../app/urlState";
import { defaultCamera } from "./camera";
import { enuFrameAt } from "./earthDem";
import { defaultSettings } from "./settings";
import { MOST_PLACES_LEFT, withWeatherFoundHere, withWeatherSetHere } from "./weatherPlaces";
import { distanceKm, placeShares } from "./weatherRegion";

const ALPS = { latDeg: 46.5, lonDeg: 8 };
const NEAR_ALPS = { latDeg: 46.6, lonDeg: 8.1 };
const NORWAY = { latDeg: 62, lonDeg: 7 };
const STORM = { ...defaultSettings(), clouds: 0.8, cloudStorminess: 1 };
const FAIR = { ...STORM, clouds: 0.2, cloudStorminess: 0 };

describe("withWeatherSetHere", () => {
  test("changes the clouds of a place that the view has not left", () => {
    const { settings, place } = withWeatherSetHere({ settings: STORM, place: ALPS }, FAIR, NEAR_ALPS);
    expect([settings.weatherPlaces.length, place]).toEqual([0, ALPS]);
  });

  test("leaves the clouds of a place far behind as they were", () => {
    const { settings, place } = withWeatherSetHere({ settings: STORM, place: ALPS }, FAIR, NORWAY);
    expect(place).toEqual(NORWAY);
    expect(settings.clouds).toBe(0.2);
    expect(settings.weatherPlaces).toMatchObject([{ ...ALPS, weather: { clouds: 0.8, cloudStorminess: 1 } }]);
  });

  test("forgets the oldest places", () => {
    let placed = { settings: STORM, place: ALPS as typeof ALPS };
    for (let lonDeg = 20; lonDeg < 80; lonDeg += 10) placed = withWeatherSetHere(placed, placed.settings, { latDeg: 46, lonDeg });
    expect(placed.settings.weatherPlaces.length).toBe(MOST_PLACES_LEFT);
  });
});

describe("withWeatherFoundHere", () => {
  const away = withWeatherSetHere({ settings: STORM, place: ALPS }, FAIR, NORWAY);

  test("brings the clouds of a place back with the view, and leaves the others", () => {
    const back = withWeatherFoundHere(away, NEAR_ALPS);
    expect(back?.settings).toMatchObject({ clouds: 0.8, cloudStorminess: 1, weatherPlaces: [{ ...NORWAY, weather: { clouds: 0.2 } }] });
    expect(back?.place).toEqual(ALPS);
  });

  test("changes nothing where no clouds were set", () => {
    expect(withWeatherFoundHere(away, { latDeg: 10, lonDeg: 10 })).toBeNull();
  });
});

describe("placeShares", () => {
  const up = ({ latDeg, lonDeg }: typeof ALPS) => enuFrameAt(latDeg, lonDeg).up;

  test("is full at a place and nothing far from all of them", () => {
    expect(placeShares([up(ALPS), up(NORWAY)], up(ALPS))).toEqual([1, 0]);
    expect(placeShares([up(ALPS)], up(NORWAY))).toEqual([0]);
  });

  test("never adds up to more than one where places overlap", () => {
    const between = up({ latDeg: 46.7, lonDeg: 8 });
    const shares = placeShares([up(ALPS), up({ latDeg: 46.9, lonDeg: 8 })], between);
    expect(shares[0]! + shares[1]!).toBeLessThanOrEqual(1);
  });
});

test("a link keeps the clouds of every place", () => {
  const { settings, place } = withWeatherSetHere({ settings: STORM, place: ALPS }, FAIR, NORWAY);
  const camera = { ...defaultCamera("alpine", 7), lat: 62, lon: 7, weatherLat: place.latDeg, weatherLon: place.lonDeg };
  const read = readViewState(writeViewState({ settings, camera }));
  expect(read.settings.weatherPlaces).toEqual(settings.weatherPlaces);
  expect([read.camera.weatherLat, read.camera.weatherLon]).toEqual([62, 7]);
});

test("distances follow the Earth", () => {
  expect(distanceKm({ latDeg: 0, lonDeg: 0 }, { latDeg: 1, lonDeg: 0 })).toBeCloseTo(111.2, 0);
});
