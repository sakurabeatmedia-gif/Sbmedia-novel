// ============================================================
// SB_Media — Novel: config.js
// ============================================================
// File ini HANYA berisi alamat API perantara (Cloudflare
// Worker). TIDAK ADA kunci apa pun di file ini — tidak ada
// anon key, tidak ada URL Supabase, dan tidak ada kunci
// lain. Frontend hanya bicara ke Worker, Worker yang
// memegang kunci Supabase sebagai secrets di server.
//
// CARA MENGISI:
//   1. Deploy worker.js ke Cloudflare Workers (lihat README.md
//      dan wrangler.toml).
//   2. Set secrets di Worker:
//        wrangler secret put SUPABASE_URL
//        wrangler secret put SUPABASE_ANON_KEY
//   3. Isi API_BASE di bawah ini dengan URL Worker, contoh:
//        "https://sbmedia-novel-api.<nama>.workers.dev"
//   4. Jalankan supabase.sql di Supabase SQL Editor.
//
// MODE DEMO:
//   Jika API_BASE kosong (""), website berjalan dalam Mode Demo
//   dengan 6 novel contoh yang tersimpan di localStorage.
//   Jika API_BASE terisi tapi Worker tidak bisa dihubungi,
//   website menampilkan pesan error yang jelas (tidak diam-diam
//   jatuh ke Mode Demo).
//
// PERINGATAN KERAS:
//   JANGAN PERNAH memasukkan service_role key ke secrets Worker
//   sekalipun. Service_role melewati semua RLS dan setara dengan
//   akses penuh ke database. Worker ini dirancang memakai anon
//   key + RLS saja (lihat komentar di worker.js dan supabase.sql).
// ============================================================

const SB_NOVEL_CONFIG = {
  apiBase: "" // contoh: "https://sbmedia-novel-api.<nama>.workers.dev"
};

// Jangan ubah baris di bawah ini.
window.SB_NOVEL_CONFIG = SB_NOVEL_CONFIG;
