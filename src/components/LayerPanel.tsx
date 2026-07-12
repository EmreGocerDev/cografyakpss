import { useState } from "react";
import {
  MapPin,
  Mountain,
  CloudSun,
  Users,
  Wheat,
  Zap,
  GraduationCap,
  ChevronDown,
  HelpCircle,
  EyeOff,
  Map as MapIcon,
  LogOut,
  type LucideIcon,
} from "lucide-react";
import type { LayerConfig, LayerId } from "../types/geography";
import { layerCategories } from "../data/layerConfig";

const iconMap: Record<string, LucideIcon> = {
  MapPin,
  Mountain,
  CloudSun,
  Users,
  Wheat,
  Zap,
  GraduationCap,
};

type LayerPanelProps = {
  activeLayers: Set<LayerId>;
  onToggleLayer: (id: LayerId) => void;
  silentMode: boolean;
  onToggleSilentMode: () => void;
  onQuizStart: () => void;
  quizActive: boolean;
  cityLabelsVisible: boolean;
  onToggleCityLabels: () => void;
  drawLayerId: string;
  onDrawLayerChange: (id: string) => void;
  userEmail: string | null;
  onSignOut: () => void;
  onCloseMobilePanel?: () => void;
};

export default function LayerPanel({
  activeLayers,
  onToggleLayer,
  silentMode,
  onToggleSilentMode,
  onQuizStart,
  quizActive,
  cityLabelsVisible,
  onToggleCityLabels,
  drawLayerId,
  onDrawLayerChange,
  userEmail,
  onSignOut,
  onCloseMobilePanel,
}: LayerPanelProps) {
  const [openCategoryId, setOpenCategoryId] = useState<string | null>("transport");

  return (
    <div className="flex h-full min-h-0 flex-col overflow-y-auto bg-white panel-scroll md:border-r md:border-slate-200">
      {/* Header */}
      <div className="px-4 py-3 bg-gradient-to-r from-slate-800 to-slate-700">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-white font-bold text-sm tracking-tight">
              Vulpax Coğrafi Haritalar
            </h1>
            <p className="text-slate-400 text-[10px] mt-0.5">Çalışma Uygulaması</p>
          </div>
          <div className="flex items-center gap-2">
            {onCloseMobilePanel && (
              <button
                onClick={onCloseMobilePanel}
                className="md:hidden text-slate-300 hover:text-white transition-colors text-xs font-semibold"
                title="Kapat"
              >
                Kapat
              </button>
            )}
            <button
              onClick={onSignOut}
              className="text-slate-400 hover:text-white transition-colors"
              title="Çıkış Yap"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
        {userEmail && (
          <p className="text-slate-500 text-[10px] mt-1.5 truncate">{userEmail}</p>
        )}
      </div>

      {/* City Labels Toggle */}
      <div className="p-2 border-b border-slate-100">
        <button
          onClick={onToggleCityLabels}
          className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg transition-all ${
            cityLabelsVisible
              ? "bg-emerald-50 border border-emerald-200"
              : "bg-slate-50 border border-slate-200"
          }`}
        >
          <div className="flex items-center gap-2">
            <MapIcon
              size={16}
              className={cityLabelsVisible ? "text-emerald-600" : "text-slate-500"}
            />
            <span className="text-xs font-semibold text-slate-700">
              81 İl Plaka Sınır
            </span>
          </div>
          <div
            className="w-9 h-5 rounded-full transition-colors relative"
            style={{
              backgroundColor: cityLabelsVisible ? "#10b981" : "#cbd5e1",
            }}
          >
            <span
              className="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform"
              style={{ left: cityLabelsVisible ? "18px" : "2px" }}
            />
          </div>
        </button>
      </div>

      {/* Drawing Layer Selector */}
      <div className="p-2 border-b border-slate-100">
        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1 block px-1">
          Çizim Katmanı Seç
        </label>
        <select
          value={drawLayerId}
          onChange={(e) => onDrawLayerChange(e.target.value)}
          className="w-full px-2.5 py-2 border border-slate-300 rounded-lg text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-600 bg-white"
        >
          {layerCategories.map((cat) => (
            <optgroup key={cat.id} label={cat.title}>
              {cat.layers.map((layer) => (
                <option key={layer.id} value={layer.id}>
                  {layer.label}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>

      {/* Action Buttons */}
      <div className="p-2 space-y-1.5 border-b border-slate-100">
        <button
          onClick={onQuizStart}
          disabled={activeLayers.size === 0}
          className={`w-full flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${
            quizActive
              ? "bg-indigo-600 text-white shadow-md"
              : "bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200"
          } disabled:opacity-40 disabled:cursor-not-allowed`}
        >
          <HelpCircle size={14} />
          {quizActive ? "Soru-Cevap Modu Aktif" : "Soru-Cevap Modu (Dilsiz Harita)"}
        </button>
        <button
          onClick={onToggleSilentMode}
          className={`w-full flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${
            silentMode
              ? "bg-amber-500 text-white shadow-md"
              : "bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200"
          }`}
        >
          <EyeOff size={14} />
          {silentMode ? "Noktaların İsimleri Gizli" : "Noktaların İsimlerini Göster / Gizle"}
        </button>
      </div>

      {/* Layer Categories */}
      <div className="p-2 flex-1">
        {layerCategories.map((category) => {
          const Icon = iconMap[category.icon] ?? MapPin;
          const isOpen = openCategoryId === category.id;
          const activeCount = category.layers.filter((l) =>
            activeLayers.has(l.id),
          ).length;

          return (
            <div
              key={category.id}
              className="mb-1 rounded-lg border border-slate-200 overflow-hidden"
            >
              <button
                onClick={() => setOpenCategoryId(isOpen ? null : category.id)}
                className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Icon size={16} className="text-slate-600" />
                  <span className="text-xs font-semibold text-slate-800">
                    {category.title}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  {activeCount > 0 && (
                    <span className="text-[10px] font-bold bg-emerald-500 text-white px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                      {activeCount}
                    </span>
                  )}
                  <ChevronDown
                    size={14}
                    className={`text-slate-400 transition-transform ${isOpen ? "rotate-180" : ""}`}
                  />
                </div>
              </button>

              {isOpen && (
                <div className="border-t border-slate-100 bg-slate-50/50">
                  {category.layers.map((layer: LayerConfig) => {
                    const isEnabled = activeLayers.has(layer.id);
                    return (
                      <label
                        key={layer.id}
                        className="flex items-start gap-2.5 px-3 py-2 cursor-pointer hover:bg-white transition-colors"
                      >
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            onToggleLayer(layer.id);
                          }}
                                    className="mt-0.5 flex-shrink-0 w-9 h-5 rounded-full transition-colors relative"
                          style={{
                            backgroundColor: isEnabled ? layer.color : "#cbd5e1",
                          }}
                          aria-label={layer.label}
                        >
                          <span
                            className="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform"
                            style={{
                              left: isEnabled ? "18px" : "2px",
                            }}
                          />
                        </button>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span
                              className="w-2 h-2 rounded-full flex-shrink-0"
                              style={{ backgroundColor: layer.color }}
                            />
                            <span className="text-xs font-medium text-slate-700">
                              {layer.label}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">
                            {layer.description}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="px-4 py-2 border-t border-slate-200 pb-[calc(env(safe-area-inset-bottom)+0.5rem)]">
        <p className="text-[10px] text-slate-400 leading-relaxed">
          Aktif: {activeLayers.size} | Toplam: {layerCategories.reduce((acc, c) => acc + c.layers.length, 0)} katman
        </p>
      </div>
    </div>
  );
}
