-- Migrasi 28 Nov 2026: fitur edit naskah yang sudah terbit.
-- Edge Function memeriksa author_id sebelum update; policy ini
-- hanya mengizinkan update pada baris yang tetap 'approved'.
create policy "novels_update" on public.novels
  for update using (status = 'approved')
  with check (status = 'approved');
create policy "chapters_update" on public.chapters
  for update using (status = 'approved')
  with check (status = 'approved');
