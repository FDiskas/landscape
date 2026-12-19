import { memo, useEffect, useRef, useState } from "react";
import { formatDecimalCoords, parseEarthCoords, type EarthCoords } from "../engine/earthDem";

export interface CoordinateFieldProps {
  readonly coords: EarthCoords | null;
  readonly onChange: (coords: EarthCoords) => void;
}

/** Clickable `lat, lon` readout that switches to an inline text input for manual coordinate entry. */
export const CoordinateField = memo(function CoordinateField({ coords, onChange }: CoordinateFieldProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [invalid, setInvalid] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!editing) return;
    const input = inputRef.current;
    if (!input) return;
    input.focus();
    input.select();
  }, [editing]);

  if (!coords) return null;

  function beginEdit(): void {
    if (!coords) return;
    setDraft(formatDecimalCoords(coords));
    setInvalid(false);
    setEditing(true);
  }

  function cancelEdit(): void {
    setEditing(false);
    setInvalid(false);
  }

  function submitDraft(): void {
    const parsed = parseEarthCoords(draft);
    if (!parsed) {
      setInvalid(true);
      return;
    }
    onChange(parsed);
    cancelEdit();
  }

  function blurDraft(): void {
    const parsed = parseEarthCoords(draft);
    if (parsed) onChange(parsed);
    cancelEdit();
  }

  if (editing) {
    return (
      <form
        className="coords-form"
        onSubmit={(event) => {
          event.preventDefault();
          submitDraft();
        }}
      >
        <input
          ref={inputRef}
          type="text"
          className="coords-input"
          aria-label="Coordinates (latitude, longitude)"
          aria-invalid={invalid}
          placeholder="-24.739, 15.471"
          value={draft}
          onChange={(event) => {
            setDraft(event.target.value);
            if (invalid) setInvalid(false);
          }}
          onBlur={blurDraft}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              cancelEdit();
            }
          }}
        />
      </form>
    );
  }

  const label = formatDecimalCoords(coords);
  return (
    <button
      type="button"
      className="coords-button"
      title="Click to enter coordinates (e.g. -24.739, 15.471)"
      aria-label={`Coordinates ${label}, click to edit`}
      onClick={beginEdit}
    >
      {label}
    </button>
  );
});
