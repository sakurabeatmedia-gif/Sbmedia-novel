-- ============================================================
-- Migrasi koin, misi harian & referral Nara Novel — 2026-12-01
-- Jalankan di Supabase Dashboard > SQL Editor,
-- project omjfsrkzhmmfwxhrpvww.
--
-- IDEMPOTENT: file ini aman dijalankan ulang berkali-kali.
-- Semua CREATE memakai IF NOT EXISTS, fungsi memakai
-- CREATE OR REPLACE, dan semua GRANT EXECUTE ada di bagian
-- AKHIR, setelah semua fungsi dibuat.
--
-- NILAI KOIN FINAL (perintah pemilik, jangan pakai angka draf
-- lama): 1 koin = Rp100. Paket top-up: Rp10.000 = 100 koin,
-- Rp25.000 = 250 koin, Rp50.000 = 500 koin,
-- Rp100.000 = 1.000 koin + bonus 150 koin (total 1.150).
-- Pembayaran (top-up) BELUM ada — gateway Midtrans + NPWP
-- masih diurus. Yang dibangun di sini: dompet, ledger, misi
-- harian, dan referral. Tombol beli di situs dengan jujur
-- menampilkan "Pembayaran segera hadir".
--
-- GATEWAY MIDTRANS (keputusan pemilik 2026-12-01, tarif
-- resmi halaman pricing; tarif perusahaan produk digital
-- bisa berbeda — mengikuti kontrak). TOP-UP HANYA VIA
-- E-WALLET (FINAL 2026-12-01 03:50): QRIS, GoPay, DANA,
-- OVO, ShopeePay. TIDAK ada VA / kartu kredit /
-- Indomaret — supaya tidak ada biaya flat yang membengkak.
-- Semua paket bisa untuk semua metode e-wallet; minimal
-- top-up Rp10.000. Tarif: QRIS 0,7% (sudah termasuk PPN);
-- GoPay/ShopeePay 2%; DANA/OVO 1,5% (efektif ±1,665%).
-- QRIS bisa dibayar dari m-banking (scan QR). Aturan
-- minimum per metode yang lama (VA min 25K, Indomaret
-- min 50K, kartu kredit min 25K) SUDAH TIDAK BERLAKU.
-- Payout penulis HANYA via e-wallet (GoPay/DANA/OVO),
-- Rp1.000/tx — bank (Rp5.000/tx) TIDAK dipakai.
--
-- MISI HARIAN (reset tiap hari, zona Asia/Jakarta):
--   checkin: siklus 7 hari berturut-turut — hari 1,2,4,5,6
--     = 1 koin; HANYA hari 3 dan 7 = 3 koin. Bolos sehari
--     = streak reset ke hari 1; setelah hari 7, siklus
--     mulai lagi dari hari 1. Maksimal 11 koin/minggu.
--   read:    baca 10 menit (600 detik) = 2 koin.
--   like:    like novel/komentar = 1 koin.
--   comment: komentar = 2 koin.
-- Validasi SELALU di sisi server: progres baca dari
-- akumulasi server, like/komentar harus benar-benar ada
-- hari ini, satu klaim per misi per hari.
--
-- REFERRAL: tiap penulis punya kode unik + URL
-- https://novel.sbmedia.my.id/?ref=KODE. Hadiah 10% dari
-- top-up PERTAMA teman (dalam koin), MAKSIMAL 100 koin:
-- teman top-up 25K → 25 koin, 50K → 50, 100K → 100 koin.
-- Syarat FINAL: top-up pertama teman MINIMAL Rp25.000 —
-- di bawah itu pengundang tidak dapat hadiah.
-- Fungsi grant_referral_reward dibuat SEKARANG tapi TIDAK
-- diberi izin ke anon dan TIDAK dipanggil endpoint mana pun
-- — pemicunya dihubungkan ke endpoint top-up saat gateway
-- jadi (endpoint top-up memanggilnya lewat service-role).
--
-- Bergantung pada: authors / sessions / novels / likes /
-- comments / comment_likes (sudah ada). Semua tulis/baca
-- data per-pengguna lewat RPC SECURITY DEFINER yang
-- menyelesaikan author dari token sesi — mengikuti pola
-- migrasi kontrak 2026-12-01. RLS aktif di tabel baru dan
-- akses anon langsung dicabut; yang diberi izin hanya
-- EXECUTE pada RPC di bawah.
-- ============================================================

-- ---------- 1. Dompet koin ----------
create table if not exists public.coin_wallets (
  author_id uuid primary key references public.authors (id) on delete cascade,
  balance int not null default 0 check (balance >= 0),
  updated_at timestamptz not null default now()
);

-- ---------- 2. Ledger koin (riwayat masuk/keluar) ----------
create table if not exists public.coin_transactions (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.authors (id) on delete cascade,
  amount int not null, -- + masuk, - keluar
  source text not null, -- mission_checkin | mission_read |
    -- mission_like | mission_comment | referral_reward |
    -- topup | purchase
  ref_id text,
  created_at timestamptz not null default now()
);
create index if not exists idx_coin_transactions_author
  on public.coin_transactions (author_id, created_at desc);

-- ---------- 3. Klaim misi harian ----------
create table if not exists public.mission_claims (
  author_id uuid not null references public.authors (id) on delete cascade,
  mission_key text not null, -- checkin | read | like | comment
  claim_date date not null, -- tanggal Asia/Jakarta
  streak_day int, -- hanya untuk checkin (1..7)
  reward int not null,
  created_at timestamptz not null default now(),
  primary key (author_id, mission_key, claim_date)
);

-- ---------- 4. Detik baca harian (akumulasi server) ----------
create table if not exists public.reading_seconds_daily (
  author_id uuid not null references public.authors (id) on delete cascade,
  day date not null, -- tanggal Asia/Jakarta
  seconds int not null default 0 check (seconds >= 0),
  updated_at timestamptz not null default now(),
  primary key (author_id, day)
);

-- ---------- 5. Kode referral per penulis ----------
create table if not exists public.referral_codes (
  author_id uuid primary key references public.authors (id) on delete cascade,
  code text not null unique,
  created_at timestamptz not null default now()
);

-- ---------- 6. Undangan referral ----------
create table if not exists public.referrals (
  id uuid primary key default gen_random_uuid(),
  code text not null,
  inviter_id uuid not null references public.authors (id) on delete cascade,
  invitee_id uuid references public.authors (id) on delete cascade,
  status text not null default 'pending'
    check (status in ('pending', 'rewarded', 'invalid')),
  created_at timestamptz not null default now(),
  rewarded_at timestamptz,
  first_topup_rp integer
);
-- Kolom audit bila tabel sudah ada dari migrasi lama.
alter table public.referrals
  add column if not exists first_topup_rp integer;
-- Satu pengguna hanya boleh punya SATU pengundang.
create unique index if not exists idx_referrals_invitee_unique
  on public.referrals (invitee_id) where invitee_id is not null;
create index if not exists idx_referrals_inviter
  on public.referrals (inviter_id, created_at desc);

-- ---------- 7. RLS: aktif + cabut akses anon langsung ----------
alter table public.coin_wallets enable row level security;
alter table public.coin_transactions enable row level security;
alter table public.mission_claims enable row level security;
alter table public.reading_seconds_daily enable row level security;
alter table public.referral_codes enable row level security;
alter table public.referrals enable row level security;
revoke all on public.coin_wallets from anon, authenticated;
revoke all on public.coin_transactions from anon, authenticated;
revoke all on public.mission_claims from anon, authenticated;
revoke all on public.reading_seconds_daily from anon, authenticated;
revoke all on public.referral_codes from anon, authenticated;
revoke all on public.referrals from anon, authenticated;

-- ============================================================
-- 8. Helper internal (TIDAK diberi GRANT ke anon — hanya
--    dipanggil dari dalam fungsi SECURITY DEFINER di bawah).
-- ============================================================

-- Tambah koin ke dompet + catat di ledger. Mengembalikan
-- saldo baru. amount negatif ditolak bila saldo tidak cukup.
create or replace function public.credit_coins(
  p_author_id uuid, p_amount int, p_source text, p_ref text
)
returns int
language plpgsql
security definer
as $$
declare
  v_new int;
begin
  insert into public.coin_wallets (author_id, balance)
  values (p_author_id, 0)
  on conflict (author_id) do nothing;

  update public.coin_wallets
  set balance = balance + p_amount, updated_at = now()
  where author_id = p_author_id
    and balance + p_amount >= 0
  returning balance into v_new;

  if v_new is null then
    raise exception 'Saldo koin tidak mencukupi.';
  end if;

  insert into public.coin_transactions (author_id, amount, source, ref_id)
  values (p_author_id, p_amount, p_source, p_ref);

  return v_new;
end;
$$;

-- Tanggal "hari ini" di zona Asia/Jakarta.
create or replace function public.jakarta_today()
returns date
language sql
stable
as $$
  select (now() at time zone 'Asia/Jakarta')::date;
$$;

-- ============================================================
-- 9. RPC koin — SECURITY DEFINER, author dari token sesi.
-- ============================================================

-- ----- Saldo dompet (buat dompet 0 bila belum ada) -----
create or replace function public.get_coin_balance(
  p_token_hash text
)
returns table (balance int)
language plpgsql
security definer
as $$
declare
  v_me uuid;
begin
  select s.author_id into v_me
  from public.sessions s
  where s.token_hash = p_token_hash and s.expires_at > now();
  if v_me is null then raise exception 'sesi tidak valid'; end if;

  insert into public.coin_wallets (author_id, balance)
  values (v_me, 0)
  on conflict (author_id) do nothing;

  return query
  select w.balance from public.coin_wallets w where w.author_id = v_me;
end;
$$;

-- ----- Riwayat koin (ledger, terbaru dulu) -----
create or replace function public.get_coin_history(
  p_token_hash text, p_limit int default 50
)
returns table (
  id uuid, amount int, source text, ref_id text,
  created_at timestamptz
)
language plpgsql
security definer
stable
as $$
declare
  v_me uuid;
begin
  select s.author_id into v_me
  from public.sessions s
  where s.token_hash = p_token_hash and s.expires_at > now();
  if v_me is null then raise exception 'sesi tidak valid'; end if;

  return query
  select t.id, t.amount, t.source, t.ref_id, t.created_at
  from public.coin_transactions t
  where t.author_id = v_me
  order by t.created_at desc
  limit least(greatest(coalesce(p_limit, 50), 1), 100);
end;
$$;

-- ============================================================
-- 10. RPC misi harian — SECURITY DEFINER.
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
  v_liked boolean := false;
  v_commented boolean := false;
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

  -- Like: ada like novel ATAU like komentar hari ini.
  v_liked := exists (
    select 1 from public.likes l
    where l.author_id = v_me
      and (l.created_at at time zone 'Asia/Jakarta')::date = v_today
  ) or exists (
    select 1 from public.comment_likes cl
    where cl.author_id = v_me
      and (cl.created_at at time zone 'Asia/Jakarta')::date = v_today
  );

  -- Komentar: ada komentar hari ini.
  v_commented := exists (
    select 1 from public.comments c
    where c.author_id = v_me
      and (c.created_at at time zone 'Asia/Jakarta')::date = v_today
  );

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
    least(v_secs, 600), 600, null::int, null::int, null::int[]
  union all
  select 'like'::text, 1, v_liked,
    exists (select 1 from public.mission_claims mc
            where mc.author_id = v_me and mc.mission_key = 'like'
              and mc.claim_date = v_today),
    (case when v_liked then 1 else 0 end), 1,
    null::int, null::int, null::int[]
  union all
  select 'comment'::text, 2, v_commented,
    exists (select 1 from public.mission_claims mc
            where mc.author_id = v_me and mc.mission_key = 'comment'
              and mc.claim_date = v_today),
    (case when v_commented then 1 else 0 end), 1,
    null::int, null::int, null::int[];
end;
$$;

-- ----- Klaim misi -----
-- Semua validasi di sisi server (jangan percaya klaim klien):
-- checkin = streak dihitung dari riwayat klaim, satu klaim
-- per hari (PK mencegah klaim ganda); read = detik server
-- >= 600; like/comment = harus benar-benar ada hari ini.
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

  if p_mission_key not in ('checkin', 'read', 'like', 'comment') then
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
  elsif p_mission_key = 'like' then
    if not (
      exists (select 1 from public.likes l
              where l.author_id = v_me
                and (l.created_at at time zone 'Asia/Jakarta')::date = v_today)
      or exists (select 1 from public.comment_likes cl
              where cl.author_id = v_me
                and (cl.created_at at time zone 'Asia/Jakarta')::date = v_today)
    ) then
      raise exception 'Belum ada like hari ini — sukai novel atau komentar dulu.';
    end if;
    v_reward := 1;
  elsif p_mission_key = 'comment' then
    if not exists (
      select 1 from public.comments c
      where c.author_id = v_me
        and (c.created_at at time zone 'Asia/Jakarta')::date = v_today
    ) then
      raise exception 'Belum ada komentar hari ini — tulis komentar dulu.';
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

-- ----- Heartbeat baca: tambah detik ke akumulasi hari ini -----
-- Dibatasi: 1..300 detik per panggilan, total harian maks
-- 14.400 detik (4 jam) — mencegah akumulasi curang.
create or replace function public.add_reading_seconds(
  p_token_hash text, p_seconds int
)
returns table (day date, seconds int)
language plpgsql
security definer
as $$
declare
  v_me uuid;
  v_today date;
  v_add int;
  v_total int;
begin
  select s.author_id into v_me
  from public.sessions s
  where s.token_hash = p_token_hash and s.expires_at > now();
  if v_me is null then raise exception 'sesi tidak valid'; end if;

  if p_seconds is null or p_seconds < 1 or p_seconds > 300 then
    raise exception 'Jumlah detik tidak valid.';
  end if;
  v_add := p_seconds;
  v_today := public.jakarta_today();

  insert into public.reading_seconds_daily (author_id, day, seconds)
  values (v_me, v_today, 0)
  on conflict (author_id, day) do nothing;

  update public.reading_seconds_daily
  set seconds = least(seconds + v_add, 14400), updated_at = now()
  where author_id = v_me and day = v_today
  returning seconds into v_total;

  return query select v_today, v_total;
end;
$$;

-- ============================================================
-- 11. RPC referral — SECURITY DEFINER.
-- ============================================================

-- ----- Kode + statistik referral milik sendiri -----
-- Kode dibuat sekali (bila belum ada) dari username + 4
-- karakter acak; bentrok diulang sampai 5 kali.
create or replace function public.get_my_referral(
  p_token_hash text
)
returns table (
  code text, invite_url text, invited_count bigint,
  rewarded_count bigint, pending_count bigint,
  earned_coins bigint
)
language plpgsql
security definer
as $$
declare
  v_me uuid;
  v_username text;
  v_code text;
  v_base text;
  v_try int := 0;
begin
  select s.author_id into v_me
  from public.sessions s
  where s.token_hash = p_token_hash and s.expires_at > now();
  if v_me is null then raise exception 'sesi tidak valid'; end if;

  select rc.code into v_code
  from public.referral_codes rc where rc.author_id = v_me;

  if v_code is null then
    select a.username into v_username
    from public.authors a where a.id = v_me;
    v_base := upper(
      left(regexp_replace(coalesce(v_username, 'nara'), '[^A-Za-z0-9]', '', 'g'), 12)
    );
    if v_base = '' then v_base := 'NARA'; end if;
    loop
      v_try := v_try + 1;
      v_code := v_base || '-' ||
        upper(substr(md5(random()::text), 1, 4));
      begin
        insert into public.referral_codes (author_id, code)
        values (v_me, v_code);
        exit;
      exception when unique_violation then
        if v_try >= 5 then raise; end if;
      end;
    end loop;
  end if;

  return query
  select v_code,
    'https://novel.sbmedia.my.id/?ref=' || v_code,
    (select count(*) from public.referrals r
     where r.inviter_id = v_me),
    (select count(*) from public.referrals r
     where r.inviter_id = v_me and r.status = 'rewarded'),
    (select count(*) from public.referrals r
     where r.inviter_id = v_me and r.status = 'pending'),
    (select coalesce(sum(t.amount), 0) from public.coin_transactions t
     where t.author_id = v_me and t.source = 'referral_reward');
end;
$$;

-- ----- Tautkan akun ini ke pengundang (dipakai setelah login
-- Google: akun baru saja dibuat). Hanya untuk akun yang dibuat
-- < 10 menit lalu — mencegah akun lama mengklaim referral
-- orang lain. Satu akun hanya boleh punya satu pengundang.
create or replace function public.attach_referral(
  p_token_hash text, p_code text
)
returns table (ok boolean, inviter_name text)
language plpgsql
security definer
as $$
declare
  v_me uuid;
  v_inviter uuid;
  v_name text;
begin
  select s.author_id into v_me
  from public.sessions s
  where s.token_hash = p_token_hash and s.expires_at > now();
  if v_me is null then raise exception 'sesi tidak valid'; end if;

  select rc.author_id into v_inviter
  from public.referral_codes rc where rc.code = p_code;
  if v_inviter is null then
    return query select false, null::text;
    return;
  end if;
  if v_inviter = v_me then
    return query select false, null::text;
    return;
  end if;
  if exists (
    select 1 from public.authors a
    where a.id = v_me and a.created_at <= now() - interval '10 minutes'
  ) then
    return query select false, null::text;
    return;
  end if;
  if exists (
    select 1 from public.referrals r where r.invitee_id = v_me
  ) then
    return query select false, null::text;
    return;
  end if;

  insert into public.referrals (code, inviter_id, invitee_id, status)
  values (p_code, v_inviter, v_me, 'pending');

  select a.display_name into v_name
  from public.authors a where a.id = v_inviter;

  return query select true, v_name;
end;
$$;

-- ----- Daftarkan referral saat registrasi (dipanggil Edge
-- setelah akun dibuat). TIDAK PERNAH melempar error — gagal
-- (kode salah / sudah punya pengundang / akun bukan baru)
-- = kembalikan false, registrasi tetap jalan.
create or replace function public.register_referral(
  p_code text, p_invitee_id uuid
)
returns boolean
language plpgsql
security definer
as $$
declare
  v_inviter uuid;
begin
  select rc.author_id into v_inviter
  from public.referral_codes rc where rc.code = p_code;
  if v_inviter is null then return false; end if;
  if v_inviter = p_invitee_id then return false; end if;
  if exists (
    select 1 from public.authors a
    where a.id = p_invitee_id
      and a.created_at <= now() - interval '10 minutes'
  ) then
    return false;
  end if;
  if exists (
    select 1 from public.referrals r where r.invitee_id = p_invitee_id
  ) then
    return false;
  end if;

  insert into public.referrals (code, inviter_id, invitee_id, status)
  values (p_code, v_inviter, p_invitee_id, 'pending');
  return true;
exception when others then
  return false;
end;
$$;

-- ----- Beri hadiah referral (10% top-up pertama, maks 100) -----
-- DIPANGGIL HANYA dari endpoint top-up saat payment gateway
-- jadi, SETELAH pembayaran pertama teman terverifikasi.
-- Hadiah FINAL (keputusan pemilik 2026-12-01): pengundang
-- dapat 10% dari nilai top-up pertama teman, dalam koin
-- (1 koin = Rp100), MAKSIMAL 100 koin. Syarat FINAL:
-- top-up pertama teman MINIMAL Rp25.000 — di bawah itu
-- TIDAK ada hadiah. Contoh: teman top-up Rp25.000 → 25
-- koin; Rp50.000 → 50; Rp100.000 → 100 koin (cap).
-- Hadiah flat 100 koin DITOLAK pemilik karena minus di
-- top-up kecil (top-up 10K via VA cuma masuk 6K, penulis
-- dapat 70% = 7K — minus 1K).
-- Fungsi ini SENGAJA tidak diberi GRANT ke anon: endpoint
-- top-up nanti memanggilnya lewat service-role. JANGAN
-- memanggilnya dari frontend — siapa pun bisa menembak
-- invitee_id sendiri dan mengklaim hadiah tanpa top-up.
-- Idempotent: sudah rewarded = tidak dibayar dua kali.
create or replace function public.grant_referral_reward(
  p_invitee_id uuid,
  p_topup_rp integer
)
returns table (rewarded boolean, inviter_id uuid, reward_coins integer)
language plpgsql
security definer
as $$
declare
  v_row record;
  v_reward integer;
begin
  if p_topup_rp is null or p_topup_rp <= 0 then
    return query select false, null::uuid, 0;
    return;
  end if;

  -- Syarat FINAL: top-up pertama minimal Rp25.000.
  -- Di bawah itu pengundang TIDAK dapat hadiah.
  if p_topup_rp < 25000 then
    return query select false, null::uuid, 0;
    return;
  end if;

  -- 10% dari top-up pertama (Rp) → koin (1 koin = Rp100),
  -- dibatasi maksimal 100 koin.
  v_reward := least(100, floor(p_topup_rp * 0.10 / 100)::int);
  if v_reward <= 0 then
    return query select false, null::uuid, 0;
    return;
  end if;

  select r.id, r.inviter_id into v_row
  from public.referrals r
  where r.invitee_id = p_invitee_id and r.status = 'pending'
  order by r.created_at asc
  limit 1;

  if v_row.id is null then
    return query select false, null::uuid, 0;
    return;
  end if;

  update public.referrals r
  set status = 'rewarded', rewarded_at = now(),
      first_topup_rp = p_topup_rp
  where r.id = v_row.id;

  perform public.credit_coins(
    v_row.inviter_id, v_reward, 'referral_reward', v_row.id::text
  );

  return query select true, v_row.inviter_id, v_reward;
end;
$$;

-- ---------- 12. Izin EXECUTE untuk anon (PostgREST) ----------
-- grant_referral_reward SENGAJA TIDAK diberi izin ke anon
-- (hanya lewat service-role dari endpoint top-up nanti).
grant execute on function public.get_coin_balance(text) to anon;
grant execute on function public.get_coin_history(text, int) to anon;
grant execute on function public.get_mission_status(text) to anon;
grant execute on function public.claim_mission(text, text) to anon;
grant execute on function public.add_reading_seconds(text, int) to anon;
grant execute on function public.get_my_referral(text) to anon;
grant execute on function public.attach_referral(text, text) to anon;
grant execute on function public.register_referral(text, uuid) to anon;

-- ---------- Verifikasi (opsional, jalankan terpisah) ----------
-- select proname from pg_proc
--  where proname in ('get_coin_balance', 'get_coin_history',
--    'get_mission_status', 'claim_mission',
--    'add_reading_seconds', 'get_my_referral',
--    'attach_referral', 'register_referral',
--    'grant_referral_reward')
--  order by 1;  -- harus 9 baris
-- select * from public.coin_wallets;  -- harus 0 baris (kosong)
