import { useEffect, useState } from "react";
import { MAX_ALTITUDE_KM, MIN_ALTITUDE_KM, type CameraState } from "../engine/camera";
import { CROWN_MODELS, type CrownModel } from "../engine/catalog";
import { SLIDER_GROUPS, type AdjustableKey, type SceneSettings } from "../engine/settings";
import { CloseIcon } from "./icons";
import { Slider } from "./Slider";

interface AdjustPanelProps {
  readonly settings: SceneSettings;
  readonly camera: CameraState;
  readonly onSetting: (key: AdjustableKey, value: number) => void;
  readonly onCrowns: (crowns: CrownModel) => void;
  readonly onCamera: (camera: CameraState) => void;
  readonly onResetLook: () => void;
  readonly onClose: () => void;
}

const METRES_PER_KM = 1000;
const ALTITUDE_CURVE = 3;

/** Altitude slider runs on a cubic scale so low, near-ground heights get most of the travel. */
function altitudeToSlider(km: number): number {
  return Math.cbrt((km - MIN_ALTITUDE_KM) / (MAX_ALTITUDE_KM - MIN_ALTITUDE_KM));
}

function sliderToAltitude(position: number): number {
  return MIN_ALTITUDE_KM + position ** ALTITUDE_CURVE * (MAX_ALTITUDE_KM - MIN_ALTITUDE_KM);
}

function formatAltitude(position: number): string {
  const metres = sliderToAltitude(position) * METRES_PER_KM;
  return metres >= 1000 ? `${(metres / 1000).toFixed(2)} km` : `${Math.round(metres)} m`;
}

const CROWN_OPTIONS = Object.entries(CROWN_MODELS) as [CrownModel, string][];

type SliderControl = {
  readonly kind: "slider";
  readonly id: string;
  readonly label: string;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly unit?: string;
  readonly format?: (value: number) => string;
  readonly value: number;
  readonly onChange: (value: number) => void;
};

type ChoiceControl = {
  readonly kind: "choice";
  readonly id: string;
  readonly label: string;
  readonly options: readonly (readonly [string, string])[];
  readonly value: string;
  readonly hint: (id: string) => string;
  readonly onChange: (id: string) => void;
};

type Control = SliderControl | ChoiceControl;
interface Tab {
  readonly id: string;
  readonly title: string;
  readonly controls: readonly Control[];
}

function ControlView({ control }: { control: Control }) {
  if (control.kind === "slider") return <Slider {...control} />;
  return (
    <div className="choice">
      <span className="choice-label">{control.label}</span>
      <div className="segmented" role="radiogroup" aria-label={control.label}>
        {control.options.map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={control.value === id}
            className={control.value === id ? "active" : ""}
            title={control.hint(id)}
            onClick={() => control.onChange(id)}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function AdjustPanel({ settings, camera, onSetting, onCrowns, onCamera, onResetLook, onClose }: AdjustPanelProps) {
  const [tabId, setTabId] = useState("sky");
  const [dragging, setDragging] = useState(false);

  // While a slider is held the panel turns see-through, so the change shows in the picture.
  useEffect(() => {
    const release = () => setDragging(false);
    addEventListener("pointerup", release);
    addEventListener("pointercancel", release);
    return () => {
      removeEventListener("pointerup", release);
      removeEventListener("pointercancel", release);
    };
  }, []);

  const tabs: Tab[] = [
    ...SLIDER_GROUPS.map((group): Tab => {
      const controls: Control[] = group.sliders.map(({ key, ...spec }) => ({
        kind: "slider",
        id: key,
        ...spec,
        value: settings[key],
        onChange: (value: number) => onSetting(key, value),
      }));
      if (group.title === "Nature") {
        controls.push({
          kind: "choice",
          id: "crowns",
          label: "Tree crowns",
          options: CROWN_OPTIONS,
          value: settings.crowns,
          hint: (id) => (id === "volume" ? "Foliage as a soft volume, like cloud. Slower." : "Crowns as solid surfaces."),
          onChange: (id) => onCrowns(id as CrownModel),
        });
      }
      return { id: group.title.toLowerCase(), title: group.title, controls };
    }),
    {
      id: "camera",
      title: "Camera",
      controls: [
        {
          kind: "slider",
          id: "height",
          label: "Height",
          min: 0,
          max: 1,
          step: 0.001,
          value: altitudeToSlider(camera.altitude),
          format: formatAltitude,
          onChange: (position) => onCamera({ ...camera, altitude: sliderToAltitude(position) }),
        },
        {
          kind: "slider",
          id: "fov",
          label: "Field of view",
          min: 20,
          max: 90,
          step: 1,
          unit: "°",
          value: camera.fov,
          onChange: (fov) => onCamera({ ...camera, fov }),
        },
        {
          kind: "slider",
          id: "tilt",
          label: "Tilt",
          min: -30,
          max: 40,
          step: 0.5,
          unit: "°",
          value: (camera.pitch * 180) / Math.PI,
          onChange: (degrees) => onCamera({ ...camera, pitch: (degrees * Math.PI) / 180 }),
        },
      ],
    },
  ];

  const tab = tabs.find((candidate) => candidate.id === tabId) ?? tabs[0]!;

  const tabBar = (
    <nav className="adjust-tabs" role="tablist" aria-label="Adjust groups">
      {tabs.map((candidate) => (
        <button
          key={candidate.id}
          type="button"
          role="tab"
          aria-selected={candidate.id === tab.id}
          className={candidate.id === tab.id ? "active" : ""}
          onClick={() => setTabId(candidate.id)}
        >
          {candidate.title}
        </button>
      ))}
    </nav>
  );

  return (
    <div
      className={`popover panel adjust-panel${dragging ? " dragging" : ""}`}
      onPointerDownCapture={(event) => event.target instanceof HTMLInputElement && setDragging(true)}
    >
      <header className="panel-head">
        <h2>Adjust</h2>
        <div className="panel-actions">
          <button type="button" className="text-button" onClick={onResetLook}>
            Reset look
          </button>
          <button type="button" className="icon-button small" onClick={onClose} aria-label="Close">
            <CloseIcon />
          </button>
        </div>
      </header>

      {tabBar}

      <div className="adjust-controls">
        {tab.controls.map((control) => (
          <ControlView key={control.id} control={control} />
        ))}
      </div>
    </div>
  );
}
