import { memo } from "react";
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
  type EffectiveCloudLayer,
  type ResolvedCloudSystem,
} from "../engine/cloudLayers";
import { InfoTip } from "./InfoTip";
import { CloudGenusIcon } from "./icons";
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

function formatMetersAsl(meters: number): string {
  return `${Math.round(meters).toLocaleString("en-US")} m`;
}

const AUTO_INFO_TEXT =
  "Auto sets all ten cloud layers from place, season, time of day, fog and storminess, and changes them with these. To edit the layers, choose Manual. It starts from the sky you see.";

function formatCover(layer: EffectiveCloudLayer): string {
  return `${Math.round(layer.effectiveCoverage * 100)}%`;
}

/** The clouds that are in the sky, most first. */
function cloudsInSky({ layers }: ResolvedCloudSystem): EffectiveCloudLayer[] {
  return Object.values(layers)
    .filter((layer) => Math.round(layer.effectiveCoverage * 100) > 0)
    .sort((first, second) => second.effectiveCoverage - first.effectiveCoverage);
}

/** What Auto put in the sky: one line, which opens into a list that cannot be edited. */
function AutoSky({ resolved }: { readonly resolved: ResolvedCloudSystem }) {
  const clouds = cloudsInSky(resolved);
  if (clouds.length === 0) return <p className="cloud-derived-note">Clear sky.</p>;
  return (
    <details className="cloud-layer-item cloud-auto-sky">
      <summary className="cloud-layer-summary">
        <span className="cloud-auto-line">
          {clouds.map((layer) => `${CLOUD_GENERA[layer.id].name} ${formatCover(layer)}`).join(" · ")}
        </span>
      </summary>
      <ul className="cloud-auto-list">
        {clouds.map((layer) => (
          <li key={layer.id}>
            <span className="cloud-layer-main">
              <span className="cloud-layer-icon">
                <CloudGenusIcon genus={layer.id} />
              </span>
              <span className="cloud-layer-name">{CLOUD_GENERA[layer.id].name}</span>
            </span>
            <span className="cloud-layer-stat">
              {formatCover(layer)} · {formatMetersAsl(layer.baseMeters)}
            </span>
          </li>
        ))}
      </ul>
    </details>
  );
}

/**
 * The cloud layers with their Auto/Manual switch. Auto shows only what is in the sky.
 * Manual shows every layer (High, Mid, Low), each with its own settings.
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

      <p className="cloud-derived-note">
        These are the clouds of the place in view. Fly on and change them there: each place keeps its own, and other regions have weather of their own.
      </p>

      {mode === "auto" ? <AutoSky resolved={resolved} /> : (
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
      )}
    </div>
  );
});
