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
    <div className="absolute top-[7.25rem] left-3 right-3 z-[500] flex max-w-[calc(100vw-1.5rem)] gap-0.5 rounded-xl border border-slate-200 bg-white/95 p-1 shadow-lg backdrop-blur-sm md:top-4 md:left-auto md:right-4 md:max-w-none">
      {mapTypes.map((type) => {
        const Icon = type.icon;
        const isActive = mapType === type.id;
        return (
          <button
            key={type.id}
            onClick={() => onMapTypeChange(type.id)}
            className={`flex flex-1 items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all md:flex-initial ${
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
