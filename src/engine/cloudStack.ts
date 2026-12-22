import type { CloudGenusId, EffectiveCloudLayer, ResolvedCloudSystem } from "./cloudLayers";
import { clamp } from "./mathUtil";
import { MOST_WEATHER_PLACES } from "./weatherRegion";

/** The form of one low or towering genus. Lengths are in km at scale 1. */
interface CloudForm {
  /** Noise tile that places the cells: four cells across. */
  readonly tile: number;
  /** Distance to the cloud's side per unit of the field that places it. */
  readonly reach: number;
  /** Tile of its largest billows, and how far they push its surface. */
  readonly billow: number;
  readonly lift: number;
  /** Half width of its fading rim. */
  readonly edge: number;
  /** 0 for domes, 1 for a deck. */
  readonly sheet: number;
  /** 1 for a storm cell with an anvil. */
  readonly tower: number;
  /** Share of the field's distance a view ray may safely go: less where the outline is flat. */
  readonly stride: number;
  /** Optical density relative to a cumulus. */
  readonly thickness: number;
  /** Share of the coverage that the cloud's base takes; its sides and top cover the rest of the sky. */
  readonly footprint: number;
  readonly rain: number;
}

const CLOUD_FORMS: Partial<Readonly<Record<CloudGenusId, CloudForm>>> = {
  cumulus: { tile: 11, reach: 0.75, billow: 2.3, lift: 0.36, edge: 0.034, sheet: 0, tower: 0, stride: 0.42, thickness: 1, footprint: 0.66, rain: 0 },
  stratocumulus: { tile: 8.5, reach: 0.46, billow: 2.1, lift: 0.24, edge: 0.045, sheet: 0.72, tower: 0, stride: 0.34, thickness: 1, footprint: 0.9, rain: 0 },
  stratus: { tile: 27, reach: 1.3, billow: 6.5, lift: 0.07, edge: 0.11, sheet: 1, tower: 0, stride: 0.16, thickness: 0.62, footprint: 1, rain: 0 },
  nimbostratus: { tile: 34, reach: 2.6, billow: 4.2, lift: 0.5, edge: 0.2, sheet: 0.8, tower: 0, stride: 0.16, thickness: 0.62, footprint: 1, rain: 1 },
  cumulonimbus: { tile: 104, reach: 4.6, billow: 7.4, lift: 1.05, edge: 0.07, sheet: 0, tower: 1, stride: 0.15, thickness: 1.15, footprint: 0.62, rain: 1 },
};

/** The clouds that every region outside the user's own may have. The shader decides how much of each a place gets. */
const WILD_GENERA = ["cumulus", "stratocumulus", "cumulonimbus"] as const satisfies readonly CloudGenusId[];
/** Scattered cumuli of other regions grow no higher than this. */
const WILD_CUMULUS_KM = 2.1;
/** A kind is numbered by its place and, within that, by its genus. The wild regions count as one place more. */
const NUMBERS_PER_PLACE = 16;
/** Wild clouds use other noise than the clouds of the same genus that the user set. */
const WILD_NUMBER = MOST_WEATHER_PLACES * NUMBERS_PER_PLACE + 7;
const MOST_KINDS = MOST_WEATHER_PLACES * 5 + WILD_GENERA.length;
const NUMBERS_PER_LAYER = 16;
const SMALLEST_COVER = 0.004;
const SMALLEST_SCALE = 0.35;
/** Turns the logit into a good fit of the inverse of the normal distribution. */
const LOGIT_TO_NORMAL = 0.588;
const COVER_LIMITS = [0.003, 0.997] as const;

/** The value of a standard normal field above which it covers this share of the sky. */
export function coverThreshold(cover: number): number {
  const share = clamp(cover, ...COVER_LIMITS);
  return -Math.log(share / (1 - share)) * LOGIT_TO_NORMAL;
}

interface PackedKind {
  readonly threshold: number;
  readonly thicknessKm: number;
  readonly number: number;
}

function packKind(form: CloudForm, layer: EffectiveCloudLayer, { threshold, thicknessKm, number }: PackedKind): number[] {
  const scale = Math.max(layer.scale, SMALLEST_SCALE);
  return [
    threshold, layer.effectiveBaseKm, thicknessKm, layer.density * form.thickness,
    form.tile * scale, form.reach * scale, form.billow * scale, form.lift * scale,
    form.edge, form.sheet, form.tower, form.stride,
    layer.windVec[0], layer.windVec[1], form.rain * Math.min(1, layer.density), number,
  ];
}

export interface CloudStackUniforms extends Record<string, number | number[]> {
  readonly cloudStack: number[];
  readonly cloudStackSize: number;
  readonly cloudShellBase: number;
  readonly cloudShellTop: number;
}

/**
 * The low and towering kinds of cloud, packed for the shader: four vec4 each for where it is, how large its shapes are,
 * its form, its wind and rain. First the clouds that the user set at each place, then the kinds of the wild regions.
 */
export function cloudStackUniforms(places: readonly ResolvedCloudSystem[], elsewhere: ResolvedCloudSystem): CloudStackUniforms {
  const set = places.flatMap(({ layers }, place) =>
    Object.entries(CLOUD_FORMS).flatMap(([id, form], index) => {
      const layer = layers[id as CloudGenusId];
      if (layer.effectiveCoverage <= SMALLEST_COVER) return [];
      const threshold = coverThreshold(layer.effectiveCoverage * form.footprint);
      return [packKind(form, layer, { threshold, thicknessKm: layer.effectiveThicknessKm, number: place * NUMBERS_PER_PLACE + index })];
    }),
  );
  const wild = WILD_GENERA.map((id, index) => {
    const layer = elsewhere.layers[id];
    const thicknessKm = id === "cumulus" ? Math.min(layer.effectiveThicknessKm, WILD_CUMULUS_KM) : layer.effectiveThicknessKm;
    return packKind(CLOUD_FORMS[id]!, layer, { threshold: 0, thicknessKm, number: WILD_NUMBER + index });
  });
  const kinds = [...set, ...wild];
  const packed = kinds.flat();
  return {
    cloudStack: [...packed, ...Array<number>(MOST_KINDS * NUMBERS_PER_LAYER - packed.length).fill(0)],
    cloudStackSize: kinds.length,
    cloudShellBase: Math.min(...kinds.map(([, base]) => base!)),
    cloudShellTop: Math.max(...kinds.map(([, base, thickness]) => base! + thickness!)),
  };
}
