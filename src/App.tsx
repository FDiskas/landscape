import { useEffect, useId, useMemo, useRef, useState } from "react";
import { GALLERY } from "./app/gallery";
import { useBirds } from "./app/useBirds";
import { useSavedView } from "./app/useSavedView";
import { useShare } from "./app/useShare";
import { useThumbnails, type ThumbnailCategory } from "./app/useThumbnails";
import { useViewport } from "./app/useViewport";
import { useWallpaperExport } from "./app/useWallpaperExport";
import { readViewState, type ViewState } from "./app/urlState";
import { useViewHistory } from "./app/useViewHistory";
import type { InteractionMode } from "./app/viewport";
import { defaultCamera, frameEarthTarget, type CameraState } from "./engine/camera";
import { LANDSCAPES, LANDSCAPE_IDS, LIGHTING, LIGHTING_IDS } from "./engine/catalog";
import { adaptSolarForLocation, solarAnglesForLocation } from "./engine/earthBiome";
import { sampleEarthLocation, seedToEarthLocation, type EarthCoords } from "./engine/earthDem";
import { defaultSettings, randomSeed, withLandscape, withLighting, type AdjustableKey, type SceneSettings } from "./engine/settings";
import { AdjustPanel } from "./ui/AdjustPanel";
import { CoordinateField } from "./ui/CoordinateField";
import { ExportPanel } from "./ui/ExportPanel";
import { DiceIcon, SlidersIcon } from "./ui/icons";
import { PresetPicker } from "./ui/PresetPicker";
import { ShareDialog } from "./ui/ShareDialog";
import { TopBar } from "./ui/TopBar";
import "./index.css";

type Panel = "landscape" | "lighting" | "adjust" | "export" | "gallery" | null;

const LANDSCAPE_OPTIONS = LANDSCAPE_IDS.map((id) => ({ id, name: LANDSCAPES[id].name, caption: LANDSCAPES[id].caption }));
const LIGHTING_OPTIONS = LIGHTING_IDS.map((id) => ({ id, name: LIGHTING[id].name }));

/** A shared link or a reload keeps its view; a first visit opens the first gallery item. */
function readOpeningView(hash: string): ViewState {
  const [firstGalleryItem] = GALLERY;
  const hasSavedView = hash.length > 1;
  return hasSavedView || !firstGalleryItem ? readViewState(hash) : firstGalleryItem.view;
}

function isTypingTarget(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
}

function toggleFullscreen(): void {
  if (document.fullscreenElement) void document.exitFullscreen();
  else void document.documentElement.requestFullscreen();
}

/** Crop guide: the largest rectangle of the export aspect that fits the view. */
function CropFrame({ aspect }: { aspect: number }) {
  const viewAspect = innerWidth / innerHeight;
  const width = aspect >= viewAspect ? 100 : (aspect / viewAspect) * 100;
  const height = aspect >= viewAspect ? (viewAspect / aspect) * 100 : 100;
  return <div className="crop-frame" style={{ width: `${width}%`, height: `${height}%` }} />;
}

export function App() {
  const initial = useMemo(() => readOpeningView(location.hash), []);
  const [settings, setSettings] = useState<SceneSettings>(initial.settings);
  const [camera, setCamera] = useState<CameraState>(initial.camera);
  const [mode, setMode] = useState<InteractionMode>("look");
  const [panel, setPanel] = useState<Panel>(null);
  const [hidden, setHidden] = useState(false);
  const [playing, setPlaying] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const birdsRef = useRef<HTMLCanvasElement>(null);
  const { controller, earthDem, error, refinement, mainRefined } = useViewport(canvasRef, initial, {
    onSunDrag: (angles) => setSettings((current) => ({ ...current, ...angles })),
    onCameraChange: setCamera,
  });
  const thumbnailCategory: ThumbnailCategory =
    panel === "gallery" || panel === "landscape" || panel === "lighting" ? panel : null;
  const thumbnails = useThumbnails(controller, mainRefined, thumbnailCategory);
  const savedView = useSavedView(controller, { settings, camera });
  const drawBirds = useBirds(controller, birdsRef, playing);
  const exporter = useWallpaperExport(controller, { settings, camera, decorate: drawBirds });
  const sharer = useShare(controller, { settings, camera, decorate: drawBirds });

  useEffect(() => controller?.setSettings(settings), [controller, settings]);
  useEffect(() => controller?.setMode(mode), [controller, mode]);
  useEffect(() => controller?.setPlaying(playing), [controller, playing]);
  useViewHistory({ settings, camera }, applyView);

  function updateCamera(next: CameraState): void {
    controller?.setCamera(next);
    setCamera(controller?.camera ?? next);
  }

  function changeSeed(seed: number): void {
    const location = earthDem ? seedToEarthLocation(earthDem, seed) : null;
    if (location) {
      const nextSolar = adaptSolarForLocation(settings, currentCoords?.latDeg ?? null, location.latDeg);
      setSettings((current) => ({ ...current, seed, water: 0, ...nextSolar }));
      updateCamera(frameEarthTarget(location, camera.fov));
      return;
    }
    const framing = defaultCamera(settings.landscape, seed);
    setSettings((current) => ({ ...current, seed, water: 0 }));
    updateCamera({ ...camera, x: framing.x, z: framing.z, yaw: framing.yaw });
  }

  function changeLandscape(landscape: SceneSettings["landscape"]): void {
    setSettings((current) => withLandscape(current, landscape));
    const framing = defaultCamera(landscape, settings.seed);
    updateCamera({ ...framing, lat: camera.lat, lon: camera.lon });
  }

  function changeLighting(id: SceneSettings["lighting"]): void {
    const next = withLighting(settings, id);
    const rig = LIGHTING[id];
    const solar = currentCoords && rig.stars < 1 ? solarAnglesForLocation(currentCoords.latDeg, rig) : null;
    setSettings(solar ? { ...next, ...solar } : next);
  }

  /** Applies a view whole: landscape, light, every adjustment, seed and camera. */
  function applyView(view: ViewState): void {
    setSettings(view.settings);
    updateCamera(view.camera);
  }

  function applyGalleryItem(id: string): void {
    const item = GALLERY.find((candidate) => candidate.id === id);
    if (!item) return;
    applyView(item.view);
    setPanel(null);
  }

  function applySavedView(): void {
    if (!savedView.saved) return;
    applyView(savedView.saved.view);
    setPanel(null);
  }

  function openExport(): void {
    setHidden(false);
    setPanel("export");
    exporter.checkSupport();
  }

  const togglePanel = (next: Exclude<Panel, null>) => setPanel((current) => (current === next ? null : next));

  function resetView(): void {
    const currentLat = camera.lat;
    const currentLon = camera.lon;
    if (earthDem && currentLat !== undefined && currentLon !== undefined) {
      updateCamera(frameEarthTarget(sampleEarthLocation(earthDem, currentLat, currentLon), camera.fov));
      return;
    }
    const framing = defaultCamera(settings.landscape, settings.seed);
    updateCamera({ ...framing, lat: currentLat, lon: currentLon });
  }

  const shortcuts: Record<string, () => void> = {
    KeyN: () => changeSeed(randomSeed()),
    Space: () => setPlaying((value) => !value),
    KeyH: () => setHidden((value) => !value),
    KeyF: toggleFullscreen,
    KeyP: openExport,
    KeyR: resetView,
    Escape: () => (panel ? setPanel(null) : setHidden(false)),
  };
  const shortcutsRef = useRef(shortcuts);
  shortcutsRef.current = shortcuts;
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target) || event.ctrlKey || event.metaKey || event.altKey) return;
      const shortcut = shortcutsRef.current[event.code];
      if (!shortcut) return;
      // A focused button would also take Space or Enter as a click.
      event.preventDefault();
      shortcut();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  const seedInputId = useId();
  const refining = refinement && refinement.total > 1 && refinement.samples < refinement.total ? refinement.samples / refinement.total : null;
  const refinePercent = refining !== null ? Math.round(refining * 100) : 0;
  const exportAspect = exporter.resolution.width / exporter.resolution.height;
  const currentCoords = useMemo<EarthCoords | null>(() => {
    if (camera.lat !== undefined && camera.lon !== undefined) {
      return { latDeg: camera.lat, lonDeg: camera.lon };
    }
    return earthDem ? seedToEarthLocation(earthDem, settings.seed) : null;
  }, [camera.lat, camera.lon, earthDem, settings.seed]);

  function jumpToCoords(coords: EarthCoords): void {
    const nextSolar = adaptSolarForLocation(settings, currentCoords?.latDeg ?? null, coords.latDeg);
    setSettings((current) => ({ ...current, water: 0, ...nextSolar }));
    if (camera.altitude >= 28 || !earthDem) {
      updateCamera({ ...camera, x: 0, z: 0, lat: coords.latDeg, lon: coords.lonDeg });
      return;
    }
    const target = sampleEarthLocation(earthDem, coords.latDeg, coords.lonDeg);
    updateCamera(frameEarthTarget(target, camera.fov));
  }

  return (
    <main className={`app${hidden ? " ui-hidden" : ""}`} data-refined={mainRefined}>
      <canvas ref={canvasRef} className="viewport" onDoubleClick={() => hidden && setHidden(false)} />
      <canvas ref={birdsRef} className="birds" aria-hidden="true" />
      {refining !== null && (
        <div
          className="refine-status"
          role="progressbar"
          aria-label="Refining landscape"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={refinePercent}
        >
          <div className="refine-bar" style={{ transform: `scaleX(${refining})` }} />
          <span className="refine-label">Refining {refinePercent}%</span>
        </div>
      )}
      {!refinement && !error && <div className="status">Preparing the landscape…</div>}
      {error && <div className="status error">{error}</div>}
      {(panel === "export" || exporter.job) && <CropFrame aspect={exportAspect} />}

      <div className="chrome">
        <TopBar
          mode={mode}
          onMode={setMode}
          playing={playing}
          onPlay={() => setPlaying((value) => !value)}
          onResetView={resetView}
          onSave={openExport}
          onShare={() => void sharer.share()}
          onFullscreen={toggleFullscreen}
          onHide={() => setHidden(true)}
          gallery={{
            open: panel === "gallery",
            thumbnails: thumbnails.gallery,
            savedView: savedView.saved,
            saving: savedView.saving,
            onToggle: () => togglePanel("gallery"),
            onSelect: applyGalleryItem,
            onSelectSaved: applySavedView,
            onSaveCurrent: () => void savedView.saveCurrent(),
          }}
        />

        {panel === "adjust" && (
          <AdjustPanel
            settings={settings}
            camera={camera}
            surfaceElevationKm={controller?.surfaceElevationKm ?? 0}
            onSetting={(key: AdjustableKey, value: number) => setSettings({ ...settings, [key]: value })}
            onCrowns={(crowns) => setSettings({ ...settings, crowns })}
            onCloudType={(cloudType) => setSettings({ ...settings, cloudType })}
            onCamera={updateCamera}
            onResetLook={() => setSettings({ ...defaultSettings(settings.landscape, settings.lighting), seed: settings.seed })}
            onClose={() => setPanel(null)}
          />
        )}

        <footer className="dock-area">
          {panel === "export" && (
            <ExportPanel
              resolutions={exporter.resolutions}
              resolution={exporter.resolution}
              qualities={exporter.qualityOptions}
              quality={exporter.quality}
              onResolution={exporter.setResolution}
              onQuality={exporter.setQuality}
              notice={exporter.notice}
              support={exporter.support}
              onSave={() => void exporter.save()}
              onSaveScreenView={() => void exporter.saveScreenView()}
              readout={exporter.readout}
              onClose={() => setPanel(null)}
            />
          )}
          <div className="glass dock">
            <PresetPicker
              label="Landscape"
              options={LANDSCAPE_OPTIONS}
              value={settings.landscape}
              thumbnails={thumbnails.landscapes}
              open={panel === "landscape"}
              onToggle={() => togglePanel("landscape")}
              onSelect={(id) => {
                changeLandscape(id);
                setPanel(null);
              }}
            />
            <span className="divider" />
            <PresetPicker
              label="Lighting"
              options={LIGHTING_OPTIONS}
              value={settings.lighting}
              thumbnails={thumbnails.lightings}
              open={panel === "lighting"}
              onToggle={() => togglePanel("lighting")}
              onSelect={(id) => {
                changeLighting(id);
                setPanel(null);
              }}
            />
            <span className="divider" />
            <div className="seed-group">
              <div className="seed">
                <div className="seed-header">
                  <label className="picker-label" htmlFor={seedInputId}>
                    Seed
                  </label>
                  <CoordinateField coords={currentCoords} onChange={jumpToCoords} />
                </div>
                <input
                  id={seedInputId}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={99999}
                  value={settings.seed}
                  onFocus={(event) => event.target.select()}
                  onChange={(event) => changeSeed(Number(event.target.value) || 0)}
                />
              </div>
              <button type="button" className="icon-button" title="Random Earth location (N)" aria-label="New Earth location" onClick={() => changeSeed(randomSeed())}>
                <DiceIcon />
              </button>
            </div>
            <span className="divider" />
            <button type="button" className={`dock-button${panel === "adjust" ? " active" : ""}`} aria-expanded={panel === "adjust"} onClick={() => togglePanel("adjust")}>
              <SlidersIcon />
              Adjust
            </button>
          </div>
          <p className="attribution">
            Elevation: AWS Terrain Tiles (Mapzen Terrarium) · Water: Natural Earth (Public Domain) · Stars: NASA/Goddard Space Flight Center Scientific Visualization Studio; Gaia DR2: ESA/Gaia/DPAC · Look: Cloud Lab (MIT)
          </p>
        </footer>
      </div>

      {exporter.job && (
        <div className="export-overlay">
          <div className="glass export-card">
            <span>Rendering {exporter.job.label}</span>
            <div className="progress">
              <div style={{ transform: `scaleX(${exporter.job.progress})` }} />
            </div>
            <div className="export-meta">
              <span>{Math.round(exporter.job.progress * 100)}%</span>
              <button type="button" className="text-button" onClick={exporter.job.cancel}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
      {sharer.state && <ShareDialog state={sharer.state} onClose={sharer.close} />}
      {exporter.error && (
        <div className="export-overlay" onClick={exporter.clearError}>
          <div className="glass export-card error" onClick={(event) => event.stopPropagation()}>
            <p>{exporter.error}</p>
            <div className="export-meta">
              <button type="button" className="text-button" onClick={() => void exporter.saveScreenView()}>
                Save the view on screen instead
              </button>
              <button type="button" className="text-button" onClick={exporter.clearError}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
