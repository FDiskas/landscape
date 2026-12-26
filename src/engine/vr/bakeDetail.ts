/** How much work and how many bytes a stored VR picture is worth. */
export interface BakeDetail {
  /** Rays for each pixel, unless a time limit ends the work before. */
  readonly samples: number;
  /** Edge (px) of a stored face, at most. */
  readonly largestFace: number;
  /** Quality of the images as `convertToBlob` takes it; WebP keeps every pixel at 1. */
  readonly imageQuality: number;
  /** Whether the average keeps full floats, which take twice the memory. Half floats lose light over many rays. */
  readonly keepsFullFloats: boolean;
}

/** For a person who waits for the picture and then uploads it. */
export const QUICK_DETAIL: BakeDetail = { samples: 12, largestFace: 1536, imageQuality: 0.92, keepsFullFloats: false };

/**
 * For pictures that are made once and then looked at by everybody. The middle of a face this large has more pixels than
 * the display of a Quest 3 at its full resolution, so a larger one would only take memory.
 */
export const FINEST_DETAIL: BakeDetail = { samples: 48, largestFace: 2048, imageQuality: 0.98, keepsFullFloats: true };
