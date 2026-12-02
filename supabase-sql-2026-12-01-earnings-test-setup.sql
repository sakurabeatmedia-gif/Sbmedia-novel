-- ============================================================
-- Penyiapan UJI fitur Penghasilan Penulis (earnings).
-- Dijalankan MANUAL di SQL Editor, SETELAH Edge v53 live.
-- HANYA untuk akun tes. IDEMPOTENT: aman dijalankan berulang.
--
-- Bagian A — Setujui kontrak TES untuk @ujipremium1
--   (author 708fe27a-3355-4121-8b0f-9cc5bbd7c4e7)
--   pada novel tes "Novel Uji Premium (Tes)"
--   (31be66c3-688a-4f2a-945a-c79cc59e2ee6).
--   Bila sudah ada pengajuan aktif (pending) untuk novel itu,
--   ubah jadi approved; bila belum ada, sisipkan approved.
--   Bila sudah approved, tidak diubah apa-apa.
--   review_note menandai ini kontrak TES (bukan kontrak nyata).
--
-- Bagian B — Grant saldo untuk @ujipremium2 (pembayar uji)
--   (author 3fb28fd1-795f-467b-9024-65fe6f6ada4c):
--   SET 2.000.000 koin + 2.000.000 diamond (bukan ditambah),
--   ledger admin_grant dicatat sekali per mata uang.
--   Penjaga: username 'ujipremium2' harus cocok dengan id itu.
-- ============================================================
do $$
declare
  v_p1 uuid := '708fe27a-3355-4121-8b0f-9cc5bbd7c4e7';
  v_novel_test uuid := '31be66c3-688a-4f2a-945a-c79cc59e2ee6';
  v_p2 uuid := '3fb28fd1-795f-467b-9024-65fe6f6ada4c';
  v_app_id uuid;
  v_app_status text;
begin
  -- ---------- Bagian A: kontrak tes approved ----------
  select id, status into v_app_id, v_app_status
  from public.contract_applications
  where novel_id = v_novel_test
    and status in ('pending', 'approved')
  limit 1;

  if v_app_id is null then
    insert into public.contract_applications
      (novel_id, author_id, status, reviewed_at, review_note)
    values
      (v_novel_test, v_p1, 'approved', now(),
       'Uji fitur penghasilan (tes) — bukan kontrak nyata.');
    raise notice 'Kontrak TES disisipkan approved untuk novel %', v_novel_test;
  elsif v_app_status = 'pending' then
    update public.contract_applications
    set status = 'approved', reviewed_at = now(),
        review_note = 'Uji fitur penghasilan (tes) — bukan kontrak nyata.'
    where id = v_app_id;
    raise notice 'Pengajuan pending % diubah jadi approved (tes).', v_app_id;
  else
    raise notice 'Kontrak TES sudah approved (%), tidak diubah.', v_app_id;
  end if;

  -- ---------- Bagian B: grant ujipremium2 ----------
  if not exists (
    select 1 from public.authors
    where id = v_p2 and username = 'ujipremium2'
  ) then
    raise exception 'author ujipremium2 (id %) tidak ditemukan — grant dibatalkan', v_p2;
  end if;

  insert into public.coin_wallets (author_id, balance, diamond_balance)
  values (v_p2, 2000000, 2000000)
  on conflict (author_id) do update
    set balance = 2000000,
        diamond_balance = 2000000,
        updated_at = now();

  insert into public.coin_transactions (author_id, amount, currency, source)
  select v_p2, 2000000, 'koin', 'admin_grant'
  where not exists (
    select 1 from public.coin_transactions
    where author_id = v_p2 and currency = 'koin' and source = 'admin_grant'
  );

  insert into public.coin_transactions (author_id, amount, currency, source)
  select v_p2, 2000000, 'diamond', 'admin_grant'
  where not exists (
    select 1 from public.coin_transactions
    where author_id = v_p2 and currency = 'diamond' and source = 'admin_grant'
  );

  raise notice 'Saldo @ujipremium2 diset: 2000000 koin + 2000000 diamond.';
end $$;

-- ---------- Verifikasi (jalankan terpisah setelah blok di atas) ----------
-- select novel_id, author_id, status, review_note
-- from public.contract_applications
-- where novel_id = '31be66c3-688a-4f2a-945a-c79cc59e2ee6'
--   and status in ('pending', 'approved');
-- select a.username, w.balance, w.diamond_balance
-- from public.coin_wallets w join public.authors a on a.id = w.author_id
-- where a.username = 'ujipremium2';
-- select count(*) as ledger_admin_grant_rows
-- from public.coin_transactions
-- where author_id = '3fb28fd1-795f-467b-9024-65fe6f6ada4c'
--   and source = 'admin_grant';
