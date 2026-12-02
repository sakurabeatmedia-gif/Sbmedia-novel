-- Migrasi: RPC chapter_word_counts(p_novel_id) untuk word_count per bab
-- di respons meta (GET /api/novels/:id?parts=meta).
-- Jalankan SEKALI di Supabase SQL Editor (project omjfsrkzhmmfwxhrpvww).
--
-- Masalah yang dipecahkan: halaman detail novel menampilkan "0 kata"
-- untuk semua bab, karena respons meta memang tidak menyertakan isi
-- bab (sengaja, supaya detail tidak mengunduh seluruh naskah) dan
-- frontend menghitung kata dari teks kosong. Menghitung di Edge
-- dengan menarik content akan menggagalkan tujuan meta itu sendiri,
-- jadi hitungannya dipindah ke database: 1 query ringan per novel.
--
-- Edge Function memanggil RPC ini lewat tryRpc; bila RPC belum ada,
-- respons meta tetap jalan tanpa word_count dan frontend menyembunyikan
-- angka kata (tidak menampilkan "0 kata").
--
-- Keamanan: fungsi hanya membaca panjang konten (bukan mengembalikan
-- isi bab), jadi aman dibuka untuk anon.

CREATE OR REPLACE FUNCTION public.chapter_word_counts(p_novel_id uuid)
RETURNS TABLE(chapter_id uuid, word_count bigint)
LANGUAGE sql STABLE AS $$
  SELECT c.id,
    CASE WHEN btrim(coalesce(c.content, ''), E' \t\n\r') = '' THEN 0
         ELSE array_length(regexp_split_to_array(btrim(coalesce(c.content, ''), E' \t\n\r'), '\s+'), 1)
    END
  FROM public.chapters c
  WHERE c.novel_id = p_novel_id;
$$;

GRANT EXECUTE ON FUNCTION public.chapter_word_counts(uuid) TO anon, authenticated;

-- Verifikasi (jalankan setelah CREATE):
-- SELECT * FROM public.chapter_word_counts('3e42146e-b837-477a-95ea-8b0a1dfa5ba6');
--   -- novel 1 bab: harus 1 baris, word_count > 0.
