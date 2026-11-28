-- ============================================================
-- Migrasi 28 Nov 2026 — Nara Novel (file baru, single-file)
-- Fitur tambahan: komentar, bookmark, like, bio penulis,
-- ubah profil & kata sandi.
-- ============================================================
-- Jalankan di Supabase Dashboard > SQL Editor (New query),
-- salin seluruh isi file ini, lalu klik Run.
-- Novel, bab, ulasan, dan akun yang sudah ada TIDAK dihapus.

-- ---------- Bio penulis ----------
alter table public.authors
  add column if not exists bio text not null default '';

-- ---------- Tabel: comments (komentar novel, tanpa rating) ----------
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  novel_id uuid not null references public.novels (id) on delete cascade,
  author_id uuid references public.authors (id) on delete set null,
  author_name text not null,
  content text not null default '',
  status text not null default 'approved'
    check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

-- ---------- Tabel: bookmarks (simpanan per penulis) ----------
create table if not exists public.bookmarks (
  author_id uuid not null references public.authors (id) on delete cascade,
  novel_id uuid not null references public.novels (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (author_id, novel_id)
);

-- ---------- Tabel: likes (suka per penulis) ----------
create table if not exists public.likes (
  author_id uuid not null references public.authors (id) on delete cascade,
  novel_id uuid not null references public.novels (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (author_id, novel_id)
);

-- ---------- Indeks ----------
create index if not exists idx_comments_novel
  on public.comments (novel_id, created_at asc);
create index if not exists idx_bookmarks_author
  on public.bookmarks (author_id);
create index if not exists idx_likes_author
  on public.likes (author_id);

-- ---------- Aktifkan RLS ----------
alter table public.comments enable row level security;
alter table public.bookmarks enable row level security;
alter table public.likes enable row level security;

-- ---------- Kebijakan: comments ----------
-- Siapa pun boleh membaca komentar yang sudah disetujui.
create policy "comments_read_approved" on public.comments
  for select using (status = 'approved');
-- Siapa pun boleh mengirim komentar baru; langsung tayang.
create policy "comments_insert" on public.comments
  for insert with check (status = 'approved');

-- ---------- Kebijakan: bookmarks ----------
create policy "bookmarks_read" on public.bookmarks
  for select using (true);
create policy "bookmarks_insert" on public.bookmarks
  for insert with check (true);
create policy "bookmarks_delete" on public.bookmarks
  for delete using (true);

-- ---------- Kebijakan: likes ----------
create policy "likes_read" on public.likes
  for select using (true);
create policy "likes_insert" on public.likes
  for insert with check (true);
create policy "likes_delete" on public.likes
  for delete using (true);

-- ---------- Fungsi: ubah profil penulis (security definer) ----------
-- Tabel authors TIDAK punya policy update untuk anon (sengaja:
-- hash kata sandi tidak boleh diubah lewat PostgREST langsung).
-- Edge Function memanggil fungsi ini lewat rpc; fungsi berjalan
-- sebagai pemilik (security definer) dan hanya mengubah baris
-- author_id yang diminta.
create or replace function public.update_author_profile(
  p_author_id uuid, p_display_name text, p_bio text
)
returns void
language sql
security definer
as $$
  update public.authors
  set display_name = p_display_name, bio = p_bio
  where id = p_author_id;
$$;

-- ---------- Fungsi: ganti kata sandi penulis (security definer) ----------
-- Hash + salt dihitung di Edge Function (SHA-256(salt + password)),
-- fungsi ini hanya menyimpan hasilnya untuk author_id yang diminta.
create or replace function public.change_author_password(
  p_author_id uuid, p_password_hash text, p_salt text
)
returns void
language sql
security definer
as $$
  update public.authors
  set password_hash = p_password_hash, salt = p_salt
  where id = p_author_id;
$$;
