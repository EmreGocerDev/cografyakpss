import { useState, useCallback } from "react";
import { useActiveLayers } from "./hooks/useActiveLayers";
import { useAuth } from "./hooks/useAuth";
import MapView from "./components/MapView";
import LayerPanel from "./components/LayerPanel";
import DrawingLayer from "./components/DrawingLayer";
import MapTypeSwitcher from "./components/MapTypeSwitcher";
import DrawToolbar, { type DrawTool } from "./components/DrawToolbar";
import CityLabelsLayer from "./components/CityLabelsLayer";
import QuizMode from "./components/QuizMode";
import AuthScreen from "./components/AuthScreen";
import type { MapType } from "./types/geography";
import type { MapFeature } from "./lib/supabase";

export default function App() {
  const { session, loading, signIn, signUp, signOut } = useAuth();
  const { activeLayers, toggleLayer } = useActiveLayers();
  const [mapType, setMapType] = useState<MapType>("political");
  const [silentMode, setSilentMode] = useState(false);
  const [quizActive, setQuizActive] = useState(false);
  const [cityLabelsVisible, setCityLabelsVisible] = useState(true);
  const [desktopPanelOpen, setDesktopPanelOpen] = useState(true);
  const [mobilePanelOpen, setMobilePanelOpen] = useState(false);

  // Drawing state
  const [drawTool, setDrawTool] = useState<DrawTool>("none");
  const [drawLayerId, setDrawLayerId] = useState<string>("border-gates");
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawPointCount, setDrawPointCount] = useState(0);
  const [refreshTrigger] = useState(0);

  // Quiz state
  const [quizAnswer, setQuizAnswer] = useState<{ target: MapFeature; lat: number; lng: number } | null>(null);

  const handleQuizClick = useCallback((_lat: number, _lng: number) => {
    window.dispatchEvent(
      new CustomEvent("quiz-map-click", { detail: { lat: _lat, lng: _lng } }),
    );
  }, []);

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-slate-900">
        <p className="text-white text-sm">Yükleniyor...</p>
      </div>
    );
  }

  if (!session) {
    return <AuthScreen onSignIn={signIn} onSignUp={signUp} />;
  }

  const handleDrawStart = () => setIsDrawing(true);
  const handleDrawEnd = () => {
    setIsDrawing(false);
    setDrawPointCount(0);
  };
  const handlePointAdded = (count: number) => setDrawPointCount(count);

  const handleFinishDrawing = () => {
    window.dispatchEvent(new CustomEvent("finish-drawing"));
    handleDrawEnd();
  };

  const handleCancelDrawing = () => {
    window.dispatchEvent(new CustomEvent("cancel-drawing"));
    handleDrawEnd();
  };

  const handleUndoDrawing = () => {
    window.dispatchEvent(new CustomEvent("undo-drawing"));
  };

  const handleQuizStart = () => {
    setQuizActive((prev) => {
      const next = !prev;
      setSilentMode(next);
      if (!next) setQuizAnswer(null);
      return next;
    });
  };

  const closeMobilePanel = () => setMobilePanelOpen(false);
  const toggleDesktopPanel = () => setDesktopPanelOpen((prev) => !prev);

  return (
    <div className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-slate-50 md:flex-row">
      {/* Mobile header */}
      <div className="absolute top-3 left-3 right-3 z-[680] flex items-center justify-between gap-2 md:hidden">
        <button
          onClick={() => setMobilePanelOpen(true)}
          className="inline-flex items-center justify-center rounded-xl bg-slate-900 text-white px-3 py-2 text-xs font-semibold shadow-lg"
        >
          Menü
        </button>
        <div className="rounded-xl bg-white/95 backdrop-blur-sm border border-slate-200 px-3 py-2 shadow-lg">
          <p className="text-[10px] font-bold text-slate-700 uppercase tracking-wide">Vulpax Haritalar</p>
        </div>
      </div>

      {/* Backdrop */}
      {mobilePanelOpen && (
        <button
          type="button"
          aria-label="Menüyü kapat"
          onClick={closeMobilePanel}
          className="fixed inset-0 z-[690] bg-slate-900/40 backdrop-blur-[1px] md:hidden"
        />
      )}

      {/* Left Panel */}
      <aside
        className={`fixed inset-y-0 left-0 z-[700] w-80 max-w-[86vw] transform border-r border-slate-200 bg-white shadow-2xl transition-transform duration-300 md:static md:z-auto md:shrink-0 md:max-w-none md:overflow-hidden md:shadow-none md:transition-[width] md:duration-300 ${
          mobilePanelOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        } ${desktopPanelOpen ? "md:w-80" : "md:w-0 md:border-r-0"}`}
      >
        <LayerPanel
          activeLayers={activeLayers}
          onToggleLayer={toggleLayer}
          silentMode={silentMode}
          onToggleSilentMode={() => setSilentMode(!silentMode)}
          onQuizStart={handleQuizStart}
          quizActive={quizActive}
          cityLabelsVisible={cityLabelsVisible}
          onToggleCityLabels={() => setCityLabelsVisible(!cityLabelsVisible)}
          drawLayerId={drawLayerId}
          onDrawLayerChange={setDrawLayerId}
          userEmail={session.user.email || null}
          onSignOut={signOut}
          onCloseMobilePanel={closeMobilePanel}
        />
      </aside>

      {/* Map */}
      <div className="relative min-h-0 flex-1 overflow-hidden md:min-w-0">
        <button
          onClick={toggleDesktopPanel}
          className="absolute left-3 top-3 z-[660] hidden rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white shadow-lg md:inline-flex"
        >
          {desktopPanelOpen ? "Yan Paneli Kapat" : "Yan Paneli Aç"}
        </button>

        <MapView mapType={mapType}>
          <CityLabelsLayer visible={cityLabelsVisible} />
          <DrawingLayer
            activeLayers={activeLayers as Set<string>}
            drawTool={quizActive ? "none" : drawTool}
            selectedLayerId={drawLayerId}
            silentMode={silentMode}
            refreshTrigger={refreshTrigger}
            onDrawStart={handleDrawStart}
            onDrawEnd={handleDrawEnd}
            onPointAdded={handlePointAdded}
            onMarkerClick={() => {}}
            refreshKey={refreshTrigger}
            quizMode={quizActive}
            onQuizClick={handleQuizClick}
          />
        </MapView>

        {/* Map Type Switcher */}
        <MapTypeSwitcher mapType={mapType} onMapTypeChange={setMapType} />

        {/* Draw Toolbar */}
        {!quizActive && (
          <DrawToolbar
            activeTool={drawTool}
            onToolChange={setDrawTool}
            isDrawing={isDrawing}
            drawPointCount={drawPointCount}
            onFinish={handleFinishDrawing}
            onCancel={handleCancelDrawing}
            onUndo={handleUndoDrawing}
          />
        )}

        {/* Drawing mode indicator */}
        {drawTool !== "none" && drawTool !== "select" && !quizActive && (
          <div className="absolute top-20 left-1/2 -translate-x-1/2 z-[400] bg-slate-900/90 text-white px-3 py-1.5 rounded-lg text-xs font-medium">
            {drawTool === "marker" && "Haritada bir noktaya tıklayın (Marker)"}
            {drawTool === "polygon" && "Bölge için noktaları tıklayın, sonra Bitir'e basın"}
            {drawTool === "polyline" && "Hat için noktaları tıklayın, sonra Bitir'e basın"}
          </div>
        )}

        {drawTool === "select" && !quizActive && (
          <div className="absolute top-20 left-1/2 -translate-x-1/2 z-[400] bg-slate-900/90 text-white px-3 py-1.5 rounded-lg text-xs font-medium">
            Seçim modu aktif: çizim kapalı, öğeleri sadece inceleyebilirsiniz.
          </div>
        )}

        {/* Quiz Mode Overlay */}
        {quizActive && (
          <QuizMode
            activeLayers={activeLayers as Set<string>}
            pendingAnswer={quizAnswer}
            onClearAnswer={() => setQuizAnswer(null)}
            onClose={() => {
              setQuizActive(false);
              setSilentMode(false);
              setQuizAnswer(null);
            }}
          />
        )}

        {/* Help text */}
        <div className="absolute bottom-4 left-4 z-[400] bg-white/95 backdrop-blur-sm rounded-lg shadow-lg border border-slate-200 p-3 max-w-xs">
          <p className="text-[10px] font-bold text-slate-700 uppercase tracking-wide mb-1">
            Nasıl Kullanılır?
          </p>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Soldan katmanları aç. Üstteki araçlarla marker, bölge veya hat çiz.
            Çizim katmanını soldan seç. Soru-Cevap moduyla bilini test et.
          </p>
        </div>
      </div>
    </div>
  );
}
