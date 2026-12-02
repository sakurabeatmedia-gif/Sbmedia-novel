-- ============================================================
-- Nara Novel — Tangguhkan (suspend) novel + bab
-- Tanggal: 2026-12-01
-- Jalankan di Supabase Dashboard > SQL Editor,
-- project omjfsrkzhmmfwxhrpvww.
-- JANGAN jalankan file lain; file ini SATU-SATUNYA yang dijalankan
-- untuk fitur ini (Edge Function di-deploy terpisah oleh parent).
--
-- IDEMPOTENT: aman dijalankan ulang. Semua ADD COLUMN memakai
-- IF NOT EXISTS, perubahan CHECK dibungkus DO $$ ... EXCEPTION
-- seperti supabase-migration-2026-12-01-features.sql, dan semua
-- policy di-DROP IF EXISTS dulu sebelum dibuat ulang.
--
-- Isi:
--   1. novels.suspended_reason (text) + novels.suspended_at
--      (timestamptz): alasan + waktu penangguhan, diisi CMS
--      saat admin menangguhkan novel. Nilai 'suspended' masuk
--      ke CHECK novels_status_check.
--   2. chapters.suspended_reason + chapters.suspended_at:
--      sama, untuk penangguhan per bab. Nilai 'suspended'
--      masuk ke CHECK chapters_status_check.
--   3. RLS UPDATE dilonggarkan supaya pemilik tetap bisa
--      mengedit karyanya sendiri saat ditangguhkan:
--      novels_update + chapters_update menjadi
--      USING (status IN ('approved','suspended'))
--      WITH CHECK (status IN ('approved','suspended')).
--      Tanpa ini, baris suspended gagal USING dan pemilik
--      terkunci dari karyanya sendiri.
--   4. RLS DELETE dilonggarkan dengan cara yang sama
--      (novels_delete + chapters_delete): supaya hapus oleh
--      pemilik atas bab/novel yang ditangguhkan benar-benar
--      terjadi, bukan diam-diam tidak terhapus (PostgREST
--      mengembalikan 204 tanpa baris bila USING tidak lolos).
--
-- YANG SENGAJA TIDAK DIUBAH:
--   - Policy BACA (novels_read_approved, chapters_read_approved)
--     tetap status='approved' saja. Novel/bab suspended TETAP
--     tidak terlihat publik. Pemilik membacanya lewat Edge
--     Function memakai service-role (melewati RLS) dengan
--     pemeriksaan kepemilikan tetap di kode Edge.
--   - Policy INSERT tidak diubah: novel/bab baru tetap
--     status 'approved'; 'suspended' hanya bisa dipasang
--     admin CMS (lewat service-role), bukan dari Edge Nara.
--   - PATCH /api/novels/:id di Edge tetap menolak status
--     'suspended' dari pemilik; membuka penangguhan hanya
--     wewenang admin CMS.
-- ============================================================

-- ---------- 1. Kolom penangguhan di novels ----------
alter table public.novels
  add column if not exists suspended_reason text,
  add column if not exists suspended_at timestamptz;

-- Status 'suspended': novel tidak tampil publik, hanya pemilik
-- (lewat Edge service-role) yang masih bisa melihat/mengelolanya.
-- Check constraint saat ini ('pending','approved','rejected','draft')
-- berasal dari supabase-migration-2026-12-01-features.sql.
do $$
begin
  alter table public.novels drop constraint if exists novels_status_check;
  alter table public.novels
    add constraint novels_status_check
    check (status in ('pending', 'approved', 'rejected', 'draft', 'suspended'));
exception when others then
  raise notice 'constraint status novels sudah sesuai / dilewati: %', sqlerrm;
end $$;

-- ---------- 2. Kolom penangguhan di chapters ----------
alter table public.chapters
  add column if not exists suspended_reason text,
  add column if not exists suspended_at timestamptz;

-- Status 'suspended' per bab: bab tidak tampil publik, hanya pemilik
-- yang masih bisa melihat/mengelolanya.
do $$
begin
  alter table public.chapters drop constraint if exists chapters_status_check;
  alter table public.chapters
    add constraint chapters_status_check
    check (status in ('pending', 'approved', 'rejected', 'suspended'));
exception when others then
  raise notice 'constraint status chapters sudah sesuai / dilewati: %', sqlerrm;
end $$;

-- ---------- 3. RLS UPDATE: pemilik tetap bisa edit saat suspended ----------
drop policy if exists "novels_update" on public.novels;
create policy "novels_update" on public.novels
  for update using (status in ('approved', 'suspended'))
  with check (status in ('approved', 'suspended'));

drop policy if exists "chapters_update" on public.chapters;
create policy "chapters_update" on public.chapters
  for update using (status in ('approved', 'suspended'))
  with check (status in ('approved', 'suspended'));

-- ---------- 4. RLS DELETE: hapus pemilik atas yang suspended benar jalan ----------
drop policy if exists "novels_delete" on public.novels;
create policy "novels_delete" on public.novels
  for delete using (status in ('approved', 'suspended'));

drop policy if exists "chapters_delete" on public.chapters;
create policy "chapters_delete" on public.chapters
  for delete using (status in ('approved', 'suspended'));
