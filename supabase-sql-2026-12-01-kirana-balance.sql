-- ============================================================
-- Saldo akun pribadi @kirana_larasati: 2.000.000 koin + 2.000.000 diamond
-- Akun pribadi user (BUKAN akun admin). Dijalankan MANUAL di SQL Editor.
-- IDEMPOTENT: aman dijalankan berulang kali.
--   - Saldo di-SET ke 2.000.000 (bukan ditambah), jadi tidak berlipat.
--   - Baris ledger hanya dicatat sekali per mata uang (source 'admin_grant').
-- Verifikasi akun: username 'kirana_larasati' ada di tabel authors
--   (Kirana Larasati, id 6ae85ac3-9b80-47f5-ae3c-acb00f5b7df9).
-- ============================================================
do $$
declare
  v_author_id uuid;
begin
  select id into v_author_id
  from public.authors
  where username = 'kirana_larasati';

  if v_author_id is null then
    raise exception 'author dengan username kirana_larasati tidak ditemukan';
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

  raise notice 'Saldo @kirana_larasati diset: 2000000 koin + 2000000 diamond (author_id=%)', v_author_id;
end $$;
