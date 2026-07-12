import { Map, Mountain, Satellite } from "lucide-react";
import type { MapType } from "../types/geography";

type MapTypeSwitcherProps = {
  mapType: MapType;
  onMapTypeChange: (type: MapType) => void;
};

const mapTypes: { id: MapType; label: string; icon: typeof Map }[] = [
  { id: "political", label: "Siyasi", icon: Map },
  { id: "terrain", label: "Yükseklik", icon: Mountain },
  { id: "satellite", label: "Uydu", icon: Satellite },
];

export default function MapTypeSwitcher({ mapType, onMapTypeChange }: MapTypeSwitcherProps) {
  return (
    <div className="absolute top-4 right-4 z-[500] bg-white/95 backdrop-blur-sm rounded-xl shadow-lg border border-slate-200 p-1 flex gap-0.5">
      {mapTypes.map((type) => {
        const Icon = type.icon;
        const isActive = mapType === type.id;
        return (
          <button
            key={type.id}
            onClick={() => onMapTypeChange(type.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              isActive
                ? "bg-slate-800 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Icon size={14} />
            <span>{type.label}</span>
          </button>
        );
      })}
    </div>
  );
}
