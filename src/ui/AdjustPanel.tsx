import { memo, useEffect, useState } from "react";
import { MAX_ALTITUDE_KM, MIN_ALTITUDE_KM, type CameraState } from "../engine/camera";
import { CROWN_MODELS, type CrownModel } from "../engine/catalog";
import { CLOUD_GENERA, CLOUD_GENUS_IDS, type CloudLevel, type CloudTypeSelection } from "../engine/cloudGenera";
import { SLIDER_GROUPS, WATER_LEVEL_STEP_METERS, type AdjustableKey, type SceneSettings } from "../engine/settings";
import { CloseIcon } from "./icons";
import { Slider } from "./Slider";

interface AdjustPanelProps {
  readonly settings: SceneSettings;
  readonly camera: CameraState;
  /** Surface elevation (km ASL) beneath the camera, used to show both AGL and ASL height. */
  readonly surfaceElevationKm: number;
  readonly onSetting: (key: AdjustableKey, value: number) => void;
  readonly onCrowns: (crowns: CrownModel) => void;
  readonly onCloudType: (cloudType: CloudTypeSelection) => void;
  readonly onCamera: (camera: CameraState) => void;
  readonly onResetLook: () => void;
  readonly onClose: () => void;
}

const METRES_PER_KM = 1000;
const SLIDER_MAX_ALTITUDE_KM = MAX_ALTITUDE_KM;
const ALTITUDE_LOG_SPAN = Math.log(SLIDER_MAX_ALTITUDE_KM / MIN_ALTITUDE_KM);
const ORBIT_AUTO_TILT_START_KM = 30;
const ORBIT_AUTO_TILT_FULL_KM = 900;
const ORBIT_AUTO_TILT_RAD = (-89.6 * Math.PI) / 180;

/** Logarithmic altitude slider spans 4 m (ground) to 30,000 km (full Earth globe in space). */
function altitudeToSlider(km: number): number {
  const clamped = Math.min(SLIDER_MAX_ALTITUDE_KM, Math.max(MIN_ALTITUDE_KM, km));
  return Math.log(clamped / MIN_ALTITUDE_KM) / ALTITUDE_LOG_SPAN;
}

function sliderToAltitude(position: number): number {
  return MIN_ALTITUDE_KM * Math.exp(Math.max(0, Math.min(1, position)) * ALTITUDE_LOG_SPAN);
}

function formatDistanceKm(km: number): string {
  const absMetres = Math.abs(km) * METRES_PER_KM;
  if (absMetres < METRES_PER_KM) return `${Math.round(km * METRES_PER_KM)} m`;
  if (Math.abs(km) < 100) return `${km.toFixed(2)} km`;
  return `${Math.round(km).toLocaleString("en-US")} km`;
}

function formatHeightReadout(aglKm: number, surfaceElevationKm: number): string {
  const aslKm = surfaceElevationKm + aglKm;
  if (aglKm >= 100) return `${formatDistanceKm(aslKm)} ASL`;
  return `${formatDistanceKm(aglKm)} AGL (${formatDistanceKm(aslKm)} ASL)`;
}

function cameraForAltitudeSlider(camera: CameraState, nextAltitude: number): CameraState {
  if (nextAltitude <= ORBIT_AUTO_TILT_START_KM || nextAltitude <= camera.altitude) {
    return { ...camera, altitude: nextAltitude };
  }
  const share = Math.min(
    1,
    Math.log(nextAltitude / ORBIT_AUTO_TILT_START_KM) / Math.log(ORBIT_AUTO_TILT_FULL_KM / ORBIT_AUTO_TILT_START_KM),
  );
  const desiredPitch = ORBIT_AUTO_TILT_RAD * share;
  return { ...camera, altitude: nextAltitude, pitch: Math.min(camera.pitch, desiredPitch) };
}

const CROWN_OPTIONS = Object.entries(CROWN_MODELS) as [CrownModel, string][];

const CLOUD_LEVEL_GROUPS: readonly { readonly level: CloudLevel; readonly label: string }[] = [
  { level: "high", label: "High · 6–12 km" },
  { level: "mid", label: "Mid · 2–6 km" },
  { level: "low", label: "Low · 0–2 km" },
  { level: "vertical", label: "Vertical · convective" },
];

interface SelectGroup {
  readonly label: string;
  readonly options: readonly (readonly [string, string])[];
}

const CLOUD_TYPE_GROUPS: readonly SelectGroup[] = CLOUD_LEVEL_GROUPS.map(({ level, label }) => ({
  label,
  options: CLOUD_GENUS_IDS
    .filter((id) => CLOUD_GENERA[id].level === level)
    .map((id) => [id, `${CLOUD_GENERA[id].name} (${CLOUD_GENERA[id].code})`] as const),
}));

function cloudTypeSummary(selection: CloudTypeSelection): string {
  if (selection === "auto") return "Follows lighting preset, Clouds, Cloud height and Fog";
  return CLOUD_GENERA[selection].summary;
}

function formatWaterOffset(value: number): string {
  const meters = Math.round(value * WATER_LEVEL_STEP_METERS);
  if (meters === 0) return "0 m (natural)";
  return `${meters > 0 ? "+" : ""}${meters} m`;
}

/** The fog top is stored in km, but read in metres above the water (or the valley floor where no water lies below). */
function formatFogTop(km: number): string {
  return `${Math.round(km * METERS_PER_KM)} m above water`;
}

const METERS_PER_KM = 1000;

const SLIDER_FORMATS: Partial<Record<AdjustableKey, (value: number) => string>> = {
  water: formatWaterOffset,
  fogHeight: formatFogTop,
};

function extremeSliderWarning(key: AdjustableKey, value: number): string | null {
  if (key === "cloudHeight" && value <= -0.5) return "Very low cloud base; clouds may brush mountain ridges.";
  if (key === "forest" && value >= 1.7) return "Very dense forest cover; slopes become heavily wooded.";
  if (key === "greenery" && value >= 1.7) return "Extreme greenery; overrides arid desert and rock tones.";
  if (key === "relief" && value >= 1.55) return "Exaggerated vertical relief.";
  if (key === "water" && Math.abs(value) >= 0.8) return "Large water shift; may flood valleys or expose lake beds.";
  if (key === "haze" && value >= 4) return "Heavy haze reduces distant visibility.";
  return null;
}

type SliderControl = {
  readonly kind: "slider";
  readonly id: string;
  readonly label: string;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly unit?: string;
  readonly format?: (value: number) => string;
  readonly warning?: string | null;
  readonly active?: boolean;
  readonly onDragStart?: () => void;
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

type SelectControl = {
  readonly kind: "select";
  readonly id: string;
  readonly label: string;
  readonly defaultOption: readonly [string, string];
  readonly groups: readonly SelectGroup[];
  readonly value: string;
  readonly hint: string;
  readonly onChange: (id: string) => void;
};

type Control = SliderControl | ChoiceControl | SelectControl;

const ADJUST_TABS = [
  ...SLIDER_GROUPS.map((group) => ({ id: group.title.toLowerCase(), title: group.title })),
  { id: "camera", title: "Camera" },
] as const;

function ControlView({ control }: { control: Control }) {
  if (control.kind === "slider") return <Slider {...control} />;
  if (control.kind === "select") {
    const hintId = `${control.id}-hint`;
    return (
      <div className="select-field">
        <label className="choice-label" htmlFor={control.id}>
          {control.label}
        </label>
        <select
          id={control.id}
          name={control.id}
          className="select-control"
          value={control.value}
          aria-describedby={hintId}
          onChange={(event) => control.onChange(event.target.value)}
        >
          <option value={control.defaultOption[0]}>{control.defaultOption[1]}</option>
          {control.groups.map((group) => (
            <optgroup key={group.label} label={group.label}>
              {group.options.map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <p id={hintId} className="select-hint">
          {control.hint}
        </p>
      </div>
    );
  }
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

export const AdjustPanel = memo(function AdjustPanel({
  settings,
  camera,
  surfaceElevationKm,
  onSetting,
  onCrowns,
  onCloudType,
  onCamera,
  onResetLook,
  onClose,
}: AdjustPanelProps) {
  const [tabId, setTabId] = useState("sky");
  const [activeSliderId, setActiveSliderId] = useState<string | null>(null);
  const dragging = activeSliderId !== null;

  // While a slider is held the panel turns see-through, so the change shows in the picture.
  useEffect(() => {
    if (!dragging) return;
    const release = () => setActiveSliderId(null);
    addEventListener("pointerup", release);
    addEventListener("pointercancel", release);
    return () => {
      removeEventListener("pointerup", release);
      removeEventListener("pointercancel", release);
    };
  }, [dragging]);

  function controlsForTab(id: string): Control[] {
    if (id === "camera") {
      return [
        {
          kind: "slider",
          id: "height",
          label: "Height (above ground)",
          min: 0,
          max: 1,
          step: 0.001,
          value: altitudeToSlider(camera.altitude),
          active: activeSliderId === "height",
          onDragStart: () => setActiveSliderId("height"),
          format: () => formatHeightReadout(camera.altitude, surfaceElevationKm),
          onChange: (position) => onCamera(cameraForAltitudeSlider(camera, sliderToAltitude(position))),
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
          active: activeSliderId === "fov",
          onDragStart: () => setActiveSliderId("fov"),
          onChange: (fov) => onCamera({ ...camera, fov }),
        },
        {
          kind: "slider",
          id: "tilt",
          label: "Tilt",
          min: -89.8,
          max: 89.8,
          step: 0.5,
          unit: "°",
          value: (camera.pitch * 180) / Math.PI,
          active: activeSliderId === "tilt",
          onDragStart: () => setActiveSliderId("tilt"),
          onChange: (degrees) => onCamera({ ...camera, pitch: (degrees * Math.PI) / 180 }),
        },
      ];
    }

    const group = SLIDER_GROUPS.find((candidate) => candidate.title.toLowerCase() === id) ?? SLIDER_GROUPS[0]!;
    const controls: Control[] = group.sliders.map(({ key, ...spec }) => ({
      kind: "slider",
      id: key,
      ...spec,
      format: SLIDER_FORMATS[key],
      warning: extremeSliderWarning(key, settings[key]),
      value: settings[key],
      active: activeSliderId === key,
      onDragStart: () => setActiveSliderId(key),
      onChange: (value: number) => onSetting(key, value),
    }));
    if (group.title === "Sky") {
      const cloudsIndex = controls.findIndex((control) => control.id === "clouds");
      const insertAt = cloudsIndex >= 0 ? cloudsIndex : controls.length;
      controls.splice(insertAt, 0, {
        kind: "select",
        id: "cloudType",
        label: "Cloud type",
        defaultOption: ["auto", "Auto (weather)"],
        groups: CLOUD_TYPE_GROUPS,
        value: settings.cloudType,
        hint: cloudTypeSummary(settings.cloudType),
        onChange: (selection) => onCloudType(selection as CloudTypeSelection),
      });
    }
    if (group.title === "Nature") {
      controls.push({
        kind: "choice",
        id: "crowns",
        label: "Tree crowns",
        options: CROWN_OPTIONS,
        value: settings.crowns,
        hint: (choice) => (choice === "volume" ? "Foliage as a soft volume, like cloud. Slower." : "Crowns as solid surfaces."),
        onChange: (choice) => onCrowns(choice as CrownModel),
      });
    }
    return controls;
  }

  const controls = controlsForTab(tabId);

  const tabBar = (
    <nav className="adjust-tabs" role="tablist" aria-label="Adjust groups">
      {ADJUST_TABS.map((candidate) => (
        <button
          key={candidate.id}
          type="button"
          role="tab"
          aria-selected={candidate.id === tabId}
          className={candidate.id === tabId ? "active" : ""}
          onClick={() => setTabId(candidate.id)}
        >
          {candidate.title}
        </button>
      ))}
    </nav>
  );

  return (
    <div className={`popover panel adjust-panel${dragging ? " dragging" : ""}`}>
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
        {controls.map((control) => (
          <ControlView key={control.id} control={control} />
        ))}
      </div>
    </div>
  );
});
