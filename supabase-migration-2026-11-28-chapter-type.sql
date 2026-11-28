-- Jenis bab: penulis yang menentukan (Bab / Prolog / Epilog / Interlude).
-- Hanya Bab yang menampilkan nomor; nomor Prolog/Epilog/Interlude
-- hanya kunci urut dan tidak ditampilkan.
alter table public.chapters
  add column if not exists chapter_type text not null default 'Bab'
  check (chapter_type in ('Bab', 'Prolog', 'Epilog', 'Interlude'));

-- Bab yang judulnya diawali "Prolog"/"Epilog" memang diniatkan
-- penulis sebagai Prolog/Epilog, bukan Bab bernomor.
update public.chapters set chapter_type = 'Prolog' where title ilike 'prolog%';
update public.chapters set chapter_type = 'Epilog' where title ilike 'epilog%';

-- Nomor bab kini unik per jenis, jadi hapus unique global
-- (novel_id, chapter_number).
do $$
declare r record;
begin
  for r in
    select conname from pg_constraint
    where conrelid = 'public.chapters'::regclass and contype = 'u'
  loop
    execute 'alter table public.chapters drop constraint ' || quote_ident(r.conname);
  end loop;
end $$;
