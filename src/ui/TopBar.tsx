import type { InteractionMode } from "../app/viewport";
import { GALLERY } from "../app/gallery";
import { CameraIcon, ChevronIcon, EyeIcon, ExpandIcon, HideIcon, LogoIcon, PauseIcon, PlayIcon, ResetIcon, ShareIcon, SunIcon } from "./icons";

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
  readonly galleryOpen: boolean;
  readonly galleryThumbnails: Readonly<Partial<Record<string, string>>>;
  readonly onToggleGallery: () => void;
  readonly onSelectGalleryItem: (id: string) => void;
}

const GALLERY_COLUMNS = 2;

const MODES: readonly { id: InteractionMode; label: string; hint: string; icon: () => React.JSX.Element }[] = [
  { id: "look", label: "Look", hint: "Drag to look around, scroll to move", icon: EyeIcon },
  { id: "sun", label: "Sun", hint: "Drag to move the sun", icon: SunIcon },
];

export function TopBar({ mode, onMode, playing, onPlay, onResetView, onSave, onShare, onFullscreen, onHide, galleryOpen, galleryThumbnails, onToggleGallery, onSelectGalleryItem }: TopBarProps) {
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
            title={playing ? "Pause clouds and birds (Space)" : "Play clouds and birds (Space)"}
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
          <button type="button" className="icon-button fullscreen-button" title="Fullscreen (F)" aria-label="Fullscreen" onClick={onFullscreen}>
            <ExpandIcon />
          </button>
          <button type="button" className="icon-button" title="Hide controls (H)" aria-label="Hide controls" onClick={onHide}>
            <HideIcon />
          </button>
        </div>
        <div className="gallery">
          <button type="button" className={`glass gallery-toggle${galleryOpen ? " active" : ""}`} aria-expanded={galleryOpen} onClick={onToggleGallery}>
            Gallery
            <span className={`chevron${galleryOpen ? "" : " flipped"}`}>
              <ChevronIcon />
            </span>
          </button>
          {galleryOpen && (
            <div
              className="popover gallery-popover"
              role="listbox"
              aria-label="Gallery"
              style={{ "--columns": Math.min(GALLERY_COLUMNS, GALLERY.length) } as React.CSSProperties}
            >
              {GALLERY.map(({ id, name, caption }) => (
                <button type="button" key={id} role="option" aria-selected={false} className="gallery-card" onClick={() => onSelectGalleryItem(id)}>
                  {galleryThumbnails[id] ? <img className="gallery-thumb" src={galleryThumbnails[id]} alt="" /> : <span className="gallery-thumb thumb-empty" />}
                  <span className="gallery-name">{name}</span>
                  <span className="gallery-caption">{caption}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
