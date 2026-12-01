-- ============================================================
-- Migrasi: novel premium — kunci bab + unlock + royalti
-- 2026-12-01. Jalankan di Supabase Dashboard > SQL Editor,
-- project omjfsrkzhmmfwxhrpvww.
--
-- IDEMPOTENT: aman dijalankan ulang berkali-kali. Kolom
-- memakai ADD COLUMN IF NOT EXISTS, tabel memakai
-- CREATE TABLE IF NOT EXISTS, fungsi memakai
-- CREATE OR REPLACE, dan GRANT EXECUTE ada di bagian
-- AKHIR, setelah fungsi dibuat.
--
-- MODEL HARGA (keputusan FINAL user 2026-12-01):
--   Harga bab dipatok dalam KOIN, diatur penulis sendiri,
--   batas 1-10 koin/bab, default 3 koin; minimal 5 bab
--   pertama GRATIS. Bayar pakai diamond = 3x harga koin
--   (3 diamond = 1 koin, diamond_per_koin() = 3).
--   Royalti penulis 70% dari nilai setara-koin
--   (masih 70/30 — usul 60/40 BELUM diputuskan user).
--
-- YANG DIBUAT/DIUBAH FILE INI:
--   a. novels.is_premium — penanda novel berkunci.
--   b. chapters.coin_price — harga bab dalam koin
--      (0 = gratis, 1-10 koin).
--   c. chapter_unlocks — bab yang sudah dibuka pembaca
--      (sekali buka, selamanya; UNIQUE per user/novel/bab).
--   d. author_royalties — ledger royalti penulis per bab
--      yang dibuka (70% nilai setara-koin).
--   e. unlock_chapter() — RPC SECURITY DEFINER: potong
--      saldo (koin/diamond) + catat ledger + catat unlock
--      + catat royalti, atomik dalam satu transaksi.
--   f. Harga novel "Desa Yang Dilupakan Peta":
--      bab 1-5 gratis, 6-10 = 1 koin, 11-19 = 2 koin,
--      novels.is_premium = true.
--
-- Bergantung pada: authors, novels, chapters, coin_wallets,
-- coin_transactions (migrasi coins + diamonds sudah jalan).
-- TIDAK menduplikasi RPC yang sudah ada (credit_coins,
-- credit_diamonds, spend_diamonds, diamond_per_koin,
-- diamond_price, get_wallet, claim_mission, dll).
-- TIDAK ada verifikasi PBKDF2 di SQL di file ini.
-- ============================================================

-- ---------- 1. Penanda novel premium ----------
alter table public.novels
  add column if not exists is_premium boolean not null default false;

-- ---------- 2. Harga bab dalam koin ----------
alter table public.chapters
  add column if not exists coin_price int not null default 3
  check (coin_price between 0 and 10);

-- ---------- 3. Bab yang sudah dibuka pembaca ----------
create table if not exists public.chapter_unlocks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.authors (id) on delete cascade,
  novel_id uuid not null references public.novels (id) on delete cascade,
  chapter_number int not null,
  currency text not null check (currency in ('coin', 'diamond')),
  price_paid numeric(12,2) not null,
  coin_equivalent numeric(12,2) not null,
  unlocked_at timestamptz not null default now(),
  unique (user_id, novel_id, chapter_number)
);
create index if not exists idx_chapter_unlocks_user
  on public.chapter_unlocks (user_id, novel_id);
create index if not exists idx_chapter_unlocks_novel
  on public.chapter_unlocks (novel_id, chapter_number);

-- ---------- 4. Ledger royalti penulis ----------
-- Satu baris = satu kali bab dibuka berbayar oleh satu
-- pembaca. coins_spent = nilai setara-koin yang dibayar
-- pembaca (bayar diamond pun dicatat setara koinnya);
-- author_share = 70% dari coins_spent.
create table if not exists public.author_royalties (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.authors (id) on delete cascade,
  novel_id uuid not null references public.novels (id) on delete cascade,
  chapter_number int not null,
  coins_spent numeric(12,2) not null,
  author_share numeric(12,2) not null,
  source text not null default 'chapter_unlock',
  created_at timestamptz not null default now()
);
create index if not exists idx_author_royalties_author
  on public.author_royalties (author_id, created_at desc);
create index if not exists idx_author_royalties_novel
  on public.author_royalties (novel_id, chapter_number);

-- ---------- 5. RLS: aktif + cabut akses anon langsung ----------
-- Pola yang sama dengan tabel koin: baca/tulis hanya lewat
-- RPC SECURITY DEFINER di bawah; anon tidak boleh
-- mengakses tabel ini langsung.
alter table public.chapter_unlocks enable row level security;
alter table public.author_royalties enable row level security;
revoke all on public.chapter_unlocks from anon, authenticated;
revoke all on public.author_royalties from anon, authenticated;

-- ============================================================
-- 6. RPC unlock_chapter — SECURITY DEFINER.
--    Satu transaksi atomik: cek unlock -> kunci dompet ->
--    cek saldo -> potong saldo -> catat ledger ->
--    catat unlock -> catat royalti.
--
-- CATATAN TIPE: coin_wallets.balance / diamond_balance dan
-- coin_transactions.amount bertipe INT (dari migrasi koin
-- + diamond). Harga bab selalu bilangan bulat (koin 1-10,
-- diamond = koin x 3), jadi cast numeric -> int di bawah
-- ini eksak, tidak ada pembulatan yang hilang.
--
-- PERTAHANAN LAPIS KEDUA UNTUK PEMILIK (aturan keras
-- 2026-12-01 07:11 WIB): bila p_user_id SAMA DENGAN
-- p_author_id (perbandingan UUID persis), pemilik TIDAK
-- PERNAH ditagih — kembalikan
-- {"ok":true,"already_unlocked":true,"owner":true} TANPA
-- memotong saldo, TANPA insert chapter_unlocks, TANPA
-- insert coin_transactions, TANPA insert author_royalties.
-- Jalur utama tetap Edge Function yang mengembalikan
-- early-return untuk pemilik SEBELUM memanggil RPC ini;
-- cek di sini hanya pengaman bila Edge terpanggil dengan
-- pemilik.
--
-- Pemanggil (Edge Function) WAJIB mengisi p_user_id dari
-- token sesi yang sudah divalidasi — JANGAN PERNAH dari
-- input klien — dan p_price_paid / p_coin_equivalent dari
-- harga bab di DB (chapters.coin_price), bukan dari klien.
-- ============================================================
create or replace function public.unlock_chapter(
  p_user_id uuid,
  p_novel_id uuid,
  p_chapter_number int,
  p_currency text,
  p_price_paid numeric,
  p_coin_equivalent numeric,
  p_author_id uuid
)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_coin_bal int;
  v_diamond_bal int;
  v_price_int int;
  v_ref text;
begin
  -- (0) Pemilik novel tidak pernah ditagih (pengaman
  -- lapis kedua; lihat catatan di atas).
  if p_user_id = p_author_id then
    return jsonb_build_object(
      'ok', true, 'already_unlocked', true, 'owner', true
    );
  end if;

  if p_currency not in ('coin', 'diamond') then
    raise exception 'Mata uang tidak dikenal.';
  end if;
  if p_price_paid is null or p_price_paid <= 0 then
    raise exception 'Harga tidak valid.';
  end if;
  if p_coin_equivalent is null or p_coin_equivalent < 0 then
    raise exception 'Nilai setara-koin tidak valid.';
  end if;
  v_price_int := p_price_paid::int;
  v_ref := p_novel_id::text || ':' || p_chapter_number::text;

  -- (1) Sudah dibuka sebelumnya -> gratis, tanpa menagih.
  if exists (
    select 1 from public.chapter_unlocks u
    where u.user_id = p_user_id
      and u.novel_id = p_novel_id
      and u.chapter_number = p_chapter_number
  ) then
    return jsonb_build_object(
      'ok', true, 'already_unlocked', true
    );
  end if;

  -- (2) Kunci baris dompet user (buat dompet 0 bila belum ada).
  insert into public.coin_wallets (author_id, balance, diamond_balance)
  values (p_user_id, 0, 0)
  on conflict (author_id) do nothing;

  select w.balance, w.diamond_balance
    into v_coin_bal, v_diamond_bal
  from public.coin_wallets w
  where w.author_id = p_user_id
  for update;

  -- (3) Cek saldo sesuai mata uang; kurang -> gagal total
  -- (transaksi rollback, tidak ada yang tercatat).
  if p_currency = 'coin' then
    if v_coin_bal < p_price_paid then
      raise exception 'insufficient_balance';
    end if;
    update public.coin_wallets
    set balance = balance - v_price_int, updated_at = now()
    where author_id = p_user_id;
  else
    if v_diamond_bal < p_price_paid then
      raise exception 'insufficient_balance';
    end if;
    update public.coin_wallets
    set diamond_balance = diamond_balance - v_price_int,
        updated_at = now()
    where author_id = p_user_id;
  end if;

  -- (4) Catat di ledger (kolom persis migrasi koin +
  -- kolom currency dari migrasi diamond).
  insert into public.coin_transactions
    (author_id, amount, currency, source, ref_id)
  values (
    p_user_id, -v_price_int,
    case when p_currency = 'coin' then 'koin' else 'diamond' end,
    'chapter_unlock', v_ref
  );

  -- (5) Catat unlock (UNIQUE mencegah buka ganda).
  insert into public.chapter_unlocks
    (user_id, novel_id, chapter_number, currency,
     price_paid, coin_equivalent)
  values (
    p_user_id, p_novel_id, p_chapter_number, p_currency,
    p_price_paid, p_coin_equivalent
  );

  -- (6) Catat royalti penulis: 70% nilai setara-koin.
  insert into public.author_royalties
    (author_id, novel_id, chapter_number,
     coins_spent, author_share, source)
  values (
    p_author_id, p_novel_id, p_chapter_number,
    p_coin_equivalent, round(p_coin_equivalent * 0.7, 2),
    'chapter_unlock'
  );

  return jsonb_build_object(
    'ok', true, 'already_unlocked', false
  );
end;
$$;

-- ---------- 7. Izin EXECUTE untuk anon (PostgREST) ----------
-- Edge Function memanggil RPC ini lewat anon key dengan
-- p_user_id dari token sesi yang sudah divalidasi.
grant execute on function public.unlock_chapter(
  uuid, uuid, int, text, numeric, numeric, uuid
) to anon;

-- ============================================================
-- 8. Harga novel "Desa Yang Dilupakan Peta"
--    id 289eeec6-d1b2-4274-90cd-9fd243d895a4,
--    penulis Kirana Larasati
--    (id 6ae85ac3-9b80-47f5-ae3c-acb00f5b7df9), 19 bab.
--    Bab 1-5 gratis, 6-10 = 1 koin, 11-19 = 2 koin.
--    Bayar diamond = 3x harga koin (3 / 6 diamond).
-- ============================================================
update public.chapters
set coin_price = 0
where novel_id = '289eeec6-d1b2-4274-90cd-9fd243d895a4'
  and chapter_number <= 5;

update public.chapters
set coin_price = 1
where novel_id = '289eeec6-d1b2-4274-90cd-9fd243d895a4'
  and chapter_number between 6 and 10;

update public.chapters
set coin_price = 2
where novel_id = '289eeec6-d1b2-4274-90cd-9fd243d895a4'
  and chapter_number between 11 and 19;

update public.novels
set is_premium = true
where id = '289eeec6-d1b2-4274-90cd-9fd243d895a4';

-- ============================================================
-- 9. Harga novel "Surat Pindah yang Tak Terkirim" (novel 2,
--    novel pembanding / seed)
--    id 96e4f542-6a95-43b2-b04a-7c12344cc1b6,
--    penulis Rangga Saputra
--    (id 668ecc56-569c-4606-8462-c016320fbab4), 22 bab.
--    Bab 1-5 gratis, 6-10 = 1 koin, 11-22 = 2 koin.
--    Bayar diamond = 3x harga koin (3 / 6 diamond).
-- ============================================================
update public.chapters
set coin_price = 0
where novel_id = '96e4f542-6a95-43b2-b04a-7c12344cc1b6'
  and chapter_number <= 5;

update public.chapters
set coin_price = 1
where novel_id = '96e4f542-6a95-43b2-b04a-7c12344cc1b6'
  and chapter_number between 6 and 10;

update public.chapters
set coin_price = 2
where novel_id = '96e4f542-6a95-43b2-b04a-7c12344cc1b6'
  and chapter_number between 11 and 22;

update public.novels
set is_premium = true
where id = '96e4f542-6a95-43b2-b04a-7c12344cc1b6';

-- ============================================================
-- VERIFIKASI (jalankan terpisah SETELAH migrasi dieksekusi
-- di SQL Editor — JANGAN gabung ke file eksekusi utama bila
-- dijalankan sebagai satu query; query di bawah hanya
-- dibaca, tidak dieksekusi oleh file ini).
--
-- -- 1. Harga per bab novel itu (harus 19 baris:
-- --    bab 1-5 = 0, 6-10 = 1, 11-19 = 2):
-- select chapter_number, coin_price
-- from public.chapters
-- where novel_id = '289eeec6-d1b2-4274-90cd-9fd243d895a4'
-- order by chapter_number;
--
-- -- 2. Novel sudah premium:
-- select id, title, is_premium from public.novels
-- where id = '289eeec6-d1b2-4274-90cd-9fd243d895a4';
-- -- harus 1 baris, is_premium = true
--
-- -- 2b. Harga per bab novel 2 (harus 22 baris:
-- --    bab 1-5 = 0, 6-10 = 1, 11-22 = 2):
-- select chapter_number, coin_price
-- from public.chapters
-- where novel_id = '96e4f542-6a95-43b2-b04a-7c12344cc1b6'
-- order by chapter_number;
--
-- -- 2c. Novel 2 sudah premium:
-- select id, title, is_premium from public.novels
-- where id = '96e4f542-6a95-43b2-b04a-7c12344cc1b6';
-- -- harus 1 baris, is_premium = true
--
-- -- 3. Jumlah unlock (harus 0 sebelum ada yang membeli):
-- select count(*) from public.chapter_unlocks
-- where novel_id = '289eeec6-d1b2-4274-90cd-9fd243d895a4';
--
-- -- 4. Saldo royalti Kirana Larasati (harus 0 sebelum
-- --    ada pembelian; total koin + total bagian penulis):
-- select coalesce(sum(coins_spent), 0) as total_koin,
--        coalesce(sum(author_share), 0) as total_penulis
-- from public.author_royalties
-- where author_id = '6ae85ac3-9b80-47f5-ae3c-acb00f5b7df9';
--
-- -- 5. RPC terdaftar:
-- select proname from pg_proc
-- where proname = 'unlock_chapter';  -- harus 1 baris
--
-- -- 6. Tes pemilik tidak ditagih (TANPA efek samping:
-- --    tidak ada baris baru di tabel mana pun):
-- select public.unlock_chapter(
--   '6ae85ac3-9b80-47f5-ae3c-acb00f5b7df9',
--   '289eeec6-d1b2-4274-90cd-9fd243d895a4',
--   6, 'coin', 1, 1,
--   '6ae85ac3-9b80-47f5-ae3c-acb00f5b7df9');
-- -- harus {"ok": true, "already_unlocked": true, "owner": true}
-- ============================================================
