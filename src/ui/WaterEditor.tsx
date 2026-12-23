import type { ReactNode } from "react";
import type { SceneSettings } from "../engine/settings";
import {
  CHANNEL_RANGES, FLOW_PROFILES, RIVER_STYLES, SEA_STATES, SEASONS, TRAIN_RANGES, WATER_TYPES,
  seaPreset, type SeaState, type WaterModel, type WaveTrain,
} from "../engine/waterModel";
import { InfoTip } from "./InfoTip";
import { Slider } from "./Slider";

export type WaterChange = Partial<Pick<SceneSettings, "season" | "waterModel" | "time">>
  | { layer: "inland" | "marine"; type: WaterModel["inland"]["type"] };

interface WaterEditorProps {
  settings: SceneSettings;
  model: WaterModel;
  playing: boolean;
  activeSliderId: string | null;
  onSliderDragStart: (id: string) => void;
  onChange: (change: WaterChange) => void;
  children: ReactNode;
}

function Group({ title, icon, info, children }: { title: string; icon: string; info: string; children: ReactNode }) {
  return (
    <details className="cloud-layer-item enabled">
      <summary className="cloud-layer-summary">
        <span aria-hidden="true">{icon}</span>
        <span className="cloud-layer-name">{title}</span>
        <InfoTip label={"About " + title} text={info} />
      </summary>
      <div className="cloud-layer-body">{children}</div>
    </details>
  );
}

function Menu<K extends string>({ label, value, options, icons, change }: {
  label: string;
  value: K | "";
  options: Record<K, string>;
  icons?: Record<K, string>;
  change: (choice: K) => void;
}) {
  return (
    <label className="water-menu">
      {label}
      <select aria-label={label} value={value} onChange={event => change(event.currentTarget.value as K)}>
        {!value && <option value="" disabled>✎ Custom</option>}
        {(Object.keys(options) as K[]).map(id => <option key={id} value={id}>{icons ? icons[id] + " " : ""}{options[id]}</option>)}
      </select>
    </label>
  );
}

const TRAIN_LABELS = {
  direction: "Direction", wavelength: "Wavelength", height: "Height", steepness: "Steepness",
  spread: "Spread", group: "Group envelope",
};

function matchingSea(model: WaterModel) {
  return (Object.keys(SEA_STATES) as SeaState[]).find(id => {
    const preset = seaPreset(id, model.swell.direction);
    return preset.wind === model.wind && (Object.keys(TRAIN_RANGES) as (keyof WaveTrain)[]).every(key =>
      preset.swell[key] === model.swell[key] && preset.chop[key] === model.chop[key]);
  }) ?? "";
}

export function WaterEditor({
  settings, model, activeSliderId, onSliderDragStart, onChange, children, playing,
}: WaterEditorProps) {
  const auto = settings.waterModel === null;
  const edit = (patch: Partial<WaterModel>) => onChange({ waterModel: { ...model, ...patch } });
  const drag = (id: string) => ({ active: activeSliderId === id, onDragStart: () => onSliderDragStart(id) });

  function channel(key: keyof typeof CHANNEL_RANGES, label: string, unit = "") {
    const [min, max] = CHANNEL_RANGES[key];
    return <Slider {...drag(key)} label={label} min={min} max={max} step={max > 5 ? .1 : .01}
      unit={unit} value={model[key]} onChange={value => edit({ [key]: value })} />;
  }

  function train(id: "swell" | "chop") {
    const wave = model[id];
    return (
      <Group title={id === "swell" ? "Swell" : "Wind waves"} icon="∿"
        info="Direction is the heading in degrees from north. Height is crest to trough. Spread fans the fronts out. Group envelope controls the lulls between sets.">
        {(Object.keys(TRAIN_RANGES) as (keyof WaveTrain)[]).map(key => {
          const [min, max] = TRAIN_RANGES[key];
          const unit = key === "direction" ? "°" : max > 1 ? " m" : "";
          return <Slider key={key} {...drag(id + key)} label={TRAIN_LABELS[key]} min={min} max={max}
            step={max > 100 ? 1 : .01} unit={unit} value={wave[key]}
            onChange={value => edit({ [id]: { ...wave, [key]: value } })} />;
        })}
      </Group>
    );
  }

  function optics(id: "inland" | "marine", label: string) {
    const layer = model[id];
    return (
      <>
        <Menu label={label} options={WATER_TYPES} value={layer.type}
          change={type => onChange({ layer: id, type })} />
        <Slider {...drag(id)} label="Turbidity" min={0} max={1} step={.01} value={layer.turbidity}
          onChange={turbidity => edit({ [id]: { ...layer, turbidity } })} />
      </>
    );
  }

  return (
    <div className="water-editor">
      <div className="cloud-mode-row">
        <span className="choice-label">Water layers
          <InfoTip label="About water layers" text="Auto follows place, season and weather. Editing a layer copies all current values to Manual. Auto replaces manual values. Level and ripples stay independent." />
        </span>
        <div className="segmented cloud-mode-switch">
          <button type="button" className={auto ? "active" : ""} aria-pressed={auto}
            onClick={() => onChange({ waterModel: null })}>Auto</button>
          <button type="button" className={!auto ? "active" : ""} aria-pressed={!auto}
            onClick={() => onChange({ waterModel: model })}>Manual</button>
        </div>
      </div>
      <Menu label="Season" value={settings.season} options={SEASONS}
        icons={{ spring: "♧", summer: "☼", autumn: "◒", winter: "❄" }} change={season => onChange({ season })} />
      <Group title="Flow" icon="⇉" info="Character sets gradient, sediment, meander and rapids together. Discharge multiplies the runoff reaching each channel.">
        <Menu label="Character" value={model.character} options={RIVER_STYLES}
          icons={{ pool: "◯", meander: "∿", braided: "⋈", torrent: "↯" }}
          change={character => edit({ character, ...FLOW_PROFILES[character] })} />
        {channel("discharge", "Discharge", "×")}
        {channel("rapids", "Rapids")}
      </Group>
      <Group title="Channel" icon="⋈" info="Gradient changes the cut along the stream. Meander shifts bends within valleys. Sediment builds bars and islands. Changes rebuild the terrain.">
        {channel("gradient", "Gradient", "×")}
        {channel("meander", "Meander")}
        {channel("sediment", "Sediment")}
      </Group>
      <Group title="Sea" icon="≈" info="A state sets wind and both wave trains together. Fine-tune the wind and trains independently after choosing a state.">
        <Menu label="State" options={SEA_STATES} value={matchingSea(model)}
          icons={{ glass: "―", breeze: "∿", whitecaps: "≈", gale: "≋", storm: "☁", powerful: "↯" }}
          change={state => edit(seaPreset(state, model.swell.direction))} />
        {channel("wind", "Wind", " m/s")}
        {train("swell")}
        {train("chop")}
      </Group>
      <Group title="Water" icon="◈" info="Local types mix at the mouth. Whole scene uses the first type everywhere. Turbidity controls suspended material. Level offsets the natural stage. Ripples affect fine detail.">
        <Menu label="Apply to" value={model.scope} options={{ scene: "Whole scene", local: "River and sea" }}
          icons={{ scene: "◎", local: "⇌" }} change={scope => edit({ scope })} />
        {optics("inland", model.scope === "local" ? "Inland" : "Type")}
        {model.scope === "local" && optics("marine", "Marine")}
        {children}
      </Group>
      {!playing && <Slider {...drag("time")} label="Time" min={0} max={Math.max(120, Math.ceil(settings.time))}
        step={.01} unit=" s" value={settings.time} onChange={time => onChange({ time })} />}
    </div>
  );
}
