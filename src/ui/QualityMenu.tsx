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

export interface QualityMenuProps {
  readonly open: boolean;
  readonly quality: QualitySnapshot | null;
  readonly rendererInfo: RendererInfo;
  readonly onToggle: () => void;
  readonly onSelect: (choice: PreviewTierChoice) => void;
  /** Null where only one renderer works well. */
  readonly backendChoice: BackendChoice | null;
  readonly onSelectBackend: (choice: BackendChoice) => void;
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

function summaryLabel(quality: QualitySnapshot | null): string {
  if (!quality) return "Auto";
  if (quality.choice === "auto") return `Auto · ${tierLabel(quality.activeTier)}`;
  if (quality.stabilityCapped) return `${tierLabel(quality.activeTier)} · Capped`;
  return tierLabel(quality.activeTier);
}

export const QualityMenu = memo(function QualityMenu(props: QualityMenuProps) {
  const { open, quality, rendererInfo, onToggle, onSelect, backendChoice, onSelectBackend } = props;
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
        <div className="popover quality-popover" aria-label="Preview quality">
          <h3 className="quality-title">Preview quality</h3>
          <p className="picker-note">
            Changes preview speed and detail only. Same place, light, weather and composition.
          </p>
          <ChoiceRow label="Preview quality tier" options={PREVIEW_TIER_OPTIONS} value={choice} onSelect={onSelect} />
          {backendChoice && (
            <>
              <h3 className="quality-title quality-subtitle">Renderer</h3>
              <p className="picker-note">Starts the view again.</p>
              <ChoiceRow label="Renderer" options={BACKEND_OPTIONS} value={backendChoice} onSelect={onSelectBackend} />
            </>
          )}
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
          {quality?.notice && (
            <p className="quality-notice" role="status">
              {quality.notice}
            </p>
          )}
        </div>
      )}
    </div>
  );
});
