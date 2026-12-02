-- ============================================================
-- Migrasi pengajuan kontrak royalti Nara Novel — 2026-12-01
-- Jalankan di Supabase Dashboard > SQL Editor,
-- project omjfsrkzhmmfwxhrpvww.
--
-- IDEMPOTENT: file ini aman dijalankan ulang berkali-kali.
-- Semua CREATE memakai IF NOT EXISTS, fungsi memakai
-- CREATE OR REPLACE, dan semua GRANT EXECUTE ada di bagian
-- AKHIR, setelah semua fungsi dibuat — jadi tidak ada GRANT
-- yang merujuk fungsi yang belum ada.
--
-- PRINSIP (perintah pemilik): platform TIDAK PERNAH mengunci
-- novel jadi berbayar secara sepihak hanya karena novelnya
-- ramai. Kontrak hanya terjadi kalau penulis sendiri yang
-- mengajukan lewat dashboard akun (opt-in). Kalau penulis mau
-- semua karyanya gratis, ya tetap gratis selamanya.
--
-- Bergantung pada: tabel novels / authors / sessions (sudah
-- ada) dan RPC chapter_word_counts (migrasi
-- 2026-12-01-wordcounts, sudah jalan). Semua tulis/baca data
-- per-pengguna lewat RPC SECURITY DEFINER yang menyelesaikan
-- author dari token sesi — mengikuti pola migrasi fitur
-- 2026-12-01. RLS aktif di tabel baru dan akses anon langsung
-- dicabut; yang diberi izin hanya EXECUTE pada RPC di bawah.
--
-- Peninjauan (setuju/tolak) dilakukan admin — kolom
-- reviewed_at / review_note disiapkan untuk itu. Sampai CMS
-- punya alur tinjauan, admin meninjau lewat SQL Editor / CMS.
-- ============================================================

-- ---------- 1. Tabel pengajuan kontrak ----------
create table if not exists public.contract_applications (
  id uuid primary key default gen_random_uuid(),
  novel_id uuid not null references public.novels (id) on delete cascade,
  author_id uuid not null references public.authors (id) on delete cascade,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected', 'cancelled')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  review_note text
);
create index if not exists idx_contract_applications_author
  on public.contract_applications (author_id, created_at desc);
create index if not exists idx_contract_applications_novel
  on public.contract_applications (novel_id);

-- Satu novel hanya boleh punya SATU pengajuan aktif (masih
-- ditinjau, atau sudah dikontrak). Setelah ditolak atau
-- dibatalkan, penulis boleh mengajukan lagi.
create unique index if not exists idx_contract_applications_active
  on public.contract_applications (novel_id)
  where status in ('pending', 'approved');

-- ---------- 2. RLS: aktif + cabut akses anon langsung ----------
alter table public.contract_applications enable row level security;
revoke all on public.contract_applications from anon, authenticated;

-- ============================================================
-- 3. RPC — semua SECURITY DEFINER, author dari token sesi.
-- ============================================================

-- ----- Ajukan kontrak -----
-- Syarat (aturan pemilik, dicek di sisi server):
--   * novel milik sendiri,
--   * sudah dibaca >= 1.000 kali (kolom novels.read_count),
--   * total kata semua bab >= 5.000 (dihitung lewat RPC
--     chapter_word_counts, sama seperti yang tampil di situs),
--   * tidak ada pengajuan aktif untuk novel itu.
-- Gagal = raise exception dengan pesan jelas (Edge Function
-- meneruskannya ke penulis sebagai pesan error).
create or replace function public.apply_for_contract(
  p_token_hash text, p_novel_id uuid
)
returns table (
  id uuid, novel_id uuid, status text, created_at timestamptz
)
language plpgsql
security definer
as $$
declare
  v_me uuid;
  v_author uuid;
  v_views bigint;
  v_words bigint;
  v_id uuid;
begin
  select s.author_id into v_me
  from public.sessions s
  where s.token_hash = p_token_hash and s.expires_at > now();
  if v_me is null then raise exception 'sesi tidak valid'; end if;

  select n.author_id, coalesce(n.read_count, 0)
    into v_author, v_views
  from public.novels n
  where n.id = p_novel_id;
  if v_author is null then
    raise exception 'Novel tidak ditemukan.';
  end if;
  if v_author <> v_me then
    raise exception 'Novel ini bukan milikmu.';
  end if;
  if v_views < 1000 then
    raise exception 'Novel belum memenuhi syarat: baru % dibaca, butuh 1.000 pembaca.', v_views;
  end if;
  select coalesce(sum(word_count), 0) into v_words
  from public.chapter_word_counts(p_novel_id);
  if v_words < 5000 then
    raise exception 'Novel belum memenuhi syarat: baru % kata, butuh 5.000 kata.', v_words;
  end if;
  if exists (
    select 1 from public.contract_applications ca
    where ca.novel_id = p_novel_id and ca.status in ('pending', 'approved')
  ) then
    raise exception 'Sudah ada pengajuan aktif untuk novel ini.';
  end if;

  insert into public.contract_applications (novel_id, author_id, status)
  values (p_novel_id, v_me, 'pending')
  returning contract_applications.id into v_id;

  return query
  select ca.id, ca.novel_id, ca.status, ca.created_at
  from public.contract_applications ca
  where ca.id = v_id;
end;
$$;

-- ----- Daftar pengajuan milik sendiri -----
create or replace function public.get_my_contract_applications(
  p_token_hash text
)
returns table (
  id uuid, novel_id uuid, novel_title text, status text,
  created_at timestamptz, reviewed_at timestamptz, review_note text
)
language sql
security definer
stable
as $$
  select ca.id, ca.novel_id, n.title, ca.status,
         ca.created_at, ca.reviewed_at, ca.review_note
  from public.contract_applications ca
  join public.sessions s on s.author_id = ca.author_id
  join public.novels n on n.id = ca.novel_id
  where s.token_hash = p_token_hash and s.expires_at > now()
  order by ca.created_at desc;
$$;

-- ----- Batalkan pengajuan (hanya yang masih ditinjau) -----
create or replace function public.cancel_contract_application(
  p_token_hash text, p_application_id uuid
)
returns table (id uuid, novel_id uuid, status text)
language plpgsql
security definer
as $$
declare
  v_me uuid;
  v_status text;
begin
  select s.author_id into v_me
  from public.sessions s
  where s.token_hash = p_token_hash and s.expires_at > now();
  if v_me is null then raise exception 'sesi tidak valid'; end if;

  select ca.status into v_status
  from public.contract_applications ca
  where ca.id = p_application_id and ca.author_id = v_me;
  if not found then
    raise exception 'Pengajuan tidak ditemukan.';
  end if;
  if v_status <> 'pending' then
    raise exception 'Pengajuan sudah tidak bisa dibatalkan (status: %).', v_status;
  end if;

  update public.contract_applications ca
  set status = 'cancelled'
  where ca.id = p_application_id;

  return query
  select ca.id, ca.novel_id, ca.status
  from public.contract_applications ca
  where ca.id = p_application_id;
end;
$$;

-- ---------- 4. Izin EXECUTE untuk anon (PostgREST) ----------
grant execute on function public.apply_for_contract(text, uuid) to anon;
grant execute on function public.get_my_contract_applications(text) to anon;
grant execute on function public.cancel_contract_application(text, uuid) to anon;

-- ---------- Verifikasi (opsional, jalankan terpisah) ----------
-- select proname from pg_proc
--  where proname in ('apply_for_contract',
--    'get_my_contract_applications', 'cancel_contract_application')
--  order by 1;  -- harus 3 baris
-- select * from public.contract_applications;  -- harus 0 baris (kosong)
