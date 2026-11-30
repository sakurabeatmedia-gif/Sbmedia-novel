-- ============================================================
-- Migrasi: sistem mata uang Diamond — 2026-12-01
-- Jalankan di Supabase Dashboard > SQL Editor,
-- project omjfsrkzhmmfwxhrpvww.
--
-- LATAR (keputusan FINAL user 2026-12-01 04:02 WIB): dua mata
-- uang, bukan satu.
--   KOIN    = mata uang berbayar (top-up + hadiah referral).
--             1 koin = Rp100. TIDAK BERUBAH.
--   DIAMOND = mata uang gratisan, HANYA dari misi.
--             3 diamond = 1 koin (1 diamond ≈ Rp33).
--             Diamond TIDAK bisa dibeli, TIDAK bisa diubah
--             jadi koin, TIDAK kedaluwarsa — user gratisan
--             harus sabar ngumpulin.
--   Harga bab tetap dipatok dalam koin (mis. 3 koin). Bayar
--   pakai diamond = 3x lipat (3 koin = 9 diamond).
--   Misi memberi DIAMOND mulai sekarang (bukan koin):
--   baca 10 menit = 2 diamond/hari, check-in siklus 7 hari
--   = 1 diamond (3 diamond di hari ke-3 dan ke-7).
--   Referral tetap memberi KOIN. Top-up memberi KOIN saja.
--   Penulis tetap dibayar setara nilai koinnya saat bab
--   dibuka pakai diamond (dihitung harian, 70/30).
--
-- URUTAN JALAN YANG BENAR (WAJIB):
--   1. supabase-migration-2026-12-01-coins.sql (SUDAH jalan)
--   2. supabase-migration-2026-12-01-missions-cleanup.sql
--      (mendefinisikan ulang get_mission_status &
--      claim_mission TANPA like/comment)
--   3. supabase-migration-2026-12-01-diamonds.sql (FILE INI)
--   Setelah file ini jalan, JANGAN jalankan cleanup lagi —
--   cleanup akan mendefinisikan ulang claim_mission ke versi
--   KOIN dan membatalkan perubahan diamond di bawah.
--   Bila cleanup belum sempat jalan, jalankan SEBELUM file
--   ini. Bila file ini terlanjur jalan duluan tanpa cleanup,
--   itu tetap AMAN: claim_mission versi diamond di bawah
--   sudah lengkap (hanya checkin+read); yang tertinggal
--   hanya definisi like/comment di get_mission_status lama
--   (Edge Function tetap menyaringnya ke misi aktif).
--
-- IDEMPOTENT: aman dijalankan ulang berkali-kali. Kolom
-- memakai ADD COLUMN IF NOT EXISTS; fungsi memakai
-- CREATE OR REPLACE (kecuali get_coin_history yang harus
-- DROP dulu karena tipe kembalian berubah — lihat di bawah);
-- GRANT EXECUTE ada di bagian AKHIR, setelah semua fungsi.
--
-- YANG DIBUAT/DIUBAH FILE INI:
--   a. coin_wallets.diamond_balance (baru, default 0)
--   b. coin_transactions.currency 'koin'/'diamond'
--      (baru, default 'koin' — baris lama tetap 'koin')
--   c. diamond_per_koin() — SATU-SATUNYA tempat angka tukar
--      di DB (cerminan DIAMOND_PER_KOIN = 3 di Edge).
--   d. diamond_price(p_price_koin) — harga diamond untuk
--      bab seharga N koin (N x 3). Dipakai alur buka bab nanti.
--   e. credit_diamonds() — tambah diamond + catat ledger
--      (cerminan credit_coins; internal, tanpa GRANT anon).
--   f. spend_diamonds() — potong diamond untuk belanja
--      (dipakai alur buka bab nanti; internal, tanpa GRANT).
--   g. get_wallet() — saldo koin + diamond sekaligus
--      (BARU; ganti get_coin_balance di Edge).
--   h. claim_mission() — DEFINISI ULANG LENGKAP: hanya
--      'checkin' + 'read', hadiah DIAMOND via credit_diamonds.
--      Tanda tangan kembalian TETAP (reward int, balance int)
--      supaya pemanggil lama tidak pecah — tapi 'balance'
--      di sini artinya SALDO DIAMOND BARU, bukan koin.
--   i. get_coin_history() — DEFINISI ULANG (DROP + CREATE):
--      kolom kembalian bertambah 'currency' supaya riwayat
--      bisa menampilkan koin/diamond per baris.
--   get_mission_status TIDAK didefinisikan ulang: angka
--   hadiahnya IDENTIK (checkin 1/3, read 2) — yang berubah
--   hanya mata uangnya, sekarang diamond (Edge yang
--   memberi label currency di respons API).
--   credit_coins / grant_referral_reward TIDAK DIUBAH:
--   referral + top-up tetap koin.
-- Bergantung pada: sessions, coin_wallets,
-- coin_transactions, mission_claims, reading_seconds_daily,
-- public.jakarta_today() (sudah ada dari migrasi koin).
-- ============================================================

-- ---------- 1. Saldo diamond di dompet ----------
alter table public.coin_wallets
  add column if not exists diamond_balance int not null default 0
  check (diamond_balance >= 0);

-- ---------- 2. Ledger bisa mencatat mata uang ----------
alter table public.coin_transactions
  add column if not exists currency text not null default 'koin'
  check (currency in ('koin', 'diamond'));

-- ============================================================
-- 3. Nilai tukar — SATU-SATUNYA tempat angka 3 ditulis di DB.
--    Mengubah rasio = ubah fungsi ini + konstanta
--    DIAMOND_PER_KOIN di Edge Function (keduanya harus sama).
-- ============================================================
create or replace function public.diamond_per_koin()
returns int
language sql
immutable
as $$
  select 3;
$$;

-- Harga diamond untuk bab seharga N koin (N x 3).
-- Dipakai alur buka bab nanti; belum ada UI yang memanggilnya.
create or replace function public.diamond_price(p_price_koin int)
returns int
language sql
immutable
as $$
  select greatest(coalesce(p_price_koin, 0), 0) * public.diamond_per_koin();
$$;

-- ============================================================
-- 4. Helper internal (TIDAK diberi GRANT ke anon — hanya
--    dipanggil dari dalam fungsi SECURITY DEFINER di bawah,
--    sama seperti credit_coins di migrasi koin).
-- ============================================================

-- Tambah diamond ke dompet + catat di ledger (currency =
-- 'diamond'). Mengembalikan saldo diamond baru. amount
-- negatif ditolak bila saldo tidak cukup.
create or replace function public.credit_diamonds(
  p_author_id uuid, p_amount int, p_source text, p_ref text
)
returns int
language plpgsql
security definer
as $$
declare
  v_new int;
begin
  insert into public.coin_wallets (author_id, balance, diamond_balance)
  values (p_author_id, 0, 0)
  on conflict (author_id) do nothing;

  update public.coin_wallets
  set diamond_balance = diamond_balance + p_amount, updated_at = now()
  where author_id = p_author_id
    and diamond_balance + p_amount >= 0
  returning diamond_balance into v_new;

  if v_new is null then
    raise exception 'Saldo diamond tidak mencukupi.';
  end if;

  insert into public.coin_transactions
    (author_id, amount, currency, source, ref_id)
  values (p_author_id, p_amount, 'diamond', p_source, p_ref);

  return v_new;
end;
$$;

-- Potong diamond untuk belanja (dipakai alur buka bab nanti:
-- pemanggil menghitung harga diamond dulu lewat
-- diamond_price(harga_koin), lalu memanggil fungsi ini
-- dengan source 'purchase' + ref_id id bab/novel).
-- Mengembalikan saldo diamond baru; menolak bila kurang.
create or replace function public.spend_diamonds(
  p_author_id uuid, p_amount int, p_source text, p_ref text
)
returns int
language plpgsql
security definer
as $$
declare
  v_new int;
begin
  if p_amount is null or p_amount < 1 then
    raise exception 'Jumlah diamond tidak valid.';
  end if;
  -- Belanja = credit negatif; credit_diamonds yang menolak
  -- bila saldo tidak cukup.
  v_new := public.credit_diamonds(p_author_id, -p_amount, p_source, p_ref);
  return v_new;
end;
$$;

-- ============================================================
-- 5. RPC dompet — SECURITY DEFINER, author dari token sesi.
-- ============================================================

-- ----- Saldo dompet: koin + diamond sekaligus -----
-- (Pengganti get_coin_balance untuk Edge; get_coin_balance
-- lama tetap ada sebagai fallback bila migrasi ini belum
-- jalan — Edge memakai get_wallet bila ada.)
create or replace function public.get_wallet(
  p_token_hash text
)
returns table (balance int, diamond_balance int)
language plpgsql
security definer
as $$
declare
  v_me uuid;
begin
  select s.author_id into v_me
  from public.sessions s
  where s.token_hash = p_token_hash and s.expires_at > now();
  if v_me is null then raise exception 'sesi tidak valid'; end if;

  insert into public.coin_wallets (author_id, balance, diamond_balance)
  values (v_me, 0, 0)
  on conflict (author_id) do nothing;

  return query
  select w.balance, w.diamond_balance
  from public.coin_wallets w where w.author_id = v_me;
end;
$$;

-- ============================================================
-- 6. Klaim misi — DEFINISI ULANG LENGKAP (hadiah DIAMOND).
--    Menggantikan versi koin dari migrasi coins/cleanup.
--    Semua validasi di sisi server (jangan percaya klaim
--    klien): checkin = streak dihitung dari riwayat klaim,
--    satu klaim per hari (PK mencegah klaim ganda); read =
--    detik server >= 600. Hanya 'checkin' dan 'read' yang
--    dikenali — mission_key lain ditolak di sini.
--    PERHATIAN: kolom kembalian 'balance' di sini artinya
--    SALDO DIAMOND BARU (bukan koin) — Edge memetakannya
--    ke diamond_balance di respons API.
-- ============================================================
create or replace function public.claim_mission(
  p_token_hash text, p_mission_key text
)
returns table (reward int, balance int)
language plpgsql
security definer
as $$
declare
  v_me uuid;
  v_today date;
  v_yesterday date;
  v_consec int := 0;
  v_reward int;
  v_secs int := 0;
  v_bal int;
  v_d date;
  v_cycle_day int;
begin
  select s.author_id into v_me
  from public.sessions s
  where s.token_hash = p_token_hash and s.expires_at > now();
  if v_me is null then raise exception 'sesi tidak valid'; end if;

  v_today := public.jakarta_today();

  if p_mission_key not in ('checkin', 'read') then
    raise exception 'Misi tidak dikenal.';
  end if;

  if exists (
    select 1 from public.mission_claims mc
    where mc.author_id = v_me and mc.mission_key = p_mission_key
      and mc.claim_date = v_today
  ) then
    raise exception 'Misi ini sudah diklaim hari ini.';
  end if;

  if p_mission_key = 'checkin' then
    -- Streak berakhir kemarin (hari ini belum diklaim).
    v_yesterday := v_today - 1;
    v_d := v_yesterday;
    while v_consec < 30 loop
      if exists (
        select 1 from public.mission_claims mc
        where mc.author_id = v_me and mc.mission_key = 'checkin'
          and mc.claim_date = v_d
      ) then
        v_consec := v_consec + 1;
        v_d := v_d - 1;
      else
        exit;
      end if;
    end loop;
    v_cycle_day := (v_consec % 7) + 1;
    v_reward := case when v_cycle_day in (3, 7) then 3 else 1 end;
    insert into public.mission_claims
      (author_id, mission_key, claim_date, streak_day, reward)
    values (v_me, 'checkin', v_today, v_cycle_day, v_reward);
    v_bal := public.credit_diamonds(v_me, v_reward, 'mission_checkin', null);
    return query select v_reward, v_bal;
    return;
  end if;

  if p_mission_key = 'read' then
    select coalesce(rsd.seconds, 0) into v_secs
    from public.reading_seconds_daily rsd
    where rsd.author_id = v_me and rsd.day = v_today;
    if v_secs < 600 then
      raise exception 'Belum cukup — baru % detik dari 600 detik (10 menit).', v_secs;
    end if;
    v_reward := 2;
  end if;

  insert into public.mission_claims
    (author_id, mission_key, claim_date, reward)
  values (v_me, p_mission_key, v_today, v_reward);
  v_bal := public.credit_diamonds(
    v_me, v_reward, 'mission_' || p_mission_key, null
  );
  return query select v_reward, v_bal;
end;
$$;

-- ============================================================
-- 7. Riwayat ledger — DEFINISI ULANG (tambah kolom currency).
--    CREATE OR REPLACE tidak bisa mengubah tipe kembalian,
--    jadi fungsi lama di-DROP dulu baru dibuat lagi.
--    GRANT ikut hilang saat DROP — diberi lagi di bawah.
-- ============================================================
drop function if exists public.get_coin_history(text, int);

create or replace function public.get_coin_history(
  p_token_hash text, p_limit int default 50
)
returns table (
  id uuid, amount int, currency text, source text, ref_id text,
  created_at timestamptz
)
language plpgsql
security definer
stable
as $$
declare
  v_me uuid;
begin
  select s.author_id into v_me
  from public.sessions s
  where s.token_hash = p_token_hash and s.expires_at > now();
  if v_me is null then raise exception 'sesi tidak valid'; end if;

  return query
  select t.id, t.amount, t.currency, t.source, t.ref_id, t.created_at
  from public.coin_transactions t
  where t.author_id = v_me
  order by t.created_at desc
  limit least(greatest(coalesce(p_limit, 50), 1), 100);
end;
$$;

-- ---------- 8. Izin EXECUTE untuk anon (PostgREST) ----------
-- credit_diamonds / spend_diamonds / diamond_per_koin /
-- diamond_price SENGAJA TIDAK diberi izin ke anon (hanya
-- dari dalam fungsi SECURITY DEFINER / alur buka bab nanti).
grant execute on function public.get_wallet(text) to anon;
grant execute on function public.get_coin_history(text, int) to anon;

-- ---------- Verifikasi (opsional, jalankan terpisah) ----------
-- select column_name from information_schema.columns
--  where table_name = 'coin_wallets' and column_name = 'diamond_balance';
--   -- harus 1 baris
-- select column_name from information_schema.columns
--  where table_name = 'coin_transactions' and column_name = 'currency';
--   -- harus 1 baris
-- select proname from pg_proc
--  where proname in ('diamond_per_koin', 'diamond_price',
--    'credit_diamonds', 'spend_diamonds', 'get_wallet',
--    'claim_mission', 'get_coin_history')
--  order by 1;  -- harus 7 baris
-- select public.diamond_per_koin();  -- harus 3
-- select public.diamond_price(3);    -- harus 9
