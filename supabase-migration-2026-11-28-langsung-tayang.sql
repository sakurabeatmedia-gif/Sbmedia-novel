-- Migrasi 28 Nov 2026: naskah langsung tayang (tidak ada antrean kurasi).
-- Alasan: policy insert lama memaksa status 'pending', sementara
-- policy baca hanya mengizinkan 'approved'. PostgREST mengembalikan
-- baris yang baru dimasukkan (return=representation), dan baris
-- 'pending' itu ditolak policy baca -> "new row violates row-level
-- security policy for table novels". Dengan status 'approved',
-- kiriman baru langsung lolos policy baca dan langsung tampil.
drop policy if exists "novels_insert" on public.novels;
create policy "novels_insert" on public.novels
  for insert with check (status = 'approved');
drop policy if exists "chapters_insert" on public.chapters;
create policy "chapters_insert" on public.chapters
  for insert with check (status = 'approved');
