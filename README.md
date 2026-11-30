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
- Login dua cara: **Google** (tanpa kata sandi — akun tidak hilang kalau lupa kata sandi; login pertama otomatis membuat akun dari profil Google) atau **Nama + Kata Sandi** (cara lama, tetap jalan).
- Login Google butuh migrasi `supabase-migration-2026-11-30-google-auth.sql` (kolom `google_id`/`email` unik di `authors`, `password_hash`/`salt` boleh NULL) dan secrets Edge Function `GOOGLE_CLIENT_ID` + `GOOGLE_CLIENT_SECRET` (OAuth client Web di Google Cloud Console, redirect URI yang didaftarkan: `https://novel.sbmedia.my.id/`). Tanpa kedua secret itu, tombol Google menjawab "Login Google belum diaktifkan" dan login Nama + Kata Sandi tetap jalan.
- Sampul novel diunggah penulis (JPG/PNG/WebP, maks 2 MB) ke Supabase
  Storage bucket `covers`. Tidak ada sampul bawaan di website.
- Tidak ada koin, pembayaran, atau royalti di website ini.
- Kontak resmi hanya lewat email sakurabeatmedia@gmail.com.

## Deploy Edge Function

Dari folder proyek ini (bukan dari dalam `supabase/functions/api/`):

```bash
npx -y supabase functions deploy api --project-ref <ref> --no-verify-jwt --yes
```

Secrets login Google (sekali saja, sebelum deploy bila mau langsung aktif):

```bash
supabase secrets set GOOGLE_CLIENT_ID=<client-id> --project-ref <ref>
supabase secrets set GOOGLE_CLIENT_SECRET=<client-secret> --project-ref <ref>
```

Token akses Supabase dibuat lewat Dashboard (Account → Access Tokens),
dipakai sementara lewat `SUPABASE_ACCESS_TOKEN`, dan tidak disimpan
di file mana pun.
