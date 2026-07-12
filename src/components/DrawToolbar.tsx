import { MapPin, Hexagon, Spline, MousePointer2, X, Check, Undo2 } from "lucide-react";

export type DrawTool = "none" | "select" | "marker" | "polygon" | "polyline";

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
  { id: "select", label: "Seçim", icon: MousePointer2, color: "#0f172a" },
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
    <div className="absolute top-16 left-3 right-3 z-[500] flex max-w-[calc(100vw-1.5rem)] flex-wrap items-center gap-1 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg border border-slate-200 p-1.5 md:top-4 md:left-1/2 md:right-auto md:max-w-none md:-translate-x-1/2">
      {tools.map((tool) => {
        const Icon = tool.icon;
        const isActive = activeTool === tool.id;
        return (
          <button
            key={tool.id}
            onClick={() => onToolChange(isActive ? "none" : tool.id)}
            className={`flex min-w-0 items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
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
          <div className="hidden h-6 w-px bg-slate-200 mx-1 md:block" />
          <span className="w-full text-center text-xs text-slate-500 font-medium px-1 md:w-auto md:text-left">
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
