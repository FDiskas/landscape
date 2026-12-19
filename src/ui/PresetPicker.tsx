import { memo } from "react";
import { ChevronIcon } from "./icons";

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
}

function Thumbnail({ src }: { src: string | undefined }) {
  return src ? <img className="thumb" src={src} alt="" /> : <span className="thumb thumb-empty" />;
}

function PresetPickerInner<Id extends string>(props: PresetPickerProps<Id>) {
  const { label, options, value, thumbnails, open, note, onToggle, onSelect } = props;
  const current = options.find((option) => option.id === value);
  return (
    <div className="picker">
      <button type="button" className={`picker-button${open ? " active" : ""}`} onClick={onToggle} aria-expanded={open}>
        <Thumbnail src={thumbnails[value]} />
        <span className="picker-text">
          <span className="picker-label">{label}</span>
          <span className="picker-value">{current?.name}</span>
        </span>
        <span className={`chevron${open ? " flipped" : ""}`}>
          <ChevronIcon />
        </span>
      </button>
      {open && (
        <div className="popover picker-popover" role="listbox" aria-label={label}>
          {note && <p className="picker-note">{note}</p>}
          {options.map((option) => (
            <button
              type="button"
              key={option.id}
              role="option"
              aria-selected={option.id === value}
              className={`preset${option.id === value ? " selected" : ""}`}
              onClick={() => onSelect(option.id)}
            >
              <Thumbnail src={thumbnails[option.id]} />
              <span className="preset-text">
                <span className="preset-name">{option.name}</span>
                {option.caption && <span className="preset-caption">{option.caption}</span>}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export const PresetPicker = memo(PresetPickerInner) as typeof PresetPickerInner;
