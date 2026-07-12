import { MapPin, Hexagon, Spline, X, Check, Undo2 } from "lucide-react";

export type DrawTool = "none" | "marker" | "polygon" | "polyline";

type DrawToolbarProps = {
  activeTool: DrawTool;
  onToolChange: (tool: DrawTool) => void;
  isDrawing: boolean;
  drawPointCount: number;
  onFinish: () => void;
  onCancel: () => void;
  onUndo: () => void;
};

const tools: { id: DrawTool; label: string; icon: typeof MapPin; color: string }[] = [
  { id: "marker", label: "Marker", icon: MapPin, color: "#dc2626" },
  { id: "polygon", label: "Bölge Seç", icon: Hexagon, color: "#16a34a" },
  { id: "polyline", label: "Hat Çiz", icon: Spline, color: "#2563eb" },
];

export default function DrawToolbar({
  activeTool,
  onToolChange,
  isDrawing,
  drawPointCount,
  onFinish,
  onCancel,
  onUndo,
}: DrawToolbarProps) {
  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[500] flex items-center gap-1 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg border border-slate-200 p-1.5">
      {tools.map((tool) => {
        const Icon = tool.icon;
        const isActive = activeTool === tool.id;
        return (
          <button
            key={tool.id}
            onClick={() => onToolChange(isActive ? "none" : tool.id)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
              isActive
                ? "text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
            }`}
            style={isActive ? { backgroundColor: tool.color } : {}}
          >
            <Icon size={14} />
            <span>{tool.label}</span>
          </button>
        );
      })}

      {/* Drawing controls */}
      {isDrawing && (activeTool === "polygon" || activeTool === "polyline") && (
        <>
          <div className="w-px h-6 bg-slate-200 mx-1" />
          <span className="text-xs text-slate-500 font-medium px-1">
            {drawPointCount} nokta
          </span>
          <button
            onClick={onUndo}
            disabled={drawPointCount === 0}
            className="flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-all disabled:opacity-40"
          >
            <Undo2 size={14} />
          </button>
          <button
            onClick={onFinish}
            disabled={drawPointCount < 2}
            className="flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 transition-all disabled:bg-slate-300"
          >
            <Check size={14} />
            Bitir
          </button>
          <button
            onClick={onCancel}
            className="flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 transition-all"
          >
            <X size={14} />
            İptal
          </button>
        </>
      )}
    </div>
  );
}
