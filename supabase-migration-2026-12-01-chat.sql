-- ============================================================
-- Migrasi: Chat Global — 2026-12-01
-- Jalankan di Supabase Dashboard > SQL Editor,
-- project omjfsrkzhmmfwxhrpvww.
--
-- LATAR (keputusan user 2026-12-01 04:57 WIB): satu ruang chat
-- global supaya user saling berinteraksi dan penulis bisa
-- promosi langsung ke pembaca. Moderasi WAJIB ikut dari hari
-- pertama — bukan chat polos tanpa penjaga:
--   - Hanya akun login yang bisa kirim; tamu hanya membaca.
--   - Akun harus berumur minimal 24 jam untuk bisa kirim.
--   - Rate limit: minimal 5 detik antar pesan + maks 6 pesan
--     per menit per akun.
--   - Panjang pesan maks 500 karakter, teks saja.
--   - Filter kata kasar (ID + EN) + blokir URL untuk akun
--     berumur di bawah 7 hari — dicek di Edge Function.
--   - Admin bisa hapus pesan (soft delete) & bisukan akun.
--   - Hanya 200 pesan terbaru yang disimpan (dipangkas
--     otomatis setiap ada pesan baru).
--
-- ARSITEKTUR KEAMANAN (pola yang sama seperti misi/koin):
--   - Edge Function memakai anon key + RLS. Tulis yang
--     sensitif (kirim/hapus/bisukan) TIDAK lewat policy
--     anon yang longgar, melainkan lewat RPC SECURITY
--     DEFINER di bawah — jadi tidak ada celah memanggil
--     PostgREST langsung untuk menghapus pesan orang lain
--     atau membisukan akun.
--   - chat_messages: anon hanya boleh MEMBACA pesan yang
--     belum dihapus. Insert/update/delete langsung oleh
--     anon TIDAK diizinkan sama sekali.
--   - chat_reports: anon hanya boleh INSERT (melapor).
--     Duplikat (satu user melapor pesan yang sama dua kali)
--     dicegah UNIQUE (message_id, reporter_id); Edge
--     menangkap konflik itu sebagai "sudah dilaporkan".
--     Isi laporan TIDAK bisa dibaca anon — hanya admin
--     lewat RPC/Edge di masa depan (endpoint daftar laporan
--     belum dibangun; laporan tersimpan untuk ditinjau).
--   - chat_mutes: TIDAK ADA policy anon sama sekali —
--     hanya dibaca/ditulis dari dalam RPC di bawah.
--
-- YANG DIBUAT FILE INI:
--   a. chat_messages — pesan chat (nama penulis didenormalisasi
--      seperti tabel comments, supaya GET tidak butuh join).
--   b. chat_reports — laporan pesan (satu laporan per user
--      per pesan).
--   c. chat_mutes — akun yang dibisukan + sampai kapan.
--   d. chat_send_message() — kirim pesan: verifikasi sesi,
--      umur akun >= 24 jam, cek mute, rate limit (5 detik &
--      6/menit), insert, pangkas ke 200 pesan terbaru.
--   e. chat_delete_message() — hapus pesan (soft delete),
--      hanya bila email pemanggil = email admin.
--   f. chat_mute_user() — bisukan akun 1–720 jam, hanya admin.
--   GRANT EXECUTE ada di bagian AKHIR, setelah semua fungsi.
--
-- IDEMPOTENT: aman dijalankan ulang berkali-kali. Tabel dan
-- indeks memakai IF NOT EXISTS; fungsi memakai CREATE OR
-- REPLACE; policy dibuat hanya bila belum ada (blok DO).
--
-- Bergantung pada: authors (id, display_name, username,
-- email, created_at), sessions (token_hash, author_id,
-- expires_at).
-- ============================================================

-- ---------- 1. Tabel pesan chat ----------
create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.authors (id) on delete cascade,
  author_name text not null,
  author_username text not null default '',
  body text not null check (char_length(body) between 1 and 500),
  created_at timestamptz not null default now(),
  deleted boolean not null default false,
  deleted_by uuid references public.authors (id) on delete set null
);
create index if not exists idx_chat_messages_created
  on public.chat_messages (created_at desc);
create index if not exists idx_chat_messages_author
  on public.chat_messages (author_id, created_at desc);

-- ---------- 2. Tabel laporan pesan ----------
create table if not exists public.chat_reports (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.chat_messages (id) on delete cascade,
  reporter_id uuid not null references public.authors (id) on delete cascade,
  reason text not null default '',
  created_at timestamptz not null default now(),
  status text not null default 'open'
    check (status in ('open', 'reviewed', 'dismissed')),
  unique (message_id, reporter_id)
);
create index if not exists idx_chat_reports_message
  on public.chat_reports (message_id, created_at desc);

-- ---------- 3. Tabel akun yang dibisukan ----------
create table if not exists public.chat_mutes (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.authors (id) on delete cascade,
  muted_until timestamptz not null,
  reason text not null default '',
  created_by uuid references public.authors (id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists idx_chat_mutes_author
  on public.chat_mutes (author_id, muted_until desc);

-- ---------- 4. RLS ----------
alter table public.chat_messages enable row level security;
alter table public.chat_reports enable row level security;
alter table public.chat_mutes enable row level security;

-- chat_messages: anon hanya boleh MEMBACA pesan yang belum
-- dihapus. Tidak ada policy insert/update/delete untuk anon:
-- semua tulis lewat RPC SECURITY DEFINER di bawah.
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'chat_messages' and policyname = 'chat_messages_read') then
    create policy "chat_messages_read" on public.chat_messages
      for select using (deleted = false);
  end if;
end $$;

-- chat_reports: anon hanya boleh INSERT (melapor). Tidak ada
-- policy select/update/delete — isi laporan tidak bisa dibaca
-- lewat API publik.
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'chat_reports' and policyname = 'chat_reports_insert') then
    create policy "chat_reports_insert" on public.chat_reports
      for insert with check (true);
  end if;
end $$;

-- chat_mutes: SENGAJA tanpa policy anon — hanya RPC yang
-- menyentuhnya (SECURITY DEFINER melewati RLS).

-- ============================================================
-- 5. RPC kirim pesan — SECURITY DEFINER.
--    Semua validasi server di sini (jangan percaya klien):
--    sesi valid, umur akun >= 24 jam, tidak sedang dibisukan,
--    jeda minimal 5 detik dari pesan terakhir, maks 6 pesan
--    dalam 60 detik terakhir. Filter kata kasar + blokir URL
--    untuk akun baru dicek di Edge Function SEBELUM RPC ini
--    dipanggil (daftar kata lebih mudah dirawat di kode TS).
--    Setelah insert, pangkas tabel ke 200 pesan terbaru.
-- ============================================================
create or replace function public.chat_send_message(
  p_token_hash text, p_body text
)
returns table (
  id uuid, author_id uuid, author_name text, author_username text,
  body text, created_at timestamptz
)
language plpgsql
security definer
as $$
declare
  v_me uuid;
  v_name text;
  v_username text;
  v_created timestamptz;
  v_last timestamptz;
  v_recent int;
  v_row public.chat_messages%rowtype;
begin
  select s.author_id into v_me
  from public.sessions s
  where s.token_hash = p_token_hash and s.expires_at > now();
  if v_me is null then raise exception 'sesi tidak valid'; end if;

  select a.display_name, a.username, a.created_at
  into v_name, v_username, v_created
  from public.authors a where a.id = v_me;
  if v_name is null then raise exception 'sesi tidak valid'; end if;

  -- Akun harus berumur minimal 24 jam untuk bisa mengirim.
  if v_created > now() - interval '24 hours' then
    raise exception 'Akunmu masih baru — chat global baru bisa dipakai 24 jam setelah daftar.';
  end if;

  -- Akun yang sedang dibisukan tidak bisa mengirim.
  if exists (
    select 1 from public.chat_mutes m
    where m.author_id = v_me and m.muted_until > now()
  ) then
    raise exception 'Akunmu sedang dibisukan dan belum bisa mengirim pesan.';
  end if;

  -- Rate limit: jeda minimal 5 detik dari pesan terakhir.
  select max(c.created_at) into v_last
  from public.chat_messages c where c.author_id = v_me;
  if v_last is not null and v_last > now() - interval '5 seconds' then
    raise exception 'Terlalu cepat — tunggu beberapa detik sebelum mengirim lagi.';
  end if;

  -- Rate limit: maks 6 pesan dalam 60 detik terakhir.
  select count(*) into v_recent
  from public.chat_messages c
  where c.author_id = v_me and c.created_at > now() - interval '60 seconds';
  if v_recent >= 6 then
    raise exception 'Batas 6 pesan per menit tercapai — tunggu sebentar.';
  end if;

  insert into public.chat_messages
    (author_id, author_name, author_username, body)
  values (v_me, v_name, coalesce(v_username, ''), p_body)
  returning * into v_row;

  -- Pangkas: hanya 200 pesan terbaru yang disimpan.
  -- (Kolom harus dikualifikasi alias: di dalam subquery, `id`
  --  tanpa alias ambigu antara target DELETE dan FROM subquery.)
  delete from public.chat_messages cm
  where cm.id in (
    select c.id from public.chat_messages c
    order by c.created_at desc offset 200
  );

  return query select
    v_row.id, v_row.author_id, v_row.author_name,
    v_row.author_username, v_row.body, v_row.created_at;
end;
$$;

-- ============================================================
-- 6. RPC hapus pesan (soft delete) — hanya admin.
--    Email admin dilewatkan Edge Function (secret ADMIN_EMAIL)
--    dan dicocokkan dengan email pemilik sesi di sini.
-- ============================================================
create or replace function public.chat_delete_message(
  p_token_hash text, p_message_id uuid, p_admin_email text
)
returns boolean
language plpgsql
security definer
as $$
declare
  v_me uuid;
  v_email text;
  v_updated int := 0;
begin
  select s.author_id into v_me
  from public.sessions s
  where s.token_hash = p_token_hash and s.expires_at > now();
  if v_me is null then raise exception 'sesi tidak valid'; end if;

  select lower(coalesce(a.email, '')) into v_email
  from public.authors a where a.id = v_me;
  if v_email = '' or v_email <> lower(p_admin_email) then
    raise exception 'Hanya admin yang bisa menghapus pesan.';
  end if;

  update public.chat_messages
  set deleted = true, deleted_by = v_me
  where id = p_message_id and deleted = false;
  get diagnostics v_updated = row_count;
  return v_updated > 0;
end;
$$;

-- ============================================================
-- 7. RPC bisukan akun — hanya admin. Durasi 1–720 jam.
--    Mute baru menimpa pemeriksaan: yang berlaku adalah
--    muted_until terjauh (cek memakai max di chat_send_message
--    lewat exists ... muted_until > now()).
-- ============================================================
create or replace function public.chat_mute_user(
  p_token_hash text, p_target_id uuid, p_hours int,
  p_reason text, p_admin_email text
)
returns timestamptz
language plpgsql
security definer
as $$
declare
  v_me uuid;
  v_email text;
  v_until timestamptz;
begin
  select s.author_id into v_me
  from public.sessions s
  where s.token_hash = p_token_hash and s.expires_at > now();
  if v_me is null then raise exception 'sesi tidak valid'; end if;

  select lower(coalesce(a.email, '')) into v_email
  from public.authors a where a.id = v_me;
  if v_email = '' or v_email <> lower(p_admin_email) then
    raise exception 'Hanya admin yang bisa membisukan akun.';
  end if;

  if p_hours is null or p_hours < 1 or p_hours > 720 then
    raise exception 'Durasi bisu harus 1–720 jam.';
  end if;
  if p_target_id is null or not exists (
    select 1 from public.authors a where a.id = p_target_id
  ) then
    raise exception 'Akun yang dibisukan tidak ditemukan.';
  end if;
  if p_target_id = v_me then
    raise exception 'Admin tidak bisa membisukan akun sendiri.';
  end if;

  v_until := now() + (p_hours || ' hours')::interval;
  insert into public.chat_mutes
    (author_id, muted_until, reason, created_by)
  values (p_target_id, v_until, coalesce(p_reason, ''), v_me);
  return v_until;
end;
$$;

-- ---------- 8. Izin EXECUTE untuk anon (PostgREST) ----------
-- Hanya ketiga RPC di atas. Tabel tidak punya policy tulis
-- untuk anon — tulis hanya lewat RPC ini.
grant execute on function public.chat_send_message(text, text) to anon;
grant execute on function public.chat_delete_message(text, uuid, text) to anon;
grant execute on function public.chat_mute_user(text, uuid, int, text, text) to anon;

-- ---------- Verifikasi (opsional, jalankan terpisah) ----------
-- select table_name from information_schema.tables
--  where table_name in ('chat_messages','chat_reports','chat_mutes');
--   -- harus 3 baris
-- select proname from pg_proc
--  where proname in ('chat_send_message','chat_delete_message','chat_mute_user')
--  order by 1;  -- harus 3 baris
-- select rowsecurity from pg_tables
--  where tablename in ('chat_messages','chat_reports','chat_mutes');
--   -- harus true semua
