# Nara Novel — Baca & Tulis Novel (SB_Media)

Website novel di **https://novel.sbmedia.my.id/** — gratis, tanpa koin.

## Struktur

- `index.html` — **satu file** untuk seluruh website (HTML + CSS + JS).
  Semua data (novel, bab, komentar, bookmark, like, akun) tersimpan di
  Supabase dan diakses lewat Edge Function, bukan di file ini.
- `supabase/functions/api/index.ts` — Edge Function `api` (Deno):
  daftar novel, detail + bab, komentar, bookmark, like, unggah sampul,
  daftar/masuk akun, ubah profil & kata sandi, hitungan baca.
- `supabase.sql` — skema awal (authors, novels, chapters, reviews, RLS).
- `supabase-migration-*.sql` — migrasi tambahan (jalankan di SQL Editor).

## Aturan rilis

- Website ini satu file: setelah mengubah `index.html` dan push, tutup
  tab di ponsel lalu buka lagi `novel.sbmedia.my.id` agar memuat versi baru.
- **Tidak ada kunci Supabase di file website.** Frontend hanya memanggil
  Edge Function (`https://<ref>.supabase.co/functions/v1/api`).
  Kunci anon disimpan sebagai secret Edge Function.

## Aturan konten (perintah pemilik)

- Judul bagian bebas: satu kolom "Judul" saja, penulis menulis apa pun
  (Prolog, Bab 1, atau apa pun). Tidak ada nomor bab, tidak ada label
  jenis bab dari sistem.
- Genre bebas 1–10 per novel, boleh menulis genre sendiri.
- Semua naskah yang dikirim langsung tayang (status `approved`).
- Login hanya Nama + Kata Sandi, tanpa email.
- Sampul novel diunggah penulis (JPG/PNG/WebP, maks 2 MB) ke Supabase
  Storage bucket `covers`. Tidak ada sampul bawaan di website.
- Tidak ada koin, pembayaran, atau royalti di website ini.
- Kontak resmi hanya lewat email sakurabeatmedia@gmail.com.

## Deploy Edge Function

Dari folder proyek ini (bukan dari dalam `supabase/functions/api/`):

```bash
npx -y supabase functions deploy api --project-ref <ref> --no-verify-jwt --yes
```

Token akses Supabase dibuat lewat Dashboard (Account → Access Tokens),
dipakai sementara lewat `SUPABASE_ACCESS_TOKEN`, dan tidak disimpan
di file mana pun.
