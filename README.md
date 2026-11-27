# SB_Media — Novel: Baca & Tulis Novel

Website untuk membaca dan menulis novel dari SB_Media. Pengunjung bisa
membaca novel, memberi ulasan dan rating bintang, serta mengirim naskah
novelnya sendiri. Jika beruntung, novel yang terpilih akan diadaptasi
oleh SB_Media. Ada juga **Undian Penulis SB_Media** setiap 3 bulan
sekali, dengan total hadiah jutaan rupiah.

**Situs ini tidak memakai sistem koin atau royalti.** Membaca dan
mengirim naskah gratis.

## Isi folder

| File | Fungsi |
| --- | --- |
| `index.html` | Struktur halaman + navigasi (termasuk Masuk/Daftar) |
| `styles.css` | Semua tampilan: desktop dan ponsel dibedakan |
| `app.js` | Routing, data (API Worker), semua halaman |
| `config.js` | HANYA alamat API Worker (kosong = API belum tersambung; situs menampilkan state kosong). Tidak ada kunci apa pun. |
| `worker.js` | Cloudflare Worker: API perantara ke Supabase |
| `wrangler.toml` | Konfigurasi deploy Worker |
| `supabase.sql` | Skema tabel + RLS + bucket Storage `covers`, dijalankan di Supabase SQL Editor |
| `assets/banners/` | 3 gambar banner event JPG asli (undian, festival-menulis, novel-populer) untuk carousel Beranda |
| `README.md` | Dokumen ini |

## Arsitektur: tidak ada kunci di kode website

Frontend **tidak pernah** bicara langsung ke Supabase dan **tidak
memegang kunci apa pun**:

```
Browser (app.js)  --->  Cloudflare Worker (worker.js)  --->  Supabase REST API
   hanya fetch ke          memegang SUPABASE_URL dan          anon key + RLS
   API_BASE + /api/...     SUPABASE_ANON_KEY sebagai
                           secrets (env), bukan hardcode
```

- `config.js` hanya berisi `apiBase` (alamat Worker). Kosong berarti
  API belum tersambung: situs menampilkan state kosong yang jujur
  ("Belum ada novel") dan pesan yang jelas, bukan data palsu.
- Worker memvalidasi input, lalu memanggil Supabase REST API dengan
  anon key dari `env`.
- **JANGAN PERNAH memasukkan service_role key ke secrets Worker
  sekalipun.** Worker sengaja memakai anon key + Row Level Security
  (RLS): anon hanya boleh membaca data berstatus `approved` dan
  mengirim data baru berstatus `pending`. Service_role melewati
  semua RLS dan setara dengan akses penuh ke database.

## Kejujuran soal login (auth MVP)

Login di website ini adalah **auth sederhana untuk MVP, bukan auth
kelas produksi seperti Supabase Auth**:

- Akun tersimpan di tabel `authors` (username unik, nama tampilan,
  `password_hash`, `salt`, `created_at`).
- **Kata sandi tidak pernah disimpan dalam bentuk asli.** Yang
  disimpan hanya salt acak per pengguna + hash SHA-256(salt +
  password). Hash dibuat di Worker saat daftar.
- Token sesi yang dikembalikan saat login hanyalah string acak yang
  disimpan di `localStorage` — **bukan JWT aman produksi** — dan
  tidak diverifikasi server saat mengirim naskah. Pola ini cukup
  untuk MVP penjaringan naskah, tapi jangan dipakai untuk data
  sensitif atau pembayaran. Untuk kebutuhan produksi, ganti dengan
  Supabase Auth atau JWT yang ditandatangani server.

## Menjalankan secara lokal

Tidak ada proses build. Cukup sajikan folder ini dengan server statis,
misalnya:

```bash
cd sbmedia-novel
python3 -m http.server 8000
# lalu buka http://localhost:8000
```

Jangan dibuka dengan `file://` langsung dari file explorer — fetch ke
API bisa diblokir browser pada protokol file.

**Tanpa API, situs menampilkan state kosong yang jujur:** jika
`apiBase` di `config.js` masih kosong, halaman menampilkan "Belum ada
novel" dan banner peringatan bahwa API belum tersambung. Pendaftaran
akun, masuk, pengiriman naskah, dan ulasan semuanya menampilkan pesan
bahwa koneksi API dibutuhkan. Tidak ada data tiruan di situs ini —
untuk melihat data sungguhan, sambungkan API Worker (langkah 1–3
di bawah).

## Menghubungkan Supabase + Worker (langkah demi langkah)

### 1. Siapkan tabel di Supabase

1. Buat project di [Supabase](https://supabase.com) (atau pakai project
   yang sudah ada — tidak perlu project baru, cukup tambah tabel).
2. Buka **SQL Editor** di dashboard Supabase, salin seluruh isi
   `supabase.sql`, tempel, dan klik **Run**. File ini membuat tabel
   `authors`, `novels`, `chapters`, `reviews`, plus RLS dan fungsi
   `increment_novel_reads`. Jika tabel `novels` sudah ada dari skema
   lama, SQL ini menambahkan kolom `author_id` dan `cover_url`, serta
   menghapus kolom `author_email` (form tulis tidak lagi meminta
   alamat kontak). File ini juga membuat bucket Storage publik
   `covers` (batas 2 MB, hanya JPG/PNG/WebP) beserta kebijakannya:
   siapa pun boleh membaca file sampul, mengunggah hanya lewat
   anon key (dipakai Worker). Tanpa bucket ini, upload sampul
   akan gagal.
3. Buka **Settings > API**, salin **Project URL** dan **anon public
   key**. Keduanya HANYA dipakai sebagai secrets Worker di langkah
   berikutnya — jangan ditempel di file website mana pun.

### 2. Deploy Cloudflare Worker

Butuh akun Cloudflare gratis dan `wrangler` terpasang:

```bash
npm install -g wrangler
cd sbmedia-novel
wrangler login
wrangler secret put SUPABASE_URL
# tempel Project URL Supabase saat diminta
wrangler secret put SUPABASE_ANON_KEY
# tempel anon public key saat diminta
wrangler deploy
```

Perintah terakhir memakai `wrangler.toml` (nama Worker
`sbmedia-novel-api`). Setelah deploy, Cloudflare menampilkan URL
Worker, contoh: `https://sbmedia-novel-api.<nama>.workers.dev`.

> Alternatif tanpa terminal: di dashboard Cloudflare, **Workers &
> Pages > Create > Worker**, tempel isi `worker.js`, lalu atur dua
> secrets di **Settings > Variables > Secrets**.

### 3. Isi alamat API di website

Edit `config.js`, isi `apiBase` dengan URL Worker dari langkah 2:

```js
const SB_NOVEL_CONFIG = {
  apiBase: "https://sbmedia-novel-api.<nama>.workers.dev"
};
```

Muat ulang halaman. Banner peringatan API akan hilang dan data
sungguhan yang tampil. **Jika API terisi tapi Worker tidak bisa
dihubungi, website menampilkan pesan error yang jelas — tidak
menampilkan data palsu.**

### 4. Deploy website (GitHub Pages)

1. Buat repo baru, misal `sbmedia-novel`.
2. Upload seluruh isi folder ini ke branch `main` (root repo).
3. **Settings > Pages > Source:** Deploy from a branch, branch `main`,
   folder `/ (root)`.
4. Tunggu 1–2 menit, situs tampil di
   `https://<username>.github.io/sbmedia-novel/`.
5. Tambahkan file `CNAME` berisi `novel.sbmedia.my.id`, lalu arahkan
   CNAME subdomain itu ke `<username>.github.io` di pengelola DNS.
6. Pastikan origin `https://sakurabeatmedia-gif.github.io` dan
   `https://novel.sbmedia.my.id` ada di `ALLOWED_ORIGINS` di
   `worker.js` (sudah ada secara default; edit dan deploy ulang
   Worker jika domain berubah).

## Sampul novel (upload gambar)

Penulis bisa mengunggah sampulnya sendiri di formulir Tulis Novel:

1. Di formulir, pilih file gambar (JPG, PNG, atau WebP, maksimal
   2 MB). Pratinjau gambar langsung tampil setelah dipilih; tombol
   "Hapus sampul" membatalkan pilihan. File yang tidak valid
   (format atau ukuran salah) ditolak dengan pesan yang jelas.
2. Sampul bersifat opsional. Bila tidak diunggah, kartu novel
   memakai placeholder netral CSS (gradasi + genre + judul).
3. Saat naskah dikirim, file sampul diunggah dulu ke Worker
   (`POST /api/upload-cover`, multipart/form-data, field `file`).
   Worker memvalidasi ulang tipe dan ukuran, lalu menyimpan file
   dengan nama unik (`covers/<uuid>.<ext>`) ke Supabase Storage
   (bucket `covers`) dan mengembalikan URL publiknya.
4. URL sampul itu disimpan sebagai `cover_url` novel, lalu tampil
   di semua kartu novel (Beranda, Jelajahi, Detail, Pustaka) dan
   di halaman Baca.
5. Bila API belum tersambung, pengiriman naskah (termasuk sampul)
   menampilkan pesan bahwa koneksi API dibutuhkan — naskah tidak
   disimpan di perangkat.

## Alur naskah (kurasi)

1. Penulis **daftar akun** (username unik, nama tampilan, kata sandi
   min. 6 karakter) lalu **masuk**.
2. Penulis mengisi formulir **Tulis Novel** (judul, genre, sinopsis,
   bab pertama). Nama penulis terisi otomatis dari akun dan tidak
   bisa diubah. Formulir **tidak meminta alamat email**.
3. Naskah masuk dengan status **pending** (menunggu kurasi) — tidak
   langsung tampil ke publik.
4. SB_Media memeriksa naskah. Yang lolos diubah statusnya menjadi
   **approved** secara manual di Supabase Dashboard, dan baru tampil
   di Beranda / Jelajahi.
5. Pengunjung bisa membaca, memberi rating bintang 1–5 dan ulasan.
   Jumlah pembaca dan ulasan menjadi sinyal naskah mana yang bagus.
6. Jika beruntung, novel terpilih akan diadaptasi oleh SB_Media.
   Penulis diumumkan lewat pengumuman resmi SB_Media.
   **Kontak resmi SB_Media hanya melalui email
   sakurabeatmedia@gmail.com** — waspada penipuan yang mengatasnamakan
   SB_Media dari alamat lain.

## Undian Penulis SB_Media

Undian Penulis — Setiap 3 bulan. Total hadiah jutaan rupiah. Novel yang
tayang otomatis ikut undian. Pemenang diumumkan di website ini.

- Novel tayang di website.
- Makin banyak dibaca dan diulas, makin besar peluang.
- Pemenang diumumkan di website ini.

Hitung mundur di Beranda dihitung otomatis ke akhir kuartal berjalan
(31 Mar / 30 Jun / 30 Sep / 31 Des) — tidak ada tanggal yang di-hardcode.

## Event

Beranda memakai carousel banner gambar JPG asli (3 slide bertumpuk
ala NovelToon — slide aktif besar di tengah, tetangganya mengintip
lebih kecil dan pudar, bergeser sendiri setiap 5 detik, dots + panah
+ swipe). Info undian hanya ada di slide carousel dan di halaman
Tentang, tidak ada section undian di Beranda.

## Tampilan (meniru web novel sungguhan)

- Header putih ala Wattpad/WebNovel: logo kiri, menu teks di tengah,
  kotak cari, kanan Masuk + tombol pil pink "Tulis Novel".
- Beranda: carousel, "Sedang Tren" (baris geser horizontal dengan
  chevron, kartu sampul + judul + tag genre), "Terbaru" (grid 5
  kolom), "Jelajahi Genre" (grid kartu genre 4 kolom). Tanpa kotak
  statistik dan tanpa section penjelasan panjang.
- Jelajahi: pil genre di atas grid; kartu vertikal sampul + judul +
  sinopsis maksimal 2 baris, tanpa penulis di kartu.
- Detail: breadcrumb, sampul besar di kiri, info kanan, tab
  Sinopsis/Bab, daftar bab bernomor, "Anda Mungkin Juga Menyukai"
  (6 kartu), tombol "Tambah ke Pustaka" (tersimpan di localStorage,
  halaman Pustaka di `#/pustaka`).
- Baca: header minimal, kolom putih sempit (720px), sampul kecil
  di tengah atas, tombol Bab Sebelumnya/Berikutnya, lalu komentar.

## Catatan

- Sampul novel yang diunggah penulis tersimpan di bucket Storage
  `covers` di Supabase dan tampil sebagai gambar di kartu novel.
  Novel tanpa sampul memakai placeholder gradasi + pola CSS, jadi
  situs tetap ringan dan cepat. Banner event memakai gambar JPG
  asli di `assets/banners/` (masing-masing di bawah 500 KB).
- Tidak ada font eksternal berbayar atau API key pihak ketiga.
- Desktop dan ponsel sengaja dibedakan: desktop lebar maks 1200px,
  carousel 21:9, grid novel 5 kolom, baris tren horizontal; ponsel
  logo + ikon cari + hamburger, carousel 16:10, bottom nav, grid
  novel 2 kolom, kartu tetap vertikal (bukan 1 baris horizontal
  seperti aplikasi).
- Semua ikon UI memakai SVG inline — tidak ada emoji di navigasi
  atau UI utama.
- Tidak ada halaman Pengaturan di dalam website.
