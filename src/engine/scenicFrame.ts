import { clampAltitude, clampPitch, DEG, type CameraState } from "./camera";
import type { ResolvedScene } from "./settings";

const WATER_MARGIN_KM = 0.008;
const SCAN_RADII_KM = [0, 1.5, 3, 4.8, 6.8, 9] as const;
const RING_ANGLES = 12;
const SIGHTLINE_DIRECTIONS = 16;
const SIGHTLINE_DISTANCES_KM = [0.8, 1.8, 3.2, 5.2, 7.8, 11.5] as const;

interface WaterVantage {
  readonly x: number;
  readonly z: number;
  readonly yaw: number;
  readonly score: number;
}

/**
 * Evaluates a water vantage (x, z) along one heading: rewards long open reflective water in front,
 * scenic flanking walls or mountain peaks beyond the water, and penalises walls right in front of the lens.
 */
function scoreWaterSightline(
  x: number,
  z: number,
  yaw: number,
  waterLevel: number,
  groundHeight: (px: number, pz: number) => number,
): number {
  const sinY = Math.sin(yaw);
  const cosY = Math.cos(yaw);
  const rightX = cosY;
  const rightZ = -sinY;

  let waterReach = 0;
  let farPeaks = 0;
  let wallBlocked = false;

  for (let i = 0; i < SIGHTLINE_DISTANCES_KM.length; i++) {
    const d = SIGHTLINE_DISTANCES_KM[i]!;
    const px = x + sinY * d;
    const pz = z + cosY * d;
    const h = groundHeight(px, pz);
    const above = h - waterLevel;
    if (i <= 1) {
      // Keep the immediate 1.8 km open water so foreground reflections fill the lower third.
      if (above > 0.08) {
        wallBlocked = true;
        break;
      }
      if (above <= WATER_MARGIN_KM) waterReach += 1.8;
    } else if (i === 2) {
      if (above <= WATER_MARGIN_KM) waterReach += 1.5;
      else farPeaks = Math.max(farPeaks, Math.min(above, 1.9));
    } else {
      if (above <= WATER_MARGIN_KM) waterReach += 0.7;
      else farPeaks = Math.max(farPeaks, Math.min(above, 2.2));
    }
  }
  if (wallBlocked || waterReach < 2.2) return -1e6;

  // Check lateral framing at 2.8 km: scenic fjord walls or mountain slopes left & right, not flat open ocean.
  const leftH = Math.max(0, groundHeight(x + sinY * 2.8 - rightX * 2.4, z + cosY * 2.8 - rightZ * 2.4) - waterLevel);
  const rightH = Math.max(0, groundHeight(x + sinY * 2.8 + rightX * 2.4, z + cosY * 2.8 + rightZ * 2.4) - waterLevel);
  const flankScore = Math.min(leftH, 1.4) + Math.min(rightH, 1.4);
  const nearLeft = Math.max(0, groundHeight(x - rightX * 0.9, z - rightZ * 0.9) - waterLevel);
  const nearRight = Math.max(0, groundHeight(x + rightX * 0.9, z + rightZ * 0.9) - waterLevel);
  const narrowPenalty = (nearLeft > 0.15 ? 2.5 : 0) + (nearRight > 0.15 ? 2.5 : 0);

  return waterReach * 1.15 + flankScore * 1.35 + farPeaks * 2.4 - narrowPenalty;
}

/**
 * Refines a newly jumped scenic camera on Real Earth using the baked height probe so fjords and valley lakes
 * always frame open reflective water and flanking walls/peaks rather than sitting on a ridge or inside a dark wall.
 */
export function refineScenicCameraOnTerrain(
  camera: CameraState,
  scene: ResolvedScene,
  groundHeight: (x: number, z: number) => number,
): CameraState {
  if (camera.altitude >= 12) return camera;
  const fjordStrength = Number(scene.terrain.fjordStrength ?? 0);
  const hasValleyLake = Number(scene.terrain.hasValleyLake ?? 0) > 0.5;
  const hasMappedLake = Number(scene.terrain.hasLake ?? 0) > 0.5;
  const wantsWaterCorridor = fjordStrength >= 0.35 || hasValleyLake || hasMappedLake;
  if (!wantsWaterCorridor) return camera;

  const waterLevel = scene.waterLevel;
  let best: WaterVantage | null = null;

  for (const radius of SCAN_RADII_KM) {
    const steps = radius === 0 ? 1 : RING_ANGLES;
    for (let i = 0; i < steps; i++) {
      const a = (i * Math.PI * 2) / steps;
      const x = Math.sin(a) * radius;
      const z = Math.cos(a) * radius;
      if (groundHeight(x, z) > waterLevel + WATER_MARGIN_KM) continue;

      for (let d = 0; d < SIGHTLINE_DIRECTIONS; d++) {
        const yaw = (d * Math.PI * 2) / SIGHTLINE_DIRECTIONS - Math.PI;
        const score = scoreWaterSightline(x, z, yaw, waterLevel, groundHeight) - radius * 0.12;
        if (!best || score > best.score) {
          best = { x, z, yaw, score };
        }
      }
    }
  }

  if (!best || best.score < 1.5) return camera;
  const isFjord = fjordStrength >= 0.35;
  const isHighMountain = scene.earth.localReliefKm >= 0.9 && !isFjord;
  return {
    ...camera,
    x: Number(best.x.toFixed(3)),
    z: Number(best.z.toFixed(3)),
    altitude: clampAltitude(isFjord ? 0.11 : isHighMountain ? 0.32 : 0.16),
    yaw: Number(best.yaw.toFixed(4)),
    pitch: clampPitch((isFjord ? -1.5 : isHighMountain ? -1.5 : 0.5) * DEG),
  };
}
