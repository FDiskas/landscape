import { memo, useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { GALLERY } from "./app/gallery";
import { useBirds } from "./app/useBirds";
import { useSavedView } from "./app/useSavedView";
import { useShare } from "./app/useShare";
import { useThumbnails, type ThumbnailCategory } from "./app/useThumbnails";
import { useViewport, type RefinementStore } from "./app/useViewport";
import { useWallpaperExport } from "./app/useWallpaperExport";
import { readViewState, type ViewState } from "./app/urlState";
import { useViewHistory } from "./app/useViewHistory";
import type { InteractionMode } from "./app/viewport";
import { defaultCamera, frameEarthTarget, landscapeCamera, type CameraState } from "./engine/camera";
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
const ORBITAL_ALTITUDE_KM = 28;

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

/** Isolated progress indicator so 24 refinement samples never re-render the main App tree. */
const RefineStatus = memo(function RefineStatus({ store, error }: { readonly store: RefinementStore; readonly error: string | null }) {
  const refinement = useSyncExternalStore(store.subscribe, store.getSnapshot);
  const refining =
    refinement && refinement.total > 1 && refinement.samples < refinement.total ? refinement.samples / refinement.total : null;
  const refinePercent = refining !== null ? Math.round(refining * 100) : 0;
  return (
    <>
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
    </>
  );
});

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
  const onSunDrag = useCallback((angles: { readonly bearing: number; readonly elevation: number }) => {
    setSettings((current) => ({ ...current, ...angles }));
  }, []);
  const { controller, earthDem, error, refinementStore, mainRefined } = useViewport(canvasRef, initial, {
    onSunDrag,
    onCameraChange: setCamera,
  });
  const thumbnailCategory: ThumbnailCategory =
    panel === "gallery" || panel === "landscape" || panel === "lighting" ? panel : null;
  const thumbnails = useThumbnails(controller, {
    mainRefined,
    category: thumbnailCategory,
    activeLandscape: settings.landscape,
    activeLighting: settings.lighting,
  });
  const savedView = useSavedView(controller, { settings, camera });
  const drawBirds = useBirds(controller, birdsRef, playing);
  const exporter = useWallpaperExport(controller, { settings, camera, decorate: drawBirds });
  const sharer = useShare(controller, { settings, camera, decorate: drawBirds });

  useEffect(() => controller?.setSettings(settings), [controller, settings]);
  useEffect(() => controller?.setMode(mode), [controller, mode]);
  useEffect(() => controller?.setPlaying(playing), [controller, playing]);

  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const cameraRef = useRef(camera);
  cameraRef.current = camera;

  const currentCoords = useMemo<EarthCoords | null>(() => {
    if (camera.lat !== undefined && camera.lon !== undefined) {
      return { latDeg: camera.lat, lonDeg: camera.lon };
    }
    return earthDem ? seedToEarthLocation(earthDem, settings.seed) : null;
  }, [camera.lat, camera.lon, earthDem, settings.seed]);
  const currentCoordsRef = useRef(currentCoords);
  currentCoordsRef.current = currentCoords;

  const updateCamera = useCallback(
    (next: CameraState): void => {
      controller?.setCamera(next);
      setCamera(controller?.camera ?? next);
    },
    [controller],
  );

  /** Applies a complete view atomically: landscape, lighting, every adjustment, seed, coordinates, and camera. */
  const applyView = useCallback(
    (view: ViewState): void => {
      const nextCamera = controller ? controller.setView(view.settings, view.camera) : view.camera;
      setSettings(view.settings);
      setCamera(nextCamera);
    },
    [controller],
  );

  useViewHistory({ settings, camera }, applyView);

  const changeSeed = useCallback(
    (seed: number): void => {
      const currentSettings = settingsRef.current;
      const currentCamera = cameraRef.current;
      const location = earthDem ? seedToEarthLocation(earthDem, seed) : null;
      if (location) {
        const nextSolar = adaptSolarForLocation(currentSettings, currentCoordsRef.current?.latDeg ?? null, location.latDeg);
        applyView({
          settings: { ...currentSettings, seed, water: 0, ...nextSolar },
          camera: frameEarthTarget(location, currentCamera.fov),
        });
        return;
      }
      const framing = defaultCamera(currentSettings.landscape, seed);
      applyView({
        settings: { ...currentSettings, seed, water: 0 },
        camera: { ...currentCamera, x: framing.x, z: framing.z, yaw: framing.yaw },
      });
    },
    [applyView, earthDem],
  );

  const changeLandscape = useCallback(
    (landscape: SceneSettings["landscape"]): void => {
      const nextSettings = withLandscape(settingsRef.current, landscape);
      const nextCamera = landscapeCamera(landscape, nextSettings.seed);
      applyView({ settings: nextSettings, camera: nextCamera });
    },
    [applyView],
  );

  const changeLighting = useCallback(
    (id: SceneSettings["lighting"]): void => {
      const next = withLighting(settingsRef.current, id);
      const rig = LIGHTING[id];
      const coords = currentCoordsRef.current;
      const solar = coords && rig.stars < 1 ? solarAnglesForLocation(coords.latDeg, rig) : null;
      const resolved = solar ? { ...next, ...solar } : next;
      controller?.setSettings(resolved);
      setSettings(resolved);
    },
    [controller],
  );

  const applyGalleryItem = useCallback(
    (id: string): void => {
      const item = GALLERY.find((candidate) => candidate.id === id);
      if (!item) return;
      applyView(item.view);
      setPanel(null);
    },
    [applyView],
  );

  const savedViewRef = useRef(savedView);
  savedViewRef.current = savedView;

  const applySavedView = useCallback((): void => {
    const entry = savedViewRef.current.saved;
    if (!entry) return;
    applyView(entry.view);
    setPanel(null);
  }, [applyView]);

  const exporterRef = useRef(exporter);
  exporterRef.current = exporter;

  const openExport = useCallback((): void => {
    setHidden(false);
    setPanel("export");
    exporterRef.current.checkSupport();
  }, []);

  const togglePanel = useCallback((next: Exclude<Panel, null>) => {
    setPanel((current) => (current === next ? null : next));
  }, []);

  const toggleGallery = useCallback(() => togglePanel("gallery"), [togglePanel]);
  const toggleLandscape = useCallback(() => togglePanel("landscape"), [togglePanel]);
  const toggleLighting = useCallback(() => togglePanel("lighting"), [togglePanel]);
  const toggleAdjust = useCallback(() => togglePanel("adjust"), [togglePanel]);
  const closePanel = useCallback(() => setPanel(null), []);
  const togglePlaying = useCallback(() => setPlaying((value) => !value), []);
  const hideUi = useCallback(() => setHidden(true), []);

  const sharerRef = useRef(sharer);
  sharerRef.current = sharer;
  const triggerShare = useCallback(() => void sharerRef.current.share(), []);
  const saveCurrentToGallery = useCallback(() => void savedViewRef.current.saveCurrent(), []);

  const selectLandscape = useCallback(
    (id: SceneSettings["landscape"]) => {
      changeLandscape(id);
      setPanel(null);
    },
    [changeLandscape],
  );

  const selectLighting = useCallback(
    (id: SceneSettings["lighting"]) => {
      changeLighting(id);
      setPanel(null);
    },
    [changeLighting],
  );

  const handleSetting = useCallback((key: AdjustableKey, value: number) => {
    setSettings((current) => ({ ...current, [key]: value }));
  }, []);

  const handleCrowns = useCallback((crowns: SceneSettings["crowns"]) => {
    setSettings((current) => ({ ...current, crowns }));
  }, []);

  const handleCloudType = useCallback((cloudType: SceneSettings["cloudType"]) => {
    setSettings((current) => ({ ...current, cloudType }));
  }, []);

  const handleResetLook = useCallback(() => {
    setSettings((current) => ({ ...defaultSettings(current.landscape, current.lighting), seed: current.seed }));
  }, []);

  const resetView = useCallback((): void => {
    const currentCamera = cameraRef.current;
    const currentSettings = settingsRef.current;
    const currentLat = currentCamera.lat;
    const currentLon = currentCamera.lon;
    if (earthDem && currentLat !== undefined && currentLon !== undefined) {
      updateCamera(frameEarthTarget(sampleEarthLocation(earthDem, currentLat, currentLon), currentCamera.fov));
      return;
    }
    const framing = defaultCamera(currentSettings.landscape, currentSettings.seed);
    updateCamera({ ...framing, lat: currentLat, lon: currentLon });
  }, [earthDem, updateCamera]);

  const shortcuts: Record<string, () => void> = {
    KeyN: () => changeSeed(randomSeed()),
    Space: togglePlaying,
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
  const exportAspect = exporter.resolution.width / exporter.resolution.height;

  const jumpToCoords = useCallback(
    (coords: EarthCoords): void => {
      const currentSettings = settingsRef.current;
      const currentCamera = cameraRef.current;
      const nextSolar = adaptSolarForLocation(currentSettings, currentCoordsRef.current?.latDeg ?? null, coords.latDeg);
      const nextSettings: SceneSettings = { ...currentSettings, water: 0, ...nextSolar };
      const nextCamera =
        currentCamera.altitude >= ORBITAL_ALTITUDE_KM || !earthDem
          ? { ...currentCamera, x: 0, z: 0, lat: coords.latDeg, lon: coords.lonDeg }
          : frameEarthTarget(sampleEarthLocation(earthDem, coords.latDeg, coords.lonDeg), currentCamera.fov);
      applyView({ settings: nextSettings, camera: nextCamera });
    },
    [applyView, earthDem],
  );

  const galleryProps = useMemo(
    () => ({
      open: panel === "gallery",
      thumbnails: thumbnails.gallery,
      savedView: savedView.saved,
      saving: savedView.saving,
      onToggle: toggleGallery,
      onSelect: applyGalleryItem,
      onSelectSaved: applySavedView,
      onSaveCurrent: saveCurrentToGallery,
    }),
    [panel, thumbnails.gallery, savedView.saved, savedView.saving, toggleGallery, applyGalleryItem, applySavedView, saveCurrentToGallery],
  );

  return (
    <main className={`app${hidden ? " ui-hidden" : ""}`} data-refined={mainRefined}>
      <canvas ref={canvasRef} className="viewport" onDoubleClick={() => hidden && setHidden(false)} />
      <canvas ref={birdsRef} className="birds" aria-hidden="true" />
      <RefineStatus store={refinementStore} error={error} />
      {error && <div className="status error">{error}</div>}
      {(panel === "export" || exporter.job) && <CropFrame aspect={exportAspect} />}

      <div className="chrome">
        <TopBar
          mode={mode}
          onMode={setMode}
          playing={playing}
          onPlay={togglePlaying}
          onResetView={resetView}
          onSave={openExport}
          onShare={triggerShare}
          onFullscreen={toggleFullscreen}
          onHide={hideUi}
          gallery={galleryProps}
        />

        {panel === "adjust" && (
          <AdjustPanel
            settings={settings}
            camera={camera}
            surfaceElevationKm={controller?.surfaceElevationKm ?? 0}
            onSetting={handleSetting}
            onCrowns={handleCrowns}
            onCloudType={handleCloudType}
            onCamera={updateCamera}
            onResetLook={handleResetLook}
            onClose={closePanel}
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
              onClose={closePanel}
            />
          )}
          <div className="glass dock">
            <PresetPicker
              label="Landscape"
              options={LANDSCAPE_OPTIONS}
              value={settings.landscape}
              thumbnails={thumbnails.landscapes}
              open={panel === "landscape"}
              onToggle={toggleLandscape}
              onSelect={selectLandscape}
            />
            <span className="divider" />
            <PresetPicker
              label="Lighting"
              options={LIGHTING_OPTIONS}
              value={settings.lighting}
              thumbnails={thumbnails.lightings}
              open={panel === "lighting"}
              onToggle={toggleLighting}
              onSelect={selectLighting}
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
            <button type="button" className={`dock-button${panel === "adjust" ? " active" : ""}`} aria-expanded={panel === "adjust"} onClick={toggleAdjust}>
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
