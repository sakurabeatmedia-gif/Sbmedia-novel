-- Sampul nama manual dari CMS (override atas sampul otomatis VIP/status).
-- Diberikan admin dari panel CMS (halaman Sampul Nama) lewat Edge cms-api.
-- NULL = tidak ada override, situs memakai sampul otomatis dari VIP/status.
-- Nilai yang diizinkan: vip-1..vip-10, penulis-biasa, penulis-kontrak.
-- Dijalankan di SQL Editor Supabase proyek Nara Novel (omjfsrkzhmmfwxhrpvww).
ALTER TABLE authors ADD COLUMN IF NOT EXISTS name_cover text;
COMMENT ON COLUMN authors.name_cover IS 'Sampul nama manual dari CMS: vip-1..vip-10, penulis-biasa, penulis-kontrak. NULL = otomatis dari VIP/status.';
