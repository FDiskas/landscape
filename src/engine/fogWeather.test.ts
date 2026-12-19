import { describe, expect, test } from "bun:test";
import { resolveFogWeather, type FogWeatherInput } from "./fogWeather";

const calmDawn: FogWeatherInput = { sunElevationDeg: 4, isMoonlight: false, cloudCover: 0, ripples: 0.1, storminess: 0 };

describe("fog weather", () => {
  test("a calm clear dawn pools fog and raises steam, and the sun does not burn it yet", () => {
    const weather = resolveFogWeather(calmDawn);
    expect(weather.burn).toBe(0);
    expect(weather.pooling).toBeGreaterThan(0.6);
    expect(weather.steam).toBeGreaterThan(0.6);
  });

  test("a high sun burns fog off, and cloud cover shields it", () => {
    const clearNoon = resolveFogWeather({ ...calmDawn, sunElevationDeg: 55 });
    const greyNoon = resolveFogWeather({ ...calmDawn, sunElevationDeg: 55, cloudCover: 1 });
    expect(clearNoon.burn).toBe(1);
    expect(greyNoon.burn).toBeLessThan(clearNoon.burn);
    expect(clearNoon.pooling).toBe(0);
  });

  test("moonlight never burns fog, whatever the moon's height", () => {
    expect(resolveFogWeather({ ...calmDawn, sunElevationDeg: 60, isMoonlight: true }).burn).toBe(0);
  });

  test("storm wind breaks the fog and stops pooling", () => {
    const storm = resolveFogWeather({ ...calmDawn, storminess: 1 });
    expect(storm.wind).toBe(1);
    expect(storm.pooling).toBe(0);
  });

  test("every value stays within 0..1 at the extremes", () => {
    const extremes: FogWeatherInput[] = [
      { sunElevationDeg: -8, isMoonlight: false, cloudCover: 0, ripples: 0, storminess: 0 },
      { sunElevationDeg: 75, isMoonlight: false, cloudCover: 1, ripples: 1, storminess: 1 },
    ];
    for (const input of extremes) {
      for (const value of Object.values(resolveFogWeather(input))) {
        expect(value).toBeGreaterThanOrEqual(0);
        expect(value).toBeLessThanOrEqual(1);
      }
    }
  });
});
