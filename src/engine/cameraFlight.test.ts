import { describe, expect, test } from "bun:test";
import { DEG, MAX_ALTITUDE_KM, MAX_PITCH, MIN_ALTITUDE_KM, clampAltitude, frameEarthTarget, type CameraState } from "./camera";
import {
  BOOST_SPEED_SCALE,
  LOCAL_RECENTER_RADIUS_KM,
  MAX_PITCH_RATE_RAD_PER_SEC,
  MAX_SPEED_ALTITUDE_KM,
  MAX_YAW_RATE_RAD_PER_SEC,
  ORBITAL_RECENTER_ALTITUDE_KM,
  STEERING_DEADZONE,
  computeSteeringRates,
  normalizeCursorOffset,
  recenterCameraOnEarth,
  stepCameraFlight,
  type FlightControls,
  type ViewportRect,
} from "./cameraFlight";

const VIEWPORT: ViewportRect = { left: 100, top: 50, width: 800, height: 400 };

const LEVEL_CAMERA: CameraState = {
  x: 0,
  z: 0,
  altitude: 0.5,
  yaw: 0,
  pitch: 0,
  fov: 55,
};

const IDLE_CONTROLS: FlightControls = {
  forward: 0,
  strafe: 0,
  climb: 0,
  speedScale: 1,
  steering: null,
};

const flatGround = () => 0;

describe("normalizeCursorOffset", () => {
  test("maps the viewport center to zero offset", () => {
    expect(normalizeCursorOffset({ x: 500, y: 250 }, VIEWPORT)).toEqual({ x: 0, y: 0 });
  });

  test("maps the right and top edges to +1", () => {
    expect(normalizeCursorOffset({ x: 900, y: 50 }, VIEWPORT)).toEqual({ x: 1, y: 1 });
  });

  test("maps the left and bottom edges to -1", () => {
    expect(normalizeCursorOffset({ x: 100, y: 450 }, VIEWPORT)).toEqual({ x: -1, y: -1 });
  });

  test("clamps pointer positions outside the viewport to [-1, 1]", () => {
    expect(normalizeCursorOffset({ x: 1400, y: -200 }, VIEWPORT)).toEqual({ x: 1, y: 1 });
    expect(normalizeCursorOffset({ x: -50, y: 900 }, VIEWPORT)).toEqual({ x: -1, y: -1 });
  });

  test("returns null for degenerate viewport dimensions", () => {
    expect(normalizeCursorOffset({ x: 0, y: 0 }, { left: 0, top: 0, width: 0, height: 400 })).toBeNull();
    expect(normalizeCursorOffset({ x: 0, y: 0 }, { left: 0, top: 0, width: 800, height: -10 })).toBeNull();
  });
});

describe("computeSteeringRates", () => {
  test("returns zero rates when cursor offset is null", () => {
    expect(computeSteeringRates(null)).toEqual({ yawRate: 0, pitchRate: 0 });
  });

  test("returns zero rates inside the center deadzone", () => {
    const inside = STEERING_DEADZONE * 0.5;
    expect(computeSteeringRates({ x: inside, y: inside })).toEqual({ yawRate: 0, pitchRate: 0 });
  });

  test("returns zero rates right on the deadzone boundary", () => {
    expect(computeSteeringRates({ x: STEERING_DEADZONE, y: 0 })).toEqual({ yawRate: 0, pitchRate: 0 });
  });

  test("steers right at maximum yaw rate on the right edge", () => {
    const rates = computeSteeringRates({ x: 1, y: 0 });
    expect(rates.yawRate).toBeCloseTo(MAX_YAW_RATE_RAD_PER_SEC, 6);
    expect(rates.pitchRate).toBe(0);
  });

  test("steers left with negative yaw rate on the left edge", () => {
    const rates = computeSteeringRates({ x: -1, y: 0 });
    expect(rates.yawRate).toBeCloseTo(-MAX_YAW_RATE_RAD_PER_SEC, 6);
  });

  test("pitches up at maximum pitch rate on the top edge", () => {
    const rates = computeSteeringRates({ x: 0, y: 1 });
    expect(rates.pitchRate).toBeCloseTo(MAX_PITCH_RATE_RAD_PER_SEC, 6);
    expect(rates.yawRate).toBe(0);
  });

  test("pitches down with negative pitch rate on the bottom edge", () => {
    const rates = computeSteeringRates({ x: 0, y: -1 });
    expect(rates.pitchRate).toBeCloseTo(-MAX_PITCH_RATE_RAD_PER_SEC, 6);
  });

  test("clamps diagonal corners to the circular speed cap", () => {
    const corner = computeSteeringRates({ x: 1, y: 1 });
    expect(corner.yawRate).toBeCloseTo(MAX_YAW_RATE_RAD_PER_SEC * Math.SQRT1_2, 6);
    expect(corner.pitchRate).toBeCloseTo(MAX_PITCH_RATE_RAD_PER_SEC * Math.SQRT1_2, 6);
  });

  test("increases turn rate smoothly as the cursor moves farther from center", () => {
    const near = computeSteeringRates({ x: 0.3, y: 0 }).yawRate;
    const far = computeSteeringRates({ x: 0.7, y: 0 }).yawRate;
    expect(near).toBeGreaterThan(0);
    expect(far).toBeGreaterThan(near);
  });
});

describe("stepCameraFlight", () => {
  test("leaves the camera unchanged when deltaSeconds is zero or negative", () => {
    const controls: FlightControls = { ...IDLE_CONTROLS, forward: 1, steering: { x: 1, y: 1 } };
    expect(stepCameraFlight(LEVEL_CAMERA, controls, { deltaSeconds: 0, surfaceLevel: flatGround })).toEqual(LEVEL_CAMERA);
    expect(stepCameraFlight(LEVEL_CAMERA, controls, { deltaSeconds: -0.1, surfaceLevel: flatGround })).toEqual(LEVEL_CAMERA);
  });

  test("moves straight forward along +z when level at yaw zero", () => {
    const next = stepCameraFlight(LEVEL_CAMERA, { ...IDLE_CONTROLS, forward: 1 }, { deltaSeconds: 0.5, surfaceLevel: flatGround });
    expect(next.z).toBeGreaterThan(0);
    expect(next.x).toBeCloseTo(0, 6);
    expect(next.altitude).toBeCloseTo(LEVEL_CAMERA.altitude, 6);
  });

  test("climbs when flying forward with positive pitch", () => {
    const pitchedUp: CameraState = { ...LEVEL_CAMERA, pitch: 30 * DEG };
    const next = stepCameraFlight(pitchedUp, { ...IDLE_CONTROLS, forward: 1 }, { deltaSeconds: 0.5, surfaceLevel: flatGround });
    expect(next.altitude).toBeGreaterThan(pitchedUp.altitude);
    expect(next.z).toBeGreaterThan(0);
  });

  test("dives when flying forward with negative pitch and stops above ground", () => {
    const lowDiving: CameraState = { ...LEVEL_CAMERA, altitude: 0.05, pitch: -45 * DEG };
    const next = stepCameraFlight(lowDiving, { ...IDLE_CONTROLS, forward: 1 }, { deltaSeconds: 1, surfaceLevel: flatGround });
    expect(next.altitude).toBe(MIN_ALTITUDE_KM);
  });

  test("descends when flying backward with positive pitch", () => {
    const pitchedUp: CameraState = { ...LEVEL_CAMERA, pitch: 30 * DEG };
    const next = stepCameraFlight(pitchedUp, { ...IDLE_CONTROLS, forward: -1 }, { deltaSeconds: 0.5, surfaceLevel: flatGround });
    expect(next.altitude).toBeLessThan(pitchedUp.altitude);
    expect(next.z).toBeLessThan(0);
  });

  test("climbs when flying backward while pointing downward", () => {
    const pitchedDown: CameraState = { ...LEVEL_CAMERA, pitch: -30 * DEG };
    const next = stepCameraFlight(pitchedDown, { ...IDLE_CONTROLS, forward: -1 }, { deltaSeconds: 0.5, surfaceLevel: flatGround });
    expect(next.altitude).toBeGreaterThan(pitchedDown.altitude);
    expect(next.z).toBeLessThan(0);
  });

  test("climbs without an upper altitude limit when backing up while pointing downward", () => {
    const highDownward: CameraState = { ...LEVEL_CAMERA, altitude: 10, pitch: -45 * DEG };
    const next = stepCameraFlight(highDownward, { ...IDLE_CONTROLS, forward: -1 }, { deltaSeconds: 0.5, surfaceLevel: flatGround });
    expect(next.altitude).toBeGreaterThan(10);
  });

  test("strafes right along +x without changing altitude on flat ground", () => {
    const next = stepCameraFlight(LEVEL_CAMERA, { ...IDLE_CONTROLS, strafe: 1 }, { deltaSeconds: 0.5, surfaceLevel: flatGround });
    expect(next.x).toBeGreaterThan(0);
    expect(next.z).toBeCloseTo(0, 6);
    expect(next.altitude).toBeCloseTo(LEVEL_CAMERA.altitude, 6);
  });

  test("normalizes diagonal forward and strafe input to match single-axis distance", () => {
    const straight = stepCameraFlight(LEVEL_CAMERA, { ...IDLE_CONTROLS, forward: 1 }, { deltaSeconds: 0.5, surfaceLevel: flatGround });
    const diagonal = stepCameraFlight(LEVEL_CAMERA, { ...IDLE_CONTROLS, forward: 1, strafe: 1 }, { deltaSeconds: 0.5, surfaceLevel: flatGround });
    expect(Math.hypot(diagonal.x, diagonal.z)).toBeCloseTo(straight.z, 6);
  });

  test("steers yaw rightward and curves flight toward the cursor", () => {
    const next = stepCameraFlight(
      LEVEL_CAMERA,
      { ...IDLE_CONTROLS, forward: 1, steering: { x: 0.8, y: 0 } },
      { deltaSeconds: 0.25, surfaceLevel: flatGround },
    );
    expect(next.yaw).toBeGreaterThan(0);
    expect(next.x).toBeGreaterThan(0);
    expect(next.z).toBeGreaterThan(0);
  });

  test("pitches upward and climbs when the cursor is above center", () => {
    const next = stepCameraFlight(
      LEVEL_CAMERA,
      { ...IDLE_CONTROLS, forward: 1, steering: { x: 0, y: 0.8 } },
      { deltaSeconds: 0.25, surfaceLevel: flatGround },
    );
    expect(next.pitch).toBeGreaterThan(0);
    expect(next.altitude).toBeGreaterThan(LEVEL_CAMERA.altitude);
  });

  test("clamps pitch within camera limits during sustained upward steering", () => {
    const nearTop: CameraState = { ...LEVEL_CAMERA, pitch: 89 * DEG };
    const next = stepCameraFlight(
      nearTop,
      { ...IDLE_CONTROLS, forward: 1, steering: { x: 0, y: 1 } },
      { deltaSeconds: 1, surfaceLevel: flatGround },
    );
    expect(next.pitch).toBeCloseTo(MAX_PITCH, 6);
  });

  test("preserves world height when flying level over a dropping valley", () => {
    const valley = (_x: number, z: number) => (z > 0.1 ? 0.2 : 0.8);
    const next = stepCameraFlight(LEVEL_CAMERA, { ...IDLE_CONTROLS, forward: 1 }, { deltaSeconds: 0.5, surfaceLevel: valley });
    const startWorldY = valley(LEVEL_CAMERA.x, LEVEL_CAMERA.z) + LEVEL_CAMERA.altitude;
    const endWorldY = valley(next.x, next.z) + next.altitude;
    expect(endWorldY).toBeCloseTo(startWorldY, 6);
  });

  test("clamps altitude safely above a steeply rising ridge", () => {
    const cliff = (_x: number, z: number) => (z > 0.1 ? 2.5 : 0);
    const next = stepCameraFlight(LEVEL_CAMERA, { ...IDLE_CONTROLS, forward: 1 }, { deltaSeconds: 0.5, surfaceLevel: cliff });
    expect(next.altitude).toBe(MIN_ALTITUDE_KM);
  });

  test("allows manual climb past former ceiling and stops descent at minimum altitude", () => {
    const highCamera: CameraState = { ...LEVEL_CAMERA, altitude: 5 };
    const climbed = stepCameraFlight(highCamera, { ...IDLE_CONTROLS, climb: 1 }, { deltaSeconds: 0.5, surfaceLevel: flatGround });
    const lowCamera: CameraState = { ...LEVEL_CAMERA, altitude: MIN_ALTITUDE_KM };
    const descended = stepCameraFlight(lowCamera, { ...IDLE_CONTROLS, climb: -1 }, { deltaSeconds: 0.5, surfaceLevel: flatGround });
    expect(climbed.altitude).toBeGreaterThan(5);
    expect(descended.altitude).toBe(MIN_ALTITUDE_KM);
  });

  test("caps speed scaling above high altitude so flight remains controllable", () => {
    const atCap: CameraState = { ...LEVEL_CAMERA, altitude: MAX_SPEED_ALTITUDE_KM };
    const farAboveCap: CameraState = { ...LEVEL_CAMERA, altitude: MAX_ALTITUDE_KM };
    const stepAtCap = stepCameraFlight(atCap, { ...IDLE_CONTROLS, forward: 1 }, { deltaSeconds: 0.25, surfaceLevel: flatGround });
    const stepFarAbove = stepCameraFlight(farAboveCap, { ...IDLE_CONTROLS, forward: 1 }, { deltaSeconds: 0.25, surfaceLevel: flatGround });
    expect(stepFarAbove.z).toBeCloseTo(stepAtCap.z, 6);
  });

  test("tilts pitch downward toward the globe when climbing past orbital transition", () => {
    const highLevel: CameraState = { ...LEVEL_CAMERA, altitude: 120, pitch: 0 };
    const climbed = stepCameraFlight(highLevel, { ...IDLE_CONTROLS, climb: 1 }, { deltaSeconds: 0.5, surfaceLevel: flatGround });
    expect(climbed.altitude).toBeGreaterThan(120);
    expect(climbed.pitch).toBeLessThan(0);
  });

  test("clampAltitude preserves orbital altitudes and enforces bounds", () => {
    expect(clampAltitude(25)).toBe(25);
    expect(clampAltitude(15_000)).toBe(15_000);
    expect(clampAltitude(MAX_ALTITUDE_KM * 2)).toBe(MAX_ALTITUDE_KM);
    expect(clampAltitude(-1)).toBe(MIN_ALTITUDE_KM);
    expect(clampAltitude(Number.NaN)).toBe(MIN_ALTITUDE_KM);
  });

  test("multiplies travel distance by speedScale when boosted", () => {
    const normal = stepCameraFlight(LEVEL_CAMERA, { ...IDLE_CONTROLS, forward: 1 }, { deltaSeconds: 0.25, surfaceLevel: flatGround });
    const boosted = stepCameraFlight(
      LEVEL_CAMERA,
      { ...IDLE_CONTROLS, forward: 1, speedScale: BOOST_SPEED_SCALE },
      { deltaSeconds: 0.25, surfaceLevel: flatGround },
    );
    expect(boosted.z).toBeCloseTo(normal.z * BOOST_SPEED_SCALE, 6);
  });

  test("frameEarthTarget steps back from mountain peaks and preserves coordinates", () => {
    const matterhorn = frameEarthTarget({
      latDeg: 45.976,
      lonDeg: 7.658,
      elevationKm: 2.81,
      waterMask: 0,
      isOcean: false,
      localReliefKm: 1.5,
      minNearbyElevationKm: 1.4,
      patchMinElevationKm: 1.5,
      isCoastalOcean: false,
      oceanProximity: 0.2,
      lakeElevationKm: null,
      hasRiver: false,
    });
    expect(matterhorn.lat).toBe(45.976);
    expect(matterhorn.lon).toBe(7.658);
    expect(matterhorn.z).toBeLessThan(-3);
    expect(matterhorn.pitch).toBeGreaterThan(0);

    const vilnius = frameEarthTarget({
      latDeg: 54.687,
      lonDeg: 25.28,
      elevationKm: 0.16,
      waterMask: 0,
      isOcean: false,
      localReliefKm: 0.05,
      minNearbyElevationKm: 0.1,
      patchMinElevationKm: 0.13,
      isCoastalOcean: false,
      oceanProximity: 0.3,
      lakeElevationKm: null,
      hasRiver: false,
    });
    expect(vilnius.altitude).toBeLessThan(0.2);
    expect(vilnius.z).toBeLessThan(0);
  });

  test("frameEarthTarget aligns camera along fjord water corridor and rim-frames canyons", () => {
    const geiranger = frameEarthTarget({
      latDeg: 62.1,
      lonDeg: 7.09,
      elevationKm: 0.79,
      waterMask: 0,
      isOcean: false,
      localReliefKm: 0.96,
      minNearbyElevationKm: 0.1,
      patchMinElevationKm: 0.37,
      isCoastalOcean: false,
      oceanProximity: 0.55,
      lakeElevationKm: null,
      hasRiver: false,
    });
    expect(geiranger.x).toBe(0);
    expect(geiranger.z).toBeLessThan(-3);
    expect(geiranger.pitch).toBeGreaterThan(0);

    const grandCanyon = frameEarthTarget({
      latDeg: 36.055,
      lonDeg: -112.14,
      elevationKm: 1.64,
      waterMask: 0.55,
      isOcean: false,
      localReliefKm: 0.94,
      minNearbyElevationKm: 1.1,
      patchMinElevationKm: 1.39,
      isCoastalOcean: false,
      oceanProximity: 0,
      lakeElevationKm: null,
      hasRiver: true,
    });
    expect(grandCanyon.pitch).toBeLessThan(0);
    expect(grandCanyon.lat).toBe(36.055);
    expect(grandCanyon.lon).toBe(-112.14);
  });
});

describe("recenterCameraOnEarth", () => {
  const milford = { latDeg: -44.641, lonDeg: 167.897 };

  test("keeps camera local coordinates unchanged below the recenter radius", () => {
    const inside: CameraState = { ...LEVEL_CAMERA, z: LOCAL_RECENTER_RADIUS_KM - 0.1, lat: milford.latDeg, lon: milford.lonDeg };
    expect(recenterCameraOnEarth(inside, milford)).toBe(inside);
  });

  test("shifts local displacement into geographic coordinates once the recenter radius is reached", () => {
    const atEdge: CameraState = { ...LEVEL_CAMERA, x: 0, z: LOCAL_RECENTER_RADIUS_KM, lat: milford.latDeg, lon: milford.lonDeg };
    const recentered = recenterCameraOnEarth(atEdge, milford);
    expect(recentered.x).toBe(0);
    expect(recentered.z).toBe(0);
    expect(recentered.lat).toBeGreaterThan(milford.latDeg);
    expect(recentered.lon).toBeCloseTo(milford.lonDeg, 4);
  });

  test("recenters orbital cameras on tiny horizontal displacements", () => {
    const orbital: CameraState = {
      ...LEVEL_CAMERA,
      z: 0.1,
      altitude: ORBITAL_RECENTER_ALTITUDE_KM + 10,
      lat: milford.latDeg,
      lon: milford.lonDeg,
    };
    const recentered = recenterCameraOnEarth(orbital, milford);
    expect(recentered.z).toBe(0);
    expect(recentered.lat).toBeGreaterThan(milford.latDeg);
  });
});
