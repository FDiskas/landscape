export const mix = (from: number, to: number, t: number) => from + (to - from) * t;

export const clamp = (x: number, low: number, high: number) => Math.min(high, Math.max(low, x));

export const smoothstep = (from: number, to: number, x: number) => {
  const t = clamp((x - from) / (to - from), 0, 1);
  return t * t * (3 - 2 * t);
};
