import { memo, useEffect, useId } from "react";
import {
  CLOUD_BAND_INFO,
  CLOUD_BANDS,
  CLOUD_GENERA,
  GENERA_BY_BAND,
  LAYER_DENSITY_RANGE,
  LAYER_SCALE_RANGE,
  type CloudGenusId,
  type CloudLayersState,
  type CloudLayerState,
  type CloudMode,
  type ResolvedCloudSystem,
} from "../engine/cloudLayers";
import { CloudGenusIcon, InfoIcon } from "./icons";
import { Slider } from "./Slider";

export interface CloudLayerEditorProps {
  readonly mode: CloudMode;
  readonly layers: CloudLayersState;
  readonly resolved: ResolvedCloudSystem;
  readonly activeSliderId: string | null;
  readonly onSliderDragStart: (id: string) => void;
  readonly onModeChange: (mode: CloudMode) => void;
  readonly onLayerChange: (id: CloudGenusId, patch: Partial<CloudLayerState>) => void;
}

let hintFallbackInstalled = false;

/** Installs the Modern Web Guidance beforetoggle fallback so hint toggletips light-dismiss on browsers without popover="hint". */
function ensureHintPopoverFallback(): void {
  if (hintFallbackInstalled || typeof document === "undefined") return;
  hintFallbackInstalled = true;
  const probe = document.createElement("div") as HTMLDivElement & { popover?: string };
  if (!("popover" in probe)) return;
  probe.popover = "hint";
  if (probe.popover === "hint") return;
  document.addEventListener(
    "beforetoggle",
    (event) => {
      const toggle = event as ToggleEvent;
      const target = toggle.target as (HTMLElement & { popover?: string }) | null;
      if (!target || toggle.newState !== "open") return;
      if (target.getAttribute("popover") === "hint" && target.id) {
        if (document.querySelector(`[popovertarget="${CSS.escape(target.id)}"]`)) {
          target.popover = "auto";
        }
      }
    },
    true,
  );
}

function formatMetersAsl(meters: number): string {
  return `${Math.round(meters).toLocaleString("en-US")} m`;
}

interface InfoTipProps {
  readonly label: string;
  readonly text: string;
}

/** Compact info icon ("i") backed by a native popover toggletip so explanations stay out of the way until asked. */
function InfoTip({ label, text }: InfoTipProps) {
  const tipId = useId();
  return (
    <span
      className="info-tip-wrap"
      onClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => event.stopPropagation()}
    >
      <button
        type="button"
        className="info-tip-button"
        aria-label={label}
        popoverTarget={tipId}
        popoverTargetAction="toggle"
        {...({ interestfor: tipId } as Record<string, string>)}
      >
        <InfoIcon />
      </button>
      <div
        id={tipId}
        role="tooltip"
        className="info-tip-popover"
        popover="hint"
      >
        {text}
      </div>
    </span>
  );
}

const AUTO_INFO_TEXT =
  "Auto derives all ten cloud layers from place, latitude, season, time of day, and storminess. Switching to Manual copies the current derived values with no jump.";

/**
 * Grouped editable cloud layer stack (High, Mid, Low) with Auto/Manual mode switch.
 * Each cloud type expands only when opened and shows its live derived or manual settings.
 */
export const CloudLayerEditor = memo(function CloudLayerEditor({
  mode,
  layers,
  resolved,
  activeSliderId,
  onSliderDragStart,
  onModeChange,
  onLayerChange,
}: CloudLayerEditorProps) {
  useEffect(() => {
    ensureHintPopoverFallback();
  }, []);

  return (
    <div className="cloud-editor">
      <div className="cloud-mode-row">
        <span className="choice-label">
          Cloud layers
          <InfoTip label="About cloud layers" text={AUTO_INFO_TEXT} />
        </span>
        <div className="segmented cloud-mode-switch" role="radiogroup" aria-label="Cloud layer mode">
          <button
            type="button"
            role="radio"
            aria-checked={mode === "auto"}
            className={mode === "auto" ? "active" : ""}
            onClick={() => onModeChange("auto")}
          >
            Auto
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={mode === "manual"}
            className={mode === "manual" ? "active" : ""}
            onClick={() => onModeChange("manual")}
          >
            Manual
          </button>
        </div>
      </div>

      <div className="cloud-bands" aria-label="Cloud layer bands">
        {CLOUD_BANDS.map((band) => {
          const bandMeta = CLOUD_BAND_INFO[band];
          const genera = GENERA_BY_BAND[band];
          return (
            <div key={band} className="cloud-band">
              <div className="cloud-band-head">
                <span>{bandMeta.label}</span>
                <span className="cloud-band-range">{bandMeta.rangeLabel}</span>
              </div>
              {genera.map((id) => {
                const def = CLOUD_GENERA[id];
                const layer = layers[id];
                const effective = resolved.layers[id];
                const effPercent = Math.round(effective.effectiveCoverage * 100);
                const statusLabel = effective.enabled && effPercent > 0
                  ? `${effPercent}% · ${formatMetersAsl(effective.baseMeters)}`
                  : layer.enabled
                    ? `0% · ${formatMetersAsl(effective.baseMeters)}`
                    : "Off";

                return (
                  <details key={id} className={`cloud-layer-item${layer.enabled ? " enabled" : ""}`}>
                    <summary className="cloud-layer-summary">
                      <span className="cloud-layer-main">
                        <span className="cloud-layer-icon">
                          <CloudGenusIcon genus={id} />
                        </span>
                        <span className="cloud-layer-name">{def.name}</span>
                      </span>
                      <span className="cloud-layer-meta">
                        <span className="cloud-layer-stat">{statusLabel}</span>
                        <InfoTip label={`About ${def.name}`} text={def.shortInfo} />
                        <input
                          type="checkbox"
                          className="cloud-layer-toggle"
                          aria-label={`Enable ${def.name}`}
                          checked={layer.enabled}
                          onClick={(event) => event.stopPropagation()}
                          onChange={(event) => {
                            const nextEnabled = event.target.checked;
                            onLayerChange(id, {
                              enabled: nextEnabled,
                              ...(nextEnabled && layer.coverage <= 0.02 ? { coverage: 0.85 } : {}),
                            });
                          }}
                        />
                      </span>
                    </summary>

                    <div className="cloud-layer-body">
                      {mode === "auto" && (
                        <p className="cloud-derived-note">
                          Derived by Auto. Adjusting any value copies this sky into Manual.
                        </p>
                      )}
                      <Slider
                        label="Coverage share"
                        min={0}
                        max={1}
                        step={0.01}
                        value={layer.coverage}
                        format={(v) => `${Math.round(v * 100)}%`}
                        active={activeSliderId === `cloud-${id}-cov`}
                        onDragStart={() => onSliderDragStart(`cloud-${id}-cov`)}
                        onChange={(value) => onLayerChange(id, { enabled: value > 0, coverage: value })}
                      />
                      <Slider
                        label="Altitude (ASL)"
                        min={def.baseRangeMeters[0]}
                        max={def.baseRangeMeters[1]}
                        step={50}
                        value={layer.baseMeters}
                        format={formatMetersAsl}
                        active={activeSliderId === `cloud-${id}-base`}
                        onDragStart={() => onSliderDragStart(`cloud-${id}-base`)}
                        onChange={(value) => onLayerChange(id, { baseMeters: value })}
                      />
                      <Slider
                        label="Thickness"
                        min={def.thicknessRangeMeters[0]}
                        max={def.thicknessRangeMeters[1]}
                        step={50}
                        value={layer.thicknessMeters}
                        format={formatMetersAsl}
                        active={activeSliderId === `cloud-${id}-thick`}
                        onDragStart={() => onSliderDragStart(`cloud-${id}-thick`)}
                        onChange={(value) => onLayerChange(id, { thicknessMeters: value })}
                      />
                      <Slider
                        label="Density"
                        min={LAYER_DENSITY_RANGE.min}
                        max={LAYER_DENSITY_RANGE.max}
                        step={LAYER_DENSITY_RANGE.step}
                        value={layer.density}
                        active={activeSliderId === `cloud-${id}-dens`}
                        onDragStart={() => onSliderDragStart(`cloud-${id}-dens`)}
                        onChange={(value) => onLayerChange(id, { density: value })}
                      />
                      <Slider
                        label="Scale"
                        min={LAYER_SCALE_RANGE.min}
                        max={LAYER_SCALE_RANGE.max}
                        step={LAYER_SCALE_RANGE.step}
                        value={layer.scale}
                        active={activeSliderId === `cloud-${id}-scale`}
                        onDragStart={() => onSliderDragStart(`cloud-${id}-scale`)}
                        onChange={(value) => onLayerChange(id, { scale: value })}
                      />
                      <Slider
                        label="Wind direction"
                        min={0}
                        max={360}
                        step={5}
                        unit="°"
                        value={layer.windDirectionDeg}
                        active={activeSliderId === `cloud-${id}-wind`}
                        onDragStart={() => onSliderDragStart(`cloud-${id}-wind`)}
                        onChange={(value) => onLayerChange(id, { windDirectionDeg: value })}
                      />
                    </div>
                  </details>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
});
