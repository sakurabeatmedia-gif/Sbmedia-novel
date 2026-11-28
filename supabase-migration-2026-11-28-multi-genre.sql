-- Multi-genre: 1-4 genre per novel, boleh genre tulisan sendiri.
-- 'Lainnya' tidak dipakai lagi (ambigu).
alter table public.novels
  add column if not exists genres text[] not null default '{}';

-- Isi genres dari genre lama (genre pertama = genre utama).
update public.novels set genres = array[genre]
  where genre is not null and genre <> '';
