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

const JPEG_QUALITY = 0.95;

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

export async function encodeJpeg(image: ImageData, quality = JPEG_QUALITY): Promise<Blob> {
  const canvas = new OffscreenCanvas(image.width, image.height);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Cannot create a 2D canvas for JPEG encoding.");
  context.putImageData(image, 0, 0);
  return canvas.convertToBlob({ type: "image/jpeg", quality });
}

export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
