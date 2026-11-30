-- Migrasi: fungsi agregat novel_stats() untuk GET /api/novels
-- Jalankan SEKALI di Supabase SQL Editor (project omjfsrkzhmmfwxhrpvww).
--
-- Masalah yang dipecahkan: GET /api/novels menghitung jumlah bab dan
-- ulasan per novel dengan menarik SEMUA baris chapters (6.656) dan
-- reviews (19.717) lewat REST lalu menghitungnya di Edge Function.
-- Itu ~27 halaman request dan membuat list lambat (~6 detik).
-- Fungsi ini menghitung semuanya di database dalam 1 query, jadi
-- Edge Function tinggal memanggil rpc/novel_stats.
--
-- Setelah migrasi ini, Edge Function memanggil rpc/novel_stats dulu;
-- kalau RPC belum ada, ia jatuh ke hitungan REST lama (sbAllRows).

CREATE OR REPLACE FUNCTION public.novel_stats()
RETURNS TABLE(novel_id uuid, chapter_count bigint, review_count bigint, avg_rating numeric)
LANGUAGE sql STABLE AS $$
  SELECT n.id,
    (SELECT count(*) FROM public.chapters c WHERE c.novel_id = n.id),
    (SELECT count(*) FROM public.reviews r WHERE r.novel_id = n.id),
    (SELECT coalesce(round(avg(r.rating)::numeric, 1), 0)
       FROM public.reviews r WHERE r.novel_id = n.id)
  FROM public.novels n;
$$;

GRANT EXECUTE ON FUNCTION public.novel_stats() TO anon, authenticated;

-- Verifikasi (jalankan setelah CREATE):
-- SELECT count(*) FROM public.novel_stats();  -- harus 150 (jumlah novel)
-- SELECT * FROM public.novel_stats()
--  WHERE novel_id = '1dc2591f-a465-4293-83d1-2b56f84729e2';
--   -- Kota yang Melupakan Matahari: chapter_count harus 145
