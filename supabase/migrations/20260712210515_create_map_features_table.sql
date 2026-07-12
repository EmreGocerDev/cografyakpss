/*
# Create map_features table for Vulpax Coğrafi Haritalar Çalışma

1. New Tables
- `map_features`
  - `id` (uuid, primary key, auto-generated)
  - `user_id` (uuid, not null, defaults to auth.uid(), references auth.users with ON DELETE CASCADE)
  - `layer_id` (text, not null) — which KPSS layer this feature belongs to
  - `type` (text, not null) — 'marker', 'polygon', or 'polyline'
  - `name` (text, not null) — feature name
  - `note` (text) — KPSS note / explanation
  - `emoji` (text, default '📍') — emoji icon for markers
  - `lat` (double precision) — latitude for marker type
  - `lng` (double precision) — longitude for marker type
  - `coordinates` (jsonb) — array of {lat, lng} for polygon/polyline types
  - `color` (text, default '#64748b') — color for polygon/polyline
  - `created_at` (timestamptz, default now())

2. Security
- Enable RLS on `map_features`.
- Owner-scoped CRUD: each authenticated user can only access rows they own.
- user_id defaults to auth.uid() so inserts that omit user_id still pass WITH CHECK.

3. Indexes
- Index on `user_id` for filtering by owner.
- Index on `layer_id` for filtering by layer.
*/

CREATE TABLE IF NOT EXISTS map_features (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL DEFAULT auth.uid()
                REFERENCES auth.users(id) ON DELETE CASCADE,
  layer_id    text NOT NULL,
  type        text NOT NULL CHECK (type IN ('marker', 'polygon', 'polyline')),
  name        text NOT NULL,
  note        text,
  emoji       text NOT NULL DEFAULT '📍',
  lat         double precision,
  lng         double precision,
  coordinates jsonb,
  color       text NOT NULL DEFAULT '#64748b',
  created_at  timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_map_features_user_id ON map_features(user_id);
CREATE INDEX IF NOT EXISTS idx_map_features_layer_id ON map_features(layer_id);

ALTER TABLE map_features ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_features" ON map_features;
CREATE POLICY "select_own_features" ON map_features
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_features" ON map_features;
CREATE POLICY "insert_own_features" ON map_features
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_features" ON map_features;
CREATE POLICY "update_own_features" ON map_features
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_features" ON map_features;
CREATE POLICY "delete_own_features" ON map_features
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);
