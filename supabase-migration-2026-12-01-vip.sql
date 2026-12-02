-- ============================================================
-- Nara Novel — Fitur VIP + aktivasi Bingkai Avatar
-- Tanggal: 2026-12-01
-- Baris: (diisi saat verifikasi)
-- JANGAN jalankan file lain; file ini SATU-SATUNYA yang dijalankan.
-- Isi: 3 kolom baru di authors + grant VIP 10 ke 2 akun.
--   total_topup_rp : total top-up kumulatif (Rp) — sumber VIP.
--                    Saat Midtrans jadi, webhook top-up menambah kolom ini.
--   vip_override   : NULL = VIP dihitung dari total_topup_rp;
--                    angka 1-10 = VIP ditetapkan admin (menang atas hitungan).
--   avatar_border  : bingkai yang DIPILIH user untuk ditampilkan
--                    (0 = tanpa border, 1-10 = bingkai VIP N).
--                    Server menolak pilihan di atas level VIP user.
-- TIDAK ada PBKDF2 / verifikasi kata sandi di SQL ini.
-- ============================================================

alter table public.authors
  add column if not exists total_topup_rp numeric(14,2) not null default 0,
  add column if not exists vip_override int,
  add column if not exists avatar_border int not null default 0;

-- Batas nilai yang masuk akal (bukan RLS; RLS tetap melarang anon menulis).
-- Catatan: PostgreSQL TIDAK mendukung "ADD CONSTRAINT IF NOT EXISTS",
-- jadi tiap constraint dibungkus DO-block yang menelan duplicate_object
-- supaya file ini aman dijalankan ulang.
do $$ begin
  alter table public.authors add constraint authors_vip_override_range
    check (vip_override is null or (vip_override >= 0 and vip_override <= 10));
exception when duplicate_object then null;
end $$;
do $$ begin
  alter table public.authors add constraint authors_avatar_border_range
    check (avatar_border >= 0 and avatar_border <= 10);
exception when duplicate_object then null;
end $$;
do $$ begin
  alter table public.authors add constraint authors_total_topup_nonneg
    check (total_topup_rp >= 0);
exception when duplicate_object then null;
end $$;

-- Grant VIP 10 (admin) ke dua akun yang diminta user 2026-12-01:
-- Kirana Larasati (akun pribadi user) + Karina Imuet (akun tes).
-- Dipakai vip_override (bukan total_topup_rp) supaya riwayat top-up
-- tetap jujur: keduanya belum pernah top-up sungguhan.
update public.authors set vip_override = 10
where username in ('kirana_larasati', 'karina_imuet');

-- Verifikasi (hasil dibaca browser, bukan bagian dari migrasi):
-- select username, total_topup_rp, vip_override, avatar_border
-- from public.authors where username in ('kirana_larasati','karina_imuet');
