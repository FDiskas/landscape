import { memo } from "react";
import { GALLERY } from "../app/gallery";
import { posterUrl, preloadPoster } from "../app/posters";
import type { SavedView } from "../app/savedView";
import { ChevronIcon, PlusIcon } from "./icons";

export interface GalleryMenuProps {
  readonly open: boolean;
  readonly thumbnails: Readonly<Partial<Record<string, string>>>;
  readonly savedView: SavedView | null;
  readonly saving: boolean;
  readonly onToggle: () => void;
  readonly onSelect: (id: string) => void;
  readonly onSelectSaved: () => void;
  readonly onSaveCurrent: () => void;
  readonly onImageError?: (id: string) => void;
}

const GALLERY_COLUMNS = 2;

export const GalleryMenu = memo(function GalleryMenu({
  open,
  thumbnails,
  savedView,
  saving,
  onToggle,
  onSelect,
  onSelectSaved,
  onSaveCurrent,
  onImageError,
}: GalleryMenuProps) {
  const cardCount = GALLERY.length + 1;
  return (
    <div className="gallery">
      <button type="button" className={`glass gallery-toggle${open ? " active" : ""}`} aria-expanded={open} onClick={onToggle}>
        Gallery
        <span className={`chevron${open ? "" : " flipped"}`}>
          <ChevronIcon />
        </span>
      </button>
      {open && (
        <div
          className="popover gallery-popover"
          role="listbox"
          aria-label="Gallery"
          style={{ "--columns": Math.min(GALLERY_COLUMNS, cardCount) } as React.CSSProperties}
          onWheel={(event) => event.stopPropagation()}
        >
          {GALLERY.map(({ id, name, caption, view }) => (
            <button
              type="button"
              key={id}
              role="option"
              aria-selected={false}
              className="gallery-card"
              onPointerEnter={() => preloadPoster(posterUrl(view))}
              onFocus={() => preloadPoster(posterUrl(view))}
              onClick={() => onSelect(id)}
            >
              {thumbnails[id] ? (
                <img
                  className="gallery-thumb"
                  src={thumbnails[id]}
                  alt=""
                  width={320}
                  height={180}
                  loading="lazy"
                  decoding="async"
                  onError={onImageError ? () => onImageError(id) : undefined}
                />
              ) : (
                <span className="gallery-thumb thumb-empty" aria-hidden="true" />
              )}
              <span className="gallery-name">{name}</span>
              <span className="gallery-caption">{caption}</span>
            </button>
          ))}
          {savedView ? (
            <div className="gallery-saved">
              <button type="button" role="option" aria-selected={false} className="gallery-card" onClick={onSelectSaved}>
                <img className="gallery-thumb" src={savedView.thumbnail} alt="" width={320} height={180} loading="lazy" decoding="async" />
                <span className="gallery-name">My view</span>
                <span className="gallery-caption">Saved in this browser</span>
              </button>
              <button type="button" className="text-button" disabled={saving} onClick={onSaveCurrent}>
                {saving ? "Saving…" : "Replace with current view"}
              </button>
            </div>
          ) : (
            <button type="button" className="gallery-card gallery-placeholder" disabled={saving} onClick={onSaveCurrent}>
              <span className="gallery-thumb gallery-placeholder-thumb">
                <PlusIcon />
              </span>
              <span className="gallery-name">{saving ? "Saving…" : "Save current view to gallery"}</span>
              <span className="gallery-caption">Kept in this browser</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
});
