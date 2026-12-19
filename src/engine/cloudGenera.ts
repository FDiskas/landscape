import type { Vec3 } from "./catalog";
import { clamp, mix, smoothstep } from "./mathUtil";

/**
 * The ten cloud genera of the WMO cloud atlas, as the renderer knows them. Each genus has its altitude, its density
 * (extinction per km and typical thickness, so its optical depth) and the cover it may reach. How much light it lets
 * through follows from the optical depth alone, never from the cover: a full sky of cirrostratus is still thin.
 */
export type CloudGenusId =
  | "cirrus" | "cirrocumulus" | "cirrostratus"
  | "altocumulus" | "altostratus"
  | "stratocumulus" | "stratus" | "nimbostratus"
  | "cumulus" | "cumulonimbus";

export type CloudTypeSelection = "auto" | CloudGenusId;

export type CloudLevel = "high" | "mid" | "low" | "vertical";
export type CloudComposition = "ice" | "mixed" | "water";
/** A dome genus is a veil in the sky shader; a shell genus is marched as a volume in the cloud layer. */
export type CloudRenderPath = "dome" | "shell";

export interface CloudGenus {
  readonly code: string;
  readonly name: string;
  readonly summary: string;
  readonly level: CloudLevel;
  readonly composition: CloudComposition;
  readonly renderPath: CloudRenderPath;
  /** Lowest and highest height of the base above sea level (km). */
  readonly baseKm: readonly [number, number];
  /** Lowest and highest height of the top (km) of a genus that grows tall; the others are shallow. */
  readonly topKm?: readonly [number, number];
  /** Extinction (1/km) inside the cloud. */
  readonly extinction: number;
  /** Typical thickness (km) the light crosses. */
  readonly thicknessKm: number;
  /** Share of the sky the genus covers when it is there at all. */
  readonly coverage: readonly [number, number];
  /** A sheet that covers the sky evenly shades the ground with no edge, once it is thick enough to hide the sun. */
  readonly uniformSheet: boolean;
  /** Ice veils are too thin to leave a shadow on the ground. */
  readonly castsShadow: boolean;
  /** Cloud that fills the sky dims the sky's own light, not only the sun's. */
  readonly darkensAmbient: boolean;
}

export const CLOUD_GENERA: Readonly<Record<CloudGenusId, CloudGenus>> = {
  cirrus: {
    code: "Ci", name: "Cirrus", summary: "6–12 km · fibrous ice streaks, no shadow",
    level: "high", composition: "ice", renderPath: "dome", baseKm: [6, 12],
    extinction: 0.05, thicknessKm: 1.5, coverage: [0, 0.55], uniformSheet: false, castsShadow: false, darkensAmbient: false,
  },
  cirrocumulus: {
    code: "Cc", name: "Cirrocumulus", summary: "6–12 km · rippled ice wavelets",
    level: "high", composition: "ice", renderPath: "dome", baseKm: [6, 12],
    extinction: 0.08, thicknessKm: 0.5, coverage: [0, 0.5], uniformSheet: false, castsShadow: false, darkensAmbient: false,
  },
  cirrostratus: {
    code: "Cs", name: "Cirrostratus", summary: "6–12 km · thin ice veil, 22° halo",
    level: "high", composition: "ice", renderPath: "dome", baseKm: [6, 12],
    extinction: 0.12, thicknessKm: 1, coverage: [0, 1], uniformSheet: true, castsShadow: true, darkensAmbient: true,
  },
  altocumulus: {
    code: "Ac", name: "Altocumulus", summary: "2–6 km · shaded mid-level cellular rolls",
    level: "mid", composition: "mixed", renderPath: "dome", baseKm: [2, 6],
    extinction: 2.5, thicknessKm: 0.6, coverage: [0, 0.9], uniformSheet: false, castsShadow: true, darkensAmbient: false,
  },
  altostratus: {
    code: "As", name: "Altostratus", summary: "2–6 km · grey sheet, diffused sun",
    level: "mid", composition: "mixed", renderPath: "dome", baseKm: [2, 6],
    extinction: 2.5, thicknessKm: 0.8, coverage: [0.75, 1], uniformSheet: true, castsShadow: true, darkensAmbient: true,
  },
  stratocumulus: {
    code: "Sc", name: "Stratocumulus", summary: "0–2 km · lumpy low rolls with sky gaps",
    level: "low", composition: "water", renderPath: "shell", baseKm: [0, 2],
    extinction: 75, thicknessKm: 0.6, coverage: [0.25, 1], uniformSheet: false, castsShadow: true, darkensAmbient: false,
  },
  stratus: {
    code: "St", name: "Stratus", summary: "0–2 km · uniform low grey layer",
    level: "low", composition: "water", renderPath: "shell", baseKm: [0, 2],
    extinction: 30, thicknessKm: 0.3, coverage: [1, 1], uniformSheet: true, castsShadow: true, darkensAmbient: true,
  },
  nimbostratus: {
    code: "Ns", name: "Nimbostratus", summary: "0–2 km · thick dark rain deck",
    level: "low", composition: "water", renderPath: "shell", baseKm: [0, 2],
    extinction: 160, thicknessKm: 2, coverage: [1, 1], uniformSheet: true, castsShadow: true, darkensAmbient: true,
  },
  cumulus: {
    code: "Cu", name: "Cumulus", summary: "0.5–5 km · flat bases, cauliflower tops",
    level: "vertical", composition: "water", renderPath: "shell", baseKm: [0.5, 2], topKm: [1, 5],
    extinction: 75, thicknessKm: 1.5, coverage: [0.03, 0.6], uniformSheet: false, castsShadow: true, darkensAmbient: false,
  },
  cumulonimbus: {
    code: "Cb", name: "Cumulonimbus", summary: "0.5–16 km · storm towers and ice anvil",
    level: "vertical", composition: "mixed", renderPath: "shell", baseKm: [0.5, 2], topKm: [12, 16],
    extinction: 120, thicknessKm: 5, coverage: [0.25, 0.7], uniformSheet: false, castsShadow: true, darkensAmbient: true,
  },
};

export const CLOUD_GENUS_IDS = Object.keys(CLOUD_GENERA) as CloudGenusId[];

export function isCloudTypeSelection(value: string | null): value is CloudTypeSelection {
  return value === "auto" || (value !== null && Object.hasOwn(CLOUD_GENERA, value));
}

/** The extinction the volume shader is tuned for (1/km); a shell genus scales it. */
export const SHELL_EXTINCTION_PER_KM = 75;
/** Below this optical depth a sheet leaves a sharp shadow; above its upper bound the shadow has no edge. */
const SHARP_SHADOW_TAU = [0.3, 1.5] as const;
/** The most the sky's own light may fall under a sky of the thickest cloud, and the optical depth that reaches 63 % of it. */
const AMBIENT_CUT_MAX = 0.3;
const AMBIENT_CUT_TAU = 10;
/** Shell depth (km) of a cumulonimbus tower: builds real vertical convective towers well above low decks. */
export const CUMULONIMBUS_SHELL_KM = 6.8;
/** A request below this cover is no cloud at all. */
const PRESENCE = 0.02;
/** How much of the preset's ice cloud is rippled cirrocumulus, and the cover a heavier sky grows in cirrostratus and altocumulus. */
const CIRROCUMULUS_SHARE = 0.4, CIRROSTRATUS_GAIN = 0.9, ALTOCUMULUS_GAIN = 0.3;

export const opticalDepth = (genus: CloudGenus) => genus.extinction * genus.thicknessKm;

/** Share of the sun's beam that reaches the ground through the cloud, where it is overhead. */
export const directLight = (genus: CloudGenus) => (genus.castsShadow ? Math.exp(-opticalDepth(genus)) : 1);

/** How sharp the edge of the cloud's shadow is (0..1): a thin veil keeps the sun's shadows, a thick uniform sheet loses them. */
export function shadowSharpness(genus: CloudGenus) {
  if (!genus.uniformSheet) return 1;
  return 1 - smoothstep(SHARP_SHADOW_TAU[0], SHARP_SHADOW_TAU[1], opticalDepth(genus));
}

/** Share of the sky's ambient light a full cover of the genus takes away. */
export const ambientReduction = (genus: CloudGenus) =>
  genus.darkensAmbient ? AMBIENT_CUT_MAX * (1 - Math.exp(-opticalDepth(genus) / AMBIENT_CUT_TAU)) : 0;

/** Volume shader extinction of a shell genus, as a multiple of the one the shader is tuned for. */
export const shellExtinctionScale = (genus: CloudGenus) => genus.extinction / SHELL_EXTINCTION_PER_KM;

/**
 * A requested cover brought into the cover the genus can have. Nothing requested stays nothing, and a request that
 * is anything at all lies within the genus's range: cirrus never closes the sky, stratus never leaves a gap.
 */
export function limitCoverage(genus: CloudGenus, requested: number) {
  if (requested <= PRESENCE) return 0;
  return clamp(requested, genus.coverage[0], genus.coverage[1]);
}

/** The weather a scene's sky is made from: the sliders and the preset's type of cloud. */
export interface CloudSkyInput {
  /** The Clouds slider: sky cover (0..1). */
  readonly cover: number;
  /** Ice cloud the preset's light carries (cirrus), after the cover has scaled it. */
  readonly iceCloud: number;
  /** `cloudWeather` of the preset and fog: how much of the low cloud is a sheet, how tall its puffs, how dark its bases. */
  readonly layer: number;
  readonly tower: number;
  readonly dark: number;
  /** Explicit genus override, or `"auto"` to follow preset weather and sliders. */
  readonly selected?: CloudTypeSelection;
}

/** Vertical placement of a manually selected volume genus. */
export interface CloudShellGeometry {
  readonly condensationKm: number;
  readonly thicknessKm: number;
  readonly peakShare: number;
}

interface ShellGenusProfile extends CloudShellGeometry {
  readonly layer: number;
  readonly tower: number;
  readonly towerShift: number;
  readonly dark: number;
  readonly solid: number;
  readonly cumulonimbus: number;
}

/** The shell layer, as the volume shader reads it. */
export interface LowCloud {
  readonly coverage: number;
  readonly layer: number;
  readonly tower: number;
  readonly towerShift: number;
  readonly dark: number;
  /** 0..1: how complete and featureless the sheet is (stratus, nimbostratus). */
  readonly solid: number;
  /** Extinction as a multiple of the tuned one. */
  readonly density: number;
  /** 0..1: how much of the layer is cumulonimbus; its top spreads into an anvil and its shell is deep. */
  readonly cumulonimbus: number;
}

export interface CloudSky {
  readonly coverage: Readonly<Record<CloudGenusId, number>>;
  readonly low: LowCloud;
  /** Cover of cirrus, cirrocumulus and cirrostratus. */
  readonly ice: Vec3;
  /** Cover of altocumulus and altostratus. */
  readonly mid: readonly [number, number];
  /** 0..1: how much the sun's shadows lose their edge under the sheets. */
  readonly sunDiffusion: number;
  /** 0..1: the share of the sky's ambient light the cloud takes away. */
  readonly ambientCut: number;
}

const LOW_GENERA = ["cumulus", "stratocumulus", "stratus", "nimbostratus", "cumulonimbus"] as const satisfies readonly CloudGenusId[];
type LowGenusId = (typeof LOW_GENERA)[number];

const SHELL_GENUS_PROFILES: Readonly<Record<LowGenusId, ShellGenusProfile>> = {
  cumulus: {
    layer: 0, tower: 0.42, towerShift: 0.14, dark: 0.25, solid: 0, cumulonimbus: 0,
    condensationKm: 1.1, thicknessKm: 2.3, peakShare: 0.72,
  },
  stratocumulus: {
    layer: 0.62, tower: 0.12, towerShift: -0.1, dark: 0.45, solid: 0, cumulonimbus: 0,
    condensationKm: 0.85, thicknessKm: 1.1, peakShare: 0.64,
  },
  stratus: {
    layer: 1, tower: 0, towerShift: -0.3, dark: 0.52, solid: 1, cumulonimbus: 0,
    condensationKm: 0.35, thicknessKm: 0.55, peakShare: 0.55,
  },
  nimbostratus: {
    layer: 1, tower: 0, towerShift: -0.3, dark: 0.92, solid: 1, cumulonimbus: 0,
    condensationKm: 0.45, thicknessKm: 2.1, peakShare: 0.58,
  },
  cumulonimbus: {
    layer: 0, tower: 0.95, towerShift: 0.12, dark: 0.95, solid: 0, cumulonimbus: 1,
    condensationKm: 0.65, thicknessKm: CUMULONIMBUS_SHELL_KM, peakShare: 0.65,
  },
};

const EMPTY_LOW_CLOUD: LowCloud = {
  coverage: 0, layer: 0, tower: 0, towerShift: 0, dark: 0, solid: 0, density: 1, cumulonimbus: 0,
};

const FAIR_WEATHER_COVER_GAIN = 0.85;

function isLowGenusId(id: CloudGenusId): id is LowGenusId {
  return CLOUD_GENERA[id].renderPath === "shell";
}

/** Vertical shell geometry when the user picks a specific volume genus, or null for auto/dome skies. */
export function resolveManualCloudShell(selected: CloudTypeSelection): CloudShellGeometry | null {
  if (selected === "auto" || !isLowGenusId(selected)) return null;
  const { condensationKm, thicknessKm, peakShare } = SHELL_GENUS_PROFILES[selected];
  return { condensationKm, thicknessKm, peakShare };
}

/**
 * Cover-driven part of the low layer's form: a heavy sky becomes a deck of dark thick bases, a sparse one small puffs.
 * A cumulonimbus sky is the exception. More cover there means more towers, so it keeps the form of puffs and grows taller.
 */
function lowForm(input: CloudSkyInput, cumulonimbus: number) {
  const { cover } = input;
  const sculpted = smoothstep(0.25, 0.45, cover) * (1 - smoothstep(0.65, 0.85, cover));
  const deckShift = 0.22 * sculpted - 0.25 * (1 - smoothstep(0.12, 0.32, cover)) - 0.3 * smoothstep(0.7, 0.95, cover);
  return {
    layer: mix(Math.max(input.layer, FAIR_WEATHER_COVER_GAIN * smoothstep(0.62, 0.9, cover)), input.layer, cumulonimbus),
    dark: Math.max(input.dark, 0.55 * smoothstep(0.65, 0.95, cover)),
    towerShift: deckShift * (1 - cumulonimbus),
  };
}

const cumulonimbusWeight = (tower: number, cover: number) => smoothstep(0.6, 0.9, tower) * smoothstep(0.5, 0.8, cover);

interface LowWeightInput {
  readonly layer: number;
  readonly dark: number;
  readonly cover: number;
  readonly cumulonimbus: number;
}

/** Which low genus the weather makes, as weights that sum to 1. */
function lowWeights({ layer, dark, cover, cumulonimbus }: LowWeightInput): Record<LowGenusId, number> {
  const rest = 1 - cumulonimbus;
  const nimbostratus = smoothstep(0.85, 1, layer) * smoothstep(0.8, 0.95, cover) * smoothstep(0.4, 0.6, dark) * rest;
  const stratus = smoothstep(0.75, 1, layer) * (rest - nimbostratus);
  const stratocumulus = smoothstep(0.25, 0.5, layer) * (1 - smoothstep(0.75, 0.95, layer)) * (rest - nimbostratus - stratus);
  const cumulus = Math.max(0, rest - nimbostratus - stratus - stratocumulus);
  return { cumulus, stratocumulus, stratus, nimbostratus, cumulonimbus };
}

const weighted = (weights: Record<LowGenusId, number>, valueOf: (genus: CloudGenus) => number) =>
  LOW_GENERA.reduce((sum, id) => sum + weights[id] * valueOf(CLOUD_GENERA[id]), 0);

function buildCloudSky(coverage: Record<CloudGenusId, number>, low: LowCloud): CloudSky {
  const sunDiffusion = CLOUD_GENUS_IDS.reduce((sum, id) => sum + coverage[id] * (1 - shadowSharpness(CLOUD_GENERA[id])), 0);
  const ambientCut = CLOUD_GENUS_IDS.reduce((sum, id) => sum + coverage[id] * ambientReduction(CLOUD_GENERA[id]), 0);
  return {
    coverage,
    low,
    ice: [coverage.cirrus, coverage.cirrocumulus, coverage.cirrostratus],
    mid: [coverage.altocumulus, coverage.altostratus],
    sunDiffusion: clamp(sunDiffusion, 0, 1),
    ambientCut: clamp(ambientCut, 0, AMBIENT_CUT_MAX),
  };
}

function resolveManualCloudSky(selected: CloudGenusId, requestedCover: number): CloudSky {
  const genus = CLOUD_GENERA[selected];
  const clampedCover = limitCoverage(genus, requestedCover);
  const coverage = Object.fromEntries(
    CLOUD_GENUS_IDS.map((id) => [id, id === selected ? clampedCover : 0]),
  ) as Record<CloudGenusId, number>;
  if (!isLowGenusId(selected) || clampedCover <= 0) {
    return buildCloudSky(coverage, EMPTY_LOW_CLOUD);
  }
  const profile = SHELL_GENUS_PROFILES[selected];
  return buildCloudSky(coverage, {
    coverage: clampedCover,
    layer: profile.layer,
    tower: profile.tower,
    towerShift: profile.towerShift,
    dark: profile.dark,
    solid: profile.solid,
    density: shellExtinctionScale(genus),
    cumulonimbus: profile.cumulonimbus,
  });
}

function resolveAutoCloudSky(input: CloudSkyInput): CloudSky {
  const cumulonimbus = cumulonimbusWeight(input.tower, input.cover);
  const form = lowForm(input, cumulonimbus);
  const weights = lowWeights({ layer: form.layer, dark: form.dark, cover: input.cover, cumulonimbus });
  const lowCoverage = input.cover <= PRESENCE
    ? 0
    : clamp(input.cover, weighted(weights, (genus) => genus.coverage[0]), weighted(weights, (genus) => genus.coverage[1]));
  const heavy = 1 - (1 - weights.nimbostratus) * (1 - weights.cumulonimbus);
  const open = 1 - heavy;

  const stormMidBoost = 0.45 * weights.cumulonimbus;
  const coverage = {
    cirrus: limitCoverage(CLOUD_GENERA.cirrus, input.iceCloud),
    cirrocumulus: limitCoverage(CLOUD_GENERA.cirrocumulus, input.iceCloud * CIRROCUMULUS_SHARE),
    cirrostratus: limitCoverage(CLOUD_GENERA.cirrostratus, CIRROSTRATUS_GAIN * smoothstep(0.5, 0.9, input.cover) * open),
    altocumulus: limitCoverage(
      CLOUD_GENERA.altocumulus,
      Math.max(ALTOCUMULUS_GAIN * smoothstep(0.2, 0.5, input.cover) * (1 - smoothstep(0.7, 0.9, input.cover)) * open, stormMidBoost),
    ),
    altostratus: limitCoverage(CLOUD_GENERA.altostratus, smoothstep(0.72, 0.92, input.cover) * open),
    cumulus: lowCoverage * weights.cumulus,
    stratocumulus: lowCoverage * weights.stratocumulus,
    stratus: lowCoverage * weights.stratus,
    nimbostratus: lowCoverage * weights.nimbostratus,
    cumulonimbus: lowCoverage * weights.cumulonimbus,
  } satisfies Record<CloudGenusId, number>;

  return buildCloudSky(coverage, {
    coverage: lowCoverage,
    layer: form.layer,
    tower: input.tower,
    towerShift: form.towerShift,
    dark: form.dark,
    solid: weights.stratus + weights.nimbostratus,
    density: weighted(weights, shellExtinctionScale),
    cumulonimbus: weights.cumulonimbus,
  });
}

/**
 * The cloud of each genus the weather makes, with every invalid combination clamped away: ice cloud never closes
 * the sky, a stratus deck never has a gap, a high veil never carries more opacity than its optical depth allows.
 */
export function resolveCloudSky(input: CloudSkyInput): CloudSky {
  if (input.selected && input.selected !== "auto") {
    return resolveManualCloudSky(input.selected, input.cover);
  }
  return resolveAutoCloudSky(input);
}
