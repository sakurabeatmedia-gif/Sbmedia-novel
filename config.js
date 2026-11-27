// ============================================================
// SB_Media — Novel: config.js
// ============================================================
// File ini HANYA berisi alamat API perantara (Supabase Edge
// Function "api"). TIDAK ADA kunci apa pun di file ini — tidak
// ada anon key, tidak ada service role key, dan tidak ada
// kunci lain. Frontend hanya bicara ke Edge Function, Edge
// Function yang memegang kunci Supabase sebagai secrets di
// server (Deno.env).
//
// CARA MENGISI:
//   1. Deploy Edge Function (lihat README.md):
//        supabase link --project-ref omjfsrkzhmmfwxhrpvww
//        supabase secrets set SUPABASE_URL=...
//        supabase secrets set SUPABASE_ANON_KEY=...
//        supabase functions deploy api
//   2. Jalankan supabase.sql di Supabase SQL Editor.
//   3. apiBase di bawah ini sudah diisi dengan URL Edge
//      Function proyek ini — tidak perlu diubah kecuali
//      proyek Supabase diganti.
//
// TANPA API:
//   Jika API_BASE masih kosong (""), situs TIDAK menampilkan
//   data apa pun — halaman menunjukkan state kosong yang
//   jujur ("Belum ada novel") dan banner peringatan bahwa
//   API belum tersambung. Pendaftaran akun, masuk, pengiriman
//   naskah, dan ulasan semuanya menampilkan pesan bahwa
//   koneksi API dibutuhkan. Tidak ada data yang disimpan
//   di perangkat sebagai pengganti.
//
// PERINGATAN KERAS:
//   JANGAN PERNAH memasukkan service role key ke secrets Edge
//   Function sekalipun. service role melewati semua RLS dan
//   setara dengan akses penuh ke database. Edge Function ini
//   dirancang memakai anon key + RLS saja (lihat komentar di
//   supabase/functions/api/index.ts dan supabase.sql).
// ============================================================

const SB_NOVEL_CONFIG = {
  apiBase: "https://omjfsrkzhmmfwxhrpvww.supabase.co/functions/v1/api"
};

// Jangan ubah baris di bawah ini.
window.SB_NOVEL_CONFIG = SB_NOVEL_CONFIG;
