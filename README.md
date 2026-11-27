# SB_Media — Novel: Baca & Tulis Novel

Website untuk membaca dan menulis novel dari SB_Media. Pengunjung bisa
membaca novel, memberi ulasan dan rating bintang, serta mengirim naskah
novelnya sendiri. Jika beruntung, novel yang terpilih akan diadaptasi
oleh SB_Media.

**Situs ini tidak memakai sistem koin, pembayaran, atau pungutan apa pun.**
Membaca dan mengirim naskah gratis.

## Isi folder

| File | Fungsi |
| --- | --- |
| `index.html` | Struktur halaman + pemuatan Supabase JS (CDN) |
| `styles.css` | Semua tampilan: desktop dan ponsel dibedakan |
| `app.js` | Routing, data (Supabase / mode demo), semua halaman |
| `config.js` | URL + anon key Supabase (kosong = mode demo) |
| `supabase.sql` | Skema tabel + RLS, dijalankan di Supabase SQL Editor |
| `README.md` | Dokumen ini |

## Menjalankan secara lokal

Tidak ada proses build. Cukup sajikan folder ini dengan server statis,
misalnya:

```bash
cd sbmedia-novel
python3 -m http.server 8000
# lalu buka http://localhost:8000
```

Jangan dibuka dengan `file://` langsung dari file explorer — Supabase
CDN dan fetch bisa diblokir browser pada protokol file.

## Menghubungkan Supabase

1. Buat project di [Supabase](https://supabase.com) (atau pakai project
   yang sudah ada — tidak perlu project baru, cukup tambah tabel).
2. Buka **SQL Editor** di dashboard Supabase, salin seluruh isi
   `supabase.sql`, tempel, dan klik **Run**.
3. Buka **Settings > API**, salin **Project URL** dan **anon public key**.
4. Masukkan keduanya dengan salah satu cara berikut:
   - **Lewat website:** buka menu **Pengaturan** di website, tempel URL
     dan anon key, klik **Simpan**. Tersimpan di localStorage browser.
   - **Lewat file:** isi `url` dan `anonKey` di `config.js`.
5. Muat ulang halaman. Label "Mode Demo" akan hilang dan data
   sungguhan dari Supabase yang tampil.

**Keamanan:** yang dipakai hanya **anon key** (kunci publik, dibatasi
RLS). Jangan pernah memasukkan **service_role key** ke website ini.
Service_role hanya boleh dipakai di server (mis. Edge Function) untuk
menyetujui atau menolak naskah.

**Mode Demo:** jika Supabase belum disambungkan, website berjalan
dengan 6 novel contoh (fantasi, romansa, misteri, horor, komedi, aksi),
masing-masing 3 bab dan beberapa ulasan. Naskah yang dikirim dalam
mode demo tersimpan di localStorage browser saja.

## Deploy

### GitHub Pages
1. Buat repo baru, misal `sbmedia-novel`.
2. Upload seluruh isi folder ini ke branch `main` (root repo).
3. **Settings > Pages > Source:** Deploy from a branch, branch `main`,
   folder `/ (root)`.
4. Tunggu 1–2 menit, situs tampil di
   `https://<username>.github.io/sbmedia-novel/`.
5. (Opsional) Tambahkan file `CNAME` berisi subdomain, misal
   `novel.sbmedia.my.id`, lalu arahkan CNAME subdomain itu ke
   `<username>.github.io` di pengelola DNS.

### Cloudflare Pages
1. **Workers & Pages > Create > Pages > Upload assets** (atau hubungkan
   repo GitHub), upload folder ini.
2. Atur custom domain `novel.sbmedia.my.id` di pengaturan Pages.
3. File HTML ini bicara langsung ke Supabase lewat JS di browser,
   jadi tidak butuh server atau Worker tambahan.

## Alur naskah (kurasi)

1. Penulis mengisi formulir **Tulis Novel** (judul, nama, **email wajib**,
   genre, sinopsis, bab pertama).
2. Naskah masuk dengan status **pending** (menunggu kurasi) — tidak
   langsung tampil ke publik.
3. SB_Media memeriksa naskah. Yang lolos diubah statusnya menjadi
   **approved** (di Supabase langsung, atau lewat Edge Function) dan
   baru tampil di Beranda / Jelajahi.
4. Pengunjung bisa membaca, memberi rating bintang 1–5 dan ulasan.
   Jumlah pembaca dan ulasan menjadi sinyal naskah mana yang bagus.
5. Jika beruntung, novel terpilih akan diadaptasi oleh SB_Media.
   Penulis dihubungi lewat email yang ditinggalkan di formulir.
   **Kontak resmi SB_Media hanya melalui email
   sakurabeatmedia@gmail.com** — waspada penipuan yang mengatasnamakan
   SB_Media dari alamat lain.

## Catatan

- Sampul novel dibuat dengan gradasi CSS (tanpa gambar eksternal),
  jadi situs tetap ringan dan cepat.
- Tidak ada font eksternal berbayar atau API key pihak ketiga.
- Total ukuran situs di bawah 1 MB.
