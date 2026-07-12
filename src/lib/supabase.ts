import { createClient } from "@supabase/supabase-js";
import type { LatLng } from "../types/geography";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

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

export type MapFeature = {
  id: string;
  user_id: string;
  layer_id: string;
  type: "marker" | "polygon" | "polyline";
  name: string;
  note: string | null;
  emoji: string;
  lat: number | null;
  lng: number | null;
  coordinates: LatLng[] | null;
  color: string | null;
  created_at: string;
};
