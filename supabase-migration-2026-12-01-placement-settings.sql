-- Penempatan banner + pengaturan situs (2026-12-01)
-- Banner bisa ditempatkan di: home (carousel utama), home-2 (banner kedua
-- di beranda), jelajahi, peringkat, tulis, perpustakaan, akun, event, dll.
-- site_settings: kunci umum situs (latar PC/ponsel, teks yang bisa diubah
-- admin). Dibaca publik lewat Edge GET /api/settings; tulis hanya service_role.
ALTER TABLE public.site_banners
  ADD COLUMN IF NOT EXISTS placement text NOT NULL DEFAULT 'home';

CREATE TABLE IF NOT EXISTS public.site_settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
-- Tanpa policy publik: anon tidak bisa baca/tulis langsung; Edge memakai
-- service_role (bypass RLS) untuk baca publik via /api/settings.
