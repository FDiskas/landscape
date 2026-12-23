import { memo } from "react";
import type { InteractionMode } from "../app/viewport";
import { GalleryMenu, type GalleryMenuProps } from "./GalleryMenu";
import { QualityMenu, type QualityMenuProps } from "./QualityMenu";
import { VrButton, type VrButtonProps } from "./VrButton";
import { CameraIcon, EyeIcon, ExpandIcon, HideIcon, LogoIcon, PauseIcon, PlayIcon, ResetIcon, ShareIcon, SunIcon } from "./icons";

export interface TopBarProps {
  readonly mode: InteractionMode;
  readonly onMode: (mode: InteractionMode) => void;
  readonly playing: boolean;
  readonly onPlay: () => void;
  readonly onResetView: () => void;
  readonly onSave: () => void;
  readonly onShare: () => void;
  readonly onFullscreen: () => void;
  readonly onHide: () => void;
  readonly vr: VrButtonProps;
  readonly gallery: GalleryMenuProps;
  readonly qualityMenu: QualityMenuProps;
}

const MODES: readonly { id: InteractionMode; label: string; hint: string; icon: () => React.JSX.Element }[] = [
  { id: "look", label: "Look", hint: "Drag to look around, scroll to move", icon: EyeIcon },
  { id: "sun", label: "Sun", hint: "Drag to move the sun", icon: SunIcon },
];

export const TopBar = memo(function TopBar({
  mode,
  onMode,
  playing,
  onPlay,
  onResetView,
  onSave,
  onShare,
  onFullscreen,
  onHide,
  vr,
  gallery,
  qualityMenu,
}: TopBarProps) {
  return (
    <header className="topbar">
      <div className="brand">
        <LogoIcon />
        <span>Landscape Lab</span>
      </div>
      <nav className="glass segmented modes" aria-label="Interaction mode">
        {MODES.map(({ id, label, hint, icon: Icon }) => (
          <button key={id} type="button" title={hint} aria-label={label} className={mode === id ? "active" : ""} onClick={() => onMode(id)}>
            <Icon />
            <span className="mode-label">{label}</span>
          </button>
        ))}
      </nav>
      <div className="top-right">
        <div className="glass toolbar">
          <button
            type="button"
            className="icon-button"
            title={playing ? "Pause water, weather and birds (Space)" : "Play water, weather and birds (Space)"}
            aria-label={playing ? "Pause" : "Play"}
            aria-pressed={playing}
            onClick={onPlay}
          >
            {playing ? <PauseIcon /> : <PlayIcon />}
          </button>
          <button type="button" className="icon-button" title="Reset view (R)" aria-label="Reset view" onClick={onResetView}>
            <ResetIcon />
          </button>
          <button type="button" className="icon-button" title="Save wallpaper (P)" aria-label="Save wallpaper" onClick={onSave}>
            <CameraIcon />
          </button>
          <button type="button" className="icon-button" title="Share a link" aria-label="Share a link" onClick={onShare}>
            <ShareIcon />
          </button>
          <VrButton {...vr} />
          <button type="button" className="icon-button fullscreen-button" title="Fullscreen (F)" aria-label="Fullscreen" onClick={onFullscreen}>
            <ExpandIcon />
          </button>
          <button type="button" className="icon-button" title="Hide controls (H)" aria-label="Hide controls" onClick={onHide}>
            <HideIcon />
          </button>
        </div>
        <div className="top-right-menus">
          <QualityMenu {...qualityMenu} />
          <GalleryMenu {...gallery} />
        </div>
      </div>
    </header>
  );
});
