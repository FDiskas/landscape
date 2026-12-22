import type { BackendChoice } from "./rendererChoice";
import type { DeviceClass, GpuCapabilities } from "./capabilities";
import type { RenderBackend } from "./landscapeRenderer";
import { QUALITY, type Quality } from "./frame";

export type PreviewTierChoice = "auto" | "low" | "medium" | "high";
export type ResolvedPreviewTier = "low" | "medium" | "high";

export const PREVIEW_TIER_OPTIONS: readonly { readonly id: PreviewTierChoice; readonly label: string }[] = [
  { id: "auto", label: "Auto" },
  { id: "low", label: "Low" },
  { id: "medium", label: "Medium" },
  { id: "high", label: "High" },
];

export interface TierBudget {
  readonly tier: ResolvedPreviewTier;
  readonly maxDpr: number;
  readonly idlePixelBudget: number;
  readonly motionPixelBudget: number;
  readonly playPixelBudget: number;
  readonly previewSamples: number;
  readonly waterDetail: number;
  readonly quality: Quality;
  /** Whether each sample of a still view is drawn in strips, so that a slow GPU never holds up the input for long. */
  readonly idlesInStrips: boolean;
}

export interface QualitySnapshot {
  readonly choice: PreviewTierChoice;
  readonly activeTier: ResolvedPreviewTier;
  readonly stabilityCapped: boolean;
  readonly stabilityScale: number;
  readonly notice: string | null;
  readonly budget: TierBudget;
}

const DESKTOP_TIERS: Readonly<Record<ResolvedPreviewTier, TierBudget>> = {
  low: {
    tier: "low",
    maxDpr: 1,
    idlePixelBudget: 520_000,
    motionPixelBudget: 240_000,
    playPixelBudget: 380_000,
    previewSamples: 16,
    waterDetail: 0.55,
    quality: QUALITY.low,
    idlesInStrips: false,
  },
  medium: {
    tier: "medium",
    maxDpr: 1.5,
    idlePixelBudget: 1_250_000,
    motionPixelBudget: 460_000,
    playPixelBudget: 860_000,
    previewSamples: 28,
    waterDetail: 0.8,
    quality: QUALITY.medium,
    idlesInStrips: false,
  },
  high: {
    tier: "high",
    maxDpr: 2,
    idlePixelBudget: 2_400_000,
    motionPixelBudget: 820_000,
    playPixelBudget: 1_500_000,
    previewSamples: 40,
    waterDetail: 1,
    quality: QUALITY.high,
    idlesInStrips: false,
  },
};

const MOBILE_TIERS: Readonly<Record<ResolvedPreviewTier, TierBudget>> = {
  low: {
    tier: "low",
    maxDpr: 1,
    idlePixelBudget: 300_000,
    motionPixelBudget: 140_000,
    playPixelBudget: 210_000,
    previewSamples: 12,
    waterDetail: 0.5,
    quality: QUALITY.low,
    idlesInStrips: true,
  },
  medium: {
    tier: "medium",
    maxDpr: 1.5,
    idlePixelBudget: 620_000,
    motionPixelBudget: 240_000,
    playPixelBudget: 380_000,
    previewSamples: 20,
    waterDetail: 0.72,
    quality: QUALITY.medium,
    idlesInStrips: true,
  },
  high: {
    tier: "high",
    maxDpr: 2,
    idlePixelBudget: 1_050_000,
    motionPixelBudget: 340_000,
    playPixelBudget: 560_000,
    previewSamples: 28,
    waterDetail: 0.9,
    quality: QUALITY.high,
    idlesInStrips: true,
  },
};

/** In a headset's browser the page only helps to choose a view, and leaves the GPU to VR. */
const HEADSET_LOW: TierBudget = {
  ...MOBILE_TIERS.low,
  idlePixelBudget: 160_000,
  motionPixelBudget: 90_000,
  playPixelBudget: 90_000,
  previewSamples: 4,
};

const TIER_ORDER: readonly ResolvedPreviewTier[] = ["low", "medium", "high"];
const STABILITY_STEPS = [1, 0.78, 0.62, 0.5] as const;
const SLOW_DESKTOP_MS = 280;
const SLOW_MOBILE_MS = 95;
/** A streamed sample never blocks input, so only one this many times slower counts as slow. */
const STREAMED_PATIENCE = 6;
/** Streamed samples skip pixels that have settled, so a still view can afford more of them, and more pixels. */
const STREAMED_SAMPLE_GAIN = 1.2;
const STREAMED_PIXEL_GAIN = 1.25;
const SPIKE_DESKTOP_MS = 650;
const SPIKE_MOBILE_MS = 220;
const PROMOTE_MOBILE_MS = 26;
const PROMOTE_DESKTOP_MS = 32;
const SLOW_STREAK_TO_STEP_DOWN = 3;
const FAST_STREAK_TO_PROMOTE = 5;
const SOFTWARE_GPU_PATTERN = /SwiftShader|llvmpipe|Software|Basic Render/i;
const STORAGE_KEY = "landscape-lab-preview-tier";

export function isPreviewTierChoice(value: string | null): value is PreviewTierChoice {
  return value === "auto" || value === "low" || value === "medium" || value === "high";
}

export function loadSavedPreviewTier(): PreviewTierChoice {
  try {
    const queryTier = new URLSearchParams(location.search).get("tier");
    if (isPreviewTierChoice(queryTier)) return queryTier;
    const stored = localStorage.getItem(STORAGE_KEY);
    return isPreviewTierChoice(stored) ? stored : "auto";
  } catch {
    return "auto";
  }
}

export function savePreviewTier(choice: PreviewTierChoice): void {
  try {
    localStorage.setItem(STORAGE_KEY, choice);
  } catch {
    // Ignore storage unavailability.
  }
}

const BACKEND_LABELS: Readonly<Record<RenderBackend, string>> = { webgpu: "WebGPU", webgl2: "WebGL 2" };

export interface RendererInfo {
  readonly renderer: string;
  readonly adapter: string | null;
  readonly adapterFull: string | null;
  readonly fallbackWarning: string | null;
}

export function isSoftwareGpu(gpuName: string | undefined): boolean {
  return Boolean(gpuName && SOFTWARE_GPU_PATTERN.test(gpuName));
}

function splitTopLevelCommas(text: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "(") depth += 1;
    else if (ch === ")" && depth > 0) depth -= 1;
    else if (ch === "," && depth === 0) {
      parts.push(text.slice(start, i).trim());
      start = i + 1;
    }
  }
  parts.push(text.slice(start).trim());
  return parts;
}

/** Extracts a concise GPU name from verbose ANGLE/WebGL renderer strings while keeping full text for tooltips. */
export function shortAdapterName(rawGpu: string): string {
  const full = rawGpu.trim();
  if (!full) return "";
  let candidate = full;
  const angleMatch = full.match(/^ANGLE\s*\((.*)\)$/i);
  if (angleMatch) {
    const parts = splitTopLevelCommas(angleMatch[1] ?? "");
    candidate = parts[1] || parts[0] || full;
  }
  candidate = candidate.replace(/^ANGLE[^:]*:\s*/i, "");
  const vulkanWrapped = candidate.match(/^Vulkan\s+[\d.]+\s*\((.*)\)$/i);
  if (vulkanWrapped?.[1]) candidate = vulkanWrapped[1];
  candidate = candidate
    .replace(/\s+Direct3D\d+.*$/i, "")
    .replace(/\s+OpenGL.*$/i, "")
    .replace(/\s+vs_\d+.*$/i, "")
    .replace(/\s*\(0x[0-9a-f]+\)/gi, "")
    .trim();
  return candidate || full;
}

export function describeRendererInfo(
  capabilities: GpuCapabilities | null,
  fatalWebGlError: boolean,
  requested: BackendChoice = "auto",
): RendererInfo {
  const adapterFull = capabilities?.gpu.trim() || null;
  const adapter = adapterFull ? shortAdapterName(adapterFull) : null;
  if (fatalWebGlError) {
    return {
      renderer: "Still poster",
      adapter,
      adapterFull,
      fallbackWarning: "Fallback active: WebGL 2 is unavailable; showing a still image.",
    };
  }
  if (!capabilities) {
    return {
      renderer: "Starting…",
      adapter: null,
      adapterFull: null,
      fallbackWarning: null,
    };
  }
  const warnings: string[] = [];
  if (requested === "webgpu" && capabilities.backend !== "webgpu") warnings.push("WebGPU could not start in this browser.");
  if (isSoftwareGpu(capabilities.gpu)) {
    warnings.push("Software renderer fallback active; frames may run slower.");
  }
  if (capabilities.accumulation === "rgba8") {
    warnings.push("8-bit buffer fallback active; bright skies may show faint banding.");
  } else if (capabilities.backend === "webgl2" && capabilities.accumulation === "rgba32f" && !capabilities.accumulationForced) {
    warnings.push("32-bit float fallback active (half-float target unsupported).");
  }
  return {
    renderer: BACKEND_LABELS[capabilities.backend],
    adapter,
    adapterFull,
    fallbackWarning: warnings.length > 0 ? warnings.join(" ") : null,
  };
}

export function initialAutoTier(config: {
  readonly deviceClass: DeviceClass;
  readonly gpuName?: string;
  readonly cores?: number;
}): ResolvedPreviewTier {
  if (isSoftwareGpu(config.gpuName)) return "low";
  // Mobile starts at Low so frame 1 allocates minimal VRAM and cannot trip the GPU watchdog;
  // fast mobile GPUs promote to Medium after measuring real sample times.
  if (config.deviceClass === "mobile") return "low";
  if (config.cores !== undefined && config.cores > 0 && config.cores <= 4) return "medium";
  return "high";
}

export function tierLabel(tier: ResolvedPreviewTier): string {
  return tier === "high" ? "High" : tier === "medium" ? "Medium" : "Low";
}

function scaleBudget(base: TierBudget, stabilityScale: number, forceStrip: boolean): TierBudget {
  if (stabilityScale >= 0.999 && !forceStrip) return base;
  const areaScale = stabilityScale * stabilityScale;
  return {
    ...base,
    maxDpr: Math.max(1, Number((base.maxDpr * stabilityScale).toFixed(2))),
    idlePixelBudget: Math.max(160_000, Math.round(base.idlePixelBudget * areaScale)),
    motionPixelBudget: Math.max(100_000, Math.round(base.motionPixelBudget * areaScale)),
    playPixelBudget: Math.max(140_000, Math.round(base.playPixelBudget * areaScale)),
    idlesInStrips: base.idlesInStrips || forceStrip,
  };
}

/**
 * Adaptive preview quality controller. Keeps Auto within safe frame times and
 * caps manually chosen High/Medium cost on weak devices so stability always wins.
 */
export class QualityGovernor {
  private choice: PreviewTierChoice;
  private autoTier: ResolvedPreviewTier;
  private stabilityIndex = 0;
  private notice: string | null = null;
  private slowStreak = 0;
  private fastStreak = 0;
  private lockedDown = false;
  private readonly streamsSamples: boolean;
  private readonly isHeadset: boolean;

  constructor(
    private readonly deviceClass: DeviceClass,
    options: {
      readonly initialChoice?: PreviewTierChoice;
      readonly gpuName?: string;
      readonly cores?: number;
      /** The renderer sends refinement ahead in short pieces instead of waiting for each sample. */
      readonly streamsSamples?: boolean;
      readonly isHeadset?: boolean;
    } = {},
  ) {
    this.streamsSamples = options.streamsSamples ?? false;
    this.isHeadset = options.isHeadset ?? false;
    this.choice = options.initialChoice ?? "auto";
    this.autoTier = initialAutoTier({ deviceClass, gpuName: options.gpuName, cores: options.cores });
  }

  setChoice(choice: PreviewTierChoice): boolean {
    if (this.choice === choice) return false;
    this.choice = choice;
    this.slowStreak = 0;
    this.fastStreak = 0;
    this.stabilityIndex = 0;
    this.notice = null;
    if (choice === "auto" && this.lockedDown) {
      this.autoTier = "low";
    }
    return true;
  }

  getSnapshot(): QualitySnapshot {
    const activeTier: ResolvedPreviewTier = this.choice === "auto" ? this.autoTier : this.choice;
    const stabilityScale = STABILITY_STEPS[this.stabilityIndex] ?? 0.5;
    const stabilityCapped = this.stabilityIndex > 0;
    const scaled = scaleBudget(this.baseBudget(activeTier), stabilityScale, stabilityCapped);
    const budget = this.streamsSamples
      ? {
          ...scaled,
          previewSamples: Math.round(scaled.previewSamples * STREAMED_SAMPLE_GAIN),
          idlePixelBudget: Math.round(scaled.idlePixelBudget * STREAMED_PIXEL_GAIN),
        }
      : scaled;
    return {
      choice: this.choice,
      activeTier,
      stabilityCapped,
      stabilityScale,
      notice: this.notice,
      budget,
    };
  }

  private get maxAutoTier(): ResolvedPreviewTier {
    if (this.isHeadset) return "low";
    return this.deviceClass === "mobile" ? "medium" : "high";
  }

  private baseBudget(tier: ResolvedPreviewTier): TierBudget {
    if (this.isHeadset && tier === "low") return HEADSET_LOW;
    return (this.deviceClass === "mobile" ? MOBILE_TIERS : DESKTOP_TIERS)[tier];
  }

  /** Records the measured wall-clock time of a preview sample; returns true if the budget changed. */
  recordSampleTime(durationMs: number): boolean {
    const patience = this.streamsSamples ? STREAMED_PATIENCE : 1;
    const slowLimit = patience * (this.deviceClass === "mobile" ? SLOW_MOBILE_MS : SLOW_DESKTOP_MS);
    const spikeLimit = patience * (this.deviceClass === "mobile" ? SPIKE_MOBILE_MS : SPIKE_DESKTOP_MS);
    const promoteLimit = this.deviceClass === "mobile" ? PROMOTE_MOBILE_MS : PROMOTE_DESKTOP_MS;

    if (durationMs >= spikeLimit) {
      this.slowStreak = SLOW_STREAK_TO_STEP_DOWN;
      this.fastStreak = 0;
      return this.stepDown("slow");
    }
    if (durationMs >= slowLimit) {
      this.slowStreak += 1;
      this.fastStreak = 0;
      if (this.slowStreak >= SLOW_STREAK_TO_STEP_DOWN) {
        this.slowStreak = 0;
        return this.stepDown("slow");
      }
      return false;
    }

    this.slowStreak = 0;
    if (this.choice === "auto" && !this.lockedDown && durationMs <= promoteLimit) {
      this.fastStreak += 1;
      const { maxAutoTier } = this;
      const currentIdx = TIER_ORDER.indexOf(this.autoTier);
      const maxIdx = TIER_ORDER.indexOf(maxAutoTier);
      if (this.fastStreak >= FAST_STREAK_TO_PROMOTE && currentIdx < maxIdx) {
        this.fastStreak = 0;
        this.autoTier = TIER_ORDER[currentIdx + 1]!;
        return true;
      }
    } else {
      this.fastStreak = 0;
    }
    return false;
  }

  /** Called on GPU allocation failure or context reset so recovery always comes back lighter and safer. */
  recordFailure(kind: "oom" | "context-lost"): boolean {
    this.lockedDown = true;
    this.slowStreak = 0;
    this.fastStreak = 0;
    return this.stepDown(kind);
  }

  private stepDown(reason: "slow" | "oom" | "context-lost"): boolean {
    if (this.choice === "auto") {
      const idx = TIER_ORDER.indexOf(this.autoTier);
      if (idx > 0) {
        this.autoTier = TIER_ORDER[idx - 1]!;
        this.notice =
          reason === "context-lost"
            ? `Graphics reset recovered at ${tierLabel(this.autoTier)} preview to stay stable.`
            : reason === "oom"
              ? `Switched preview to ${tierLabel(this.autoTier)} to fit graphics memory.`
              : `Switched preview to ${tierLabel(this.autoTier)} to keep frames smooth.`;
        return true;
      }
      return this.tightenStabilityCap(reason, "Low");
    }
    return this.tightenStabilityCap(reason, tierLabel(this.choice));
  }

  private tightenStabilityCap(reason: "slow" | "oom" | "context-lost", label: string): boolean {
    if (this.stabilityIndex >= STABILITY_STEPS.length - 1) return false;
    this.stabilityIndex += 1;
    this.notice =
      reason === "context-lost"
        ? `Capped ${label} preview after a graphics reset to keep the tab stable.`
        : reason === "oom"
          ? `Capped ${label} preview detail to fit this device's graphics memory.`
          : `Capped ${label} preview detail on this device to prevent stalls.`;
    return true;
  }
}
