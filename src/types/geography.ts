export type LatLng = {
  lat: number;
  lng: number;
};

// Marker as stored in Supabase
export type MapMarker = {
  id: string;
  layer_id: string;
  name: string;
  note: string | null;
  emoji: string;
  lat: number;
  lng: number;
  created_at: string;
};

// ──────────────────────────────────────────────
// LAYER CONFIGURATION
// ──────────────────────────────────────────────

export type LayerId =
  | "border-gates"
  | "passes-tunnels"
  | "ports"
  | "no-rail-zones"
  | "mountains-fold"
  | "mountains-fault"
  | "mountains-volcanic"
  | "mountains-massif"
  | "plains-tectonic"
  | "plains-karstic"
  | "plains-delta"
  | "plains-alluvial"
  | "lakes"
  | "rivers"
  | "fault-lines"
  | "disaster-heyelan"
  | "disaster-erozyon"
  | "disaster-deprem"
  | "climate-karadeniz"
  | "climate-akdeniz"
  | "climate-karasal"
  | "climate-marmara"
  | "microclimate"
  | "population-dense"
  | "population-sparse"
  | "settlement-temporary"
  | "settlement-permanent"
  | "tourism-unesco"
  | "tourism-winter"
  | "tourism-faith"
  | "tourism-thermal"
  | "agriculture"
  | "agriculture-state-controlled"
  | "livestock-cattle"
  | "livestock-sheep"
  | "livestock-silk"
  | "livestock-beekeeping"
  | "mines"
  | "industry"
  | "energy-thermal"
  | "energy-hydro"
  | "energy-nuclear"
  | "energy-wind"
  | "energy-solar"
  | "energy-geothermal"
  | "airports"
  | "universities"
  | "oil-pipelines"
  | "natural-gas-pipelines"
  | "dam-reservoirs"
  | "special-economic-zones";

export type LayerConfig = {
  id: LayerId;
  label: string;
  description: string;
  enabled: boolean;
  color: string;
};

export type LayerCategory = {
  id: string;
  title: string;
  icon: string;
  layers: LayerConfig[];
};

export type MapType = "political" | "terrain" | "satellite";
