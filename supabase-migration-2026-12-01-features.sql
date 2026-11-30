-- ============================================================
-- Migrasi fitur retensi Nara Novel — 2026-12-01
-- Jalankan di Supabase Dashboard > SQL Editor,
-- project omjfsrkzhmmfwxhrpvww.
--
-- IDEMPOTENT: file ini aman dijalankan ulang berkali-kali.
-- Semua CREATE memakai IF NOT EXISTS, semua ALTER memakai
-- ADD COLUMN IF NOT EXISTS, semua fungsi memakai CREATE OR
-- REPLACE, dan semua GRANT EXECUTE ada di bagian 11 (PALING
-- AKHIR), setelah semua fungsi dibuat di bagian 10 — jadi
-- tidak ada GRANT yang merujuk fungsi yang belum ada.
-- ============================================================
--
-- Isi: progres baca server, draf + autosave, follow + notifikasi,
-- komentar berbalas + suka, ulasan per pengguna, jadwal terbit +
-- status draf + label dewasa, laporan konten.
--
-- Semua tulis/baca data per-pengguna lewat RPC SECURITY DEFINER
-- yang menyelesaikan author_id dari token sesi (p_token_hash),
-- mengikuti pola migrasi keamanan 2026-12-01. RLS aktif di semua
-- tabel baru dan akses anon langsung dicabut; yang diberi izin
-- hanya EXECUTE pada RPC di bawah.
-- ============================================================

-- ---------- 1. Kolom baru di novels ----------
alter table public.novels
  add column if not exists publish_at timestamptz,
  add column if not exists is_mature boolean not null default false;

-- Status 'draft': novel hanya terlihat oleh penulisnya.
-- Check constraint lama hanya mengizinkan pending/approved/rejected.
do $$
begin
  alter table public.novels drop constraint if exists novels_status_check;
  alter table public.novels
    add constraint novels_status_check
    check (status in ('pending', 'approved', 'rejected', 'draft'));
exception when others then
  raise notice 'constraint status novels sudah sesuai / dilewati: %', sqlerrm;
end $$;

create index if not exists idx_novels_publish_at
  on public.novels (publish_at);

-- ---------- 2. Komentar berbalas + suka ----------
alter table public.comments
  add column if not exists parent_id uuid
    references public.comments (id) on delete cascade,
  add column if not exists likes integer not null default 0;

create index if not exists idx_comments_parent
  on public.comments (parent_id);

create table if not exists public.comment_likes (
  comment_id uuid not null references public.comments (id) on delete cascade,
  author_id uuid not null references public.authors (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (comment_id, author_id)
);
create index if not exists idx_comment_likes_author
  on public.comment_likes (author_id);

-- ---------- 3. Ulasan per pengguna ----------
-- Satu pengguna = satu ulasan per novel (bisa diperbarui).
alter table public.reviews
  add column if not exists author_id uuid
    references public.authors (id) on delete set null;
create unique index if not exists idx_reviews_novel_author
  on public.reviews (novel_id, author_id)
  where author_id is not null;

-- ---------- 4. Progres baca (ikut akun) ----------
create table if not exists public.reading_progress (
  author_id uuid not null references public.authors (id) on delete cascade,
  novel_id uuid not null references public.novels (id) on delete cascade,
  chapter_id uuid references public.chapters (id) on delete set null,
  chapter_index integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (author_id, novel_id)
);
create index if not exists idx_reading_progress_novel
  on public.reading_progress (novel_id);

-- ---------- 5. Draf (autosave server) ----------
create table if not exists public.drafts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.authors (id) on delete cascade,
  novel_id uuid references public.novels (id) on delete set null,
  title text not null default '',
  synopsis text not null default '',
  genre text not null default '',
  content jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_drafts_author
  on public.drafts (author_id, updated_at desc);

-- ---------- 6. Follow penulis ----------
create table if not exists public.follows (
  follower_id uuid not null references public.authors (id) on delete cascade,
  author_id uuid not null references public.authors (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, author_id),
  check (follower_id <> author_id)
);
create index if not exists idx_follows_author
  on public.follows (author_id);

-- ---------- 7. Notifikasi in-app ----------
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.authors (id) on delete cascade,
  type text not null default 'chapter',
  title text not null default '',
  body text not null default '',
  link text not null default '',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_notifications_author
  on public.notifications (author_id, created_at desc);

-- ---------- 8. Laporan konten ----------
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references public.authors (id) on delete set null,
  target_type text not null check (target_type in ('novel', 'comment')),
  target_id uuid not null,
  reason text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists idx_reports_target
  on public.reports (target_type, target_id);

-- ---------- 9. RLS: aktif + cabut akses anon langsung ----------
alter table public.reading_progress enable row level security;
alter table public.drafts enable row level security;
alter table public.follows enable row level security;
alter table public.notifications enable row level security;
alter table public.reports enable row level security;
alter table public.comment_likes enable row level security;

revoke all on public.reading_progress from anon, authenticated;
revoke all on public.drafts from anon, authenticated;
revoke all on public.follows from anon, authenticated;
revoke all on public.notifications from anon, authenticated;
revoke all on public.reports from anon, authenticated;
revoke all on public.comment_likes from anon, authenticated;

-- ============================================================
-- 10. RPC — semua SECURITY DEFINER, author dari token sesi.
-- ============================================================

-- ----- Progres baca -----
create or replace function public.save_reading_progress(
  p_token_hash text, p_novel_id uuid, p_chapter_id uuid, p_chapter_index int
)
returns void
language sql
security definer
as $$
  insert into public.reading_progress
    (author_id, novel_id, chapter_id, chapter_index, updated_at)
  select s.author_id, p_novel_id, p_chapter_id, p_chapter_index, now()
  from public.sessions s
  where s.token_hash = p_token_hash and s.expires_at > now()
  on conflict (author_id, novel_id) do update
    set chapter_id = excluded.chapter_id,
        chapter_index = excluded.chapter_index,
        updated_at = now();
$$;

create or replace function public.get_reading_progress(p_token_hash text)
returns table (
  novel_id uuid, chapter_id uuid, chapter_index int, updated_at timestamptz
)
language sql
security definer
stable
as $$
  select rp.novel_id, rp.chapter_id, rp.chapter_index, rp.updated_at
  from public.reading_progress rp
  join public.sessions s on s.author_id = rp.author_id
  where s.token_hash = p_token_hash and s.expires_at > now()
  order by rp.updated_at desc;
$$;

-- ----- Draf -----
create or replace function public.save_draft(
  p_token_hash text, p_draft_id uuid, p_novel_id uuid,
  p_title text, p_synopsis text, p_genre text, p_content jsonb
)
returns uuid
language plpgsql
security definer
as $$
declare
  v_author uuid;
  v_id uuid;
begin
  select s.author_id into v_author
  from public.sessions s
  where s.token_hash = p_token_hash and s.expires_at > now();
  if v_author is null then raise exception 'sesi tidak valid'; end if;
  if p_draft_id is not null then
    update public.drafts
    set novel_id = p_novel_id, title = p_title, synopsis = p_synopsis,
        genre = p_genre, content = p_content, updated_at = now()
    where id = p_draft_id and author_id = v_author
    returning id into v_id;
    if v_id is not null then return v_id; end if;
  end if;
  insert into public.drafts
    (author_id, novel_id, title, synopsis, genre, content)
  values (v_author, p_novel_id, p_title, p_synopsis, p_genre, p_content)
  returning id into v_id;
  return v_id;
end;
$$;

create or replace function public.get_drafts(p_token_hash text)
returns table (
  id uuid, novel_id uuid, title text, synopsis text, genre text,
  content jsonb, updated_at timestamptz
)
language sql
security definer
stable
as $$
  select d.id, d.novel_id, d.title, d.synopsis, d.genre, d.content, d.updated_at
  from public.drafts d
  join public.sessions s on s.author_id = d.author_id
  where s.token_hash = p_token_hash and s.expires_at > now()
  order by d.updated_at desc;
$$;

create or replace function public.delete_draft(p_token_hash text, p_draft_id uuid)
returns void
language sql
security definer
as $$
  delete from public.drafts d
  using public.sessions s
  where s.token_hash = p_token_hash and s.expires_at > now()
    and d.author_id = s.author_id and d.id = p_draft_id;
$$;

-- ----- Follow -----
create or replace function public.toggle_follow(p_token_hash text, p_author_id uuid)
returns table (followed boolean, follower_count bigint)
language plpgsql
security definer
as $$
declare
  v_me uuid;
  v_now boolean;
begin
  select s.author_id into v_me
  from public.sessions s
  where s.token_hash = p_token_hash and s.expires_at > now();
  if v_me is null then raise exception 'sesi tidak valid'; end if;
  if v_me = p_author_id then raise exception 'tidak bisa mengikuti diri sendiri'; end if;
  if exists (select 1 from public.follows where follower_id = v_me and author_id = p_author_id) then
    delete from public.follows where follower_id = v_me and author_id = p_author_id;
    v_now := false;
  else
    insert into public.follows (follower_id, author_id) values (v_me, p_author_id);
    v_now := true;
  end if;
  return query select v_now, count(*)::bigint
    from public.follows where author_id = p_author_id;
end;
$$;

create or replace function public.get_followed_authors(p_token_hash text)
returns table (author_id uuid)
language sql
security definer
stable
as $$
  select f.author_id
  from public.follows f
  join public.sessions s on s.author_id = f.follower_id
  where s.token_hash = p_token_hash and s.expires_at > now();
$$;

create or replace function public.get_author_public(p_username text)
returns table (
  id uuid, username text, display_name text, bio text,
  avatar_url text, banner_url text,
  follower_count bigint, following_count bigint, novel_count bigint,
  total_reads bigint
)
language sql
security definer
stable
as $$
  select a.id, a.username, a.display_name, a.bio, a.avatar_url, a.banner_url,
    (select count(*) from public.follows where author_id = a.id),
    (select count(*) from public.follows where follower_id = a.id),
    (select count(*) from public.novels n
      where n.author_id = a.id and n.status = 'approved'
        and (n.publish_at is null or n.publish_at <= now())),
    (select coalesce(sum(n.read_count), 0) from public.novels n
      where n.author_id = a.id and n.status = 'approved'
        and (n.publish_at is null or n.publish_at <= now()))
  from public.authors a
  where lower(a.username) = lower(p_username);
$$;

-- ----- Notifikasi -----
-- Dipanggil Edge Function saat penulis terbit bab baru.
-- p_token_hash harus milik penulis bab itu (dicek di dalam).
create or replace function public.notify_followers(
  p_token_hash text, p_author_id uuid,
  p_type text, p_title text, p_body text, p_link text
)
returns void
language sql
security definer
as $$
  insert into public.notifications (author_id, type, title, body, link)
  select f.follower_id, p_type, p_title, p_body, p_link
  from public.follows f
  join public.sessions s on s.author_id = f.author_id
  where f.author_id = p_author_id
    and s.token_hash = p_token_hash and s.expires_at > now();
$$;

create or replace function public.get_notifications(p_token_hash text)
returns table (
  id uuid, type text, title text, body text, link text,
  is_read boolean, created_at timestamptz
)
language sql
security definer
stable
as $$
  select n.id, n.type, n.title, n.body, n.link, n.is_read, n.created_at
  from public.notifications n
  join public.sessions s on s.author_id = n.author_id
  where s.token_hash = p_token_hash and s.expires_at > now()
  order by n.created_at desc
  limit 50;
$$;

create or replace function public.mark_notifications_read(
  p_token_hash text, p_ids uuid[] default null
)
returns void
language sql
security definer
as $$
  update public.notifications n
  set is_read = true
  from public.sessions s
  where s.token_hash = p_token_hash and s.expires_at > now()
    and n.author_id = s.author_id
    and (p_ids is null or n.id = any (p_ids));
$$;

-- ----- Suka komentar -----
create or replace function public.get_liked_comments(p_token_hash text)
returns table (comment_id uuid)
language sql
security definer
stable
as $$
  select cl.comment_id
  from public.comment_likes cl
  join public.sessions s on s.author_id = cl.author_id
  where s.token_hash = p_token_hash and s.expires_at > now();
$$;

create or replace function public.toggle_comment_like(
  p_token_hash text, p_comment_id uuid
)
returns table (liked boolean, likes int)
language plpgsql
security definer
as $$
declare
  v_me uuid;
  v_now boolean;
  v_count int;
begin
  select s.author_id into v_me
  from public.sessions s
  where s.token_hash = p_token_hash and s.expires_at > now();
  if v_me is null then raise exception 'sesi tidak valid'; end if;
  if exists (select 1 from public.comment_likes
             where comment_id = p_comment_id and author_id = v_me) then
    delete from public.comment_likes
    where comment_id = p_comment_id and author_id = v_me;
    v_now := false;
  else
    insert into public.comment_likes (comment_id, author_id)
    values (p_comment_id, v_me);
    v_now := true;
  end if;
  update public.comments c
  set likes = (select count(*) from public.comment_likes
               where comment_id = p_comment_id)
  where c.id = p_comment_id
  returning likes into v_count;
  return query select v_now, coalesce(v_count, 0);
end;
$$;

-- ----- Laporan konten -----
create or replace function public.create_report(
  p_token_hash text, p_target_type text, p_target_id uuid, p_reason text
)
returns uuid
language plpgsql
security definer
as $$
declare
  v_me uuid;
  v_id uuid;
begin
  select s.author_id into v_me
  from public.sessions s
  where s.token_hash = p_token_hash and s.expires_at > now();
  if v_me is null then raise exception 'sesi tidak valid'; end if;
  if p_target_type not in ('novel', 'comment') then
    raise exception 'target tidak valid';
  end if;
  insert into public.reports (reporter_id, target_type, target_id, reason)
  values (v_me, p_target_type, p_target_id, left(p_reason, 500))
  returning id into v_id;
  return v_id;
end;
$$;

-- ----- Email akun password (untuk pemulihan via Google) -----
-- Hanya boleh diisi bila email masih kosong; tidak bisa menimpa
-- email yang sudah ada (mencegah pembajakan akun lewat email).
create or replace function public.set_author_email(
  p_token_hash text, p_email text
)
returns void
language sql
security definer
as $$
  update public.authors a
  set email = lower(p_email)
  from public.sessions s
  where s.token_hash = p_token_hash and s.expires_at > now()
    and a.id = s.author_id
    and a.email is null;
$$;

-- ---------- 11. Izin EXECUTE untuk anon (PostgREST) ----------
grant execute on function public.save_reading_progress(text, uuid, uuid, int) to anon;
grant execute on function public.get_reading_progress(text) to anon;
grant execute on function public.save_draft(text, uuid, uuid, text, text, text, jsonb) to anon;
grant execute on function public.get_drafts(text) to anon;
grant execute on function public.delete_draft(text, uuid) to anon;
grant execute on function public.toggle_follow(text, uuid) to anon;
grant execute on function public.get_followed_authors(text) to anon;
grant execute on function public.get_author_public(text) to anon;
grant execute on function public.notify_followers(text, uuid, text, text, text, text) to anon;
grant execute on function public.get_notifications(text) to anon;
grant execute on function public.mark_notifications_read(text, uuid[]) to anon;
grant execute on function public.get_liked_comments(text) to anon;
grant execute on function public.toggle_comment_like(text, uuid) to anon;
grant execute on function public.create_report(text, text, uuid, text) to anon;
grant execute on function public.set_author_email(text, text) to anon;

-- ---------- Verifikasi (opsional, jalankan terpisah) ----------
-- select proname from pg_proc
--  where proname in ('save_reading_progress','get_reading_progress',
--    'save_draft','get_drafts','delete_draft','toggle_follow',
--    'get_followed_authors','get_author_public','notify_followers',
--    'get_notifications','mark_notifications_read','get_liked_comments',
--    'toggle_comment_like','create_report','set_author_email')
--  order by 1;  -- harus 15 baris
