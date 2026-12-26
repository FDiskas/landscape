import { memo } from "react";
import {
  PREVIEW_TIER_OPTIONS,
  tierLabel,
  type PreviewTierChoice,
  type QualitySnapshot,
  type RendererInfo,
} from "../engine/qualityTier";
import { BACKEND_OPTIONS, type BackendChoice } from "../engine/rendererChoice";
import { ChevronIcon } from "./icons";
import { Panel } from "./Panel";

/** The switch for the camera shader that WebGPU splits into several small ones. */
export interface FastShaders {
  readonly isOn: boolean;
  /** Only WebGPU has them. */
  readonly isAvailable: boolean;
  /** They did not work here, so the page turned them off. */
  readonly hasFailed: boolean;
}

export interface QualityMenuProps {
  readonly open: boolean;
  readonly quality: QualitySnapshot | null;
  readonly rendererInfo: RendererInfo;
  readonly onToggle: () => void;
  readonly onSelect: (choice: PreviewTierChoice) => void;
  /** Null where only one renderer works well. */
  readonly backendChoice: BackendChoice | null;
  readonly onSelectBackend: (choice: BackendChoice) => void;
  readonly fastShaders: FastShaders;
  readonly onSelectFastShaders: (isOn: boolean) => void;
}

interface ChoiceRowProps<Id extends string> {
  readonly label: string;
  readonly options: readonly { readonly id: Id; readonly label: string }[];
  readonly value: Id;
  readonly onSelect: (id: Id) => void;
}

function ChoiceRow<Id extends string>({ label, options, value, onSelect }: ChoiceRowProps<Id>) {
  return (
    <div className="segmented quality-choices" role="radiogroup" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          role="radio"
          aria-checked={value === option.id}
          className={value === option.id ? "active" : ""}
          onClick={() => onSelect(option.id)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

interface FastShadersSwitchProps {
  readonly fastShaders: FastShaders;
  readonly onSelect: (isOn: boolean) => void;
}

function FastShadersSwitch({ fastShaders: { isOn, isAvailable }, onSelect }: FastShadersSwitchProps) {
  return (
    <label
      className="quality-switch"
      title="WebGPU draws the same picture with several small shaders instead of a large one. It starts and draws faster. Volume tree crowns do not use it."
    >
      Fast shaders
      <input type="checkbox" role="switch" checked={isOn} disabled={!isAvailable} onChange={(event) => onSelect(event.target.checked)} />
    </label>
  );
}

function summaryLabel(quality: QualitySnapshot | null): string {
  if (!quality) return "Auto";
  if (quality.choice === "auto") return `Auto · ${tierLabel(quality.activeTier)}`;
  if (quality.stabilityCapped) return `${tierLabel(quality.activeTier)} · Capped`;
  return tierLabel(quality.activeTier);
}

export const QualityMenu = memo(function QualityMenu(props: QualityMenuProps) {
  const { open, quality, rendererInfo, onToggle, onSelect, backendChoice, onSelectBackend, fastShaders, onSelectFastShaders } = props;
  const choice: PreviewTierChoice = quality?.choice ?? "auto";
  return (
    <div className="quality-menu">
      <button
        type="button"
        className={`glass quality-toggle${open ? " active" : ""}${quality?.stabilityCapped ? " capped" : ""}`}
        aria-expanded={open}
        aria-label={`Preview quality: ${summaryLabel(quality)}`}
        onClick={onToggle}
      >
        <span className="quality-toggle-text">{summaryLabel(quality)}</span>
        <span className={`chevron${open ? "" : " flipped"}`}>
          <ChevronIcon />
        </span>
      </button>
      {open && (
        <Panel title="Preview quality" className="quality-popover" onClose={onToggle}>
          <p className="picker-note">
            Changes preview speed and detail only. Same place, light, weather and composition.
          </p>
          <ChoiceRow label="Preview quality tier" options={PREVIEW_TIER_OPTIONS} value={choice} onSelect={onSelect} />
          <div className="quality-section-head">
            <div>
              <h3 className="quality-title">Renderer</h3>
              <p className="picker-note">Starts the view again.</p>
            </div>
            <FastShadersSwitch fastShaders={fastShaders} onSelect={onSelectFastShaders} />
          </div>
          {backendChoice && <ChoiceRow label="Renderer" options={BACKEND_OPTIONS} value={backendChoice} onSelect={onSelectBackend} />}
          <dl className="quality-meta">
            <div className="quality-meta-row">
              <dt className="quality-meta-label">In use</dt>
              <dd className="quality-meta-value">{rendererInfo.renderer}</dd>
            </div>
            {rendererInfo.adapter && (
              <div className="quality-meta-row">
                <dt className="quality-meta-label">Adapter</dt>
                <dd className="quality-meta-value" title={rendererInfo.adapterFull ?? undefined}>
                  {rendererInfo.adapter}
                </dd>
              </div>
            )}
          </dl>
          {rendererInfo.fallbackWarning && (
            <p className="quality-fallback" role="status">
              {rendererInfo.fallbackWarning}
            </p>
          )}
          {fastShaders.hasFailed && (
            <p className="quality-fallback" role="status">
              Fast shaders failed on this device, so they are off.{fastShaders.isAvailable && " Turn them on to try again."}
            </p>
          )}
          {quality?.notice && (
            <p className="quality-notice" role="status">
              {quality.notice}
            </p>
          )}
        </Panel>
      )}
    </div>
  );
});
