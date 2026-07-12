import { useEffect, useState, useCallback, useRef } from "react";
import {
  Marker,
  Popup,
  Tooltip,
  Polygon,
  Polyline,
  CircleMarker,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import { supabase, type MapFeature } from "../lib/supabase";
import { layerCategories } from "../data/layerConfig";
import type { LatLng } from "../types/geography";
import type { DrawTool } from "./DrawToolbar";

// ── Emoji Icon ──
function emojiIcon(emoji: string, color: string): L.DivIcon {
  return L.divIcon({
    html: `<div style="
      display:flex;align-items:center;justify-content:center;
      width:34px;height:34px;border-radius:50%;
      background:${color};border:2px solid white;
      box-shadow:0 2px 6px rgba(0,0,0,0.3);
      font-size:18px;line-height:1;cursor:pointer;
    ">${emoji}</div>`,
    className: "kpss-emoji-marker",
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -17],
  });
}

function getLayerColor(layerId: string): string {
  for (const cat of layerCategories) {
    const layer = cat.layers.find((l) => l.id === layerId);
    if (layer) return layer.color;
  }
  return "#64748b";
}

type Coord = { lat: number; lng: number };

type PendingFeature = {
  type: "marker" | "polygon" | "polyline";
  points: Coord[];
};

type DrawingLayerProps = {
  activeLayers: Set<string>;
  drawTool: DrawTool;
  selectedLayerId: string;
  silentMode: boolean;
  refreshTrigger: number;
  onDrawStart: () => void;
  onDrawEnd: () => void;
  onPointAdded: (count: number) => void;
  onMarkerClick: (lat: number, lng: number) => void;
  refreshKey: number;
  quizMode?: boolean;
  onQuizClick?: (lat: number, lng: number) => void;
};

export default function DrawingLayer({
  activeLayers,
  drawTool,
  selectedLayerId,
  silentMode,
  refreshTrigger,
  onDrawStart,
  onDrawEnd,
  onPointAdded,
  onMarkerClick: _onMarkerClick,
  refreshKey,
  quizMode,
  onQuizClick,
}: DrawingLayerProps) {
  const [features, setFeatures] = useState<MapFeature[]>([]);
  const [loading, setLoading] = useState(true);
  const [drawPoints, setDrawPoints] = useState<Coord[]>([]);
  const [pendingFeature, setPendingFeature] = useState<PendingFeature | null>(null);
  const [showFeatureForm, setShowFeatureForm] = useState(false);
  const [featureName, setFeatureName] = useState("");
  const [featureNote, setFeatureNote] = useState("");
  const [featureEmoji, setFeatureEmoji] = useState("📍");
  const [saving, setSaving] = useState(false);
  const drawPointsRef = useRef<Coord[]>([]);
  const handleFinishRef = useRef<() => Promise<void>>(async () => {});

  const resetFeatureForm = useCallback(() => {
    setShowFeatureForm(false);
    setPendingFeature(null);
    setFeatureName("");
    setFeatureNote("");
    setFeatureEmoji("📍");
    setSaving(false);
  }, []);

  // Keep ref in sync
  useEffect(() => {
    drawPointsRef.current = drawPoints;
  }, [drawPoints]);

  // Fetch features from Supabase
  const fetchFeatures = useCallback(async () => {
    const { data, error } = await supabase
      .from("map_features")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching features:", error);
      return;
    }
    setFeatures(data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchFeatures();
  }, [fetchFeatures, refreshTrigger, refreshKey]);

  useEffect(() => {
    if (!showFeatureForm) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        resetFeatureForm();
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [showFeatureForm, resetFeatureForm]);

  // Listen for toolbar events
  useEffect(() => {
    const onFinish = () => { handleFinishRef.current(); };
    const onCancel = () => {
      setDrawPoints([]);
      onPointAdded(0);
      onDrawEnd();
    };
    const onUndo = () => {
      const newPoints = drawPointsRef.current.slice(0, -1);
      setDrawPoints(newPoints);
      onPointAdded(newPoints.length);
      if (newPoints.length === 0) onDrawEnd();
    };

    window.addEventListener("finish-drawing", onFinish);
    window.addEventListener("cancel-drawing", onCancel);
    window.addEventListener("undo-drawing", onUndo);

    return () => {
      window.removeEventListener("finish-drawing", onFinish);
      window.removeEventListener("cancel-drawing", onCancel);
      window.removeEventListener("undo-drawing", onUndo);
    };
  }, [onDrawEnd, onPointAdded]);

  // Map click handler
  const MapClickHandler = () => {
    useMapEvents({
      click(e) {
        const coord: Coord = { lat: e.latlng.lat, lng: e.latlng.lng };

        if (showFeatureForm) {
          return;
        }

        // Quiz mode takes priority
        if (quizMode && onQuizClick) {
          onQuizClick(coord.lat, coord.lng);
          return;
        }

        if (drawTool === "none" || drawTool === "select") {
          return;
        }

        if (drawTool === "marker") {
          setPendingFeature({ type: "marker", points: [coord] });
          setFeatureName("");
          setFeatureNote("");
          setFeatureEmoji("📍");
          setShowFeatureForm(true);
        } else if (drawTool === "polygon" || drawTool === "polyline") {
          if (drawPoints.length === 0) onDrawStart();
          const newPoints = [...drawPoints, coord];
          setDrawPoints(newPoints);
          onPointAdded(newPoints.length);
        }
      },
    });
    return null;
  };

  // Finish polygon/polyline -> save
  const handleFinish = async () => {
    if (drawPointsRef.current.length < 2) return;
    const type = drawTool === "polygon" ? "polygon" : "polyline";
    setPendingFeature({ type, points: [...drawPointsRef.current] });
    setFeatureName("");
    setFeatureNote("");
    setFeatureEmoji(type === "polygon" ? "🔷" : "📏");
    setShowFeatureForm(true);

    setDrawPoints([]);
    onPointAdded(0);
    onDrawEnd();
  };

  // Keep ref in sync
  handleFinishRef.current = handleFinish;

  // Save feature
  const handleSaveFeature = async () => {
    if (!pendingFeature || !featureName.trim()) return;
    setSaving(true);

    const color = getLayerColor(selectedLayerId);
    const { type, points } = pendingFeature;

    const { error } = await supabase.from("map_features").insert({
      layer_id: selectedLayerId,
      type,
      name: featureName.trim(),
      note: featureNote.trim() || null,
      emoji: featureEmoji.trim() || (type === "polygon" ? "🔷" : type === "polyline" ? "📏" : "📍"),
      lat: type === "marker" ? points[0]?.lat ?? null : null,
      lng: type === "marker" ? points[0]?.lng ?? null : null,
      coordinates: type === "marker" ? null : points,
      color,
    });

    setSaving(false);

    if (error) {
      console.error("Error saving feature:", error);
      return;
    }

    resetFeatureForm();
    fetchFeatures();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bu öğeyi silmek istediğinizden emin misiniz?")) return;
    const { error } = await supabase.from("map_features").delete().eq("id", id);
    if (!error) fetchFeatures();
  };

  const visibleFeatures = features.filter((f) => activeLayers.has(f.layer_id));

  return (
    <>
      <MapClickHandler />

      {loading && (
        <div className="leaflet-top leaflet-right">
          <div className="leaflet-control bg-white/90 px-3 py-1.5 rounded-lg shadow text-xs text-slate-600">
            Yükleniyor...
          </div>
        </div>
      )}

      {/* Render saved features */}
      {visibleFeatures.map((feature) => {
        const featureColor = feature.color || getLayerColor(feature.layer_id);

        if (feature.type === "marker" && feature.lat !== null && feature.lng !== null) {
          return (
            <Marker
              key={feature.id}
              position={[feature.lat, feature.lng]}
              icon={emojiIcon(feature.emoji, featureColor)}
            >
              {!silentMode && (
                <Tooltip permanent direction="top" offset={[0, -18]} opacity={1}>
                  <span className="text-xs font-semibold text-slate-800">{feature.name}</span>
                </Tooltip>
              )}
              <Popup>
                <div className="min-w-[200px] max-w-[280px]">
                  {!silentMode && (
                    <>
                      <h3 className="font-bold text-slate-900 text-base leading-tight">
                        {feature.emoji} {feature.name}
                      </h3>
                      {feature.note && (
                        <div className="mt-2 p-2 rounded-md bg-blue-50 border border-blue-200">
                          <p className="text-[10px] font-bold text-blue-700 uppercase tracking-wide">
                            KPSS Altın Notu
                          </p>
                          <p className="text-xs text-blue-900 mt-0.5 leading-relaxed">
                            {feature.note}
                          </p>
                        </div>
                      )}
                      <button
                        onClick={() => handleDelete(feature.id)}
                        className="mt-2 text-xs text-red-500 hover:text-red-700 font-medium"
                      >
                        Sil
                      </button>
                    </>
                  )}
                  {silentMode && (
                    <p className="text-xs text-slate-400">Noktaların isimleri gizli</p>
                  )}
                </div>
              </Popup>
            </Marker>
          );
        }

        if (feature.type === "polygon" && feature.coordinates) {
          const positions = feature.coordinates.map((c: LatLng) => [c.lat, c.lng]) as [number, number][];
          return (
            <Polygon
              key={feature.id}
              positions={positions}
              pathOptions={{
                color: featureColor,
                fillColor: featureColor,
                fillOpacity: 0.25,
                weight: 2,
              }}
            >
              <Popup>
                <div className="min-w-[200px]">
                  {!silentMode ? (
                    <>
                      <h3 className="font-bold text-slate-900 text-sm">{feature.emoji} {feature.name}</h3>
                      {feature.note && <p className="text-xs text-slate-600 mt-1">{feature.note}</p>}
                    </>
                  ) : (
                    <p className="text-xs text-slate-400">Noktaların isimleri gizli</p>
                  )}
                  <button
                    onClick={() => handleDelete(feature.id)}
                    className="mt-2 text-xs text-red-500 hover:text-red-700 font-medium"
                  >
                    Sil
                  </button>
                </div>
              </Popup>
            </Polygon>
          );
        }

        if (feature.type === "polyline" && feature.coordinates) {
          const positions = feature.coordinates.map((c: LatLng) => [c.lat, c.lng]) as [number, number][];
          return (
            <Polyline
              key={feature.id}
              positions={positions}
              pathOptions={{
                color: featureColor,
                weight: 3,
              }}
            >
              <Popup>
                <div className="min-w-[200px]">
                  {!silentMode ? (
                    <>
                      <h3 className="font-bold text-slate-900 text-sm">{feature.emoji} {feature.name}</h3>
                      {feature.note && <p className="text-xs text-slate-600 mt-1">{feature.note}</p>}
                    </>
                  ) : (
                    <p className="text-xs text-slate-400">Noktaların isimleri gizli</p>
                  )}
                  <button
                    onClick={() => handleDelete(feature.id)}
                    className="mt-2 text-xs text-red-500 hover:text-red-700 font-medium"
                  >
                    Sil
                  </button>
                </div>
              </Popup>
            </Polyline>
          );
        }

        return null;
      })}

      {/* Render active drawing points */}
      {drawPoints.map((pt, i) => (
        <CircleMarker
          key={`draw-${i}`}
          center={[pt.lat, pt.lng]}
          radius={5}
          pathOptions={{
            color: drawTool === "polygon" ? "#16a34a" : "#2563eb",
            fillColor: drawTool === "polygon" ? "#16a34a" : "#2563eb",
            fillOpacity: 0.8,
          }}
        />
      ))}

      {/* Render active drawing preview line */}
      {drawPoints.length >= 2 && drawTool === "polyline" && (
        <Polyline
          positions={drawPoints.map((p) => [p.lat, p.lng]) as [number, number][]}
          pathOptions={{ color: "#2563eb", weight: 3, dashArray: "6 4" }}
        />
      )}
      {drawPoints.length >= 2 && drawTool === "polygon" && (
        <Polygon
          positions={drawPoints.map((p) => [p.lat, p.lng]) as [number, number][]}
          pathOptions={{
            color: "#16a34a",
            fillColor: "#16a34a",
            fillOpacity: 0.15,
            weight: 2,
            dashArray: "6 4",
          }}
        />
      )}

      {/* Feature form popup */}
      {showFeatureForm && pendingFeature && (
        <div
          className="absolute inset-0 z-[590] bg-slate-900/15 backdrop-blur-[1px]"
          onClick={resetFeatureForm}
        >
          <form
            className="absolute top-16 left-1/2 z-[600] w-[calc(100vw-1rem)] max-w-[340px] -translate-x-1/2 rounded-xl border border-slate-200 bg-white p-4 shadow-2xl md:top-20"
            onClick={(event) => event.stopPropagation()}
            onSubmit={(event) => {
              event.preventDefault();
              handleSaveFeature();
            }}
          >
          <h3 className="mb-3 text-sm font-bold text-slate-800">
            {pendingFeature.type === "marker"
              ? "Yeni Marker Ekle"
              : pendingFeature.type === "polygon"
                ? "Yeni Bölge Ekle"
                : "Yeni Hat Ekle"}
          </h3>
          <div className="space-y-2.5">
            <input
              type="text"
              value={featureName}
              onChange={(e) => setFeatureName(e.target.value)}
              placeholder={
                pendingFeature.type === "marker"
                  ? "İsim (örn: Kapıkule Sınır Kapısı)"
                  : pendingFeature.type === "polygon"
                    ? "İsim (örn: Akdeniz Bölgesi)"
                    : "İsim (örn: E-5 Hattı)"
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-600"
              autoFocus
            />
            <textarea
              value={featureNote}
              onChange={(e) => setFeatureNote(e.target.value)}
              placeholder="Not (isteğe bağlı)"
              rows={2}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-600 resize-none"
            />
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={featureEmoji}
                onChange={(e) => setFeatureEmoji(e.target.value)}
                maxLength={4}
                className="w-14 px-2 py-2 border border-slate-300 rounded-lg text-center text-lg focus:outline-none focus:ring-2 focus:ring-slate-600"
              />
              <div className="flex flex-1 flex-wrap gap-1">
                {["📍", "🛂", "⛰️", "🏔️", "🌋", "🌊", "⚓", "🚆", "✈️", "🏛️", "🌾", "🐑", "⛏️", "🏭", "⚡", "🔥", "💧", "☀️", "🏞️", "🌲"].map((e) => (
                  <button
                    key={e}
                    type="button"
                    onClick={() => setFeatureEmoji(e)}
                    className={`w-7 h-7 rounded text-base flex items-center justify-center border transition-all ${
                      featureEmoji === e ? "border-slate-700 bg-slate-100 scale-110" : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    {e}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-2 pt-1">
              <button
                type="submit"
                disabled={saving || !featureName.trim()}
                className="flex-1 py-2 bg-slate-800 text-white rounded-lg text-sm font-semibold hover:bg-slate-700 transition-colors disabled:bg-slate-300"
              >
                {saving ? "Kaydediliyor..." : "Kaydet"}
              </button>
              <button
                type="button"
                onClick={() => {
                  resetFeatureForm();
                }}
                className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg text-sm font-semibold hover:bg-slate-200 transition-colors"
              >
                İptal
              </button>
            </div>
          </div>
          </form>
        </div>
      )}
    </>
  );
}
