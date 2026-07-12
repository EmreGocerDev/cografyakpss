-- ═══════════════════════════════════════════════════════════════
-- Vulpax Coğrafi Haritalar Çalışma — Supabase Migration
-- ═══════════════════════════════════════════════════════════════
-- Bu dosya Vulpax Coğrafi Haritalar Çalışma uygulamasının
-- Supabase veritabanı şemasını hazırlar.
--
-- İçerik:
--   1. map_features tablosu (marker, polygon, polyline)
--   2. RLS politikaları (kullanıcı kendi verilerini görür/düzenler)
--   3. İndeksler
--
-- Kullanım:
--   Bu dosyayı Supabase Dashboard > SQL Editor bölümüne
--   kopyalayıp çalıştırın.
-- ═══════════════════════════════════════════════════════════════

-- ───────────────────────────────────────────────────────────────
-- 1. map_features TABLOSU
-- ───────────────────────────────────────────────────────────────
-- Tüm çizim araçlarının (marker, polygon, polyline) verilerini
-- tek tabloda tutar. type sütunu hangi araçla çizildiğini belirtir.

CREATE TABLE IF NOT EXISTS map_features (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL DEFAULT auth.uid()
                REFERENCES auth.users(id) ON DELETE CASCADE,
  layer_id    text NOT NULL,
  type        text NOT NULL CHECK (type IN ('marker', 'polygon', 'polyline')),
  name        text NOT NULL,
  note        text,
  emoji       text NOT NULL DEFAULT '📍',
  -- Marker için:
  lat         double precision,
  lng         double precision,
  -- Polygon ve Polyline için: [{lat, lng}, ...] JSON dizisi
  coordinates jsonb,
  color       text NOT NULL DEFAULT '#64748b',
  created_at  timestamptz DEFAULT now()
);

-- ───────────────────────────────────────────────────────────────
-- 2. INDEKSLER
-- ───────────────────────────────────────────────────────────────

CREATE INDEX IF NOT EXISTS idx_map_features_user_id
  ON map_features(user_id);

CREATE INDEX IF NOT EXISTS idx_map_features_layer_id
  ON map_features(layer_id);

-- ───────────────────────────────────────────────────────────────
-- 3. ROW LEVEL SECURITY (RLS)
-- ───────────────────────────────────────────────────────────────
-- Her kullanıcı yalnızca kendi çizimlerini görebilir,
-- ekleyebilir, güncelleyebilir ve silebilir.

ALTER TABLE map_features ENABLE ROW LEVEL SECURITY;

-- SELECT: Kullanıcı kendi verilerini görür
DROP POLICY IF EXISTS "select_own_features" ON map_features;
CREATE POLICY "select_own_features" ON map_features
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

-- INSERT: Kullanıcı kendi adına veri ekler
DROP POLICY IF EXISTS "insert_own_features" ON map_features;
CREATE POLICY "insert_own_features" ON map_features
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- UPDATE: Kullanıcı kendi verisini günceller
DROP POLICY IF EXISTS "update_own_features" ON map_features;
CREATE POLICY "update_own_features" ON map_features
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- DELETE: Kullanıcı kendi verisini siler
DROP POLICY IF EXISTS "delete_own_features" ON map_features;
CREATE POLICY "delete_own_features" ON map_features
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- ═══════════════════════════════════════════════════════════════
-- NOT: Supabase Auth (e-posta/şifre ile giriş) varsayılan olarak
-- aktiftir. Ek yapılandırma gerekmez. E-posta doğrulaması
-- (email confirmation) KAPALI kalmalıdır.
-- ═══════════════════════════════════════════════════════════════
