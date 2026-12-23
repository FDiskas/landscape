import type { CameraBasis } from "./camera";
import type { Region } from "./frame";

/** The directions that a view spans, seen from above: its middle (radians from x toward z) and how far it opens to each side. */
export interface PlanView {
  readonly azimuth: number;
  readonly opening: number;
}

/** A square map around the camera. */
export interface PlanMap {
  readonly texels: number;
  readonly spacingKm: number;
  /** How far (km) from the seen ground the map is still read. */
  readonly marginKm: number;
}

const ROUNDING = 1e-6;
const QUARTER_TURN = Math.PI / 2;

/** Null when the view goes all round, as it does from straight above. */
export function planView({ forward, right, up, tanHalfFov }: CameraBasis, aspect: number): PlanView | null {
  const azimuth = Math.atan2(forward[2], forward[0]);
  let opening = 0;
  for (const across of [-tanHalfFov * aspect, tanHalfFov * aspect]) {
    for (const upward of [-tanHalfFov, tanHalfFov]) {
      const x = forward[0] + across * right[0] + upward * up[0];
      const z = forward[2] + across * right[2] + upward * up[2];
      const ahead = x * Math.cos(azimuth) + z * Math.sin(azimuth);
      if (ahead <= ROUNDING) return null;
      opening = Math.max(opening, Math.atan2(Math.abs(z * Math.cos(azimuth) - x * Math.sin(azimuth)), ahead));
    }
  }
  return { azimuth, opening };
}

function turnBetween(a: number, b: number): number {
  return Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
}

/** Whether a map drawn for one view (null: all of it) also has what the other one shows. */
export function coversView(drawn: PlanView | null, wanted: PlanView | null): boolean {
  if (drawn === null) return true;
  if (wanted === null) return false;
  return turnBetween(drawn.azimuth, wanted.azimuth) + wanted.opening <= drawn.opening + ROUNDING;
}

/** The part of the map, as a rectangle of texels, that the view can show. */
export function seenRegion(view: PlanView | null, { texels, spacingKm, marginKm }: PlanMap): Region {
  if (view === null) return { x: 0, y: 0, width: texels, height: texels };
  const { azimuth, opening } = view;
  // Where the view leaves the square from -1 to 1: at both of its edges, and at every corner that it looks past.
  const corners = [0, 1, 2, 3].map((quarter) => (quarter + 0.5) * QUARTER_TURN).filter((corner) => turnBetween(corner, azimuth) < opening);
  const exits = [azimuth - opening, azimuth + opening, ...corners].map((angle) => {
    const [x, y] = [Math.cos(angle), Math.sin(angle)];
    const scale = 1 / Math.max(Math.abs(x), Math.abs(y));
    return [x * scale, y * scale] as const;
  });
  const margin = marginKm / spacingKm;
  const range = (axis: 0 | 1) => {
    const ends = [0, ...exits.map((exit) => exit[axis])].map((share) => ((share + 1) * texels) / 2);
    const from = Math.max(0, Math.floor(Math.min(...ends) - margin));
    return { from, size: Math.min(texels, Math.ceil(Math.max(...ends) + margin)) - from };
  };
  const [columns, rows] = [range(0), range(1)];
  return { x: columns.from, y: rows.from, width: columns.size, height: rows.size };
}
