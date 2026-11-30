-- ============================================================
-- Naikkan batas ukuran file bucket Storage "covers" 2 MB -> 5 MB
-- Dijalankan MANUAL di SQL Editor (bersamaan dengan file saldo Kirana).
-- IDEMPOTENT: aman dijalankan berulang kali.
--
-- Latar: batas upload di kode (app.js + Edge Function) sudah diubah ke
-- 5 MB, tapi bucket Storage "covers" masih punya file_size_limit 2 MB
-- (dibuat di supabase.sql). Akibatnya file 2–5 MB lolos validasi Edge
-- tapi ditolak Storage ("The object exceeded the maximum allowed size").
-- Update ini menyamakan batas bucket dengan batas aplikasi.
-- ============================================================
update storage.buckets
set file_size_limit = 5242880  -- 5 * 1024 * 1024
where id = 'covers';

-- Verifikasi (harus mengembalikan 5242880):
select id, file_size_limit from storage.buckets where id = 'covers';
