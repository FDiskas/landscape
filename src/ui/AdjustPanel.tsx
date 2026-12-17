import { MAX_ALTITUDE_KM, MIN_ALTITUDE_KM, type CameraState } from "../engine/camera";
import { CROWN_MODELS, type CrownModel } from "../engine/catalog";
import { SLIDER_GROUPS, type AdjustableKey, type SceneSettings } from "../engine/settings";
import { CloseIcon } from "./icons";
import { Slider } from "./Slider";

export interface AdjustPanelProps {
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

export function AdjustPanel({ settings, camera, onSetting, onCrowns, onCamera, onResetLook, onClose }: AdjustPanelProps) {
  return (
    <div className="popover panel adjust-panel">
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
      <div className="panel-grid">
        {SLIDER_GROUPS.map((group) => (
          <section key={group.title} className="slider-group">
            <h3>{group.title}</h3>
            {group.sliders.map(({ key, ...spec }) => (
              <Slider
                key={key}
                {...spec}
                value={settings[key]}
                onChange={(value) => onSetting(key, value)}
              />
            ))}
          </section>
        ))}
        <section className="slider-group">
          <h3>Tree crowns</h3>
          <div className="segmented crown-models" role="radiogroup" aria-label="Tree crowns">
            {CROWN_OPTIONS.map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={settings.crowns === id}
                className={settings.crowns === id ? "active" : ""}
                title={id === "volume" ? "Foliage as a soft volume, like cloud. Slower." : "Crowns as solid surfaces."}
                onClick={() => onCrowns(id)}
              >
                {label}
              </button>
            ))}
          </div>
        </section>
        <section className="slider-group">
          <h3>Camera</h3>
          <Slider
            label="Height"
            min={0}
            max={1}
            step={0.001}
            value={altitudeToSlider(camera.altitude)}
            format={formatAltitude}
            onChange={(position) => onCamera({ ...camera, altitude: sliderToAltitude(position) })}
          />
          <Slider
            label="Field of view"
            min={20}
            max={90}
            step={1}
            unit="°"
            value={camera.fov}
            onChange={(fov) => onCamera({ ...camera, fov })}
          />
          <Slider
            label="Tilt"
            min={-30}
            max={40}
            step={0.5}
            unit="°"
            value={(camera.pitch * 180) / Math.PI}
            onChange={(degrees) => onCamera({ ...camera, pitch: (degrees * Math.PI) / 180 })}
          />
        </section>
      </div>
    </div>
  );
}
