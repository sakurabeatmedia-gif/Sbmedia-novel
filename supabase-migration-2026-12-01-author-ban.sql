-- ============================================================
-- Nara Novel — Blokir penulis (CMS)
-- Tanggal: 2026-12-01
-- JANGAN jalankan file lain; file ini SATU-SATUNYA yang dijalankan.
-- Isi: 3 kolom baru di authors untuk fitur blokir penulis.
--   is_banned     : true = penulis diblokir admin (CMS), tidak bisa
--                   lagi menulis apa pun sampai dibuka blokirnya.
--   banned_reason : alasan blokir (ditampilkan ke admin di CMS).
--   banned_at     : waktu blokir dipasang.
-- Novel yang sudah terbit TETAP tampil dan tetap bisa dibaca —
-- blokir hanya menghentikan aksi tulis penulis yang bersangkutan.
-- Enforcement ada di Edge Function api/index.ts (helper
-- requireNotBanned): dipanggil setelah requireAuth() di tiap
-- handler aksi tulis sebagai penulis (buat/edit/hapus novel &
-- bab, harga bab, upload sampul, ulasan, komentar & suka
-- komentar, draf, pengajuan kontrak, kirim chat, ubah profil /
-- border avatar / kata sandi). Semua GET, login, logout, dan
-- aksi pembaca (bookmark, like novel, unlock bab, misi,
-- referral, follow, lapor konten) TIDAK diblokir.
-- Catatan: is_banned sengaja TIDAK ditambahkan ke daftar kolom
-- SELECT anon (migrasi keamanan 2026-12-01 membatasi anon ke
-- kolom aman) — Edge membacanya lewat service-role, bukan
-- lewat anon key, dan nilainya tidak pernah dikembalikan ke klien.
-- ============================================================

ALTER TABLE public.authors ADD COLUMN IF NOT EXISTS is_banned boolean NOT NULL DEFAULT false;
ALTER TABLE public.authors ADD COLUMN IF NOT EXISTS banned_reason text;
ALTER TABLE public.authors ADD COLUMN IF NOT EXISTS banned_at timestamptz;
