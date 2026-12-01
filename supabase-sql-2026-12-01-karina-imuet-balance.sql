-- ============================================================
-- Saldo akun tes @karina_imuet: 2.000.000 koin + 2.000.000 diamond
-- Akun tes (dipakai uji chat global + uji Hubungkan Google).
-- Dijalankan MANUAL di SQL Editor.
-- IDEMPOTENT: aman dijalankan berulang kali.
--   - Saldo di-SET ke 2.000.000 (bukan ditambah), jadi tidak berlipat.
--   - Baris ledger hanya dicatat sekali per mata uang (source 'admin_grant').
-- Verifikasi akun (WAJIB cocok keduanya pada baris yang sama):
--   username 'karina_imuet' DAN email 'sakurabeatmedia@gmail.com'
--   (Karina Imuet, id 7ee71939-09d0-447f-a80b-8e780d745872).
--   Email terverifikasi dari tes browser 2026-12-01 06:55 WIB:
--   akun ini ditautkan ke Google sakurabeatmedia@gmail.com dan
--   kolom email (disabled) di Edit Profil berisi sakurabeatmedia@gmail.com.
--   Bila username/email tidak cocok pada satu baris yang sama,
--   skrip BERHENTI dengan exception — jangan lanjut menebak akun.
-- ============================================================
do $$
declare
  v_author_id uuid;
begin
  select id into v_author_id
  from public.authors
  where username = 'karina_imuet'
    and email = 'sakurabeatmedia@gmail.com';

  if v_author_id is null then
    raise exception 'author dengan username karina_imuet DAN email sakurabeatmedia@gmail.com tidak ditemukan pada satu baris yang sama — grant dibatalkan';
  end if;

  -- 1. Set saldo dompet: 2.000.000 koin + 2.000.000 diamond.
  insert into public.coin_wallets (author_id, balance, diamond_balance)
  values (v_author_id, 2000000, 2000000)
  on conflict (author_id) do update
    set balance = 2000000,
        diamond_balance = 2000000,
        updated_at = now();

  -- 2. Catat di ledger (koin) — hanya sekali.
  insert into public.coin_transactions (author_id, amount, currency, source)
  select v_author_id, 2000000, 'koin', 'admin_grant'
  where not exists (
    select 1 from public.coin_transactions
    where author_id = v_author_id
      and currency = 'koin'
      and source = 'admin_grant'
  );

  -- 3. Catat di ledger (diamond) — hanya sekali.
  insert into public.coin_transactions (author_id, amount, currency, source)
  select v_author_id, 2000000, 'diamond', 'admin_grant'
  where not exists (
    select 1 from public.coin_transactions
    where author_id = v_author_id
      and currency = 'diamond'
      and source = 'admin_grant'
  );

  raise notice 'Saldo @karina_imuet diset: 2000000 koin + 2000000 diamond (author_id=%)', v_author_id;
end $$;
