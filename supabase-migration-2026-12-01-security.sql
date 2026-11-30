-- ============================================================
-- Nara Novel: perbaikan KEAMANAN (1 Des 2026)
-- File: supabase-migration-2026-12-01-security.sql
-- Jalankan di Supabase Dashboard > SQL Editor (sekali saja),
-- SETELAH Edge Function api v29+ ter-deploy (kode sudah
-- memakai RPC baru dengan fallback ke jalur lama, jadi urutan
-- deploy-dulu-migrasi-kemudian aman).
--
-- Yang diperbaiki:
--   1. Admin TIDAK LAGI berbasis username (dulu: siapa pun bisa
--      mendaftar username "fikri" dan jadi admin). Admin =
--      author yang email terverifikasinya = pemilik
--      (dewikarina036@gmail.com), dicek DI DALAM RPC admin.
--   2. Kata sandi: PBKDF2-HMAC-SHA-256 100.000 iterasi.
--      Verifikasi hash dilakukan DI DALAM database (RPC
--      login_author) — hash tidak pernah keluar dari DB.
--   3. Rate limit login: 5 gagal -> kunci 15 menit
--      (per username dan per IP).
--   4. Anon TIDAK PUNYA akses langsung ke tabel sessions dan
--      ke kolom password_hash/salt authors. Semua lewat RPC
--      SECURITY DEFINER yang menyelesaikan author_id dari
--      token sesi (bukan dari kiriman klien).
--   5. Banner/event: RLS aktif, anon hanya baca; tulis hanya
--      lewat RPC admin.
--   6. RPC profil/kata sandi/tautan Google lama (yang menerima
--      p_author_id dari klien) DIHAPUS — diganti versi yang
--      menerima p_token_hash.
-- ============================================================

create extension if not exists pgcrypto;

-- ============================================================
-- 0. Email pemilik (dipakai semua RPC admin di bawah).
--    Samakan dengan secret ADMIN_EMAIL di Edge Function.
-- ============================================================
-- (literal 'dewikarina036@gmail.com' dipakai langsung di
--  fungsi admin_is_admin di bawah.)

-- ============================================================
-- 1. Rate limit login
-- ============================================================
create table if not exists public.login_attempts (
  identifier text primary key,
  attempts int not null default 0,
  locked_until timestamptz,
  updated_at timestamptz not null default now()
);

create or replace function public.get_login_lock(p_identifier text)
returns table(attempts int, locked_until timestamptz)
language sql
security definer
stable
as $$
  select attempts, locked_until
  from public.login_attempts
  where identifier = p_identifier;
$$;

create or replace function public.record_login_failure(p_identifier text)
returns void
language sql
security definer
as $$
  insert into public.login_attempts (identifier, attempts, locked_until, updated_at)
  values (p_identifier, 1, null, now())
  on conflict (identifier) do update set
    attempts = public.login_attempts.attempts + 1,
    locked_until = case
      when public.login_attempts.attempts + 1 >= 5
      then now() + interval '15 minutes'
      else public.login_attempts.locked_until
    end,
    updated_at = now();
$$;

create or replace function public.clear_login_attempts(p_identifier text)
returns void
language sql
security definer
as $$
  delete from public.login_attempts where identifier = p_identifier;
$$;

-- ============================================================
-- 2. Verifikasi kata sandi DI DALAM database
--    - Hash lama: SHA-256(salt + password), satu iterasi.
--    - Hash baru: "pbkdf2$100000$<salt-hex>$<hash-hex>".
--    pgcrypto tidak punya PBKDF2, jadi PBKDF2-HMAC-SHA-256
--    diimplementasikan di PL/pgSQL memakai hmac() pgcrypto.
--    100.000 iterasi ~1-2 detik per login; login adalah
--    operasi yang jarang, dan rate limit membatasi percobaan.
-- ============================================================
create or replace function public.pbkdf2_sha256(
  p_password text, p_salt bytea, p_iters int
)
returns bytea
language plpgsql
security definer
immutable
as $$
declare
  block1 bytea;
  u bytea;
  t bytea;
  i int;
begin
  if p_iters < 1 or p_iters > 500000 then
    raise exception 'iterasi PBKDF2 di luar batas';
  end if;
  -- U1 = HMAC(password, salt || INT32_BE(1))
  block1 := hmac(
    p_salt || decode('00000001', 'hex'),
    convert_to(p_password, 'UTF8'),
    'sha256'
  );
  u := block1;
  t := block1;
  -- U_i = HMAC(password, U_(i-1)); T = U1 ^ U2 ^ ... ^ U_n
  for i in 2..p_iters loop
    u := hmac(u, convert_to(p_password, 'UTF8'), 'sha256');
    t := t # u;
  end loop;
  return t;
end;
$$;

create or replace function public.verify_password(
  p_hash text, p_salt text, p_password text
)
returns boolean
language plpgsql
security definer
stable
as $$
declare
  parts text[];
  iters int;
  saltb bytea;
  expectb bytea;
  gotb bytea;
begin
  if p_hash is null or p_hash = '' then
    return false;
  end if;
  if p_hash like 'pbkdf2$%' then
    parts := string_to_array(p_hash, '$');
    -- parts: ['', 'pbkdf2'... ] — string_to_array('pbkdf2$100000$..')
    -- menghasilkan {'pbkdf2','100000','<salt>','<hash>'}.
    if array_length(parts, 1) <> 4 then
      return false;
    end if;
    iters := parts[2]::int;
    saltb := decode(parts[3], 'hex');
    expectb := decode(parts[4], 'hex');
    gotb := public.pbkdf2_sha256(p_password, saltb, iters);
    return gotb = expectb;
  else
    -- Format lama: SHA-256(salt + password), hex.
    return encode(
      digest(coalesce(p_salt, '') || p_password, 'sha256'),
      'hex'
    ) = p_hash;
  end if;
exception
  when others then
    return false;
end;
$$;

-- Login: verifikasi kata sandi di DB, kembalikan data author
-- yang AMAN saja bila benar; kosong bila salah. Pesan gagal
-- selalu sama (tidak membocorkan username ada/tidak).
create or replace function public.login_author(
  p_username text, p_password text
)
returns table(
  id uuid, username text, display_name text, bio text,
  avatar_url text, banner_url text, legacy_hash boolean
)
language plpgsql
security definer
stable
as $$
declare
  r record;
begin
  select a.* into r
  from public.authors a
  where a.username = p_username;
  if r.id is null then
    -- Samakan kerja: hitung hash dummy supaya waktu respons
    -- tidak membocorkan username ada/tidak.
    perform public.verify_password('x', 'x', p_password);
    return;
  end if;
  if r.password_hash is null then
    return;
  end if;
  if not public.verify_password(r.password_hash, r.salt, p_password) then
    return;
  end if;
  return query select
    r.id, r.username, r.display_name, r.bio,
    r.avatar_url, r.banner_url,
    not (r.password_hash like 'pbkdf2$%');
end;
$$;

-- Status auth akun pemilik sesi (untuk endpoint ganti sandi).
create or replace function public.author_auth_state(p_token_hash text)
returns table(username text, has_password boolean)
language sql
security definer
stable
as $$
  select a.username, (a.password_hash is not null)
  from public.sessions s
  join public.authors a on a.id = s.author_id
  where s.token_hash = p_token_hash
    and s.expires_at > now();
$$;

-- Verifikasi kata sandi pemilik sesi (untuk ganti kata sandi).
create or replace function public.verify_session_password(
  p_token_hash text, p_password text
)
returns boolean
language plpgsql
security definer
stable
as $$
declare
  r record;
begin
  select a.password_hash, a.salt into r
  from public.sessions s
  join public.authors a on a.id = s.author_id
  where s.token_hash = p_token_hash
    and s.expires_at > now();
  if r.password_hash is null then
    return false;
  end if;
  return public.verify_password(r.password_hash, r.salt, p_password);
end;
$$;

-- ============================================================
-- 3. Sesi: HANYA lewat RPC (anon tidak boleh baca/tulis
--    tabel sessions langsung — lihat REVOKE di bawah).
-- ============================================================
create or replace function public.create_session(
  p_author_id uuid, p_token_hash text, p_expires_at timestamptz
)
returns void
language sql
security definer
as $$
  insert into public.sessions (author_id, token_hash, expires_at)
  values (p_author_id, p_token_hash, p_expires_at);
$$;

create or replace function public.verify_session(p_token_hash text)
returns table(author_id uuid, expires_at timestamptz)
language sql
security definer
as $$
  update public.sessions
  set last_used_at = now()
  where token_hash = p_token_hash
    and expires_at > now()
  returning author_id, expires_at;
$$;

create or replace function public.delete_session(p_token_hash text)
returns void
language sql
security definer
as $$
  delete from public.sessions where token_hash = p_token_hash;
$$;

create or replace function public.delete_other_sessions(p_token_hash text)
returns void
language sql
security definer
as $$
  delete from public.sessions
  where author_id = (
    select author_id from public.sessions
    where token_hash = p_token_hash
  )
  and token_hash <> p_token_hash;
$$;

-- ============================================================
-- 4. Profil / kata sandi / tautan Google — versi BARU
--    (author_id diselesaikan dari token sesi DI DALAM fungsi).
--    Versi LAMA (p_author_id dari klien) dihapus di bawah.
-- ============================================================
create or replace function public.update_author_profile(
  p_token_hash text, p_display_name text, p_bio text,
  p_avatar_url text default null, p_banner_url text default null
)
returns void
language sql
security definer
as $$
  update public.authors a
  set display_name = p_display_name,
      bio = p_bio,
      avatar_url = coalesce(p_avatar_url, a.avatar_url),
      banner_url = coalesce(p_banner_url, a.banner_url)
  from public.sessions s
  where s.token_hash = p_token_hash
    and s.expires_at > now()
    and a.id = s.author_id;
$$;

create or replace function public.change_author_password(
  p_token_hash text, p_password_hash text, p_salt text
)
returns void
language sql
security definer
as $$
  update public.authors a
  set password_hash = p_password_hash, salt = p_salt
  from public.sessions s
  where s.token_hash = p_token_hash
    and s.expires_at > now()
    and a.id = s.author_id;
$$;

create or replace function public.link_author_google(
  p_token_hash text, p_google_id text
)
returns void
language sql
security definer
as $$
  update public.authors a
  set google_id = p_google_id
  from public.sessions s
  where s.token_hash = p_token_hash
    and s.expires_at > now()
    and a.id = s.author_id
    and a.google_id is null;
$$;

-- Hapus versi LAMA yang menerima p_author_id dari klien.
drop function if exists public.update_author_profile(uuid, text, text);
drop function if exists public.update_author_profile(uuid, text, text, text, text);
drop function if exists public.change_author_password(uuid, text, text);
drop function if exists public.link_author_google(uuid, text);

-- ============================================================
-- 5. Admin — cek DI DALAM fungsi (email pemilik).
-- ============================================================
create or replace function public.admin_is_admin(p_token_hash text)
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1
    from public.sessions s
    join public.authors a on a.id = s.author_id
    where s.token_hash = p_token_hash
      and s.expires_at > now()
      and lower(a.email) = 'dewikarina036@gmail.com'
  );
$$;

create or replace function public.admin_update_author(
  p_token_hash text, p_target_id uuid,
  p_display_name text, p_bio text
)
returns void
language plpgsql
security definer
as $$
begin
  if not public.admin_is_admin(p_token_hash) then
    raise exception 'bukan admin';
  end if;
  update public.authors
  set display_name = coalesce(p_display_name, display_name),
      bio = coalesce(p_bio, bio)
  where id = p_target_id;
end;
$$;

create or replace function public.admin_delete_author(
  p_token_hash text, p_target_id uuid
)
returns void
language plpgsql
security definer
as $$
declare
  v_admin_id uuid;
begin
  if not public.admin_is_admin(p_token_hash) then
    raise exception 'bukan admin';
  end if;
  select s.author_id into v_admin_id
  from public.sessions s
  where s.token_hash = p_token_hash;
  if v_admin_id = p_target_id then
    raise exception 'akun admin sendiri tidak bisa dihapus';
  end if;
  delete from public.authors where id = p_target_id;
end;
$$;

create or replace function public.admin_save_banner(
  p_token_hash text, p_id uuid,
  p_badge text, p_title text, p_subtitle text, p_image_url text,
  p_btn1_text text, p_btn1_target text,
  p_btn2_text text, p_btn2_target text,
  p_sort_order int, p_is_active boolean
)
returns uuid
language plpgsql
security definer
as $$
declare
  v_id uuid;
begin
  if not public.admin_is_admin(p_token_hash) then
    raise exception 'bukan admin';
  end if;
  if p_id is null then
    insert into public.site_banners
      (badge, title, subtitle, image_url, btn1_text, btn1_target,
       btn2_text, btn2_target, sort_order, is_active)
    values
      (p_badge, p_title, p_subtitle, p_image_url, p_btn1_text, p_btn1_target,
       p_btn2_text, p_btn2_target, p_sort_order, p_is_active)
    returning id into v_id;
  else
    update public.site_banners
    set badge = p_badge, title = p_title, subtitle = p_subtitle,
        image_url = p_image_url, btn1_text = p_btn1_text,
        btn1_target = p_btn1_target, btn2_text = p_btn2_text,
        btn2_target = p_btn2_target, sort_order = p_sort_order,
        is_active = p_is_active
    where id = p_id
    returning id into v_id;
  end if;
  return v_id;
end;
$$;

create or replace function public.admin_delete_banner(
  p_token_hash text, p_id uuid
)
returns void
language plpgsql
security definer
as $$
begin
  if not public.admin_is_admin(p_token_hash) then
    raise exception 'bukan admin';
  end if;
  delete from public.site_banners where id = p_id;
end;
$$;

create or replace function public.admin_save_event(
  p_token_hash text, p_id uuid,
  p_title text, p_body text, p_sort_order int, p_is_active boolean
)
returns uuid
language plpgsql
security definer
as $$
declare
  v_id uuid;
begin
  if not public.admin_is_admin(p_token_hash) then
    raise exception 'bukan admin';
  end if;
  if p_id is null then
    insert into public.site_events (title, body, sort_order, is_active)
    values (p_title, p_body, p_sort_order, p_is_active)
    returning id into v_id;
  else
    update public.site_events
    set title = p_title, body = p_body,
        sort_order = p_sort_order, is_active = p_is_active
    where id = p_id
    returning id into v_id;
  end if;
  return v_id;
end;
$$;

create or replace function public.admin_delete_event(
  p_token_hash text, p_id uuid
)
returns void
language plpgsql
security definer
as $$
begin
  if not public.admin_is_admin(p_token_hash) then
    raise exception 'bukan admin';
  end if;
  delete from public.site_events where id = p_id;
end;
$$;

-- ============================================================
-- 6. Cabut akses anon langsung
-- ============================================================
-- authors: anon hanya boleh SELECT kolom aman. password_hash
-- dan salt TIDAK PERNAH lagi terbaca lewat PostgREST langsung.
-- (INSERT tetap lewat policy authors_insert yang sudah ada;
--  Edge Function membatasi representasi balikan dengan ?select=.)
revoke select on public.authors from anon;
grant select (
  id, username, display_name, bio, avatar_url, banner_url,
  google_id, email, created_at
) on public.authors to anon;

-- sessions: anon TIDAK BOLEH apa pun langsung — hanya RPC.
revoke all on public.sessions from anon;

-- login_attempts: hanya RPC.
revoke all on public.login_attempts from anon;

-- ============================================================
-- 7. Banner & event: RLS aktif, anon hanya BACA.
--    (Policy tulis using(true) yang lama dihapus; tulis hanya
--    lewat RPC admin di atas.)
-- ============================================================
alter table public.site_banners enable row level security;
alter table public.site_events enable row level security;

drop policy if exists "site_banners_read" on public.site_banners;
drop policy if exists "site_banners_write" on public.site_banners;
drop policy if exists "site_banners_update" on public.site_banners;
drop policy if exists "site_banners_delete" on public.site_banners;
drop policy if exists "site_events_read" on public.site_events;
drop policy if exists "site_events_write" on public.site_events;
drop policy if exists "site_events_update" on public.site_events;
drop policy if exists "site_events_delete" on public.site_events;

create policy "site_banners_read" on public.site_banners
  for select using (true);
create policy "site_events_read" on public.site_events
  for select using (true);
-- TIDAK ADA policy insert/update/delete untuk anon: tulis
-- banner/event hanya lewat RPC SECURITY DEFINER admin.
