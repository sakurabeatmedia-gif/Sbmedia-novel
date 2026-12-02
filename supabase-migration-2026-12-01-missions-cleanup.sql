-- ============================================================
-- Migrasi susulan: bersihkan misi harian — 2026-12-01
-- Jalankan di Supabase Dashboard > SQL Editor,
-- project omjfsrkzhmmfwxhrpvww.
--
-- LATAR: misi like & komentar sudah dihapus di level Edge
-- Function (allowlist checkin+read), TAPI definisi RPC
-- get_mission_status & claim_mission di migrasi koin
-- (supabase-migration-2026-12-01-coins.sql, 792 baris) masih
-- mengenal kedua misi itu — pemanggilan RPC langsung via
-- PostgREST dengan token sesi valid secara teori masih bisa
-- klaim 1-2 koin. Migrasi ini mendefinisikan ulang kedua
-- RPC TANPA kedua misi itu: hanya 'checkin' dan 'read'
-- yang dikenali; mission_key lain ditolak di dalam RPC juga.
--
-- IDEMPOTENT: aman dijalankan ulang berkali-kali. Fungsi
-- memakai CREATE OR REPLACE; GRANT EXECUTE ada di bagian
-- AKHIR, setelah semua fungsi dibuat.
--
-- PERILAKU YANG TETAP SAMA PERSIS seperti migrasi koin:
--   checkin: siklus 7 hari berturut-turut — hari 1,2,4,5,6
--     = 1 koin; HANYA hari 3 dan 7 = 3 koin. Bolos sehari
--     = streak reset ke hari 1; setelah hari 7, siklus
--     mulai lagi dari hari 1. Zona Asia/Jakarta.
--   read: baca 10 menit (600 detik, akumulasi server)
--     = 2 koin. Satu klaim per misi per hari.
--
-- TIDAK DIUBAH: tabel apa pun, fungsi lain apa pun.
-- Bergantung pada: sessions, mission_claims,
-- reading_seconds_daily, public.jakarta_today(),
-- public.credit_coins (sudah ada dari migrasi koin).
-- ============================================================

-- ----- Status misi hari ini -----
-- Kolom: mission_key | reward (koin yang didapat bila klaim
-- sekarang) | done (syarat terpenuhi) | claimed (sudah diklaim
-- hari ini) | progress | target | streak_day (checkin: nomor
-- hari dalam siklus 1..7 untuk hari ini) | today_reward
-- (checkin: hadiah hari ini) | claimed_days (checkin: hari
-- dalam siklus yang sudah diklaim, mis. {1,2}).
create or replace function public.get_mission_status(
  p_token_hash text
)
returns table (
  mission_key text, reward int, done boolean, claimed boolean,
  progress int, target int, streak_day int, today_reward int,
  claimed_days int[]
)
language plpgsql
security definer
stable
as $$
declare
  v_me uuid;
  v_today date;
  v_yesterday date;
  v_consec int := 0;
  v_claimed_today boolean := false;
  v_cycle_day int := 1;
  v_cycle_claimed int := 0;
  v_secs int := 0;
  v_d date;
begin
  select s.author_id into v_me
  from public.sessions s
  where s.token_hash = p_token_hash and s.expires_at > now();
  if v_me is null then raise exception 'sesi tidak valid'; end if;

  v_today := public.jakarta_today();
  v_yesterday := v_today - 1;

  -- Check-in: hitung streak berurutan ke belakang (maks 30
  -- hari, cukup untuk siklus 7 hari). v_consec = jumlah hari
  -- berurutan yang diklaim, berakhir hari ini (bila sudah
  -- klaim) atau kemarin (bila belum klaim hari ini).
  v_claimed_today := exists (
    select 1 from public.mission_claims mc
    where mc.author_id = v_me and mc.mission_key = 'checkin'
      and mc.claim_date = v_today
  );
  v_d := case when v_claimed_today then v_today else v_yesterday end;
  while v_consec < 30 loop
    if exists (
      select 1 from public.mission_claims mc
      where mc.author_id = v_me and mc.mission_key = 'checkin'
        and mc.claim_date = v_d
    ) then
      v_consec := v_consec + 1;
      v_d := v_d - 1;
    else
      exit;
    end if;
  end loop;
  -- Nomor hari dalam siklus untuk hari ini:
  -- sudah klaim hari ini -> hari ke-v_consec dalam siklus;
  -- belum -> hari berikutnya. Siklus 7 hari berputar.
  if v_claimed_today then
    v_cycle_day := ((v_consec - 1) % 7) + 1;
    v_cycle_claimed := v_cycle_day;
  else
    v_cycle_day := (v_consec % 7) + 1;
    v_cycle_claimed := v_consec % 7;
  end if;

  -- Baca: detik hari ini dari akumulasi server.
  select coalesce(rsd.seconds, 0) into v_secs
  from public.reading_seconds_daily rsd
  where rsd.author_id = v_me and rsd.day = v_today;

  return query
  select 'checkin'::text,
    (case when v_cycle_day in (3, 7) then 3 else 1 end),
    v_claimed_today, v_claimed_today,
    v_cycle_claimed, 7,
    v_cycle_day,
    (case when v_cycle_day in (3, 7) then 3 else 1 end),
    (select coalesce(array_agg(g), '{}'::int[])
     from generate_series(1, v_cycle_claimed) g)
  union all
  select 'read'::text, 2,
    (v_secs >= 600),
    exists (select 1 from public.mission_claims mc
            where mc.author_id = v_me and mc.mission_key = 'read'
              and mc.claim_date = v_today),
    least(v_secs, 600), 600, null::int, null::int, null::int[];
end;
$$;

-- ----- Klaim misi -----
-- Semua validasi di sisi server (jangan percaya klaim klien):
-- checkin = streak dihitung dari riwayat klaim, satu klaim
-- per hari (PK mencegah klaim ganda); read = detik server
-- >= 600. Hanya 'checkin' dan 'read' yang dikenali —
-- mission_key lain ditolak di sini.
create or replace function public.claim_mission(
  p_token_hash text, p_mission_key text
)
returns table (reward int, balance int)
language plpgsql
security definer
as $$
declare
  v_me uuid;
  v_today date;
  v_yesterday date;
  v_consec int := 0;
  v_reward int;
  v_secs int := 0;
  v_bal int;
  v_d date;
  v_cycle_day int;
begin
  select s.author_id into v_me
  from public.sessions s
  where s.token_hash = p_token_hash and s.expires_at > now();
  if v_me is null then raise exception 'sesi tidak valid'; end if;

  v_today := public.jakarta_today();

  if p_mission_key not in ('checkin', 'read') then
    raise exception 'Misi tidak dikenal.';
  end if;

  if exists (
    select 1 from public.mission_claims mc
    where mc.author_id = v_me and mc.mission_key = p_mission_key
      and mc.claim_date = v_today
  ) then
    raise exception 'Misi ini sudah diklaim hari ini.';
  end if;

  if p_mission_key = 'checkin' then
    -- Streak berakhir kemarin (hari ini belum diklaim).
    v_yesterday := v_today - 1;
    v_d := v_yesterday;
    while v_consec < 30 loop
      if exists (
        select 1 from public.mission_claims mc
        where mc.author_id = v_me and mc.mission_key = 'checkin'
          and mc.claim_date = v_d
      ) then
        v_consec := v_consec + 1;
        v_d := v_d - 1;
      else
        exit;
      end if;
    end loop;
    v_cycle_day := (v_consec % 7) + 1;
    v_reward := case when v_cycle_day in (3, 7) then 3 else 1 end;
    insert into public.mission_claims
      (author_id, mission_key, claim_date, streak_day, reward)
    values (v_me, 'checkin', v_today, v_cycle_day, v_reward);
    v_bal := public.credit_coins(v_me, v_reward, 'mission_checkin', null);
    return query select v_reward, v_bal;
    return;
  end if;

  if p_mission_key = 'read' then
    select coalesce(rsd.seconds, 0) into v_secs
    from public.reading_seconds_daily rsd
    where rsd.author_id = v_me and rsd.day = v_today;
    if v_secs < 600 then
      raise exception 'Belum cukup — baru % detik dari 600 detik (10 menit).', v_secs;
    end if;
    v_reward := 2;
  end if;

  insert into public.mission_claims
    (author_id, mission_key, claim_date, reward)
  values (v_me, p_mission_key, v_today, v_reward);
  v_bal := public.credit_coins(
    v_me, v_reward, 'mission_' || p_mission_key, null
  );
  return query select v_reward, v_bal;
end;
$$;

-- ---------- Izin EXECUTE untuk anon (PostgREST) ----------
grant execute on function public.get_mission_status(text) to anon;
grant execute on function public.claim_mission(text, text) to anon;

-- ---------- Verifikasi (opsional, jalankan terpisah) ----------
-- select proname from pg_proc
--  where proname in ('get_mission_status', 'claim_mission');
-- select * from public.get_mission_status('<token_hash>');
--   -- harus 2 baris: checkin + read saja
