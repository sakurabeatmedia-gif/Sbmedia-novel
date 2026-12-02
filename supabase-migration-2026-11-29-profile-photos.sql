-- Nara Novel: foto profil + sampul profil penulis (29 Nov 2026)
-- Kolom baru di authors + RPC update_author_profile diperluas.
-- Param baru punya DEFAULT NULL supaya pemanggilan lama (3 argumen) tetap jalan.
alter table public.authors
  add column if not exists avatar_url text,
  add column if not exists banner_url text;

create or replace function public.update_author_profile(
  p_author_id uuid, p_display_name text, p_bio text,
  p_avatar_url text default null, p_banner_url text default null
)
returns void
language sql
security definer
as $$
  update public.authors
  set display_name = p_display_name,
      bio = p_bio,
      avatar_url = coalesce(p_avatar_url, avatar_url),
      banner_url = coalesce(p_banner_url, banner_url)
  where id = p_author_id;
$$;
