// ============================================================
// SB_Media — Novel: Konfigurasi Supabase
// ============================================================
// CARA MENGISI:
//   1. Buat project di Supabase (atau pakai project yang sudah ada).
//   2. Jalankan file supabase.sql di Supabase > SQL Editor.
//   3. Salin Project URL dan anon public key dari
//      Supabase > Settings > API.
//   4. Isi dua nilai di bawah ini. TIDAK ADA halaman
//      pengaturan di dalam website: URL dan anon key hanya
//      ada di file ini (di luar UI), pengunjung tidak bisa
//      melihat atau mengubahnya lewat website.
//
// PENTING — KEAMANAN:
//   - Yang dipakai di sini HANYA anon key (kunci publik).
//     Anon key aman tampil di kode karena dibatasi oleh
//     Row Level Security (RLS) di database.
//   - JANGAN PERNAH memasukkan service_role key ke file ini
//     atau ke kode website apa pun. Kunci itu setara dengan
//     akses penuh ke database dan hanya boleh dipakai di
//     server (mis. Edge Function).
//   - Jika kedua nilai di bawah kosong, website berjalan dalam
//     Mode Demo dengan data contoh yang tersimpan di localStorage.
// ============================================================

const SUPABASE_CONFIG = {
  url: "",      // contoh: "https://xyzcompany.supabase.co"
  anonKey: ""   // contoh: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
};

// Jangan ubah baris di bawah ini.
window.SUPABASE_CONFIG = SUPABASE_CONFIG;
