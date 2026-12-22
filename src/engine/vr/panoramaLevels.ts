import type { DeviceClass } from "../capabilities";
import { QUALITY, type Quality } from "../frame";
import type { PanoramaSize } from "./panoramaPlan";

/** One of the pictures that are prepared after each other, each sharper than the one before. */
export interface PanoramaLevel extends PanoramaSize {
  readonly quality: Quality;
  readonly waterDetail: number;
}

/** Small enough for any device, so that there soon is something to see in VR. It also gives the distances. */
const DRAFT: PanoramaLevel = { faceSize: 512, samples: 2, quality: QUALITY.low, waterDetail: 0.55 };
const GOOD: PanoramaLevel = { faceSize: 1024, samples: 2, quality: QUALITY.medium, waterDetail: 0.8 };

/** Never empty. A standalone headset closes the browser, without a warning, when it takes too much memory. */
export const PANORAMA_LEVELS: Readonly<Record<DeviceClass, readonly [PanoramaLevel, ...PanoramaLevel[]]>> = {
  mobile: [DRAFT, GOOD, { faceSize: 1536, samples: 4, quality: QUALITY.high, waterDetail: 1 }],
  desktop: [DRAFT, GOOD, { faceSize: 2048, samples: 8, quality: QUALITY.final, waterDetail: 1 }],
};
