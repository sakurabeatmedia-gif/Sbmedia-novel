-- Nara Novel: tabel sesi login (30 Nov 2026)
-- Menyimpan token sesi login (hash SHA-256) supaya Edge Function
-- bisa memverifikasi token "sess_..." di header Authorization dan
-- mencabut sesi saat logout. Token mentah TIDAK PERNAH disimpan di
-- sini — hanya hash-nya. Sesi berlaku 30 hari sejak dibuat, dan
-- last_used_at diperbarui Edge Function setiap kali token dipakai.
-- Jalankan di Supabase Dashboard > SQL Editor (sekali saja).
create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.authors (id) on delete cascade,
  token_hash text not null unique,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '30 days'),
  last_used_at timestamptz not null default now()
);

-- ---------- Indeks ----------
create index if not exists idx_sessions_token_hash on public.sessions (token_hash);
create index if not exists idx_sessions_author on public.sessions (author_id);

-- ---------- Aktifkan RLS ----------
alter table public.sessions enable row level security;

-- ---------- Kebijakan: sessions ----------
-- Edge Function memanggil lewat anon key dan memeriksa token_hash
-- sendiri sebelum membaca/menghapus baris, jadi policy anon
-- memakai using (true) seperti tabel lain. Token mentah tidak
-- pernah dikirim ke klien selain saat login/register.
create policy "sessions_insert" on public.sessions
  for insert with check (true);
create policy "sessions_read" on public.sessions
  for select using (true);
create policy "sessions_update" on public.sessions
  for update using (true) with check (true);
create policy "sessions_delete" on public.sessions
  for delete using (true);
