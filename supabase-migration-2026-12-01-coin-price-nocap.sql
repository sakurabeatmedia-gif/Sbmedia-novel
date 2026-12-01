-- ============================================================
-- Cabut batas 10 koin harga bab (perintah pemilik 2026-12-01):
-- penulis bebas menentukan harga berapa pun per bab novelnya.
-- Harga karya yang bagus tidak boleh dibatasi 10 koin.
--
-- Mengganti CHECK (coin_price between 0 and 10) dari migrasi
-- premium (2026-12-01) dengan CHECK (coin_price >= 0).
-- Nama constraint dicari dinamis karena CHECK inline tidak
-- bernama eksplisit.
--
-- Jalankan di Supabase Dashboard > SQL Editor,
-- project omjfsrkzhmmfwxhrpvww.
-- IDEMPOTENT: aman dijalankan ulang berkali-kali.
-- ============================================================

DO $$
DECLARE
  c record;
BEGIN
  FOR c IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.chapters'::regclass
      AND pg_get_constraintdef(oid) ILIKE '%coin_price%'
  LOOP
    EXECUTE 'ALTER TABLE public.chapters DROP CONSTRAINT ' || quote_ident(c.conname);
  END LOOP;
  ALTER TABLE public.chapters
    ADD CONSTRAINT chapters_coin_price_check CHECK (coin_price >= 0);
END $$;
