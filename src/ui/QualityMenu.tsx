import { memo } from "react";
import {
  PREVIEW_TIER_OPTIONS,
  tierLabel,
  type PreviewTierChoice,
  type QualitySnapshot,
  type RendererInfo,
} from "../engine/qualityTier";
import { ChevronIcon } from "./icons";

export interface QualityMenuProps {
  readonly open: boolean;
  readonly quality: QualitySnapshot | null;
  readonly rendererInfo: RendererInfo;
  readonly onToggle: () => void;
  readonly onSelect: (choice: PreviewTierChoice) => void;
}

function summaryLabel(quality: QualitySnapshot | null): string {
  if (!quality) return "Auto";
  if (quality.choice === "auto") return `Auto · ${tierLabel(quality.activeTier)}`;
  if (quality.stabilityCapped) return `${tierLabel(quality.activeTier)} · Capped`;
  return tierLabel(quality.activeTier);
}

export const QualityMenu = memo(function QualityMenu({ open, quality, rendererInfo, onToggle, onSelect }: QualityMenuProps) {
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
          <div className="segmented quality-choices" role="radiogroup" aria-label="Preview quality tier">
            {PREVIEW_TIER_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={choice === option.id}
                className={choice === option.id ? "active" : ""}
                onClick={() => onSelect(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>
          <dl className="quality-meta">
            <div className="quality-meta-row">
              <dt className="quality-meta-label">Renderer</dt>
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
