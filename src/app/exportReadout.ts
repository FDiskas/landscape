import { describeFramebufferStatus, type FormatProbe, type GpuCapabilities } from "../engine/capabilities";

/** What one save attempt did, for the technical readout (`?debug=export`). */
export interface ExportRun {
  readonly requested: string;
  readonly rendered: string | null;
  readonly tileEdge: number;
  readonly samples: number;
  readonly screenBrightness: number | null;
  readonly pictureBrightness: number | null;
  readonly renderMs: number | null;
  readonly fileBytes: number | null;
  readonly result: string;
}

export interface ExportReadoutSource {
  readonly capabilities: GpuCapabilities;
  readonly maxImageSize: number;
  readonly tileEdge: number;
}

/** The picture's pixels are read back as plain bytes, whatever format the light is accumulated in. */
const READBACK = "RGBA8 texture, readPixels RGBA / UNSIGNED_BYTE";

/** The file the running page was loaded from, so a screenshot shows which build the device runs. */
function buildName(): string {
  return import.meta.url.split("/").pop()?.split("?")[0] ?? "unknown";
}

const LABEL_WIDTH = 15;

function row(label: string, value: string): string {
  return `${label.padEnd(LABEL_WIDTH)}${value}`;
}

function describeProbe(probe: FormatProbe): string {
  const status = probe.framebufferStatus === null ? "no framebuffer" : `fb ${describeFramebufferStatus(probe.framebufferStatus)}`;
  const stored = probe.storedRadiance === null ? "read refused" : `read ${probe.storedRadiance.toFixed(2)}`;
  return `${probe.passed ? "pass" : `FAIL (${probe.failure})`}, ${status}, ${stored}`;
}

function brightness(value: number | null): string {
  return value === null ? "-" : `${value.toFixed(1)} / 255`;
}

function describeRun(run: ExportRun): string[] {
  const ratio = run.screenBrightness && run.pictureBrightness !== null ? `${Math.round((100 * run.pictureBrightness) / run.screenBrightness)} % of screen` : "-";
  return [
    row("size asked", run.requested),
    row("size rendered", run.rendered ?? "-"),
    row("tile / spp", `${run.tileEdge} px / ${run.samples}`),
    row("readback", READBACK),
    row("screen bright.", brightness(run.screenBrightness)),
    row("image bright.", `${brightness(run.pictureBrightness)} (${ratio})`),
    row("render time", run.renderMs === null ? "-" : `${(run.renderMs / 1000).toFixed(1)} s`),
    row("file size", run.fileBytes === null ? "-" : `${(run.fileBytes / 1024).toFixed(0)} KB`),
    row("result", run.result),
  ];
}

/** Plain text for the save panel: what this device chose and why, and what the last save did. */
export function describeExport({ capabilities, maxImageSize, tileEdge }: ExportReadoutSource, run: ExportRun | null): string {
  return [
    row("build", buildName()),
    row("renderer", capabilities.backend),
    row("gpu", capabilities.gpu),
    row("device", capabilities.deviceClass),
    row("accumulation", `${capabilities.accumulation} (${capabilities.accumulationForced ? "forced by ?accum=" : "chosen by probe"})`),
    row("max texture", `${maxImageSize} px`),
    ...Object.entries(capabilities.extensions).map(([name, present]) => `${name}: ${present ? "yes" : "NO"}`),
    ...capabilities.probes.map((probe) => `${probe.format}: ${describeProbe(probe)}`),
    "RGBA8: not probed, last resort",
    "",
    ...(run ? describeRun(run) : [row("tile / spp", `${tileEdge} px / no save yet`), row("readback", READBACK)]),
  ].join("\n");
}
