export interface ResolutionOption {
  readonly id: string;
  readonly label: string;
  readonly width: number;
  readonly height: number;
}

export interface QualityOption {
  readonly id: string;
  readonly label: string;
  readonly samples: number;
}

/** A finished still backed by one canvas (or ImageData) so 5K exports avoid duplicate pixel copies. */
export interface RenderedStill {
  readonly width: number;
  readonly height: number;
  readonly brightness: number;
  encodeJpeg(quality?: number): Promise<Blob>;
  dispose(): void;
}

const JPEG_QUALITY = 0.95;
/** A picture under this share of the screen's brightness counts as blank and is not saved. */
const BLANK_SHARE = 0.2;
/** Mean brightness (0..255) under which the screen gives no reference, as in a scene that is truly black. */
const MIN_REFERENCE_BRIGHTNESS = 1;
const SAMPLED_PIXELS = 1_000_000;
const LUMA_RED = 0.2126;
const LUMA_GREEN = 0.7152;
const LUMA_BLUE = 0.0722;

export function screenResolution(): ResolutionOption {
  const ratio = devicePixelRatio || 1;
  const width = Math.round(screen.width * ratio);
  const height = Math.round(screen.height * ratio);
  return { id: "screen", label: "This screen", width, height };
}

export function resolutionOptions(): ResolutionOption[] {
  return [
    screenResolution(),
    { id: "fhd", label: "Full HD", width: 1920, height: 1080 },
    { id: "qhd", label: "QHD", width: 2560, height: 1440 },
    { id: "uw", label: "Ultrawide", width: 3440, height: 1440 },
    { id: "4k", label: "4K UHD", width: 3840, height: 2160 },
    { id: "5k", label: "5K", width: 5120, height: 2880 },
    { id: "phone", label: "Phone", width: 1290, height: 2796 },
  ];
}

export const QUALITY_OPTIONS: readonly QualityOption[] = [
  { id: "draft", label: "Draft", samples: 8 },
  { id: "high", label: "High", samples: 24 },
  { id: "ultra", label: "Ultra", samples: 64 },
];

/** Scales a resolution down, keeping its aspect, so neither side exceeds `limit`. */
export function fitResolution(option: ResolutionOption, limit: number): ResolutionOption {
  const scale = Math.min(1, limit / Math.max(option.width, option.height));
  if (scale === 1) return option;
  return { ...option, width: Math.floor(option.width * scale), height: Math.floor(option.height * scale) };
}

/** Samples luminance from an RGBA pixel buffer (stride in pixels) and returns `{ sum, count }`. */
export function sampleBufferBrightness(
  data: Uint8ClampedArray,
  pixelCount: number,
  stride = 1,
): { readonly sum: number; readonly count: number } {
  let sum = 0;
  let count = 0;
  const step = Math.max(1, stride);
  for (let i = 0; i < pixelCount; i += step) {
    const at = i * 4;
    sum += LUMA_RED * (data[at] ?? 0) + LUMA_GREEN * (data[at + 1] ?? 0) + LUMA_BLUE * (data[at + 2] ?? 0);
    count++;
  }
  return { sum, count };
}

/** Mean brightness of the image as stored (0..255), from an even grid of at most about a million pixels. */
export function meanBrightness(image: ImageData): number {
  const step = Math.max(1, Math.floor(Math.sqrt((image.width * image.height) / SAMPLED_PIXELS)));
  let sum = 0;
  let count = 0;
  for (let y = 0; y < image.height; y += step) {
    for (let x = 0; x < image.width; x += step) {
      const at = (y * image.width + x) * 4;
      sum += LUMA_RED * (image.data[at] ?? 0) + LUMA_GREEN * (image.data[at + 1] ?? 0) + LUMA_BLUE * (image.data[at + 2] ?? 0);
      count++;
    }
  }
  return count === 0 ? 0 : sum / count;
}

/** True when a rendered picture is much darker than the screen it was made from, which means the render failed. */
export function looksBlank(pictureBrightness: number, screenBrightness: number): boolean {
  return screenBrightness >= MIN_REFERENCE_BRIGHTNESS && pictureBrightness < screenBrightness * BLANK_SHARE;
}

export async function encodeJpeg(image: ImageData, quality = JPEG_QUALITY): Promise<Blob> {
  if (typeof OffscreenCanvas !== "undefined") {
    const canvas = new OffscreenCanvas(image.width, image.height);
    const context = canvas.getContext("2d");
    if (context) {
      context.putImageData(image, 0, 0);
      return canvas.convertToBlob({ type: "image/jpeg", quality });
    }
  }
  const canvas = document.createElement("canvas");
  canvas.width = image.width;
  canvas.height = image.height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Cannot create a 2D canvas for JPEG encoding.");
  context.putImageData(image, 0, 0);
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("JPEG encoding failed."))),
      "image/jpeg",
      quality,
    );
  });
}

export async function encodeCanvasJpeg(
  canvas: OffscreenCanvas | HTMLCanvasElement,
  quality = JPEG_QUALITY,
): Promise<Blob> {
  if (typeof OffscreenCanvas !== "undefined" && canvas instanceof OffscreenCanvas) {
    return canvas.convertToBlob({ type: "image/jpeg", quality });
  }
  return new Promise<Blob>((resolve, reject) => {
    (canvas as HTMLCanvasElement).toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("JPEG encoding failed."))),
      "image/jpeg",
      quality,
    );
  });
}

export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
