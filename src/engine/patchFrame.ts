import { clampPitch, type CameraBasis, type CameraState } from "./camera";
import type { Vec3 } from "./catalog";
import { cameraEarthCoords, EARTH_RADIUS_KM, enuFrameAt, type EarthCoords } from "./earthDem";
import type { ResolvedScene } from "./settings";

/** Further apart than this (km) two patches share too little land to carry a picture over. */
const NEAR_PATCH_KM = 60;
/** From high up more land is in view, so patches may lie this share of the altitude apart. */
const NEAR_PATCH_PER_ALTITUDE = 0.5;

/** Two patches of terrain, by the place on Earth where each has its origin. */
export interface PatchStep {
  readonly from: EarthCoords;
  readonly to: EarthCoords;
}

interface PatchCamera {
  readonly scene: ResolvedScene;
  readonly camera: CameraState;
}

function dot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

/** A direction given along the axes of one patch, along the axes of the other. */
export function turnToPatch([x, y, z]: Vec3, { from, to }: PatchStep): Vec3 {
  const old = enuFrameAt(from.latDeg, from.lonDeg);
  const next = enuFrameAt(to.latDeg, to.lonDeg);
  const inSpace: Vec3 = [
    x * old.east[0] + y * old.up[0] + z * old.north[0],
    x * old.east[1] + y * old.up[1] + z * old.north[1],
    x * old.east[2] + y * old.up[2] + z * old.north[2],
  ];
  return [dot(inSpace, next.east), dot(inSpace, next.up), dot(inSpace, next.north)];
}

/** A point (km) of one patch in the coordinates of the other. Both have their origin on the surface of the Earth. */
export function pointInPatch([x, y, z]: Vec3, step: PatchStep): Vec3 {
  const [east, up, north] = turnToPatch([x, y + EARTH_RADIUS_KM, z], step);
  return [east, up - EARTH_RADIUS_KM, north];
}

/** The camera at the same place, looking the same way, in the coordinates of another patch. Its altitude stays as it was. */
export function moveToPatch(camera: CameraState, step: PatchStep): CameraState {
  const cosPitch = Math.cos(camera.pitch);
  const forward = turnToPatch([Math.sin(camera.yaw) * cosPitch, Math.sin(camera.pitch), Math.cos(camera.yaw) * cosPitch], step);
  // Looking straight down leaves no heading to read back, so the heading is turned by itself.
  const heading = turnToPatch([Math.sin(camera.yaw), 0, Math.cos(camera.yaw)], step);
  const [x, , z] = pointInPatch([camera.x, camera.altitude, camera.z], step);
  return {
    ...camera,
    x,
    z,
    yaw: Math.atan2(heading[0], heading[2]),
    pitch: clampPitch(Math.asin(Math.max(-1, Math.min(1, forward[1])))),
    lat: step.to.latDeg,
    lon: step.to.lonDeg,
    weatherLat: camera.weatherLat ?? step.from.latDeg,
    weatherLon: camera.weatherLon ?? step.from.lonDeg,
    offsetX: (camera.offsetX ?? 0) + camera.x - x,
    offsetZ: (camera.offsetZ ?? 0) + camera.z - z,
  };
}

/** Where on Earth the view's patch has its origin. */
export function patchOrigin({ scene, camera }: PatchCamera): EarthCoords {
  return { latDeg: camera.lat ?? scene.earth.latDeg, lonDeg: camera.lon ?? scene.earth.lonDeg };
}

/** The place on Earth right under the camera. */
export function placeUnder(view: PatchCamera): EarthCoords {
  return cameraEarthCoords(patchOrigin(view), view.camera);
}

/** How far (km) the camera is from the origin of its patch. */
export function travelled({ camera }: PatchCamera): number {
  return Math.hypot(camera.x, camera.z);
}

/** Whether a view from this altitude (km) sees much of the same land from both patches. */
export function isNearPatch({ from, to }: PatchStep, altitudeKm: number): boolean {
  const [east, , north] = pointInPatch([0, 0, 0], { from, to });
  return Math.hypot(east, north) < Math.max(NEAR_PATCH_KM, altitudeKm * NEAR_PATCH_PER_ALTITUDE);
}

/** The camera's place and axes, in the coordinates of another patch. */
export function basisInPatch(basis: CameraBasis, step: PatchStep): CameraBasis {
  if (step.from.latDeg === step.to.latDeg && step.from.lonDeg === step.to.lonDeg) return basis;
  return {
    ...basis,
    eye: pointInPatch(basis.eye, step),
    forward: turnToPatch(basis.forward, step),
    right: turnToPatch(basis.right, step),
    up: turnToPatch(basis.up, step),
  };
}
