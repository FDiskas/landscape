import { memo, useEffect, useRef } from "react";
import { ChevronIcon } from "./icons";
import { Panel } from "./Panel";

export interface PresetOption<Id extends string> {
  readonly id: Id;
  readonly name: string;
  readonly caption?: string;
}

export interface PresetPickerProps<Id extends string> {
  readonly label: string;
  readonly options: readonly PresetOption<Id>[];
  readonly value: Id;
  readonly thumbnails: Readonly<Partial<Record<Id, string>>>;
  readonly open: boolean;
  readonly note?: string;
  readonly onToggle: () => void;
  readonly onSelect: (id: Id) => void;
  readonly onImageError?: (id: Id) => void;
  readonly onVisibleIdsChange?: (ids: readonly Id[]) => void;
}

function Thumbnail({
  src,
  eager = false,
  onError,
}: {
  readonly src: string | undefined;
  readonly eager?: boolean;
  readonly onError?: () => void;
}) {
  if (!src) return <span className="thumb thumb-empty" aria-hidden="true" />;
  return (
    <img
      className="thumb"
      src={src}
      alt=""
      width={192}
      height={108}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={onError}
    />
  );
}

function PresetPickerInner<Id extends string>(props: PresetPickerProps<Id>) {
  const { label, options, value, thumbnails, open, note, onToggle, onSelect, onImageError, onVisibleIdsChange } = props;
  const current = options.find((option) => option.id === value);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || !onVisibleIdsChange || !listRef.current || typeof IntersectionObserver === "undefined") return;
    const visible = new Set<Id>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = (entry.target as HTMLElement).dataset.optionId as Id | undefined;
          if (!id) continue;
          if (entry.isIntersecting) visible.add(id);
          else visible.delete(id);
        }
        const ordered = options.map((o) => o.id).filter((id) => visible.has(id));
        onVisibleIdsChange(ordered);
      },
      { threshold: 0.1 },
    );
    const buttons = listRef.current.querySelectorAll<HTMLElement>("[data-option-id]");
    for (const button of buttons) observer.observe(button);
    return () => observer.disconnect();
  }, [open, options, onVisibleIdsChange]);

  return (
    <div className="picker">
      <button type="button" className={`picker-button${open ? " active" : ""}`} onClick={onToggle} aria-expanded={open}>
        <Thumbnail src={thumbnails[value]} eager onError={onImageError ? () => onImageError(value) : undefined} />
        <span className="picker-text">
          <span className="picker-label">{label}</span>
          <span className="picker-value">{current?.name}</span>
        </span>
        <span className={`chevron${open ? " flipped" : ""}`}>
          <ChevronIcon />
        </span>
      </button>
      {open && (
        <Panel title={label} className="menu-panel picker-popover" onClose={onToggle}>
          {note && <p className="picker-note">{note}</p>}
          <div ref={listRef} className="preset-list" role="listbox" aria-label={label}>
            {options.map((option) => (
              <button
                type="button"
                key={option.id}
                data-option-id={option.id}
                role="option"
                aria-selected={option.id === value}
                className={`preset${option.id === value ? " selected" : ""}`}
                onClick={() => onSelect(option.id)}
              >
                <Thumbnail
                  src={thumbnails[option.id]}
                  onError={onImageError ? () => onImageError(option.id) : undefined}
                />
                <span className="preset-text">
                  <span className="preset-name">{option.name}</span>
                  {option.caption && <span className="preset-caption">{option.caption}</span>}
                </span>
              </button>
            ))}
          </div>
        </Panel>
      )}
    </div>
  );
}

export const PresetPicker = memo(PresetPickerInner) as typeof PresetPickerInner;
