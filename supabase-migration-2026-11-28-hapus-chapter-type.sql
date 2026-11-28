-- Hapus sistem jenis bab: judul bab adalah satu-satunya identitas
-- postingan; sistem tidak lagi menentukan label apa pun.
-- Nomor bab hanya menentukan urutan dan kembali unik per novel.
alter table public.chapters drop column if exists chapter_type;

alter table public.chapters
  add constraint chapters_novel_id_chapter_number_key
  unique (novel_id, chapter_number);
