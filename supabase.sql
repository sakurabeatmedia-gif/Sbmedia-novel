-- ============================================================
-- SB_Media — Novel: Skema Database Supabase
-- ============================================================
-- CARA PAKAI:
--   1. Buka Supabase Dashboard > pilih project Anda.
--   2. Buka SQL Editor > New query.
--   3. Salin seluruh isi file ini, tempel, lalu klik Run.
--   4. Deploy Edge Function (supabase/functions/api) dan atur secrets-nya
--      (lihat README.md). TIDAK ADA kunci Supabase di kode
--      website: frontend hanya bicara ke Edge Function, Edge Function yang
--      memegang anon key sebagai secret.
--
-- CATATAN ARSITEKTUR — KENAPA ANON KEY + RLS, BUKAN service_role:
--   - Edge Function memanggil Supabase REST API memakai ANON KEY.
--     Anon key tunduk pada Row Level Security (RLS), jadi
--     Edge Function tidak bisa membaca/mengubah apa pun di luar
--     policy di bawah ini.
--   - service_role key MELEWATI RLS sepenuhnya. Jika kunci itu
--     bocor atau dipakai Edge Function, siapa pun yang menguasai Edge Function
--     bisa mengubah status naskah, menghapus data, dan membaca
--     hash kata sandi tanpa batas. Karena itu service_role
--     TIDAK PERNAH dipakai di sini, baik di website maupun di
--     Edge Function. Tidak ada kurasi manual: naskah baru langsung
--     tayang dengan status 'approved' (Edge Function memaksa
--     status 'approved' saat insert).
--
--   - Semua tabel memakai RLS.
--   - Pengunjung (anon, lewat Edge Function) boleh MEMBACA novel/bab/
--     ulasan yang sudah berstatus 'approved'.
--   - Pengunjung boleh MENGIRIM novel/bab/ulasan baru, tapi
--     status awalnya selalu 'approved' (langsung tayang,
--     tanpa antrean kurasi).
--   - Tabel authors: anon boleh membaca data akun (untuk login)
--     dan mendaftarkan akun baru. Hash kata sandi memang
--     tersimpan di tabel ini, tapi kata sandi aslinya tidak
--     pernah disimpan, dan RLS tidak mengizinkan anon mengubah
--     atau menghapus akun.
--   - Form Tulis Novel TIDAK LAGI meminta email penulis.
--     Penulis diidentifikasi lewat akun login (tabel authors).
--     Kolom author_email dihapus; kontak resmi SB_Media hanya
--     lewat email sakurabeatmedia@gmail.com (lihat website).
-- ============================================================

-- ---------- Tabel: authors (akun penulis, auth sederhana MVP) ----------
-- Auth ini SEDERHANA untuk MVP, bukan auth kelas produksi
-- seperti Supabase Auth. Kata sandi tidak pernah disimpan dalam
-- bentuk asli: yang disimpan hanya salt acak + hash
-- SHA-256(salt + password). Hash dibuat di Edge Function (register).
-- Lihat README.md.
create table if not exists public.authors (
  id uuid primary key default gen_random_uuid(),
  username text not null unique,
  display_name text not null,
  password_hash text not null,
  salt text not null,
  created_at timestamptz not null default now()
);

-- ---------- Tabel: novels ----------
create table if not exists public.novels (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  author_name text not null,
  author_id uuid references public.authors (id) on delete set null,
  genre text not null,
  -- Genre: 1-10 genre per novel (array). genre = genre pertama
  -- (utama), untuk kompatibilitas. Boleh genre tulisan sendiri.
  genres text[] not null default '{}',
  synopsis text not null default '',
  cover_url text,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  novel_status text not null default 'Berlanjut'
    check (novel_status in ('Berlanjut', 'Tamat')),
  cover_hue integer not null default 210,
  read_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Migrasi dari skema lama (jika tabel sudah ada):
-- tambah kolom author_id dan hapus kolom email penulis.
alter table public.novels
  add column if not exists author_id uuid references public.authors (id) on delete set null;
alter table public.novels add column if not exists cover_url text;
alter table public.novels drop column if exists author_email;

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
create index if not exists idx_authors_username on public.authors (username);
create index if not exists idx_novels_status on public.novels (status, created_at desc);
create index if not exists idx_novels_genre on public.novels (genre);
create index if not exists idx_novels_author on public.novels (author_id);
create index if not exists idx_chapters_novel on public.chapters (novel_id, chapter_number);
create index if not exists idx_reviews_novel on public.reviews (novel_id, created_at desc);

-- ---------- Aktifkan RLS ----------
alter table public.authors enable row level security;
alter table public.novels enable row level security;
alter table public.chapters enable row level security;
alter table public.reviews enable row level security;

-- ---------- Kebijakan: authors ----------
-- Anon (lewat Edge Function) boleh membaca akun untuk login.
create policy "authors_read" on public.authors
  for select using (true);
-- Anon boleh mendaftarkan akun baru. Edge Function memeriksa dulu
-- apakah username sudah dipakai sebelum insert.
create policy "authors_insert" on public.authors
  for insert with check (true);
-- Tidak ada policy update/delete untuk anon: akun tidak bisa
-- diubah atau dihapus lewat API publik.

-- ---------- Kebijakan: novels ----------
-- Siapa pun boleh membaca novel yang sudah disetujui.
create policy "novels_read_approved" on public.novels
  for select using (status = 'approved');
-- Siapa pun boleh mengirim novel baru; novel langsung tayang,
-- status dipaksa 'approved' (tidak ada antrean kurasi).
create policy "novels_insert" on public.novels
  for insert with check (status = 'approved');
-- Pemilik boleh mengedit novelnya yang sudah terbit (Edge Function
-- memeriksa author_id sebelum update; policy hanya memastikan
-- baris tetap berstatus 'approved').
create policy "novels_update" on public.novels
  for update using (status = 'approved')
  with check (status = 'approved');
-- Pemilik boleh menghapus novelnya (Edge Function memeriksa
-- author_id sebelum delete; bab dan ulasan ikut terhapus
-- lewat ON DELETE CASCADE).
create policy "novels_delete" on public.novels
  for delete using (status = 'approved');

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
-- Siapa pun boleh mengirim bab baru; bab langsung tayang,
-- status dipaksa 'approved' (tidak ada antrean kurasi).
create policy "chapters_insert" on public.chapters
  for insert with check (status = 'approved');
-- Pemilik boleh mengedit bab novelnya yang sudah terbit.
create policy "chapters_update" on public.chapters
  for update using (status = 'approved')
  with check (status = 'approved');
-- Pemilik boleh menghapus bab novelnya (Edge Function memeriksa
-- author_id novelnya sebelum delete).
create policy "chapters_delete" on public.chapters
  for delete using (status = 'approved');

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

-- ---------- Storage: bucket "covers" (sampul novel) ----------
-- Bucket publik: siapa pun boleh MEMBACA sampul (supaya sampul
-- tampil di kartu novel), tapi mengunggah hanya lewat anon key
-- + Edge Function (validasi tipe dan ukuran dilakukan Edge Function sebelum
-- upload: hanya JPG/PNG/WebP, maksimal 2 MB). Buat bucket ini
-- sebelum mengunggah sampul pertama; tanpa bucket, upload
-- sampul akan gagal.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('covers', 'covers', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = 2097152,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

-- Kebijakan Storage untuk bucket covers (dibuat sekali saja,
-- aman dijalankan ulang).
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'covers_read') then
    create policy "covers_read" on storage.objects
      for select to public using (bucket_id = 'covers');
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'covers_insert_anon') then
    create policy "covers_insert_anon" on storage.objects
      for insert to anon with check (bucket_id = 'covers');
  end if;
end $$;

-- ---------- Tabel: site_banners (banner Beranda, dikelola CMS) ----------
-- Satu baris = satu slide. Banner tampil di Beranda bila is_active
-- true, diurutkan sort_order. Gambar diunggah lewat Edge Function
-- (endpoint upload-cover, bucket "covers") lalu URL-nya disimpan
-- di image_url. Bila tabel kosong / API gagal, situs memakai
-- 4 slide bawaan yang tertulis di index.html.
create table if not exists public.site_banners (
  id uuid primary key default gen_random_uuid(),
  badge text not null default '',
  title text not null,
  subtitle text not null default '',
  image_url text not null,
  btn1_text text not null default '',
  btn1_target text not null default 'tulis',
  btn2_text text not null default '',
  btn2_target text not null default 'event',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------- Tabel: site_events (event, dikelola CMS) ----------
-- Event pertama (sort_order terkecil) yang aktif tampil sebagai
-- kartu utama di halaman Event; sisanya disebut di baris
-- "Event lain:". Isi (body) hanya tampil untuk event utama.
-- Paragraf dipisah baris kosong.
create table if not exists public.site_events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Kebijakan RLS banner & event (aman dijalankan ulang).
-- Kunci anon TIDAK PERNAH ada di frontend — hanya Edge Function
-- yang memegangnya, dan Edge Function memeriksa admin (username
-- di ADMIN_USERNAMES) sebelum tulis. Jadi policy tulis memakai
-- using (true); baca juga using (true) supaya CMS bisa melihat
-- baris non-aktif, sementara endpoint publik menyaring
-- is_active = true di query-nya.
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'site_banners' and policyname = 'site_banners_read') then
    create policy "site_banners_read" on public.site_banners for select using (true);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'site_banners' and policyname = 'site_banners_write') then
    create policy "site_banners_write" on public.site_banners for insert with check (true);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'site_banners' and policyname = 'site_banners_update') then
    create policy "site_banners_update" on public.site_banners for update using (true) with check (true);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'site_banners' and policyname = 'site_banners_delete') then
    create policy "site_banners_delete" on public.site_banners for delete using (true);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'site_events' and policyname = 'site_events_read') then
    create policy "site_events_read" on public.site_events for select using (true);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'site_events' and policyname = 'site_events_write') then
    create policy "site_events_write" on public.site_events for insert with check (true);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'site_events' and policyname = 'site_events_update') then
    create policy "site_events_update" on public.site_events for update using (true) with check (true);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'site_events' and policyname = 'site_events_delete') then
    create policy "site_events_delete" on public.site_events for delete using (true);
  end if;
end $$;
