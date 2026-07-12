/*
# Create map_markers table for KPSS Geography Interactive Map

1. New Tables
- `map_markers`
  - `id` (uuid, primary key, auto-generated)
  - `layer_id` (text, not null) — which KPSS layer this marker belongs to (e.g. "border-gates", "mountains")
  - `name` (text, not null) — marker name shown on map
  - `note` (text) — KPSS Altın Notu / explanation
  - `emoji` (text, default '📍') — emoji icon for the marker
  - `lat` (double precision, not null) — latitude
  - `lng` (double precision, not null) — longitude
  - `created_at` (timestamptz, default now())

2. Security
- Enable RLS on `map_markers`.
- Single-tenant app (no sign-in): allow anon + authenticated full CRUD.
- All data is intentionally public/shared.

3. Indexes
- Index on `layer_id` for filtering markers by layer.
*/

CREATE TABLE IF NOT EXISTS map_markers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  layer_id text NOT NULL,
  name text NOT NULL,
  note text,
  emoji text NOT NULL DEFAULT '📍',
  lat double precision NOT NULL,
  lng double precision NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_map_markers_layer_id ON map_markers(layer_id);

ALTER TABLE map_markers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_markers" ON map_markers;
CREATE POLICY "anon_select_markers" ON map_markers FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_markers" ON map_markers;
CREATE POLICY "anon_insert_markers" ON map_markers FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_markers" ON map_markers;
CREATE POLICY "anon_update_markers" ON map_markers FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_markers" ON map_markers;
CREATE POLICY "anon_delete_markers" ON map_markers FOR DELETE
  TO anon, authenticated USING (true);
