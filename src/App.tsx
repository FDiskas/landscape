import { lazy, memo, Suspense, useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { GALLERY, galleryCamera } from "./app/gallery";
import { isShortcutBlocked } from "./app/inputGuards";
import { posterUrl } from "./app/posters";
import { presetPreviewUrl } from "./app/previewKey";
import { useBirds } from "./app/useBirds";
import { isPrerenderPage, usePrerenderHook } from "./app/usePrerenderHook";
import { useSavedView } from "./app/useSavedView";
import { useScenePoster } from "./app/useScenePoster";
import { useShare } from "./app/useShare";
import { useStoredVr } from "./app/useStoredVr";
import { useThumbnails, type ThumbnailCategory } from "./app/useThumbnails";
import { useViewport, type RefinementStore } from "./app/useViewport";
import { useVr } from "./app/useVr";
import { useWallpaperExport } from "./app/useWallpaperExport";
import { readViewState, type ViewState } from "./app/urlState";
import { useViewHistory } from "./app/useViewHistory";
import { vrSceneUrl } from "./app/vrScenes";
import type { InteractionMode } from "./app/viewport";
import { defaultCamera, frameEarthTarget, landscapeCamera, type CameraState } from "./engine/camera";
import { isHeadsetBrowser } from "./engine/capabilities";
import { LANDSCAPES, LANDSCAPE_IDS, LIGHTING, LIGHTING_IDS, type LandscapeId, type LightingId } from "./engine/catalog";
import { clampCloudLayer, type CloudGenusId, type CloudLayerState, type CloudMode } from "./engine/cloudLayers";
import { adaptSolarForLocation, solarAnglesForLocation } from "./engine/earthBiome";
import { sampleEarthLocation, seedToEarthLocation, type EarthCoords } from "./engine/earthDem";
import { describeRendererInfo, type PreviewTierChoice } from "./engine/qualityTier";
import { avoidsWebGl, type BackendChoice } from "./engine/rendererChoice";
import {
  DEFAULT_EARTH_LOCATION,
  defaultSettings,
  randomSeed,
  resolveScene,
  withLandscape,
  withLighting,
  type AdjustableKey,
  type SceneSettings,
} from "./engine/settings";
import { seasonDeclination } from "./engine/waterModel";
import type { WaterChange } from "./ui/WaterEditor";
import { CoordinateField } from "./ui/CoordinateField";
import { ExportStatus } from "./ui/ExportStatus";
import { DiceIcon, SlidersIcon } from "./ui/icons";
import { LiveStartCard } from "./ui/LiveStartCard";
import { Notice } from "./ui/Notice";
import { PresetPicker } from "./ui/PresetPicker";
import { ScenePoster } from "./ui/ScenePoster";
import { StartUpStatus } from "./ui/StartUpStatus";
import { TopBar } from "./ui/TopBar";
import "./index.css";

const AdjustPanel = lazy(() => import("./ui/AdjustPanel").then((m) => ({ default: m.AdjustPanel })));
const ExportPanel = lazy(() => import("./ui/ExportPanel").then((m) => ({ default: m.ExportPanel })));
const ShareDialog = lazy(() => import("./ui/ShareDialog").then((m) => ({ default: m.ShareDialog })));

type Panel = "landscape" | "lighting" | "adjust" | "export" | "gallery" | "quality" | null;

const LANDSCAPE_OPTIONS = LANDSCAPE_IDS.map((id) => ({ id, name: LANDSCAPES[id].name, caption: LANDSCAPES[id].caption }));
const LIGHTING_OPTIONS = LIGHTING_IDS.map((id) => ({ id, name: LIGHTING[id].name }));
const ORBITAL_ALTITUDE_KM = 28;
/** Panels to pick one thing from. A tap on the landscape closes them; the others stay, to frame the view with them. */
const MENU_PANELS: ReadonlySet<Panel> = new Set<Panel>(["landscape", "lighting", "gallery", "quality"]);
const SAVED_NOTICE_MS = 8000;
const HIDDEN_HINT_MS = 4000;

/** A shared link or a reload keeps its view; a first visit opens the first gallery item. */
function readOpeningView(hash: string): ViewState {
  const [firstGalleryItem] = GALLERY;
  const hasSavedView = hash.length > 1;
  return hasSavedView || !firstGalleryItem ? readViewState(hash) : firstGalleryItem.view;
}

function toggleFullscreen(): void {
  if (document.fullscreenElement) void document.exitFullscreen();
  else void document.documentElement.requestFullscreen();
}

/** Crop guide: the largest rectangle of the export aspect that fits the view. */
function CropFrame({ aspect }: { aspect: number }) {
  return <div className="crop-frame" style={{ aspectRatio: aspect, width: `min(100%, ${aspect * 100}dvh)` }} />;
}

/** Isolated progress indicator so refinement samples never re-render the main App tree. */
const RefineStatus = memo(function RefineStatus({ store }: { readonly store: RefinementStore }) {
  const refinement = useSyncExternalStore(store.subscribe, store.getSnapshot);
  const refining =
    refinement && refinement.total > 1 && refinement.samples < refinement.total ? refinement.samples / refinement.total : null;
  const refinePercent = refining !== null ? Math.round(refining * 100) : 0;
  if (refining === null) return null;
  return (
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
  );
});

export function App() {
  const initial = useMemo(() => readOpeningView(location.hash), []);
  const [settings, setSettings] = useState<SceneSettings>(initial.settings);
  const [camera, setCamera] = useState<CameraState>(initial.camera);
  const [mode, setMode] = useState<InteractionMode>("look");
  const [panel, setPanel] = useState<Panel>(null);
  const [hidden, setHidden] = useState(false);
  const [hasHiddenHint, setHasHiddenHint] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [dismissedNotice, setDismissedNotice] = useState<string | null>(null);
  const [isLive, setIsLive] = useState(() => !isHeadsetBrowser() || isPrerenderPage());
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const birdsRef = useRef<HTMLCanvasElement>(null);
  const onWeatherPlaced = useCallback(({ clouds, cloudStorminess, cloudMode, cloudHeight, cloudLayers, weatherPlaces }: SceneSettings) => {
    setSettings((current) => ({ ...current, clouds, cloudStorminess, cloudMode, cloudHeight, cloudLayers, weatherPlaces }));
  }, []);
  const onSunDrag = useCallback((angles: { readonly bearing: number; readonly elevation: number }) => {
    setSettings((current) => ({ ...current, ...angles }));
  }, []);
  const {
    controller,
    earthDem,
    error,
    fatalWebGlError,
    canvasKey,
    backendChoice,
    setBackendChoice,
    splitsTrace,
    hasSplitTraceFailed,
    setSplitsTrace,
    quality,
    setPreviewTier,
    refinementStore,
    mainRefined,
    baking,
    isFlying,
    startUp,
  } = useViewport({ canvasRef, view: { settings, camera }, isWanted: isLive }, {
    onSunDrag,
    onCameraChange: setCamera,
    onWeatherPlaced,
  });

  const currentEarthLocation = useMemo(() => {
    if (!earthDem) return DEFAULT_EARTH_LOCATION;
    if (camera.lat !== undefined && camera.lon !== undefined) {
      return sampleEarthLocation(earthDem, camera.lat, camera.lon);
    }
    return seedToEarthLocation(earthDem, settings.seed);
  }, [camera.lat, camera.lon, earthDem, settings.seed]);

  const currentCoords = useMemo<EarthCoords | null>(() => {
    if (camera.lat !== undefined && camera.lon !== undefined) {
      return { latDeg: camera.lat, lonDeg: camera.lon };
    }
    return earthDem ? { latDeg: currentEarthLocation.latDeg, lonDeg: currentEarthLocation.lonDeg } : null;
  }, [camera.lat, camera.lon, earthDem, currentEarthLocation.latDeg, currentEarthLocation.lonDeg]);

  const thumbnailCategory: ThumbnailCategory =
    panel === "gallery" || panel === "landscape" || panel === "lighting" ? panel : null;
  const thumbnails = useThumbnails(controller, {
    mainRefined,
    category: thumbnailCategory,
    settings,
    camera,
    latDeg: currentCoords?.latDeg ?? null,
  });
  const savedView = useSavedView(controller);
  const drawBirds = useBirds(controller, birdsRef);
  const closePanel = useCallback(() => setPanel(null), []);
  const exporter = useWallpaperExport(controller, { decorate: drawBirds, overlay: birdsRef, onSaved: closePanel });
  const sharer = useShare(controller, { decorate: drawBirds });

  useEffect(() => controller?.setSettings(settings), [controller, settings]);
  useEffect(() => controller?.setMode(mode), [controller, mode]);
  useEffect(() => controller?.setPlaying(playing), [controller, playing]);

  usePrerenderHook(controller);

  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const cameraRef = useRef(camera);
  const initialHome = useMemo(() => galleryCamera(initial), [initial]);
  const homeCamera = useRef(initialHome);
  cameraRef.current = camera;

  const currentCoordsRef = useRef(currentCoords);
  currentCoordsRef.current = currentCoords;
  const currentEarthRef = useRef(currentEarthLocation);
  currentEarthRef.current = currentEarthLocation;

  const liveScene = useMemo(
    () => resolveScene(settings, currentEarthLocation),
    [settings, currentEarthLocation],
  );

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
      homeCamera.current = galleryCamera(view);
      const nextCamera = controller ? controller.setView(view.settings, view.camera) : view.camera;
      setPlaying(false);
      setSettings(view.settings);
      setCamera(nextCamera);
    },
    [controller],
  );

  /** Flies to a view where the device can, and shows it at once where it cannot. */
  const travelTo = useCallback(
    (view: ViewState): void => {
      if (!controller?.flyTo(view)) {
        applyView(view);
        return;
      }
      homeCamera.current = galleryCamera(view);
      setPlaying(false);
      setSettings(view.settings);
    },
    [applyView, controller],
  );

  const skipFlight = useCallback((): void => {
    if (controller) setCamera(controller.land());
  }, [controller]);

  useViewHistory({ settings, camera }, applyView);

  const changeSeed = useCallback(
    (seed: number): void => {
      const currentSettings = settingsRef.current;
      const currentCamera = cameraRef.current;
      const location = earthDem ? seedToEarthLocation(earthDem, seed) : null;
      if (location) {
        const nextSolar = adaptSolarForLocation(
          currentSettings,
          currentCoordsRef.current?.latDeg ?? null,
          location.latDeg,
          seasonDeclination(currentSettings.season, location.latDeg),
        );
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
      const solar = coords && rig.stars < 1 ? solarAnglesForLocation(coords.latDeg, rig, seasonDeclination(next.season, coords.latDeg)) : null;
      const resolved = solar ? { ...next, ...solar } : next;
      controller?.setSettings(resolved);
      setSettings(resolved);
    },
    [controller],
  );

  const openGalleryItem = useCallback((id: string, open: (view: ViewState) => void): void => {
    const item = GALLERY.find((candidate) => candidate.id === id);
    if (!item) return;
    open(item.view);
    setPanel(null);
  }, []);
  const travelToGalleryItem = useCallback((id: string) => openGalleryItem(id, travelTo), [openGalleryItem, travelTo]);
  const applyGalleryItem = useCallback((id: string) => openGalleryItem(id, applyView), [openGalleryItem, applyView]);

  const savedViewRef = useRef(savedView);
  savedViewRef.current = savedView;

  const applySavedView = useCallback((): void => {
    const entry = savedViewRef.current.saved;
    if (!entry) return;
    travelTo(entry.view);
    setPanel(null);
  }, [travelTo]);

  const exporterRef = useRef(exporter);
  exporterRef.current = exporter;

  const openExport = useCallback((): void => {
    if (!isLive) return;
    setHidden(false);
    setPanel("export");
    exporterRef.current.checkSupport();
  }, [isLive]);

  const togglePanel = useCallback((next: Exclude<Panel, null>) => {
    setPanel((current) => (current === next ? null : next));
  }, []);

  const toggleGallery = useCallback(() => togglePanel("gallery"), [togglePanel]);
  const toggleQuality = useCallback(() => togglePanel("quality"), [togglePanel]);
  const toggleLandscape = useCallback(() => togglePanel("landscape"), [togglePanel]);
  const toggleLighting = useCallback(() => togglePanel("lighting"), [togglePanel]);
  const toggleAdjust = useCallback(() => togglePanel("adjust"), [togglePanel]);
  const closeMenu = useCallback(() => setPanel((current) => (MENU_PANELS.has(current) ? null : current)), []);
  const selectPreviewTier = useCallback(
    (choice: PreviewTierChoice) => {
      setDismissedNotice(null);
      setPreviewTier(choice);
      setPanel(null);
    },
    [setPreviewTier],
  );

  const pause = useCallback(() => {
    if (isFlying) skipFlight();
    if (!playing || !controller) return;
    const time = controller.snapshot().settings.time;
    controller.setPlaying(false);
    setPlaying(false);
    setSettings((current) => ({ ...current, time }));
  }, [controller, playing, isFlying, skipFlight]);
  const startLive = useCallback(() => setIsLive(true), []);
  const view = useMemo<ViewState>(() => ({ settings, camera }), [settings, camera]);
  const vr = useVr(controller, { view, problem: error, pause, startLive, onSceneChosen: applyGalleryItem });
  const selectBackend = useCallback(
    (choice: BackendChoice) => {
      pause();
      setBackendChoice(choice);
    },
    [pause, setBackendChoice],
  );
  const selectSplitTrace = useCallback(
    (choice: boolean) => {
      pause();
      setSplitsTrace(choice);
    },
    [pause, setSplitsTrace],
  );
  const togglePlaying = useCallback(() => (playing || isFlying ? pause() : setPlaying(isLive)), [playing, isFlying, pause, isLive]);
  const playback = isFlying ? "flying" : playing ? "playing" : "paused";
  const changeWater = useCallback((change: WaterChange) => {
    setSettings((current) => {
      if (!("layer" in change)) return { ...current, ...change };
      const model = current.waterModel ?? resolveScene(current, currentEarthRef.current).waterModel;
      const { layer, type } = change;
      return { ...current, waterModel: { ...model, [layer]: { ...model[layer], type } } };
    });
  }, []);
  const hideUi = useCallback(() => {
    setHidden(true);
    setHasHiddenHint(true);
  }, []);
  const dismissHiddenHint = useCallback(() => setHasHiddenHint(false), []);

  const sharerRef = useRef(sharer);
  sharerRef.current = sharer;
  const triggerShare = useCallback(() => void sharerRef.current.share(), []);
  const saveCurrentToGallery = useCallback(() => {
    pause();
    void savedViewRef.current.saveCurrent();
  }, [pause]);

  const selectLandscape = useCallback(
    (id: LandscapeId) => {
      changeLandscape(id);
      setPanel(null);
    },
    [changeLandscape],
  );

  const selectLighting = useCallback(
    (id: LightingId) => {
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

  const handleCloudMode = useCallback((nextMode: CloudMode) => {
    setSettings((current) => {
      if (current.cloudMode === nextMode) return current;
      if (nextMode === "manual") {
        const derived = resolveScene(current, currentEarthRef.current).derivedCloudLayers;
        return { ...current, cloudMode: "manual", cloudLayers: derived };
      }
      return { ...current, cloudMode: "auto" };
    });
  }, []);

  const handleCloudLayerChange = useCallback((id: CloudGenusId, patch: Partial<CloudLayerState>) => {
    setSettings((current) => {
      const layer = clampCloudLayer(id, { ...current.cloudLayers[id], ...patch });
      return { ...current, cloudLayers: { ...current.cloudLayers, [id]: layer } };
    });
  }, []);

  const handleResetLook = useCallback(() => {
    setSettings((current) => ({ ...defaultSettings(current.landscape, current.lighting), seed: current.seed }));
  }, []);

  const resetView = useCallback((): void => {
    if (isFlying) {
      skipFlight();
      return;
    }
    const currentCamera = cameraRef.current;
    const currentSettings = settingsRef.current;
    const currentLat = currentCamera.lat;
    const currentLon = currentCamera.lon;
    const home = homeCamera.current;
    if (home && home.lat === currentLat && home.lon === currentLon) {
      updateCamera(home);
      return;
    }
    if (earthDem && currentLat !== undefined && currentLon !== undefined) {
      const target = frameEarthTarget(sampleEarthLocation(earthDem, currentLat, currentLon), currentCamera.fov);
      updateCamera(controller?.scenicCamera(target) ?? target);
      return;
    }
    const framing = defaultCamera(currentSettings.landscape, currentSettings.seed);
    updateCamera({ ...framing, lat: currentLat, lon: currentLon });
  }, [controller, earthDem, updateCamera, isFlying, skipFlight]);

  const shortcuts: Record<string, () => void> = {
    KeyN: () => changeSeed(randomSeed()),
    Space: togglePlaying,
    KeyH: () => (hidden ? setHidden(false) : hideUi()),
    KeyF: toggleFullscreen,
    KeyP: openExport,
    KeyR: resetView,
    Escape: () => (panel ? setPanel(null) : setHidden(false)),
  };
  const shortcutsRef = useRef(shortcuts);
  shortcutsRef.current = shortcuts;
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (isShortcutBlocked(event.target, event.code) || event.ctrlKey || event.metaKey || event.altKey) return;
      const shortcut = shortcutsRef.current[event.code];
      if (!shortcut) return;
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
      const nextSolar = adaptSolarForLocation(
        currentSettings,
        currentCoordsRef.current?.latDeg ?? null,
        coords.latDeg,
        seasonDeclination(currentSettings.season, coords.latDeg),
      );
      const nextSettings: SceneSettings = { ...currentSettings, water: 0, ...nextSolar };
      const isOrbital = currentCamera.altitude >= ORBITAL_ALTITUDE_KM || !earthDem;
      const nextCamera = isOrbital
        ? { ...currentCamera, x: 0, z: 0, lat: coords.latDeg, lon: coords.lonDeg, weatherLat: undefined, weatherLon: undefined }
        : frameEarthTarget(sampleEarthLocation(earthDem, coords.latDeg, coords.lonDeg), currentCamera.fov);
      applyView({ settings: nextSettings, camera: nextCamera });
    },
    [applyView, earthDem],
  );

  const onGalleryImageError = useCallback((id: string) => thumbnails.onImageError("gallery", id), [thumbnails.onImageError]);
  const onLandscapeImageError = useCallback((id: LandscapeId) => thumbnails.onImageError("landscape", id), [thumbnails.onImageError]);
  const onLightingImageError = useCallback((id: LightingId) => thumbnails.onImageError("lighting", id), [thumbnails.onImageError]);
  const onLightingVisibleIds = useCallback(
    (ids: readonly LightingId[]) => thumbnails.onVisibleIdsChange("lighting", ids),
    [thumbnails.onVisibleIdsChange],
  );
  const onLandscapeVisibleIds = useCallback(
    (ids: readonly LandscapeId[]) => thumbnails.onVisibleIdsChange("landscape", ids),
    [thumbnails.onVisibleIdsChange],
  );

  const galleryProps = useMemo(
    () => ({
      open: panel === "gallery",
      thumbnails: thumbnails.gallery,
      savedView: savedView.saved,
      saving: savedView.saving,
      onToggle: toggleGallery,
      onSelect: travelToGalleryItem,
      onSelectSaved: applySavedView,
      onSaveCurrent: saveCurrentToGallery,
      onImageError: onGalleryImageError,
    }),
    [panel, thumbnails.gallery, savedView.saved, savedView.saving, toggleGallery, travelToGalleryItem, applySavedView, saveCurrentToGallery, onGalleryImageError],
  );

  const rendererInfo = useMemo(
    () => describeRendererInfo(controller?.capabilities ?? null, fatalWebGlError, backendChoice),
    [controller, fatalWebGlError, backendChoice],
  );

  const canSplitTrace = backendChoice !== "webgl2" && controller?.capabilities.backend !== "webgl2";
  const fastShaders = useMemo(
    () => ({ isOn: splitsTrace && canSplitTrace, isAvailable: canSplitTrace, hasFailed: hasSplitTraceFailed }),
    [splitsTrace, canSplitTrace, hasSplitTraceFailed],
  );
  const qualityMenuProps = useMemo(
    () => ({
      open: panel === "quality",
      quality,
      rendererInfo,
      onToggle: toggleQuality,
      onSelect: selectPreviewTier,
      backendChoice: avoidsWebGl() ? null : backendChoice,
      onSelectBackend: selectBackend,
      fastShaders,
      onSelectFastShaders: selectSplitTrace,
    }),
    [panel, quality, rendererInfo, toggleQuality, selectPreviewTier, backendChoice, selectBackend, fastShaders, selectSplitTrace],
  );

  // A headset opens finished pictures without the page's renderer, unless that one can draw for it already.
  const storedVrUrl = useMemo(() => vrSceneUrl(view), [view]);
  const usesStoredVr = vr.available && isHeadsetBrowser() && storedVrUrl !== null && !controller?.canDrawVr;
  const storedVr = useStoredVr({ urls: usesStoredVr ? [storedVrUrl] : null, view, onSceneChosen: applyGalleryItem });
  const vrMessage = storedVr.message ?? vr.message;
  const dismissVrMessage = useCallback(() => {
    storedVr.dismissMessage();
    vr.dismissMessage();
  }, [storedVr.dismissMessage, vr.dismissMessage]);
  const openVr = usesStoredVr ? storedVr.enter : vr.press;
  const enterVr = useCallback(() => {
    dismissVrMessage();
    openVr();
  }, [dismissVrMessage, openVr]);
  const vrButton = useMemo(() => ({ available: vr.available, onPress: enterVr }), [vr.available, enterVr]);

  const currentPosterUrl = useMemo(() => posterUrl(view), [view]);
  const poster = useScenePoster({ url: currentPosterUrl, isRefined: mainRefined, isPlaying: playing, isLive, refinementStore });
  const isStartingUp = isLive && !error && (!controller || startUp !== null);
  const isWaitingForView = isStartingUp && !startUp?.hasDraft;
  const isExporting = exporter.job !== null;
  const isExportPanelOpen = panel === "export" && !isExporting && !exporter.error;
  const visibleTierNotice = quality?.notice && quality.notice !== dismissedNotice ? quality.notice : null;

  return (
    <main
      className={`app${hidden || isExporting ? " ui-hidden" : ""}`}
      data-refined={mainRefined}
      data-baking={baking}
      data-tier={quality?.activeTier ?? "auto"}
      data-headset={isHeadsetBrowser()}
      data-poster={poster.isShown}
      data-panel={panel ?? undefined}
    >
      {fatalWebGlError && <img className="poster-fallback" src={currentPosterUrl ?? presetPreviewUrl(settings)} alt="Landscape still preview" />}
      <canvas
        key={canvasKey}
        ref={canvasRef}
        className="viewport"
        onPointerDown={closeMenu}
        onDoubleClick={() => hidden && setHidden(false)}
      />
      <ScenePoster {...poster} />
      <canvas ref={birdsRef} className="birds" aria-hidden="true" />
      {baking && !error && !isWaitingForView ? (
        <div className="status" role="status">
          Baking water…
        </div>
      ) : (
        <RefineStatus store={refinementStore} />
      )}
      {isStartingUp && <StartUpStatus readiness={startUp} />}
      {!isLive && <LiveStartCard hasPicture={currentPosterUrl !== null} onEnterVr={vr.available ? enterVr : null} onStart={startLive} />}
      {error && (
        <div className="status error" role="alert">
          {error}
        </div>
      )}
      {(panel === "export" || isExporting) && <CropFrame aspect={exportAspect} />}
      <div className="notices">
        {visibleTierNotice && !error && !hidden && (
          <Notice message={visibleTierNotice} onDismiss={() => setDismissedNotice(visibleTierNotice)} />
        )}
        {vrMessage && <Notice message={vrMessage} onDismiss={dismissVrMessage} />}
        {exporter.savedNotice && (
          <Notice
            message={exporter.savedNotice.message}
            onDismiss={exporter.clearSavedNotice}
            timeoutMs={exporter.savedNotice.isReduced ? undefined : SAVED_NOTICE_MS}
          />
        )}
        {hidden && hasHiddenHint && (
          <Notice message="Controls hidden. Double-tap the landscape or press H to show them." onDismiss={dismissHiddenHint} timeoutMs={HIDDEN_HINT_MS} />
        )}
      </div>

      <div className="chrome">
        <TopBar
          mode={mode}
          onMode={setMode}
          playback={playback}
          onPlay={togglePlaying}
          onResetView={resetView}
          onSave={openExport}
          onShare={triggerShare}
          onFullscreen={toggleFullscreen}
          onHide={hideUi}
          vr={vrButton}
          gallery={galleryProps}
          qualityMenu={qualityMenuProps}
        />

        <Suspense fallback={null}>
          {panel === "adjust" && (
            <AdjustPanel
              settings={settings}
              camera={camera}
              surfaceElevationKm={controller?.surfaceElevationKm ?? 0}
              waterModel={liveScene.waterModel}
              playing={playing}
              onWaterChange={changeWater}
              resolvedCloudSystem={liveScene.cloudSystem}
              onSetting={handleSetting}
              onCrowns={handleCrowns}
              onCloudMode={handleCloudMode}
              onCloudLayerChange={handleCloudLayerChange}
              onCamera={updateCamera}
              onResetLook={handleResetLook}
              onClose={closePanel}
            />
          )}
        </Suspense>

        <footer className="dock-area">
          <Suspense fallback={null}>
            {isExportPanelOpen && (
              <ExportPanel
                resolutions={exporter.resolutions}
                resolution={exporter.resolution}
                qualities={exporter.qualityOptions}
                quality={exporter.quality}
                onResolution={exporter.setResolution}
                onQuality={exporter.setQuality}
                support={exporter.support}
                onSave={() => void exporter.save()}
                onSaveScreenView={() => void exporter.saveScreenView()}
                readout={exporter.readout}
                onClose={closePanel}
              />
            )}
          </Suspense>
          <div className="glass dock">
            <PresetPicker
              label="Landscape"
              note="Resets place, terrain, water level and vegetation. Keeps manual water layers."
              options={LANDSCAPE_OPTIONS}
              value={settings.landscape}
              thumbnails={thumbnails.landscapes}
              open={panel === "landscape"}
              onToggle={toggleLandscape}
              onSelect={selectLandscape}
              onImageError={onLandscapeImageError}
              onVisibleIdsChange={onLandscapeVisibleIds}
            />
            <span className="divider" />
            <PresetPicker
              label="Lighting"
              options={LIGHTING_OPTIONS}
              value={settings.lighting}
              thumbnails={thumbnails.lightings}
              open={panel === "lighting"}
              note="Changes light and Auto sea state. Keeps the channel and manual water layers."
              onToggle={toggleLighting}
              onSelect={selectLighting}
              onImageError={onLightingImageError}
              onVisibleIdsChange={onLightingVisibleIds}
            />
            <span className="divider" />
            <div className="seed-group">
              <div className="seed">
                <label className="picker-label" htmlFor={seedInputId}>
                  Seed
                </label>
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
              <button
                type="button"
                className="icon-button"
                title="Random Earth location (N)"
                aria-label="New Earth location"
                onClick={() => changeSeed(randomSeed())}
              >
                <DiceIcon />
              </button>
            </div>
            <span className="divider" />
            <div className="coords-group">
              <span className="picker-label">Coordinates</span>
              <CoordinateField coords={currentCoords} onChange={jumpToCoords} />
            </div>
            <span className="divider" />
            <button
              type="button"
              className={`dock-button${panel === "adjust" ? " active" : ""}`}
              aria-expanded={panel === "adjust"}
              onClick={toggleAdjust}
            >
              <SlidersIcon />
              Adjust
            </button>
          </div>
          <p className="attribution">
            Elevation: AWS Terrain Tiles (Mapzen Terrarium) · Water: Natural Earth (Public Domain) · Stars: NASA/Goddard Space Flight Center Scientific Visualization Studio; Gaia DR2: ESA/Gaia/DPAC · Look: Cloud Lab (MIT)
          </p>
        </footer>
      </div>

      <ExportStatus
        job={exporter.job}
        error={exporter.error}
        onDismissError={exporter.clearError}
        onSaveScreenView={() => void exporter.saveScreenView()}
      />
      <Suspense fallback={null}>{sharer.state && <ShareDialog state={sharer.state} quest={sharer.quest} onClose={sharer.close} />}</Suspense>

    </main>
  );
}
