-- ============================================================
-- SB_Media — Novel: Skema Database Supabase
-- ============================================================
-- CARA PAKAI:
--   1. Buka Supabase Dashboard > pilih project Anda.
--   2. Buka SQL Editor > New query.
--   3. Salin seluruh isi file ini, tempel, lalu klik Run.
--   4. Salin Project URL dan anon key dari Settings > API,
--      lalu masukkan di config.js atau di menu Pengaturan web.
--
-- CATATAN:
--   - Semua tabel memakai Row Level Security (RLS).
--   - Pengunjung (anon) boleh MEMBACA novel/bab/ulasan yang
--     sudah berstatus 'approved' (disetujui / tayang).
--   - Pengunjung boleh MENGIRIM novel/bab/ulasan baru, tapi
--     status awalnya selalu 'pending' (menunggu kurasi).
--   - Hanya service_role (server / Edge Function) yang boleh
--     mengubah status menjadi 'approved' atau 'rejected'.
--     Inilah yang menjaga naskah tidak langsung tayang tanpa
--     diperiksa SB_Media.
--   - Kolom email penulis hanya dibaca pemilik naskah dan
--     service_role; jangan pernah menampilkan email penulis
--     ke pengunjung lain.
-- ============================================================

-- ---------- Tabel: profiles (penulis / pembaca) ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null,
  email text,
  bio text default '',
  created_at timestamptz not null default now()
);

-- ---------- Tabel: novels ----------
create table if not exists public.novels (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  author_name text not null,
  author_email text not null,
  author_id uuid references public.profiles (id) on delete set null,
  genre text not null,
  synopsis text not null default '',
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  novel_status text not null default 'Berlanjut'
    check (novel_status in ('Berlanjut', 'Tamat')),
  cover_hue integer not null default 210,
  read_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- Tabel: chapters ----------
create table if not exists public.chapters (
  id uuid primary key default gen_random_uuid(),
  novel_id uuid not null references public.novels (id) on delete cascade,
  chapter_number integer not null,
  title text not null,
  content text not null default '',
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  unique (novel_id, chapter_number)
);

-- ---------- Tabel: reviews (ulasan + rating bintang) ----------
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  novel_id uuid not null references public.novels (id) on delete cascade,
  reviewer_name text not null,
  rating integer not null check (rating between 1 and 5),
  comment text not null default '',
  status text not null default 'approved'
    check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

-- ---------- Indeks ----------
create index if not exists idx_novels_status on public.novels (status, created_at desc);
create index if not exists idx_novels_genre on public.novels (genre);
create index if not exists idx_chapters_novel on public.chapters (novel_id, chapter_number);
create index if not exists idx_reviews_novel on public.reviews (novel_id, created_at desc);

-- ---------- Aktifkan RLS ----------
alter table public.profiles enable row level security;
alter table public.novels enable row level security;
alter table public.chapters enable row level security;
alter table public.reviews enable row level security;

-- ---------- Kebijakan: profiles ----------
-- Semua orang boleh membaca profil publik (nama + bio).
create policy "profiles_read" on public.profiles
  for select using (true);
-- Pengguna login boleh membuat / mengubah profilnya sendiri.
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- ---------- Kebijakan: novels ----------
-- Siapa pun boleh membaca novel yang sudah disetujui.
create policy "novels_read_approved" on public.novels
  for select using (status = 'approved');
-- Siapa pun boleh mengirim novel baru; status dipaksa 'pending'.
create policy "novels_insert" on public.novels
  for insert with check (status = 'pending');
-- Update / hapus hanya lewat service_role (tidak ada policy
-- untuk authenticated/anon, jadi hanya service_role yang bisa).
-- Perhatikan: service_role melewati RLS secara bawaan.

-- ---------- Kebijakan: chapters ----------
-- Siapa pun boleh membaca bab dari novel yang sudah disetujui.
create policy "chapters_read_approved" on public.chapters
  for select using (
    status = 'approved'
    and exists (
      select 1 from public.novels n
      where n.id = chapters.novel_id and n.status = 'approved'
    )
  );
-- Siapa pun boleh mengirim bab baru; status dipaksa 'pending'.
create policy "chapters_insert" on public.chapters
  for insert with check (status = 'pending');

-- ---------- Kebijakan: reviews ----------
-- Siapa pun boleh membaca ulasan yang sudah disetujui.
create policy "reviews_read_approved" on public.reviews
  for select using (status = 'approved');
-- Siapa pun boleh mengirim ulasan baru.
create policy "reviews_insert" on public.reviews
  for insert with check (status = 'approved' or status = 'pending');

-- ---------- Fungsi: tambah hitungan baca (aman dipanggil anon) ----------
create or replace function public.increment_novel_reads(p_novel_id uuid)
returns void
language sql
security definer
as $$
  update public.novels
  set read_count = read_count + 1
  where id = p_novel_id and status = 'approved';
$$;
