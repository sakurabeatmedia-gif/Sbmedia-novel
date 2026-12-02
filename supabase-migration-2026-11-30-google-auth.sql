-- Nara Novel: login Google (30 Nov 2026)
-- Akun Google tidak punya kata sandi: password_hash/salt jadi boleh NULL.
-- google_id = sub Google (unik), email = email Google (unik bila terisi).
-- Akun lama (Nama + Kata Sandi) tidak berubah; akun Google baru dibuat
-- otomatis saat pertama login, username diambil dari prefix email.
-- Jalankan di Supabase Dashboard > SQL Editor (sekali saja).
alter table public.authors
  add column if not exists google_id text,
  add column if not exists email text;
alter table public.authors
  alter column password_hash drop not null,
  alter column salt drop not null;
create unique index if not exists idx_authors_google_id
  on public.authors (google_id) where google_id is not null;
create unique index if not exists idx_authors_email
  on public.authors (email) where email is not null;

-- RPC penautan akun lama ke Google (security definer, karena anon
-- tidak punya policy UPDATE di tabel authors). Hanya mengisi
-- google_id yang masih kosong, tidak mengubah apa pun yang lain.
create or replace function public.link_author_google(p_author_id uuid, p_google_id text)
returns void
language sql
security definer
as $$
  update public.authors set google_id = p_google_id
  where id = p_author_id and google_id is null;
$$;
