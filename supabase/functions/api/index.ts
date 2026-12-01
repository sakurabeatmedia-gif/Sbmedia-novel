/* ============================================================
   SB_Media — Novel: Supabase Edge Function "api"
   (supabase/functions/api/index.ts)
   ------------------------------------------------------------
   API perantara antara website novel dan Supabase. Website
   (app.js) TIDAK PERNAH bicara langsung ke Supabase dan TIDAK
   PERNAH memegang kunci apa pun. Semua kunci tinggal di sini,
   sebagai secrets Edge Function (Deno.env), bukan hardcode
   di kode.

   Secrets yang dibutuhkan (diatur lewat Supabase CLI,
   BUKAN di file):
     supabase secrets set SUPABASE_URL=...
     supabase secrets set SUPABASE_ANON_KEY=...
     supabase secrets set GOOGLE_CLIENT_ID=...
     supabase secrets set GOOGLE_CLIENT_SECRET=...
   (GOOGLE_CLIENT_ID/SECRET hanya untuk login Google — dari
   Google Cloud Console, OAuth client tipe Web; redirect URI
   yang didaftarkan: https://novel.sbmedia.my.id/ . Bila
   keduanya belum di-set, endpoint login Google menjawab 503
   "Login Google belum diaktifkan" dan login Nama + Kata
   Sandi tetap jalan.)

   PERINGATAN: JANGAN PERNAH memasukkan service role key ke
   secrets Edge Function sekalipun. Function ini sengaja memakai
   anon key + Row Level Security (RLS) di Supabase: anon hanya
   boleh membaca data berstatus 'approved' dan mengirim data
   baru yang langsung tayang dengan status 'approved'.
   Mengganti ke service role akan menonaktifkan semua
   perlindungan itu.

   SQL (supabase.sql) HANYA berisi struktur data + aturan akses
   (tabel, indeks, RLS, fungsi increment_novel_reads, bucket
   Storage "covers"). Semua logika API tinggal di file ini.

   URL function:
     https://<ref>.supabase.co/functions/v1/api
   Frontend memanggil apiBase + '/api/...' (lihat config.js),
   sehingga request masuk dengan path /api/... di dalam
   function ini. Path tanpa awalan /api (mis. /novels) juga
   diterima dan diperlakukan sama.

   Endpoint:
     GET  /api/novels                 daftar novel (approved, paginasi limit/offset)
     GET  /api/novels/:id             detail novel + bab + ulasan
     GET  /api/novels/:id/similar     6 novel mirip (genre + penulis sama)
     GET  /api/novels/:id/chapters/:chapter_id  satu bab saja (reader per-bab)
     GET  /api/novels/:id/reviews     daftar ulasan novel
     GET  /api/authors/:username      profil publik penulis (tanpa data privat)
     GET  /api/progress               progres baca user (butuh sesi)
     POST /api/progress               simpan progres baca
     GET  /api/drafts                 draf user (butuh sesi)
     POST /api/drafts                 buat/autosave draf
     DELETE /api/drafts/:id           hapus draf
     GET  /api/contracts/mine         daftar pengajuan kontrak user (butuh sesi)
     POST /api/contracts/apply        ajukan kontrak untuk novel sendiri (butuh sesi)
     POST /api/contracts/:id/cancel   batalkan pengajuan yang masih ditinjau (butuh sesi)
     GET  /api/earnings              penghasilan royalti penulis (butuh sesi; hanya bila ≥1 kontrak approved)
     GET  /api/coins/balance          saldo koin user (butuh sesi; 1 koin = Rp100)
     GET  /api/coins/history          riwayat koin / ledger (butuh sesi)
     GET  /api/missions               status misi harian hari ini (butuh sesi)
     POST /api/missions/claim         klaim hadiah misi (butuh sesi; validasi server)
     POST /api/missions/reading-heartbeat  tambah detik baca hari ini (butuh sesi)
     GET  /api/referrals/mine         kode + URL undangan + statistik (butuh sesi)
     POST /api/referrals/attach       tautkan akun ini ke pengundang (butuh sesi)
     GET  /api/chat/messages          100 pesan chat global terakhir (publik)
     POST /api/chat/send              kirim pesan chat (butuh sesi; umur akun 24 jam)
     POST /api/chat/report            laporkan pesan chat (butuh sesi)
     POST /api/chat/delete            hapus pesan chat (admin)
     POST /api/chat/mute              bisukan akun di chat (admin)
     POST /api/follows/toggle         ikuti/berhenti ikuti penulis
     GET  /api/follows                penulis yang diikuti user
     GET  /api/notifications          notifikasi user (butuh sesi)
     POST /api/notifications/read     tandai notifikasi dibaca
     POST /api/reports                laporkan novel/komentar
     POST /api/comments/:id/like      suka/batal suka komentar
     GET  /api/novels/:id/comments    daftar komentar novel
     GET  /api/chapters?novel_id=...  isi bab sebuah novel
     POST /api/novels                 kirim novel baru (langsung tayang; status ikut body;
                                       boleh sertakan chapters sekaligus — bila satu bagian
                                       gagal, novel dibatalkan supaya tidak ada novel tanpa bab)
     POST /api/chapters               kirim bagian baru (langsung tayang; minimal 1.000 kata; hanya pemilik novel)
     PATCH /api/novels/:id             edit novel yang sudah terbit (hanya pemilik)
     PATCH /api/chapters/:id           edit bab yang sudah terbit (hanya pemilik)
     DELETE /api/novels/:id            hapus novel beserta babnya (hanya pemilik)
     DELETE /api/chapters/:id          hapus satu bab (hanya pemilik novelnya)
     POST /api/reviews                kirim ulasan baru
     POST /api/comments               kirim komentar baru
     POST /api/upload-cover           unggah sampul novel (multipart)
     POST /api/auth/register          daftar akun penulis
     POST /api/auth/login             masuk akun penulis
     GET  /api/auth/google/url        URL authorize login Google (?state=...)
     POST /api/auth/google            tukar code Google -> sesi (buat/link akun)
     POST /api/auth/logout            keluar (hapus sesi)
     GET  /api/auth/me               profil sesi + status VIP (butuh sesi)
     PATCH /api/auth/profile          ubah nama tampilan & bio
     POST /api/profile/avatar-border pilih bingkai avatar (butuh sesi; level <= VIP)
     PATCH /api/auth/password         ganti kata sandi
     GET  /api/bookmarks?author_id=.. daftar bookmark penulis
     POST /api/bookmarks/toggle       tambah/hapus bookmark
     GET  /api/likes?author_id=..     daftar like penulis
     POST /api/likes/toggle           tambah/hapus like
     POST /api/reads/:id              tambah hitungan baca
     GET  /api/banners                 daftar banner aktif (publik)
     GET  /api/events                  daftar event aktif (publik)
     GET  /api/admin/check             cek apakah akun ini admin CMS
     GET  /api/admin/authors           daftar semua penulis (admin)
     PATCH /api/admin/authors/:id      edit nama/bio penulis (admin)
     DELETE /api/admin/authors/:id     hapus penulis (admin; novelnya tetap ada)
     PATCH /api/admin/novels/:id       edit novel siapa pun (admin)
     DELETE /api/admin/novels/:id      hapus novel siapa pun (admin)
     POST /api/admin/chapters         tambah bab ke novel siapa pun (admin)
     PATCH /api/admin/chapters/:id     edit bab novel siapa pun (admin)
     DELETE /api/admin/chapters/:id    hapus bab novel siapa pun (admin)
     GET  /api/admin/banners          daftar semua banner (admin)
     POST /api/admin/banners          tambah banner (admin)
     PATCH /api/admin/banners/:id      edit banner (admin)
     DELETE /api/admin/banners/:id     hapus banner (admin)
     GET  /api/admin/events           daftar semua event (admin)
     POST /api/admin/events           tambah event (admin)
     PATCH /api/admin/events/:id       edit event (admin)
     DELETE /api/admin/events/:id      hapus event (admin)

   Auth di sini adalah AUTH SESI SERVER-SIDE sederhana
   (bukan Supabase Auth / JWT):
     - Kata sandi TIDAK PERNAH disimpan dalam bentuk asli.
       Yang disimpan: hash PBKDF2-HMAC-SHA-256, 100.000
       iterasi, format "pbkdf2$100000$<salt-hex>$<hash-hex>"
       di kolom `password_hash` (+ salt di kolom `salt`).
       Hash LAMA (SHA-256(salt + password) satu iterasi)
       tetap diverifikasi dan otomatis di-upgrade ke PBKDF2
       saat login berhasil. Kata sandi diverifikasi DI DALAM
       database lewat RPC login_author — hash tidak pernah
       keluar dari DB. Login dibatasi: 5 gagal -> kunci
       15 menit (429), per username dan per IP.
     - Token sesi ("sess_" + 24 byte acak) dibuat saat
       register/login dan disimpan di tabel `sessions`
       sebagai HASH SHA-256 (token mentah TIDAK PERNAH
       disimpan). Setiap request tulis WAJIB membawa header
       Authorization: Bearer <token>; function memverifikasi
       token lewat RPC verify_session dan mengambil author_id
       dari sesi — author_id kiriman klien diabaikan. Sesi
       berlaku 30 hari dan last_used_at-nya diperbarui tiap
       dipakai. Logout menghapus baris sesi. Ganti kata sandi
       akan menghapus semua sesi lain milik penulis itu.
       Ganti kata sandi wajib kata sandi lama bila akun sudah
       punya kata sandi; akun Google-only boleh set kata sandi
       baru tanpa kata sandi lama.
     - Admin CMS = author yang email-nya (terverifikasi
       Google) sama dengan secret ADMIN_EMAIL. BUKAN username.
     - Pola ini cukup untuk MVP ini, tapi JANGAN dipakai
       untuk data sensitif atau pembayaran. Untuk kebutuhan
       produksi, ganti dengan Supabase Auth atau JWT yang
       ditandatangani server.
   ------------------------------------------------------------
   CORS: hanya origin yang diizinkan di bawah yang boleh
   memanggil API ini. Untuk mengubahnya, edit array
   ALLOWED_ORIGINS (mis. tambah domain baru), lalu deploy ulang.
   ============================================================ */

const ALLOWED_ORIGINS = [
  "https://novel.sbmedia.my.id",
  "https://sakurabeatmedia-gif.github.io",
];

const SUPABASE_URL = (Deno.env.get("SUPABASE_URL") || "").replace(/\/$/, "");
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY") || "";
/* Service-role key disuntikkan OTOMATIS oleh Supabase ke setiap
   Edge Function (bersama SUPABASE_URL/SUPABASE_ANON_KEY).
   Dipakai HANYA di dalam Edge (lihat sbServiceJson): baca hash
   kata sandi saat login/ganti kata sandi, lencana status, dan
   — sejak fitur suspend 2026-12-01 — membaca novel/bab MILIK
   PEMILIK SENDIRI yang draf / ditangguhkan (RLS baca anon tidak
   melihatnya; kepemilikan tetap dicek di kode sebelum apa pun
   dikembalikan). Operasi lain tetap anon key + RLS. JANGAN
   pernah mengirim service-role key ke klien atau
   menampilkannya di log/respons. */
const SUPABASE_SERVICE_ROLE_KEY =
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
/* Nilai koin FINAL (perintah pemilik, 2026-12-01): 1 koin =
   Rp100. Paket top-up: Rp10.000 = 100 koin, Rp25.000 = 250
   koin, Rp50.000 = 500 koin, Rp100.000 = 1.000 koin + bonus
   150 koin (total 1.150). JANGAN pakai angka draf lama
   (1 koin = Rp10). Pembayaran (top-up) BELUM ada — gateway
   + NPWP masih diurus; konstanta ini dipakai untuk
   menampilkan nilai koin dan hadiah misi/referral.
   GATEWAY: MIDTRANS (keputusan pemilik 2026-12-01).
   TOP-UP HANYA VIA E-WALLET (FINAL 2026-12-01 03:50):
   QRIS, GoPay, DANA, OVO, ShopeePay. TIDAK ada VA /
   kartu kredit / Indomaret — supaya tidak ada biaya flat
   yang membengkak. Semua paket bisa untuk semua metode;
   minimal top-up Rp10.000. Tarif: QRIS 0,7% (sudah
   termasuk PPN); GoPay/ShopeePay 2%; DANA/OVO 1,5%
   (efektif ±1,665%). QRIS bisa dibayar dari m-banking
   (scan QR), jadi pengguna bank tetap bisa top-up.
   Aturan minimum per metode yang lama (VA min 25K,
   Indomaret min 50K, kartu kredit min 25K) SUDAH
   TIDAK BERLAKU. Skenario terburuk e-wallet: GoPay 2%
   di 10K + referral 10 koin = +Rp2.100 (positif;
   catatan: hadiah referral baru cair bila top-up
   pertama min Rp25.000, jadi skenario 10K yang
   sebenarnya tanpa referral = +Rp2.800 — lebih baik).
   Payout penulis HANYA via e-wallet (GoPay/DANA/OVO),
   Rp1.000/tx; bank (Rp5.000/tx) TIDAK dipakai.
   HADIAH REFERRAL FINAL (2026-12-01): 10% dari top-up
   PERTAMA teman (MINIMAL Rp25.000), dalam koin, MAKSIMAL
   100 koin (25K → 25, 50K → 50, 100K → 100). Dihitung
   server di RPC grant_referral_reward — jangan hitung
   di frontend. */
const COIN_VALUE_RP = 100;
const REFERRAL_REWARD_RATE = 0.10;
const REFERRAL_REWARD_MAX_COINS = 100;
/* Nilai tukar diamond (model dua mata uang, keputusan FINAL
   user 2026-12-01): 3 diamond = 1 koin. SATU-SATUNYA tempat
   angka tukar ini ditulis di Edge — jangan sebar angka 3
   mentah untuk konversi di tempat lain. Cerminan di DB:
   public.diamond_per_koin() (migrasi diamonds). Diamond =
   mata uang gratisan HANYA dari misi; tidak bisa dibeli,
   tidak bisa ditukar jadi koin, tidak kedaluwarsa. */
const DIAMOND_PER_KOIN = 3;
/* Login Google (OAuth 2.0 Authorization Code Flow, tanpa
   library): client ID/secret HANYA dari secrets Edge Function,
   tidak pernah hardcode. Redirect URI harus persis sama dengan
   yang didaftarkan di Google Cloud Console (Authorized
   redirect URIs) dan yang dikirim frontend (location.origin
   + "/"). Skema tabel: supabase-migration-2026-11-30-google-auth.sql
   (authors.google_id/email unik, password_hash/salt boleh NULL
   karena akun Google tidak punya kata sandi). */
const GOOGLE_CLIENT_ID = Deno.env.get("GOOGLE_CLIENT_ID") || "";
const GOOGLE_CLIENT_SECRET = Deno.env.get("GOOGLE_CLIENT_SECRET") || "";
const GOOGLE_REDIRECT_URI = "https://novel.sbmedia.my.id/";

function corsHeaders(origin: string): Record<string, string> {
  const allowed = ALLOWED_ORIGINS.includes(origin) ? origin : "";
  return {
    "Access-Control-Allow-Origin": allowed,
    "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Vary": "Origin",
  };
}

function json(body: unknown, status: number, origin: string): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders(origin) },
  });
}

function badRequest(origin: string, message: string): Response {
  return json({ error: message }, 400, origin);
}

function forbidden(origin: string, message: string): Response {
  return json({ error: message }, 403, origin);
}

/* ---------- Panggil Supabase REST API dengan anon key dari env ---------- */
function sbFetch(path: string, options?: RequestInit): Promise<Response> {
  const url = SUPABASE_URL + "/rest/v1/" + path;
  return fetch(url, {
    ...(options || {}),
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: "Bearer " + SUPABASE_ANON_KEY,
      "Content-Type": "application/json",
      Prefer: "return=representation",
      ...((options && options.headers) || {}),
    },
  });
}

async function sbJson(path: string, options?: RequestInit): Promise<unknown> {
  const res = await sbFetch(path, options);
  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch (_e) {
    data = null;
  }
  if (!res.ok) {
    const msg =
      (data && typeof data === "object" &&
        (data as Record<string, unknown>).message) ||
      ("Supabase error " + res.status);
    throw new Error(String(msg));
  }
  return data;
}

/* ---------- Panggil Supabase REST API dengan service-role key ----------
   Service-role key melewati RLS dan bisa membaca kolom
   password_hash/salt yang dicabut dari anon (migrasi keamanan
   2026-12-01). Dipakai HANYA di dalam Edge untuk: (1) membaca baris
   author saat verifikasi kata sandi (login/ganti kata sandi) — hash
   yang dibaca TIDAK PERNAH dikembalikan ke klien, hanya dipakai
   verifyPasswordEdge di dalam Edge; (2) menghitung lencana status
   pengguna (computeUserBadges) dari tabel privat contract_applications
   dan reading_progress yang TIDAK punya kebijakan anon (RLS aktif
   tanpa policy = anon tidak melihat apa-apa) — yang keluar ke klien
   HANYA label hasil agregasi, tidak pernah baris mentahnya;
   (3) sejak fitur suspend 2026-12-01, membaca novel/bab milik
   pemilik sendiri yang draf / ditangguhkan (GET ?mine=1, detail
   novel varian pemilik, daftar/baca bab bila pemilik, dan fetch
   kepemilikan di PATCH/DELETE novel & bab + pricing) — RLS baca
   anon tidak melihat baris itu, jadi tanpa ini pemilik terkunci
   dari karyanya sendiri; kepemilikan (isNovelOwner / novelVisible
   / author_id sesi vs baris DB) tetap diperiksa di kode Edge
   sebelum apa pun dikembalikan, dan jalur PUBLIK tidak pernah
   memakai service-role (tetap anon + filter status approved). */
function sbServiceFetch(
  path: string,
  options?: RequestInit,
): Promise<Response> {
  const url = SUPABASE_URL + "/rest/v1/" + path;
  return fetch(url, {
    ...(options || {}),
    headers: {
      apikey: SUPABASE_SERVICE_ROLE_KEY,
      Authorization: "Bearer " + SUPABASE_SERVICE_ROLE_KEY,
      "Content-Type": "application/json",
      Prefer: "return=representation",
      ...((options && options.headers) || {}),
    },
  });
}

async function sbServiceJson(
  path: string,
  options?: RequestInit,
): Promise<unknown> {
  const res = await sbServiceFetch(path, options);
  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch (_e) {
    data = null;
  }
  if (!res.ok) {
    const msg =
      (data && typeof data === "object" &&
        (data as Record<string, unknown>).message) ||
      ("Supabase error " + res.status);
    throw new Error(String(msg));
  }
  return data;
}

/* Ambil SEMUA baris dari PostgREST dengan paginasi. PostgREST
   membatasi 1000 baris per request — tanpa paginasi, hitungan
   bab/ulasan di GET /api/novels terpotong begitu total barisnya
   melewati 1000 (chapters 6.656, reviews 19.717).
   Halaman diambil paralel (5 sekaligus): halaman pertama memakai
   Prefer: count=exact supaya total baris ketahuan dari header
   Content-Range, lalu sisa halaman dijemput barengan. */
async function sbPage(
  path: string,
  offset: number,
  wantCount: boolean,
  limit = 1000,
  useService = false,
): Promise<{ rows: Record<string, unknown>[]; total: number | null }> {
  const sep = path.includes("?") ? "&" : "?";
  // useService = baca lewat service-role (melewati RLS): hanya
  // untuk daftar milik sendiri (?mine=1) — RLS baca anon tidak
  // melihat novel draf / ditangguhkan, jadi pemilik akan
  // kehilangan karyanya sendiri dari halaman Karya. Query-nya
  // tetap dibatasi author_id sesi, dan jalur publik tidak
  // pernah memakai ini.
  const res = await (useService ? sbServiceFetch : sbFetch)(
    path + sep + "limit=" + limit + "&offset=" + offset,
    wantCount ? { headers: { Prefer: "count=exact" } } : undefined,
  );
  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch (_e) {
    data = null;
  }
  if (!res.ok) {
    const msg =
      (data && typeof data === "object" &&
        (data as Record<string, unknown>).message) ||
      ("Supabase error " + res.status);
    throw new Error(String(msg));
  }
  let total: number | null = null;
  const range = res.headers.get("Content-Range") || "";
  const m = /\/(\d+)$/.exec(range);
  if (m) total = parseInt(m[1], 10);
  return { rows: (data as Record<string, unknown>[]) || [], total };
}

async function sbAllRows(path: string): Promise<Record<string, unknown>[]> {
  const first = await sbPage(path, 0, true);
  if (first.rows.length < 1000) return first.rows;
  const pages: Record<string, unknown>[][] = [first.rows];
  const total = first.total;
  if (total !== null) {
    const offsets: number[] = [];
    for (let off = 1000; off < total; off += 1000) offsets.push(off);
    for (let i = 0; i < offsets.length; i += 5) {
      const batch = await Promise.all(
        offsets.slice(i, i + 5).map((off) => sbPage(path, off, false)),
      );
      batch.forEach((p) => pages.push(p.rows));
    }
    return pages.flat();
  }
  // Fallback kalau server tidak kasih total: lanjut berurutan.
  const out: Record<string, unknown>[] = [...first.rows];
  let offset = 1000;
  for (;;) {
    const page = await sbPage(path, offset, false);
    out.push(...page.rows);
    if (page.rows.length < 1000) break;
    offset += 1000;
  }
  return out;
}

/* ---------- Validasi ---------- */
/* Genre: 1-10 genre per novel. Boleh dari daftar baku, boleh
   ditulis sendiri oleh penulis ("Lainnya" yang ambigu tidak
   dipakai lagi). Menerima array maupun string dipisah koma. */
const GENRES = [
  "Fantasi",
  "Romansa",
  "Misteri",
  "Horor",
  "Komedi",
  "Aksi",
  "Isekai",
];
// Aturan jumlah kata (wajib, perintah pemilik 28 Nov 2026):
// setiap bagian/bab minimal 1.000 kata, supaya Supabase tidak
// dipenuhi naskah puluhan kata yang tidak berguna. Dihitung sama
// seperti di formulir: kata = teks dipisah spasi.
const MIN_CHAPTER_WORDS = 1000;
function countWords(text: string): number {
  const t = text.trim();
  return t ? t.split(/\s+/).length : 0;
}
function parseGenres(body: Record<string, unknown>): string[] | null {
  const raw = body.genres !== undefined ? body.genres : body.genre;
  let list: string[];
  if (Array.isArray(raw)) {
    list = raw.map((g) => String(g).trim()).filter(Boolean);
  } else if (typeof raw === "string") {
    list = raw.split(",").map((g) => g.trim()).filter(Boolean);
  } else {
    return null;
  }
  const seen = new Set<string>();
  list = list.filter((g) => {
    const k = g.toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  if (list.length < 1 || list.length > 10) return null;
  if (list.some((g) => g.length > 30)) return null;
  return list;
}
function isValidUsername(u: unknown): boolean {
  return typeof u === "string" && /^[a-zA-Z0-9_]{3,}$/.test(u);
}
function isValidPassword(p: unknown): boolean {
  return typeof p === "string" && p.length >= 8 && p.length <= 128;
}

/* ---------- Hash kata sandi: PBKDF2-HMAC-SHA-256 ----------
   Format simpan: "pbkdf2$100000$<salt-hex>$<hash-hex>" (salt 16
   byte acak, hash 32 byte, 100.000 iterasi, via WebCrypto).
   Hash LAMA (SHA-256(salt + password) satu iterasi, disimpan
   terpisah di kolom password_hash + salt) tetap dikenali dan
   diverifikasi — lalu OTOMATIS di-upgrade ke PBKDF2 saat login
   berhasil. */
const PBKDF2_ITERATIONS = 100000;

function hexEncode(buf: ArrayBuffer | Uint8Array): string {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
function hexDecode(hex: string): Uint8Array {
  const clean = hex.replace(/[^0-9a-fA-F]/g, "");
  const out = new Uint8Array(Math.floor(clean.length / 2));
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}
async function pbkdf2Hash(
  password: string,
): Promise<{ hash: string; salt: string }> {
  const saltBytes = new Uint8Array(16);
  crypto.getRandomValues(saltBytes);
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: saltBytes as BufferSource,
      iterations: PBKDF2_ITERATIONS,
      hash: "SHA-256",
    },
    key,
    256,
  );
  const saltHex = hexEncode(saltBytes);
  return {
    hash: `pbkdf2$${PBKDF2_ITERATIONS}$${saltHex}$${hexEncode(bits)}`,
    salt: saltHex,
  };
}
async function verifyPasswordEdge(
  password: string,
  storedHash: string,
  storedSalt: string,
): Promise<boolean> {
  if (!storedHash) return false;
  if (storedHash.startsWith("pbkdf2$")) {
    const parts = storedHash.split("$");
    const iters = parseInt(parts[1] || "", 10);
    const saltHex = parts[2] || "";
    const expectHex = parts[3] || "";
    if (!iters || iters < 1 || iters > 500000 || !saltHex || !expectHex) {
      return false;
    }
    try {
      const key = await crypto.subtle.importKey(
        "raw",
        new TextEncoder().encode(password),
        "PBKDF2",
        false,
        ["deriveBits"],
      );
      const bits = await crypto.subtle.deriveBits(
        {
          name: "PBKDF2",
          salt: hexDecode(saltHex) as BufferSource,
          iterations: iters,
          hash: "SHA-256",
        },
        key,
        256,
      );
      return safeEqual(hexEncode(bits), expectHex);
    } catch (_e) {
      return false;
    }
  }
  // Format lama: SHA-256(salt + password).
  const hash = await sha256Hex(storedSalt + password);
  return safeEqual(hash, storedHash);
}

/* URL gambar yang diizinkan: hanya http(s)://, maks 500 karakter.
   "" = kosong (tidak ada gambar), null = tidak valid. Dipakai
   untuk cover novel, gambar banner, avatar/banner profil, dan
   foto profil dari Google — URL javascript:/data: ditolak. */
function cleanHttpUrl(v: unknown): string | null {
  if (v === undefined || v === null || v === "") return "";
  if (typeof v !== "string") return null;
  const u = v.trim().slice(0, 500);
  return /^https?:\/\//.test(u) ? u : null;
}
function randomHex(bytes: number): string {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return [...arr].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function sha256Hex(text: string): Promise<string> {
  const buf = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(text),
  );
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
/* Bandingkan dua string dengan cara yang tidak bocor lewat waktu
   (constant-time sebisanya): bandingkan semua karakter. */
function safeEqual(a: unknown, b: unknown): boolean {
  if (typeof a !== "string" || typeof b !== "string") return false;
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/* ---------- Sesi server-side ----------
   Token sesi disimpan di tabel `sessions` HANYA sebagai hash
   SHA-256 (token mentah tidak pernah disimpan). Berlaku 30 hari.
   Semua endpoint tulis memverifikasi token lewat requireAuth()
   dan memakai author_id dari sesi, bukan dari kiriman klien.
   Akses tabel sessions HANYA lewat RPC SECURITY DEFINER
   (create_session / verify_session / delete_session /
   delete_other_sessions, lihat migrasi keamanan 2026-12-01):
   anon TIDAK PUNYA akses langsung ke tabel sessions. Selama
   RPC itu belum ada (sebelum migrasi dijalankan), kode di bawah
   otomatis jatuh ke jalur lama (akses tabel langsung) supaya
   login tetap jalan. */
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

type Session = { author_id: string; token_hash: string };

/* Panggil satu RPC; kembalikan null bila RPC belum ada / gagal,
   supaya pemanggil bisa memakai jalur fallback. Sukses dengan
   body kosong (fungsi returns void -> 204) dikembalikan sebagai
   `true`, BUKAN null — supaya tidak disangka gagal. */
async function tryRpc(
  name: string,
  body: Record<string, unknown>,
): Promise<unknown | null> {
  try {
    const res = await sbFetch("rpc/" + name, {
      method: "POST",
      body: JSON.stringify(body),
    });
    if (!res.ok) return null;
    const text = await res.text();
    if (!text) return true;
    try {
      return JSON.parse(text) as unknown;
    } catch (_e) {
      return true;
    }
  } catch (_e) {
    return null;
  }
}

async function createSession(authorId: string): Promise<string> {
  const token = "sess_" + randomHex(24);
  const tokenHash = await sha256Hex(token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
  const viaRpc = await tryRpc("create_session", {
    p_author_id: authorId,
    p_token_hash: tokenHash,
    p_expires_at: expiresAt,
  });
  if (viaRpc === null) {
    // Fallback pra-migrasi: insert langsung ke tabel sessions.
    await sbJson("sessions", {
      method: "POST",
      body: JSON.stringify({
        token_hash: tokenHash,
        author_id: authorId,
        expires_at: expiresAt,
      }),
    });
  }
  return token;
}

async function deleteSessionByHash(tokenHash: string): Promise<void> {
  const viaRpc = await tryRpc("delete_session", { p_token_hash: tokenHash });
  if (viaRpc === null) {
    try {
      await sbJson(
        "sessions?token_hash=eq." + encodeURIComponent(tokenHash),
        { method: "DELETE" },
      );
    } catch { /* abaikan */ }
  }
}

/* Verifikasi header Authorization: Bearer <token>.
   Kembalikan sesi (author_id + token_hash) bila token ada di
   tabel sessions dan belum kedaluwarsa; null bila tidak.
   Sesi kedaluwarsa dihapus secara oportunistik (best-effort). */
async function requireAuth(request: Request): Promise<Session | null> {
  const header = request.headers.get("Authorization") || "";
  const m = /^Bearer\s+(sess_[0-9a-f]+)$/.exec(header.trim());
  if (!m) return null;
  const token = m[1];
  const tokenHash = await sha256Hex(token);
  const rpcRows = await tryRpc("verify_session", {
    p_token_hash: tokenHash,
  }) as Record<string, unknown>[] | null;
  if (rpcRows !== null) {
    const row = rpcRows && rpcRows[0] ? rpcRows[0] : null;
    if (!row || !row.author_id) return null;
    if (new Date(String(row.expires_at)).getTime() <= Date.now()) {
      await deleteSessionByHash(tokenHash);
      return null;
    }
    return { author_id: String(row.author_id), token_hash: tokenHash };
  }
  // Fallback pra-migrasi: baca tabel sessions langsung.
  let rows: Record<string, unknown>[];
  try {
    rows = await sbJson(
      "sessions?select=author_id,expires_at&token_hash=eq." +
        encodeURIComponent(tokenHash),
    ) as Record<string, unknown>[];
  } catch (_e) {
    return null;
  }
  const row = rows && rows[0] ? rows[0] : null;
  if (!row || !row.author_id) return null;
  if (new Date(String(row.expires_at)).getTime() <= Date.now()) {
    await deleteSessionByHash(tokenHash);
    return null;
  }
  // Perbarui last_used_at (best-effort, abaikan bila gagal).
  try {
    await sbJson(
      "sessions?token_hash=eq." + encodeURIComponent(tokenHash),
      {
        method: "PATCH",
        body: JSON.stringify({ last_used_at: new Date().toISOString() }),
      },
    );
  } catch { /* abaikan */ }
  return { author_id: String(row.author_id), token_hash: tokenHash };
}

/* ---------- Rate limit login ----------
   Tabel login_attempts + RPC get_login_lock / record_login_failure
   / clear_login_attempts (migrasi keamanan 2026-12-01). 5 kali
   gagal (per username DAN per IP) -> kunci 15 menit, login
   mengembalikan 429. Bila RPC belum ada (pra-migrasi), rate
   limit dilewati — login tetap jalan. */
const LOGIN_MAX_ATTEMPTS = 5;
const LOGIN_LOCK_MS = 15 * 60 * 1000;

function clientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for") || "";
  const first = fwd.split(",")[0].trim() ||
    request.headers.get("cf-connecting-ip") || "";
  return first.replace(/[^0-9a-fA-F.:]/g, "").slice(0, 45);
}
async function loginLocked(
  username: string,
  ip: string,
): Promise<boolean> {
  const ids = ["login:" + username, ...(ip ? ["ip:" + ip] : [])];
  for (const id of ids) {
    const rows = await tryRpc("get_login_lock", {
      p_identifier: id,
    }) as Record<string, unknown>[] | null;
    if (!rows || !rows[0] || !rows[0].locked_until) continue;
    if (new Date(String(rows[0].locked_until)).getTime() > Date.now()) {
      return true;
    }
  }
  return false;
}
async function recordLoginFailure(
  username: string,
  ip: string,
): Promise<void> {
  const ids = ["login:" + username, ...(ip ? ["ip:" + ip] : [])];
  for (const id of ids) {
    await tryRpc("record_login_failure", { p_identifier: id });
  }
}
async function clearLoginAttempts(
  username: string,
  ip: string,
): Promise<void> {
  const ids = ["login:" + username, ...(ip ? ["ip:" + ip] : [])];
  for (const id of ids) {
    await tryRpc("clear_login_attempts", { p_identifier: id });
  }
}

/* ---------- Login: verifikasi kata sandi DI EDGE (bukan di SQL) ----------
   KENAPA PINDAH (1 Des 2026, Edge v30): login_author memverifikasi
   PBKDF2 di PL/pgSQL (public.pbkdf2_sha256, loop 100.000x hmac)
   yang memakan ~8 detik dan kena batas waktu statement PostgREST.
   verify_password menelan exception itu (exception when others
   then return false), sehingga login_author mengembalikan 0 baris
   dan Edge mengembalikan 401 — untuk kata sandi yang BENAR.
   Akun baru (hash PBKDF2, semua sejak v29) tidak bisa login sama
   sekali; akun lama (SHA-256, satu digest) tidak kena karena cepat.
   Perbaikan: Edge membaca hash lewat service-role key dan
   memverifikasi dengan WebCrypto (verifyPasswordEdge, ~50ms).
   RPC login_author hanya dipakai sebagai fallback bila service
   key tidak tersedia — dan kegagalan sistem TIDAK BOLEH lagi
   dikembalikan sebagai 401 (lihat handler login). */
type LoginAuthorRow = {
  id: string;
  username: string;
  display_name: string;
  bio: string;
  avatar_url: string;
  banner_url: string;
  legacy_hash: boolean;
};
async function loginAuthorRpc(
  username: string,
  password: string,
): Promise<{ rpc: boolean; author: LoginAuthorRow | null }> {
  const rows = await tryRpc("login_author", {
    p_username: username,
    p_password: password,
  }) as LoginAuthorRow[] | null;
  if (rows === null) return { rpc: false, author: null };
  const a = rows && rows[0] ? rows[0] : null;
  return {
    rpc: true,
    author: a
      ? {
        id: String(a.id),
        username: String(a.username),
        display_name: String(a.display_name),
        bio: (a.bio as string) || "",
        avatar_url: (a.avatar_url as string) || "",
        banner_url: (a.banner_url as string) || "",
        legacy_hash: a.legacy_hash === true,
      }
      : null,
  };
}

/* Baca baris author BESERTA hash kata sandi lewat service-role.
   Kembalikan null bila service key tidak ada / baris tidak ada /
   fetch gagal. Hash di sini hanya untuk verifyPasswordEdge —
   JANGAN pernah memasukkannya ke respons. */
async function readAuthorAuthRow(
  by: { username?: string; id?: string },
): Promise<Record<string, unknown> | null> {
  if (!SUPABASE_SERVICE_ROLE_KEY) return null;
  const filter = by.username !== undefined
    ? "username=eq." + encodeURIComponent(by.username)
    : "id=eq." + encodeURIComponent(by.id || "");
  try {
    const rows = await sbServiceJson(
      "authors?select=id,username,display_name,bio,avatar_url,banner_url,password_hash,salt&" +
        filter,
    ) as Record<string, unknown>[];
    return rows && rows[0] ? rows[0] : null;
  } catch (_e) {
    return null;
  }
}

/* Apakah username ada (kolom aman via anon)? Dipakai di jalur
   fallback login untuk membedakan "username tidak ada" (401
   asli) dari "verifikasi gagal karena timeout SQL" (503).
   Bila pengecekan sendiri gagal, anggap ada (aman: 503, bukan
   401 yang menyesatkan). */
async function authorExistsByUsername(username: string): Promise<boolean> {
  try {
    const rows = await sbJson(
      "authors?select=id&username=eq." + encodeURIComponent(username),
    ) as Record<string, unknown>[];
    return !!rows && rows.length > 0;
  } catch (_e) {
    return true;
  }
}

/* Hash PBKDF2 dummy (format valid, nilai nol) untuk menyamakan
   waktu respons bila username tidak ada — anti-enumerasi. */
const DUMMY_PBKDF2_HASH =
  "pbkdf2$100000$" + "00".repeat(16) + "$" + "00".repeat(32);

/* Selesaikan login yang kata sandinya SUDAH terverifikasi:
   buat sesi, upgrade hash lama ke PBKDF2 (best-effort),
   bersihkan percobaan gagal, kembalikan respons login. */
async function finishLogin(
  author: LoginAuthorRow,
  password: string,
  username: string,
  ip: string,
  origin: string,
): Promise<Response> {
  /* Token sesi server-side: dibuat + disimpan (sebagai hash) di
     tabel sessions; frontend menyimpannya di localStorage dan
     mengirimnya sebagai Bearer token. */
  const token = await createSession(String(author.id));
  if (author.legacy_hash) {
    // Upgrade hash lama ke PBKDF2 (best-effort).
    try {
      const pw = await pbkdf2Hash(password);
      await storePasswordHash(
        String(author.id),
        await sha256Hex(token),
        pw.hash,
        pw.salt,
      );
    } catch { /* abaikan: login tetap berhasil */ }
  }
  await clearLoginAttempts(username, ip);
  const contact = await authorContact(String(author.id));
  const vip = await authorVipState(String(author.id));
  return json(
    {
      username: author.username,
      display_name: author.display_name,
      bio: author.bio || "",
      avatar_url: author.avatar_url || "",
      banner_url: author.banner_url || "",
      author_id: author.id,
      email: contact.email,
      has_google: contact.has_google,
      vip_level: vip.vip_level,
      total_topup_rp: vip.total_topup_rp,
      avatar_border: vip.avatar_border,
      token,
    },
    200,
    origin,
  );
}

/* Simpan hash PBKDF2 baru untuk author yang sesi-nya diketahui.
   Coba RPC baru (p_token_hash) dulu, lalu RPC lama
   (p_author_id) sebagai fallback pra-migrasi. Lempar error bila
   keduanya gagal — pemanggil memutuskan (login: abaikan upgrade;
   ganti kata sandi: laporkan gagal). */
async function storePasswordHash(
  authorId: string,
  tokenHash: string,
  hash: string,
  salt: string,
): Promise<void> {
  const viaNew = await tryRpc("change_author_password", {
    p_token_hash: tokenHash,
    p_password_hash: hash,
    p_salt: salt,
  });
  if (viaNew !== null) return;
  const viaOld = await tryRpc("change_author_password", {
    p_author_id: authorId,
    p_password_hash: hash,
    p_salt: salt,
  });
  if (viaOld !== null) return;
  throw new Error("change_author_password RPC tidak tersedia");
}

/* Status auth akun pemilik sesi: username + apakah akun ini
   punya kata sandi. Dipakai endpoint ganti kata sandi. */
async function authorAuthState(
  tokenHash: string,
): Promise<{ username: string; has_password: boolean } | null> {
  const rows = await tryRpc("author_auth_state", {
    p_token_hash: tokenHash,
  }) as Record<string, unknown>[] | null;
  if (!rows || !rows[0]) return null;
  return {
    username: String(rows[0].username || ""),
    has_password: rows[0].has_password === true,
  };
}
async function verifySessionPassword(
  tokenHash: string,
  password: string,
): Promise<boolean | null> {
  const res = await tryRpc("verify_session_password", {
    p_token_hash: tokenHash,
    p_password: password,
  });
  if (typeof res === "boolean") return res;
  return null;
}

/* Status kata sandi akun dari sisi Edge: baca hash lewat
   service-role (bila key tersedia). Kembalikan null bila
   service key tidak ada / baris tidak terbaca — pemanggil
   memakai jalur RPC. Hash di sini hanya untuk
   verifyPasswordEdge, TIDAK PERNAH keluar dari fungsi ini. */
async function authorPasswordState(
  authorId: string,
): Promise<{ has_password: boolean; hash: string; salt: string } | null> {
  const row = await readAuthorAuthRow({ id: authorId });
  if (!row) return null;
  const hash = String(row.password_hash || "");
  return { has_password: !!hash, hash, salt: String(row.salt || "") };
}

/* Email + status tautan Google untuk payload sesi (dipakai
   frontend untuk menampilkan tombol "Hubungkan Google" dan
   kolom email di Edit Profil). Best-effort: gagal -> kosong. */
async function authorContact(
  authorId: string,
): Promise<{ email: string; has_google: boolean }> {
  try {
    const rows = await sbJson(
      "authors?select=email,google_id&id=eq." +
        encodeURIComponent(authorId),
    ) as Record<string, unknown>[];
    const a = rows && rows[0] ? rows[0] : null;
    return {
      email: String(((a?.email as string) || "")),
      has_google: !!((a?.google_id as string) || ""),
    };
  } catch (_e) {
    return { email: "", has_google: false };
  }
}

/* ---------- VIP (tanda total top-up) ----------
   Level VIP dihitung dari total_topup_rp KUMULATIF (bukan
   dari saldo): level = jumlah threshold yang sudah dilewati
   (0 bila di bawah Rp10.000; 10 bila >= Rp10.000.000).
   vip_override (int 0-10, di-set admin lewat migrasi/SQL)
   menang atas perhitungan bila tidak null — dipakai untuk
   grant VIP (mis. kirana_larasati & karina_imuet di VIP 10).
   avatar_border (0-10) adalah pilihan bingkai avatar user;
   0 = tanpa border. total_topup_rp dan vip_override TIDAK
   PERNAH dikembalikan ke klien publik. */
const VIP_THRESHOLDS = [
  10000, 25000, 50000, 100000, 250000,
  500000, 1000000, 2500000, 5000000, 10000000,
];

type VipRow = {
  total_topup_rp?: unknown;
  vip_override?: unknown;
  avatar_border?: unknown;
};

function vipLevelFor(totalRp: unknown): number {
  const total = Number(totalRp) || 0;
  let level = 0;
  for (const t of VIP_THRESHOLDS) if (total >= t) level++;
  return level;
}

function vipEffective(row: VipRow): number {
  const ov = row.vip_override;
  if (ov !== null && ov !== undefined && ov !== "") {
    const n = Math.floor(Number(ov));
    if (Number.isFinite(n)) return Math.max(0, Math.min(10, n));
  }
  return vipLevelFor(row.total_topup_rp);
}

function vipAvatarBorder(row: VipRow): number {
  const n = Math.floor(Number(row.avatar_border) || 0);
  return Number.isFinite(n) ? Math.max(0, Math.min(10, n)) : 0;
}

/* VIP berikutnya: {level, need_rp} atau null bila sudah VIP 10
   atau bila level efektif berasal dari override (override
   tidak punya "berikutnya" dari top-up). */
function vipNextFor(
  level: number,
  totalRp: unknown,
  hasOverride: boolean,
): { level: number; need_rp: number } | null {
  if (hasOverride || level >= 10) return null;
  const total = Number(totalRp) || 0;
  const next = level + 1;
  return { level: next, need_rp: Math.max(0, VIP_THRESHOLDS[next - 1] - total) };
}

type VipState = {
  vip_level: number;
  total_topup_rp: number;
  avatar_border: number;
  has_override: boolean;
};

/* Baca kolom VIP dari baris author via service-role.
   Kolom baru (total_topup_rp, vip_override, avatar_border)
   mungkin belum ada bila migrasi belum jalan — baca dengan
   select eksplisit; bila PostgREST menolak kolom yang belum
   dikenal (400) atau service key tidak ada, fallback ke
   0/null supaya login tetap jalan (tidak crash). */
async function authorVipState(authorId: string): Promise<VipState> {
  const fallback: VipState = {
    vip_level: 0,
    total_topup_rp: 0,
    avatar_border: 0,
    has_override: false,
  };
  try {
    const rows = await sbServiceJson(
      "authors?select=total_topup_rp,vip_override,avatar_border&id=eq." +
        encodeURIComponent(authorId),
    ) as Record<string, unknown>[];
    const r = rows && rows[0] ? rows[0] : null;
    if (!r) return fallback;
    return {
      vip_level: vipEffective(r as VipRow),
      total_topup_rp: Number(r.total_topup_rp) || 0,
      avatar_border: vipAvatarBorder(r as VipRow),
      has_override: r.vip_override !== null && r.vip_override !== undefined,
    };
  } catch (_e) {
    return fallback;
  }
}

/* ---- Sampul nama manual (kolom authors.name_cover) ----
   Diberikan admin dari CMS (panel Sampul Nama) — override atas
   sampul otomatis dari VIP/status. NULL = tidak ada override.
   Pra-migrasi (kolom belum ada): PostgREST menolak select kolom
   tak dikenal — tangkap dan kembalikan null, jangan gagalkan
   seluruh respons. */
async function authorNameCover(authorId: string): Promise<string | null> {
  try {
    const rows = await sbServiceJson(
      "authors?select=name_cover&id=eq." +
        encodeURIComponent(authorId),
    ) as Record<string, unknown>[];
    const v = rows && rows[0]
      ? String((rows[0] as Record<string, unknown>).name_cover || "")
      : "";
    return v || null;
  } catch (_e) {
    return null;
  }
}

function unauthorized(origin: string): Response {
  return json({ error: "Sesi habis. Masuk lagi." }, 401, origin);
}

async function readJsonBody(request: Request): Promise<Record<string, unknown> | null> {
  try {
    return await request.json() as Record<string, unknown>;
  } catch (_e) {
    return null;
  }
}

/* ---------- Login Google ----------
   URL authorize + verifikasi id_token Google. id_token TIDAK
   PERNAH dipercaya mentah-mentah: dicek lewat endpoint
   tokeninfo Google (aud harus sama dengan GOOGLE_CLIENT_ID,
   iss harus Google, exp belum lewat, email — bila status
   verifikasinya dikembalikan — harus terverifikasi). */
function googleAuthUrl(state: string): string {
  const params = new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID,
    redirect_uri: GOOGLE_REDIRECT_URI,
    response_type: "code",
    scope: "openid email profile",
    state,
    access_type: "online",
    prompt: "select_account",
  });
  return "https://accounts.google.com/o/oauth2/v2/auth?" + params.toString();
}

type GoogleProfile = {
  sub: string;
  email: string;
  name: string;
  picture: string;
};

async function verifyGoogleIdToken(
  idToken: string,
): Promise<GoogleProfile | null> {
  let res: Response;
  try {
    res = await fetch(
      "https://oauth2.googleapis.com/tokeninfo?id_token=" +
        encodeURIComponent(idToken),
    );
  } catch (_e) {
    return null;
  }
  if (!res.ok) return null;
  let info: Record<string, unknown>;
  try {
    info = await res.json() as Record<string, unknown>;
  } catch (_e) {
    return null;
  }
  if (info.aud !== GOOGLE_CLIENT_ID) return null;
  const iss = String(info.iss || "");
  if (iss !== "https://accounts.google.com" && iss !== "accounts.google.com") {
    return null;
  }
  const exp = Number(info.exp) || 0;
  if (exp * 1000 <= Date.now()) return null;
  // tokeninfo memakai "email_verified"; userinfo memakai
  // "verified_email". Email WAJIB terverifikasi — bila status
  // verifikasi tidak ada atau "false", token ditolak. (Ini yang
  // membuat kolom email authors bisa dipercaya untuk penentuan
  // admin: email hanya terisi dari login Google terverifikasi.)
  const verified = info.email_verified !== undefined
    ? info.email_verified
    : info.verified_email;
  if (verified === undefined || String(verified) !== "true") return null;
  const sub = String(info.sub || "");
  const email = String(info.email || "");
  if (!sub || !email) return null;
  return {
    sub,
    email,
    name: String(info.name || ""),
    picture: String(info.picture || ""),
  };
}

/* Username unik dari prefix email: hanya [a-z0-9_], minimal
   3 karakter, tambah angka sampai belum dipakai. */
async function uniqueUsernameFromEmail(email: string): Promise<string> {
  let base = email.split("@")[0].toLowerCase()
    .replace(/[^a-z0-9_]/g, "_").replace(/^_+|_+$/g, "");
  if (base.length < 3) base = (base + "_user").slice(0, 20);
  if (base.length < 3) base = "user";
  for (let i = 0; i < 100; i++) {
    const candidate = i === 0 ? base : base + i;
    const rows = await sbJson(
      "authors?select=id&username=eq." + encodeURIComponent(candidate),
    ) as Record<string, unknown>[];
    if (!rows || !rows.length) return candidate;
  }
  return base + randomHex(4);
}

/* ---------- Normalisasi path ----------
   Supabase memanggil function ini dengan URL lengkap, mis.
   https://<ref>.supabase.co/functions/v1/api/api/novels
   sehingga pathname = /functions/v1/api/api/novels. Awalan
   /functions/v1/api dibuang dulu. Path tanpa awalan /api
   (mis. /novels) juga diterima: awalan /api ditambahkan. */
function normalizeParts(url: URL): string[] {
  let path = url.pathname;
  // Gateway Supabase membuang "/functions/v1", tapi nama function
  // ("/api") masih menempel di depan path. Contoh: frontend memanggil
  // .../functions/v1/api/api/novels, function menerima "/api/api/novels".
  // Buang SATU segmen nama function di depan, lalu pastikan route
  // berawalan /api.
  path = path.replace(/^\/functions\/v1\/api\/?/, "/");
  if (path === "/api" || path.startsWith("/api/")) {
    const rest = path.replace(/^\/api/, "");
    path = rest === "" ? "/" : rest;
  }
  if (!path.startsWith("/api/") && path !== "/api") {
    path = "/api" + (path.startsWith("/") ? path : "/" + path);
  }
  return path.split("/").filter(Boolean);
}

/* Email pemilik yang boleh masuk CMS. Bisa diubah lewat
   secret ADMIN_EMAIL; bila tidak di-set, pemilik akun
   dewikarina036@gmail.com (akun Supabase + Google pemilik).
   Admin TIDAK PERNAH ditentukan dari username: username bisa
   didaftarkan siapa pun, sedangkan kolom email hanya terisi
   lewat login Google yang mengecek email_verified — jadi
   email tidak bisa dipalsukan dengan mendaftar akun biasa. */
const ADMIN_EMAIL = (Deno.env.get("ADMIN_EMAIL") ||
  "dewikarina036@gmail.com").trim().toLowerCase();

/* Periksa apakah author_id (yang SUDAH berasal dari sesi yang
   terverifikasi) adalah admin CMS: email author harus sama
   dengan ADMIN_EMAIL. Kembalikan author_id bila admin, null
   bila bukan (pemanggil mengirim 403 sendiri). */
async function adminAuthorId(authorId: string): Promise<string | null> {
  if (!authorId) return null;
  const rows = await sbJson(
    "authors?select=id,email&id=eq." + encodeURIComponent(authorId),
  ) as Record<string, unknown>[];
  const e = rows && rows[0]
    ? String(rows[0].email || "").toLowerCase()
    : "";
  return e && e === ADMIN_EMAIL ? authorId : null;
}

/* ---------- Blokir penulis (CMS) ----------
   Kolom authors.is_banned (migrasi supabase-migration-2026-12-01-
   author-ban.sql) diisi CMS saat admin memblokir penulis.
   Kembalikan respons 403 bila penulis diblokir, null bila boleh
   lanjut. Dipanggil SETELAH requireAuth() di tiap handler aksi
   tulis sebagai penulis — JANGAN di dalam requireAuth() (akan
   ikut memblokir GET /api/auth/me dan semua pembacaan).
   - Admin (email == ADMIN_EMAIL) tidak pernah diblokir: tidak
     ada handler admin yang lewat sini, dan admin harus tetap
     bisa mengelola meski akunnya sendiri sempat ditandai.
   - Akun tidak ditemukan (sudah dihapus) -> fail-open (null):
     alur lain tidak boleh rusak karenanya.
   - Bila kolom belum ada (migrasi belum dijalankan) atau
     service key belum di-set -> fail-open (null), jadi deploy
     Edge sebelum migrasi tidak mematikan semua aksi tulis.
   CATATAN: is_banned TIDAK ada di daftar kolom SELECT anon
   (migrasi keamanan 2026-12-01 membatasi anon ke kolom aman),
   jadi dibaca lewat service-role (sbServiceJson) seperti
   readAuthorAuthRow() — bukan lewat sbJson/anon. Nilai ini
   tidak pernah dikembalikan ke klien. */
async function requireNotBanned(
  session: Session,
  origin: string,
): Promise<Response | null> {
  // Admin tidak ikut diblokir.
  try {
    if (await adminAuthorId(session.author_id)) return null;
  } catch (_e) { /* lanjut ke cek ban */ }
  if (!SUPABASE_SERVICE_ROLE_KEY) return null;
  try {
    const rows = await sbServiceJson(
      "authors?select=is_banned&id=eq." +
        encodeURIComponent(session.author_id),
    ) as Record<string, unknown>[];
    const row = rows && rows[0] ? rows[0] : null;
    if (!row) return null;
    if (row.is_banned === true) {
      return forbidden(origin, "Akun penulis diblokir.");
    }
    return null;
  } catch (_e) {
    return null;
  }
}

/* ---------- Status/lencana pengguna — SATU sumber kebenaran ----------
   "Penulis Nara" HANYA untuk penulis yang sudah MENJALIN KONTRAK
   (pengajuan kontrak berstatus 'approved' di contract_applications).
   Bukan untuk semua orang yang menerbitkan novel.
   Nilai badge yang dikembalikan (dipakai chat, komentar, halaman
   penulis, halaman Akun):
     admin           = pemilik (email == ADMIN_EMAIL)
     admin-kw        = KHUSUS akun @kirana_larasati dan @karina_imuet
                       (gelar lucu, BUKAN admin sungguhan; dicek dari
                       username, tidak bisa dipilih akun lain)
     penulis-nara    = kontrak disetujui
     penulis-lepas   = sudah menerbitkan >=1 novel, belum berkontrak
     pemburu-ending  = sudah membaca sampai bab terakhir >=3 novel
     tukang-begadang = >=3 progres baca pada 00.00-04.59 WIB
     kutu-buku       = total >=20 bab dibaca
     anak-baru       = akun berumur < 7 hari
     pengguna        = sisanya (label dasar)
   Ambang dihitung dari data nyata: authors.created_at,
   reading_progress (chapter_index + updated_at), contract_applications,
   novels (status approved + jumlah bab). Bila data aktivitas tidak
   bisa dibaca, pengguna jatuh ke label dasar 'pengguna' — tidak
   pernah mengarang. */
async function computeUserBadges(
  ids: string[],
): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  const list = [...new Set((ids || []).map((x) => String(x)).filter(Boolean))];
  if (!list.length) return out;
  const inList = list.map((x) => encodeURIComponent(x)).join(",");
  const admins = new Set<string>();
  const adminKw = new Set<string>();
  const createdAt = new Map<string, number>();
  try {
    const auths = await sbJson(
      "authors?select=id,email,username,created_at&id=in.(" + inList + ")",
    ) as Record<string, unknown>[];
    (auths || []).forEach((a) => {
      if (String(a.email || "").toLowerCase() === ADMIN_EMAIL) {
        admins.add(String(a.id));
      }
      // Gelar khusus HANYA untuk @kirana_larasati dan @karina_imuet —
      // dicek dari username (unik di tabel authors), bukan dari
      // pengaturan yang bisa dipilih.
      if (["kirana_larasati", "karina_imuet"].includes(
        String(a.username || "").toLowerCase(),
      )) {
        adminKw.add(String(a.id));
      }
      if (a.created_at) {
        createdAt.set(String(a.id), new Date(String(a.created_at)).getTime());
      }
    });
  } catch (_e) { /* tanpa info akun: lanjut, label jadi dasar */ }
  const contracted = new Set<string>();
  try {
    // Service-role: contract_applications RLS aktif tanpa policy anon,
    // jadi query anon selalu kosong — kontrak yang disetujui tidak
    // akan pernah terdeteksi tanpa ini.
    const cas = await sbServiceJson(
      "contract_applications?select=author_id&status=eq.approved&author_id=in.(" +
        inList + ")",
    ) as Record<string, unknown>[];
    (cas || []).forEach((c) => contracted.add(String(c.author_id)));
  } catch (_e) { /* pra-migrasi kontrak: tidak ada yang berkontrak */ }
  const published = new Set<string>();
  try {
    const novs = await sbJson(
      "novels?select=author_id&status=eq.approved&author_id=in.(" +
        inList + ")",
    ) as Record<string, unknown>[];
    (novs || []).forEach((n) => published.add(String(n.author_id)));
  } catch (_e) { /* tanpa info novel: lanjut */ }
  // Aktivitas baca: total bab dibaca, berapa kali baca tengah malam,
  // berapa novel dibaca sampai bab terakhir.
  const prog = new Map<
    string,
    { chapters: number; night: number; finished: number }
  >();
  try {
    // Service-role: reading_progress privat (RLS aktif, anon dicabut) —
    // query anon selalu kosong, label baca tidak akan pernah terhitung.
    const rows = await sbServiceJson(
      "reading_progress?select=author_id,novel_id,chapter_index,updated_at&author_id=in.(" +
        inList + ")",
    ) as Record<string, unknown>[];
    const novelIds = [
      ...new Set((rows || []).map((r) => String(r.novel_id || "")).filter(Boolean)),
    ];
    const chapCount = new Map<string, number>();
    if (novelIds.length) {
      const chs = await sbJson(
        "chapters?select=novel_id&novel_id=in.(" +
          novelIds.map((x) => encodeURIComponent(x)).join(",") + ")",
      ) as Record<string, unknown>[];
      (chs || []).forEach((c) => {
        const k = String(c.novel_id);
        chapCount.set(k, (chapCount.get(k) || 0) + 1);
      });
    }
    (rows || []).forEach((r) => {
      const uid = String(r.author_id);
      const e = prog.get(uid) || { chapters: 0, night: 0, finished: 0 };
      e.chapters += (Number(r.chapter_index) || 0) + 1;
      const d = new Date(String(r.updated_at || ""));
      if (!isNaN(d.getTime()) && ((d.getUTCHours() + 7) % 24) < 5) e.night += 1;
      const total = chapCount.get(String(r.novel_id)) || 0;
      if (total > 0 && (Number(r.chapter_index) || 0) >= total - 1) {
        e.finished += 1;
      }
      prog.set(uid, e);
    });
  } catch (_e) { /* tanpa progres: label baca tidak terhitung */ }
  const now = Date.now();
  list.forEach((id) => {
    if (admins.has(id)) return out.set(id, "admin");
    if (adminKw.has(id)) return out.set(id, "admin-kw");
    if (contracted.has(id)) return out.set(id, "penulis-nara");
    if (published.has(id)) return out.set(id, "penulis-lepas");
    const p = prog.get(id);
    if (p && p.finished >= 3) return out.set(id, "pemburu-ending");
    if (p && p.night >= 3) return out.set(id, "tukang-begadang");
    if (p && p.chapters >= 20) return out.set(id, "kutu-buku");
    const ca = createdAt.get(id);
    if (ca && now - ca < 7 * 24 * 3600 * 1000) return out.set(id, "anak-baru");
    out.set(id, "pengguna");
  });
  return out;
}

function adminOnly(origin: string): Response {
  return forbidden(origin, "Hanya admin CMS yang bisa melakukan ini.");
}

function mapBanner(b: Record<string, unknown>): Record<string, unknown> {
  return {
    id: b.id,
    badge: (b.badge as string) || "",
    title: b.title,
    subtitle: (b.subtitle as string) || "",
    image_url: b.image_url,
    btn1_text: (b.btn1_text as string) || "",
    btn1_target: (b.btn1_target as string) || "tulis",
    btn2_text: (b.btn2_text as string) || "",
    btn2_target: (b.btn2_target as string) || "event",
    sort_order: (b.sort_order as number) || 0,
    is_active: b.is_active !== false,
    placement: (b.placement as string) || "home",
  };
}

function mapEvent(e: Record<string, unknown>): Record<string, unknown> {
  return {
    id: e.id,
    title: e.title,
    body: (e.body as string) || "",
    sort_order: (e.sort_order as number) || 0,
    is_active: e.is_active !== false,
  };
}

type NovelRow = Record<string, unknown>;
type ChapterRow = Record<string, unknown>;
type ReviewRow = Record<string, unknown>;

/* Daftar novel RINGAN: tanpa embed chapters/reviews (dulu
   responsnya 4,7 MB). Hitungan + rata-rata rating dihitung
   dari query terpisah di handler GET /api/novels. */
function mapNovelList(
  n: NovelRow,
  chapterCount: number,
  reviewCount: number,
  avgRating: number,
): Record<string, unknown> {
  return {
    id: n.id,
    title: n.title,
    author: n.author_name,
    author_id: n.author_id || null,
    genre: ((n.genres as string[]) && (n.genres as string[])[0]) ||
      (n.genre as string),
    genres: (n.genres as string[]) && (n.genres as string[]).length
      ? n.genres
      : [n.genre],
    synopsis: n.synopsis,
    status: (n.novel_status as string) || "Berlanjut",
    hue: (n.cover_hue as number) || 210,
    reads: (n.read_count as number) || 0,
    cover_url: (n.cover_url as string) || null,
    chapter_count: chapterCount,
    review_count: reviewCount,
    avg_rating: avgRating,
    created_at: (n.created_at as string) || null,
    updated_at: (n.updated_at as string) || null,
    publish_at: (n.publish_at as string) || null,
    is_mature: !!(n as Record<string, unknown>).is_mature,
    pub_status: (n.status as string) || "approved",
    author_username: (n.author_username as string) || null,
  };
}

function mapNovelDetail(n: NovelRow): Record<string, unknown> {
  return {
    id: n.id,
    title: n.title,
    author: n.author_name,
    author_id: n.author_id || null,
    is_premium: !!(n as Record<string, unknown>).is_premium,
    genre: ((n.genres as string[]) && (n.genres as string[])[0]) ||
      (n.genre as string),
    genres: (n.genres as string[]) && (n.genres as string[]).length
      ? n.genres
      : [n.genre],
    synopsis: n.synopsis,
    status: (n.novel_status as string) || "Berlanjut",
    hue: (n.cover_hue as number) || 210,
    reads: (n.read_count as number) || 0,
    cover_url: (n.cover_url as string) || null,
    created_at: (n.created_at as string) || null,
    updated_at: (n.updated_at as string) || null,
    publish_at: (n.publish_at as string) || null,
    is_mature: !!(n as Record<string, unknown>).is_mature,
    pub_status: (n.status as string) || "approved",
    author_username: (n.author_username as string) || null,
    chapters: ((n.chapters as ChapterRow[]) || [])
      .sort((a, b) => (a.chapter_number as number) - (b.chapter_number as number))
      .map((c) => ({
        id: c.id,
        n: c.chapter_number,
        title: c.title,
        content: (c.content as string) || "",
      })),
    reviews: ((n.reviews as ReviewRow[]) || []).map((r) => ({
      id: r.id,
      author_id: (r.author_id as string) || null,
      name: r.reviewer_name,
      rating: r.rating,
      comment: r.comment,
      date: ((r.created_at as string) || "").slice(0, 10),
    })),
  };
}

/* ---------- Visibilitas novel (draf / jadwal terbit) ----------
   Publik hanya melihat novel approved yang publish_at-nya sudah
   lewat (atau kosong). Draf / terjadwal hanya untuk pemiliknya.
   Pra-migrasi (kolom publish_at belum ada) semua approved
   dianggap terlihat. */
function novelVisible(
  n: NovelRow,
  session: Session | null,
): boolean {
  const isOwner = !!session && String(n.author_id) === session.author_id;
  if (String(n.status) !== "approved") return isOwner;
  const pa = n.publish_at as string | null;
  if (pa && new Date(pa).getTime() > Date.now()) return isOwner;
  return true;
}

/* ---------- Novel premium (koin / diamond, 2026-12-01) ----------
   ATURAN KERAS PEMILIK (perintah user 2026-12-01 07:11 WIB):
   GRATIS HANYA UNTUK PEMILIK NOVEL ITU SENDIRI — dan pemilik
   di sini HANYA berarti SATU perbandingan identitas persis di
   sisi server: author_id dari sesi yang login SAMA DENGAN
   author_id novel di database (bandingkan UUID sebagai string).
   TIDAK ADA jalan lain menuju gratis:
   - BUKAN pencocokan username / nama tampilan.
   - BUKAN label / badge apa pun (Admin KW, Penulis Nara, dsb.).
   - BUKAN status admin situs — admin yang bukan pemilik novel
     tetap bayar untuk novel orang lain.
   - BUKAN konsep penulis bersama — tidak ada co-author.
   - Field kepemilikan apa pun dari body request klien
     (is_owner, author_id, dsb.) SELALU diabaikan; kepemilikan
     hanya diturunkan dari sesi server + baris novel di DB.
   computeUserBadges TIDAK PERNAH dipakai di jalur ini.
   Semua helper di bawah fail-closed: bila data harga / unlock
   tidak bisa dibaca (mis. migrasi belum jalan), bab dianggap
   TERKUNCI, bukan gratis — isi bab tidak pernah bocor. */
const PREMIUM_503 =
  "Fitur novel premium belum aktif. Jalankan migrasi premium (tabel chapter_unlocks + kolom coin_price/is_premium + RPC unlock_chapter) dulu.";
const PREMIUM_FREE_CHAPTERS = 5; // Bab 1-5 selalu gratis.
// TIDAK ADA batas atas harga per bab (perintah pemilik 2026-12-01):
// penulis bebas menentukan harga berapa pun per bab novelnya.
// Dulu ada PREMIUM_MAX_COIN_PRICE = 10 + CHECK di DB — dicabut
// karena harga karya yang bagus tidak boleh dibatasi 10 koin.
/* Rate limit unlock (best-effort, in-memory per instance Edge —
   tidak ada RPC rate limit generik di DB; pola login memakai RPC
   khusus login, jadi di sini memakai jendela geser sederhana):
   maks 10 percobaan unlock per pengguna per menit. */
const UNLOCK_RATE_LIMIT_MAX = 10;
const UNLOCK_RATE_LIMIT_WINDOW_MS = 60 * 1000;
const unlockAttempts = new Map<string, number[]>();

/* SATU-SATUNYA definisi pemilik untuk seluruh jalur premium.
   session.author_id berasal dari token sesi yang diverifikasi
   server (requireAuth); novel.author_id dari baris DB. */
function isNovelOwner(
  novel: NovelRow,
  session: Session | null,
): boolean {
  return !!session && String(novel.author_id) === session.author_id;
}

function chapterCoinPrice(ch: Record<string, unknown>): number {
  return Math.max(0, Number(ch.coin_price) || 0);
}
function chapterDiamondPrice(coinPrice: number): number {
  return coinPrice * DIAMOND_PER_KOIN;
}
/* Satu gerbang kunci untuk SEMUA endpoint yang menyentuh isi
   bab premium. locked = novel premium DAN nomor bab > 5 DAN
   harga koin > 0 DAN caller bukan pemilik DAN belum unlock. */
function isChapterLocked(
  isPremium: boolean,
  chapterNumber: number,
  coinPrice: number,
  isOwner: boolean,
  unlocked: boolean,
): boolean {
  return isPremium && chapterNumber > PREMIUM_FREE_CHAPTERS &&
    coinPrice > 0 && !isOwner && !unlocked;
}

/* Harga koin per bab sebuah novel. null = kolom coin_price
   belum ada (pra-migrasi) — pemanggil harus fail-closed. */
async function fetchChapterPrices(
  novelId: string,
  useService = false,
): Promise<Map<number, number> | null> {
  try {
    const rows = await (useService ? sbServiceJson : sbJson)(
      "chapters?select=chapter_number,coin_price&novel_id=eq." +
        encodeURIComponent(novelId) + "&order=chapter_number.asc",
    ) as Record<string, unknown>[];
    const m = new Map<number, number>();
    (rows || []).forEach((r) => {
      m.set(Number(r.chapter_number) || 0, chapterCoinPrice(r));
    });
    return m;
  } catch (_e) {
    return null;
  }
}

/* Nomor bab yang sudah di-unlock pengguna ini untuk novel ini.
   Dibaca lewat service-role (tabel chapter_unlocks privat).
   Gagal dibaca -> Set kosong (fail-closed: dianggap belum
   unlock, bab tetap terkunci). */
async function fetchUnlockedNumbers(
  novelId: string,
  userId: string,
): Promise<Set<number>> {
  try {
    const rows = await sbServiceJson(
      "chapter_unlocks?select=chapter_number&novel_id=eq." +
        encodeURIComponent(novelId) + "&user_id=eq." +
        encodeURIComponent(userId),
    ) as Record<string, unknown>[];
    const out = new Set<number>();
    (rows || []).forEach((r) => {
      const n = Number(r.chapter_number) || 0;
      if (n > 0) out.add(n);
    });
    return out;
  } catch (_e) {
    return new Set<number>();
  }
}

/* Saldo terbaru pemanggil (koin + diamond). null bila RPC
   dompet belum ada (pra-migrasi koin/diamond). */
async function fetchWalletBalances(
  session: Session,
): Promise<{ coin_balance: number; diamond_balance: number } | null> {
  const walletRows = await tryRpc("get_wallet", {
    p_token_hash: session.token_hash,
  }) as Record<string, unknown>[] | null;
  if (walletRows !== null) {
    const w = walletRows[0] || {};
    return {
      coin_balance: Number(w.balance) || 0,
      diamond_balance: Number(w.diamond_balance) || 0,
    };
  }
  const rows = await tryRpc("get_coin_balance", {
    p_token_hash: session.token_hash,
  }) as Record<string, unknown>[] | null;
  if (rows === null) return null;
  return {
    coin_balance: Number((rows[0] || {}).balance) || 0,
    diamond_balance: 0,
  };
}

function unlockRateLimited(userId: string): boolean {
  const now = Date.now();
  const kept = (unlockAttempts.get(userId) || []).filter((t) =>
    now - t < UNLOCK_RATE_LIMIT_WINDOW_MS
  );
  if (kept.length >= UNLOCK_RATE_LIMIT_MAX) {
    unlockAttempts.set(userId, kept);
    return true;
  }
  kept.push(now);
  unlockAttempts.set(userId, kept);
  return false;
}

/* ---------- Peta author_id -> username (halaman penulis) ----------
   Embed PostgREST authors(username) tidak bisa diandalkan untuk
   tabel novels (relasi tidak terdeteksi di production), jadi
   username diambil lewat satu query authors langsung. Anon
   boleh membaca kolom aman authors (lihat migrasi keamanan). */
async function authorUsernameMap(): Promise<Record<string, string>> {
  try {
    const rows = await sbJson(
      "authors?select=id,username",
    ) as Record<string, unknown>[];
    const m: Record<string, string> = {};
    (rows || []).forEach((r) => {
      m[String(r.id)] = String(r.username || "");
    });
    return m;
  } catch (_e) {
    return {};
  }
}

function attachUsernames(
  rows: NovelRow[],
  umap: Record<string, string>,
): void {
  rows.forEach((n) => {
    n.author_username = umap[String(n.author_id)] || null;
  });
}

/* ---------- Statistik per novel (dipakai endpoint similar) ----------
   Jalur utama RPC novel_stats; fallback REST per id. */
async function statsForIds(
  ids: string[],
): Promise<{
  ch: Record<string, number>;
  rev: Record<string, number>;
  avg: Record<string, number>;
}> {
  const ch: Record<string, number> = {};
  const rev: Record<string, number> = {};
  const avg: Record<string, number> = {};
  if (!ids.length) return { ch, rev, avg };
  try {
    const statRows = await sbJson("rpc/novel_stats") as Record<
      string,
      unknown
    >[];
    if (Array.isArray(statRows)) {
      statRows.forEach((r) => {
        const k = String(r.novel_id);
        if (!ids.includes(k)) return;
        ch[k] = Number(r.chapter_count) || 0;
        rev[k] = Number(r.review_count) || 0;
        avg[k] = Number(r.avg_rating) || 0;
      });
      return { ch, rev, avg };
    }
  } catch (_e) { /* jatuh ke REST di bawah */ }
  try {
    const inList = ids.map((x) => encodeURIComponent(x)).join(",");
    const [chRows, revRows] = await Promise.all([
      sbJson(
        "chapters?select=novel_id&novel_id=in.(" + inList + ")",
      ) as Promise<Record<string, unknown>[]>,
      sbJson(
        "reviews?select=novel_id,rating&novel_id=in.(" + inList + ")",
      ) as Promise<Record<string, unknown>[]>,
    ]);
    const revSum: Record<string, number> = {};
    (chRows || []).forEach((r) => {
      const k = String(r.novel_id);
      ch[k] = (ch[k] || 0) + 1;
    });
    (revRows || []).forEach((r) => {
      const k = String(r.novel_id);
      rev[k] = (rev[k] || 0) + 1;
      revSum[k] = (revSum[k] || 0) + (Number(r.rating) || 0);
    });
    Object.keys(rev).forEach((k) => {
      avg[k] = rev[k] ? Math.round((revSum[k] / rev[k]) * 10) / 10 : 0;
    });
  } catch (_e) { /* statistik boleh kosong */ }
  return { ch, rev, avg };
}

async function handler(request: Request): Promise<Response> {
  const origin = request.headers.get("Origin") || "";
  const url = new URL(request.url);

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders(origin) });
  }

  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return json(
      {
        error:
          "Edge Function belum dikonfigurasi: secrets SUPABASE_URL / SUPABASE_ANON_KEY belum diatur.",
      },
      500,
      origin,
    );
  }

  try {
    const parts = normalizeParts(url);

    /* ---- GET /api/novels ---- */
    if (
      request.method === "GET" && parts.length === 2 && parts[0] === "api" &&
      parts[1] === "novels"
    ) {
      // Hitungan bab + ulasan per novel. Jalur utama: RPC novel_stats
      // (1 query agregat di database — lihat
      // supabase-migration-2026-11-30-novel-stats.sql). Jauh lebih cepat
      // daripada menarik 6.656 bab + 19.717 ulasan lewat REST.
      // Kalau RPC belum ada/gagal, jatuh ke hitungan REST yang dipaginasi.
      // Paginasi: ?limit= (default 30, maks 100) &offset=.
      // ?mine=1 (butuh sesi) = novel sendiri termasuk draf &
      // terjadwal. ?author_id= = novel publik satu penulis
      // (halaman penulis). Respons: {novels, total, limit,
      // offset, has_more} — frontend menangani bentuk ini dan
      // bentuk array lama.
      // KOMPATIBILITAS: tanpa param apa pun, kembalikan ARRAY
      // seperti dulu — frontend lama di situs live (sebelum
      // push) mengharapkan array; jangan merusaknya.
      const paged = url.searchParams.has("limit") ||
        url.searchParams.has("offset") || url.searchParams.has("mine") ||
        url.searchParams.has("author_id") ||
        url.searchParams.has("search") || url.searchParams.has("q");
      if (!paged) {
        let legacy = await sbAllRows(
          "novels?select=*&status=eq.approved&order=created_at.desc,id.desc",
        ) as NovelRow[];
        attachUsernames(legacy, await authorUsernameMap());
        legacy = legacy.filter((n) => {
          const pa = n.publish_at as string | null;
          return !pa || new Date(pa).getTime() <= Date.now();
        });
        const st = await statsForIds(legacy.map((n) => String(n.id)));
        return json(
          legacy.map((n) => {
            const id = String(n.id);
            return mapNovelList(
              n,
              st.ch[id] || 0,
              st.rev[id] || 0,
              st.avg[id] || 0,
            );
          }),
          200,
          origin,
        );
      }
      const limitRaw = parseInt(url.searchParams.get("limit") || "30", 10);
      const limit = Math.min(
        Math.max(isNaN(limitRaw) ? 30 : limitRaw, 1),
        100,
      );
      const offsetRaw = parseInt(url.searchParams.get("offset") || "0", 10);
      const offset = Math.max(isNaN(offsetRaw) ? 0 : offsetRaw, 0);
      const mine = url.searchParams.get("mine") === "1";
      const authorFilter = url.searchParams.get("author_id") || "";
      let listSession: Session | null = null;
      if (mine) {
        listSession = await requireAuth(request);
        if (!listSession) return unauthorized(origin);
      }
      let base = "novels?select=*&order=created_at.desc,id.desc";
      if (mine && listSession) {
        base = "novels?select=*&author_id=eq." +
          encodeURIComponent(listSession.author_id) +
          "&order=created_at.desc,id.desc";
      } else {
        base = "novels?select=*&status=eq.approved&order=created_at.desc,id.desc";
        if (authorFilter) {
          base += "&author_id=eq." + encodeURIComponent(authorFilter);
        }
      }
      // Pencarian server (judul / nama penulis): ?search= / ?q=
      // — saring di PostgREST supaya novel di luar 30 pertama
      // tetap ketemu (sebelumnya pencarian hanya menyaring
      // 30 novel yang sudah dimuat di browser). Sanitasi: buang
      // karakter yang merusak sintaks or(...) PostgREST dan
      // wildcard ilike (% _ *), lalu pola *istilah* (mengandung,
      // tak peduli huruf besar-kecil).
      const searchRaw =
        (url.searchParams.get("search") || url.searchParams.get("q") || "")
          .trim();
      const searchTerm = searchRaw.slice(0, 100)
        .replace(/[%_\\*(),]/g, "").replace(/\s+/g, " ").trim();
      if (searchTerm) {
        const enc = encodeURIComponent(searchTerm);
        base += "&or=(title.ilike.*" + enc +
          "*,author_name.ilike.*" + enc + "*)";
      }
      // ?mine=1 dibaca lewat service-role (melewati RLS baca
      // anon yang tidak melihat draf / ditangguhkan) — query
      // tetap dibatasi author_id sesi di atas.
      const page = await sbPage(base, offset, true, limit, mine && !!listSession);
      let novels = page.rows as NovelRow[];
      const total = page.total;
      const pageRows = page.rows.length;
      attachUsernames(novels, await authorUsernameMap());
      // Jadwal terbit disaring di Edge: kolom publish_at belum
      // tentu ada bila migrasi fitur belum dijalankan, dan
      // filter OR PostgREST rapuh di sini.
      if (!mine) {
        novels = novels.filter((n) => {
          const pa = n.publish_at as string | null;
          return !pa || new Date(pa).getTime() <= Date.now();
        });
      }
      const hasMore = total !== null
        ? (offset + pageRows) < total
        : pageRows === limit;
      const chCount: Record<string, number> = {};
      const revCount: Record<string, number> = {};
      const revAvg: Record<string, number> = {};
      let viaRpc = false;
      try {
        const statRows = await sbJson(
          "rpc/novel_stats",
        ) as Record<string, unknown>[];
        if (Array.isArray(statRows)) {
          statRows.forEach((r) => {
            const k = String(r.novel_id);
            chCount[k] = Number(r.chapter_count) || 0;
            revCount[k] = Number(r.review_count) || 0;
            revAvg[k] = Number(r.avg_rating) || 0;
          });
          viaRpc = true;
        }
      } catch (_e) {
        // RPC belum dibuat — pakai jalur REST di bawah.
      }
      if (!viaRpc) {
        // Fallback: 2 query kecil (hanya novel_id/rating), bukan embed
        // per novel. Dipaginasi (sbAllRows) supaya tidak terpotong di
        // 1000 baris. WAJIB order=id: paginasi offset tanpa ORDER BY
        // tidak stabil di PostgREST. Kedua query jalan paralel.
        const [chRows, revRows] = await Promise.all([
          sbAllRows(
            "chapters?select=novel_id&order=id",
          ) as Promise<Record<string, unknown>[]>,
          sbAllRows(
            "reviews?select=novel_id,rating&order=id",
          ) as Promise<Record<string, unknown>[]>,
        ]);
        const revSum: Record<string, number> = {};
        (chRows || []).forEach((r) => {
          const k = String(r.novel_id);
          chCount[k] = (chCount[k] || 0) + 1;
        });
        (revRows || []).forEach((r) => {
          const k = String(r.novel_id);
          revCount[k] = (revCount[k] || 0) + 1;
          revSum[k] = (revSum[k] || 0) + (Number(r.rating) || 0);
        });
        Object.keys(revCount).forEach((k) => {
          const rc = revCount[k];
          revAvg[k] = rc ? Math.round((revSum[k] / rc) * 10) / 10 : 0;
        });
      }
      return json({
        novels: novels.map((n) => {
          const id = String(n.id);
          return mapNovelList(
            n,
            chCount[id] || 0,
            revCount[id] || 0,
            revAvg[id] || 0,
          );
        }),
        total: total ?? novels.length,
        limit,
        offset,
        has_more: hasMore,
      }, 200, origin);
    }

    /* ---- GET /api/novels/:id ---- */
    if (
      request.method === "GET" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "novels"
    ) {
      const id = decodeURIComponent(parts[2]);
      // ?parts=meta = daftar bab tanpa isi (dipakai detail novel
      // + reader per-bab); tanpa itu, isi bab ikut disertakan
      // (dipakai kelola bab oleh penulis).
      const metaOnly = url.searchParams.get("parts") === "meta";
      const chSelect = metaOnly
        ? "chapters(id,chapter_number,title)"
        : "chapters(id,chapter_number,title,content)";
      // Embed reviews dengan author_id hanya bisa setelah
      // migrasi fitur; pra-migrasi jatuh ke versi tanpa
      // author_id (ulasan tetap tampil).
      const detailSession = await requireAuth(request).catch(() => null);
      let rows: NovelRow[];
      try {
        rows = await sbJson(
          "novels?select=*," + chSelect +
            ",reviews(id,author_id,reviewer_name,rating,comment,created_at)&id=eq." +
            encodeURIComponent(id),
        ) as NovelRow[];
      } catch (_e) {
        rows = await sbJson(
          "novels?select=*," + chSelect +
            ",reviews(id,reviewer_name,rating,comment,created_at)&id=eq." +
            encodeURIComponent(id),
        ) as NovelRow[];
      }
      // Novel draf / ditangguhkan tidak lolos RLS baca anon:
      // bila pemanggil login dan (anon tidak melihat barisnya
      // ATAU pemanggil adalah pemiliknya), baca ulang lewat
      // service-role — supaya pemilik tetap melihat novelnya
      // dan bab-babnya yang ditangguhkan di kelola bab.
      // novelVisible() di bawah tetap memastikan hanya pemilik
      // yang boleh melihatnya; jalur publik tidak berubah.
      if (detailSession) {
        const anonIsOwner = !!rows.length &&
          isNovelOwner(rows[0], detailSession);
        if (!rows.length || anonIsOwner) {
          try {
            rows = await sbServiceJson(
              "novels?select=*," + chSelect +
                ",reviews(id,author_id,reviewer_name,rating,comment,created_at)&id=eq." +
                encodeURIComponent(id),
            ) as NovelRow[];
          } catch (_e) {
            try {
              rows = await sbServiceJson(
                "novels?select=*," + chSelect +
                  ",reviews(id,reviewer_name,rating,comment,created_at)&id=eq." +
                  encodeURIComponent(id),
              ) as NovelRow[];
            } catch (_e2) { /* pertahankan hasil anon */ }
          }
        }
      }
      if (!rows || !rows.length) {
        return json({ error: "Novel tidak ditemukan." }, 404, origin);
      }
      attachUsernames(rows, await authorUsernameMap());
      if (!novelVisible(rows[0], detailSession)) {
        return json({ error: "Novel tidak ditemukan." }, 404, origin);
      }
      if (metaOnly) {
        const d = mapNovelDetail(rows[0]);
        d.is_owner = isNovelOwner(rows[0], detailSession);
        // Jumlah kata per bab: dihitung di database lewat RPC
        // chapter_word_counts (migrasi 2026-12-01-wordcounts).
        // Bila RPC belum ada (pra-migrasi), respons tetap jalan
        // tanpa word_count — frontend menyembunyikan angka kata.
        let wcMap: Record<string, number> = {};
        try {
          const wcRows = await tryRpc("chapter_word_counts", {
            p_novel_id: id,
          }) as Record<string, unknown>[] | null;
          if (Array.isArray(wcRows)) {
            wcRows.forEach((r) => {
              wcMap[String(r.chapter_id)] = Number(r.word_count) || 0;
            });
          }
        } catch (_e) { /* RPC belum ada — tanpa word_count */ }
        d.chapters = ((d.chapters as unknown[]) || []).map((c) => {
          const cc = c as Record<string, unknown>;
          const wid = String(cc.id);
          return {
            id: cc.id,
            n: cc.n,
            title: cc.title,
            ...(wid in wcMap ? { word_count: wcMap[wid] } : {}),
          };
        });
        return json(d, 200, origin);
      }
      // Versi lengkap (dipakai kelola bab oleh penulis): isi bab
      // ikut disertakan — TAPI bab premium yang terkunci untuk
      // caller yang bukan pemilik dikembalikan TANPA field
      // content sama sekali + info kunci. Pemilik selalu
      // melihat isi penuh semua babnya.
      const dFull = mapNovelDetail(rows[0]);
      const fullIsOwner = isNovelOwner(rows[0], detailSession);
      dFull.is_owner = fullIsOwner;
      const fullIsPremium = !!dFull.is_premium;
      if (fullIsPremium && !fullIsOwner) {
        const prices = await fetchChapterPrices(id);
        const unlocked = detailSession
          ? await fetchUnlockedNumbers(id, detailSession.author_id)
          : new Set<number>();
        dFull.chapters = ((dFull.chapters as unknown[]) || []).map((c) => {
          const cc = c as Record<string, unknown>;
          const num = Number(cc.n) || 0;
          // Harga tak diketahui (kolom belum ada) -> anggap
          // berbayar untuk bab > 5 (fail-closed, jangan bocor).
          const cp = prices
            ? (prices.get(num) ?? 0)
            : (num > PREMIUM_FREE_CHAPTERS ? 1 : 0);
          const locked = isChapterLocked(
            true,
            num,
            cp,
            false,
            unlocked.has(num),
          );
          if (!locked) return cc;
          const out: Record<string, unknown> = { ...cc };
          delete out.content;
          out.locked = true;
          out.coin_price = cp;
          out.diamond_price = chapterDiamondPrice(cp);
          return out;
        });
      }
      return json(dFull, 200, origin);
    }

    /* ---- GET /api/novels/:id/similar ---- */
    if (
      request.method === "GET" && parts.length === 4 && parts[0] === "api" &&
      parts[1] === "novels" && parts[3] === "similar"
    ) {
      const id = decodeURIComponent(parts[2]);
      const base = await sbJson(
        "novels?select=*&id=eq." + encodeURIComponent(id),
      ) as NovelRow[];
      if (!base || !base.length) {
        return json({ error: "Novel tidak ditemukan." }, 404, origin);
      }
      const target = base[0];
      const simSession = await requireAuth(request).catch(() => null);
      if (!novelVisible(target, simSession)) {
        return json({ error: "Novel tidak ditemukan." }, 404, origin);
      }
      const all = await sbAllRows(
        "novels?select=*&status=eq.approved&order=created_at.desc,id.desc",
      ) as NovelRow[];
      attachUsernames(all, await authorUsernameMap());
      const tGenres = new Set(
        ((target.genres as string[]) || [target.genre as string])
          .map((g) => String(g).toLowerCase()),
      );
      const scored = (all || [])
        .filter((n) => String(n.id) !== String(target.id))
        .filter((n) => novelVisible(n, null))
        .map((n) => {
          let score = 0;
          if (String(n.author_id) === String(target.author_id)) score += 3;
          ((n.genres as string[]) || [n.genre as string]).forEach((g) => {
            if (tGenres.has(String(g).toLowerCase())) score += 1;
          });
          return { n, score };
        })
        .filter((x) => x.score > 0)
        .sort((a, b) =>
          b.score - a.score ||
          (Number(b.n.read_count) || 0) - (Number(a.n.read_count) || 0)
        )
        .slice(0, 6);
      const ids = scored.map((x) => String(x.n.id));
      const st = await statsForIds(ids);
      return json(
        scored.map((x) => {
          const nid = String(x.n.id);
          return mapNovelList(x.n, st.ch[nid] || 0, st.rev[nid] || 0, st.avg[nid] || 0);
        }),
        200,
        origin,
      );
    }

    /* ---------- Meta novel untuk pemeriksaan visibilitas ----------
       Kolom publish_at baru ada setelah migrasi fitur —
       pra-migrasi jatuh ke select tanpa kolom itu. Kolom
       is_premium ikut dibaca di sini (fallback berlapis bila
       migrasi premium belum jalan). Bila pemanggil sudah login
       (session) dan anon tidak melihat barisnya (novel draf /
       ditangguhkan tidak lolos RLS baca anon), dibaca ulang
       lewat service-role — kepemilikan TETAP diperiksa pemanggil
       (novelVisible / isNovelOwner) sebelum apa pun
       dikembalikan ke klien, jadi non-pemilik tetap 404. */
    async function novelMeta(
      id: string,
      session: Session | null = null,
    ): Promise<NovelRow | null> {
      const selects = [
        "id,author_id,status,publish_at,is_premium",
        "id,author_id,status,publish_at",
        "id,author_id,status",
      ];
      for (const sel of selects) {
        try {
          const rows = await sbJson(
            "novels?select=" + sel + "&id=eq." +
              encodeURIComponent(id),
          ) as NovelRow[];
          if (rows && rows[0]) return rows[0];
        } catch (_e) { /* coba select berikutnya */ }
      }
      if (session) {
        for (const sel of selects) {
          try {
            const rows = await sbServiceJson(
              "novels?select=" + sel + "&id=eq." +
                encodeURIComponent(id),
            ) as NovelRow[];
            if (rows && rows[0]) return rows[0];
          } catch (_e) { /* coba select berikutnya */ }
        }
      }
      return null;
    }

    /* ============================================================
       NOVEL PREMIUM (2026-12-01)
       Harga bab dalam koin (diamond = koin x 3). Bab 1-5 selalu
       gratis. Pemilik novel TIDAK PERNAH bayar untuk novelnya
       sendiri — dicek HANYA lewat isNovelOwner (UUID sesi vs
       UUID author novel di DB). Badge/label/admin TIDAK memberi
       gratis. Field dari body klien soal kepemilikan diabaikan.
       ============================================================ */

    /* ---- GET /api/novels/:id/chapters ----
       Daftar bab TANPA isi: [{number, title, coin_price,
       diamond_price, locked, unlocked}]. Tamu dihitung seolah
       belum unlock (tanpa bocor isi). */
    if (
      request.method === "GET" && parts.length === 4 && parts[0] === "api" &&
      parts[1] === "novels" && parts[3] === "chapters"
    ) {
      const novelId = decodeURIComponent(parts[2]);
      const session = await requireAuth(request).catch(() => null);
      const meta = await novelMeta(novelId, session);
      if (!meta) {
        return json({ error: "Novel tidak ditemukan." }, 404, origin);
      }
      if (!novelVisible(meta, session)) {
        return json({ error: "Novel tidak ditemukan." }, 404, origin);
      }
      const isPremium = !!meta.is_premium;
      const isOwner = isNovelOwner(meta, session);
      // Pemilik melihat semua babnya (termasuk yang ditangguhkan)
      // lewat service-role; publik tetap anon + status approved.
      const chRows = await (isOwner ? sbServiceJson : sbJson)(
        "chapters?select=id,chapter_number,title&novel_id=eq." +
          encodeURIComponent(novelId) +
          (isOwner ? "" : "&status=eq.approved") +
          "&order=chapter_number.asc",
      ) as ChapterRow[];
      const prices = isPremium
        ? await fetchChapterPrices(novelId, isOwner)
        : new Map<number, number>();
      const unlocked = (!isOwner && session)
        ? await fetchUnlockedNumbers(novelId, session.author_id)
        : new Set<number>();
      return json(
        (chRows || []).map((c) => {
          const num = Number(c.chapter_number) || 0;
          // Harga tak diketahui (pra-migrasi) -> anggap berbayar
          // untuk bab > 5 (fail-closed).
          const cp = isPremium
            ? (prices
              ? (prices.get(num) ?? 0)
              : (num > PREMIUM_FREE_CHAPTERS ? 1 : 0))
            : 0;
          const locked = isOwner
            ? false
            : isChapterLocked(isPremium, num, cp, false, unlocked.has(num));
          return {
            number: num,
            title: c.title,
            coin_price: cp,
            diamond_price: chapterDiamondPrice(cp),
            locked,
            unlocked: !locked,
          };
        }),
        200,
        origin,
      );
    }

    /* ---- GET /api/novels/:id/chapters/:x (x = nomor bab) ----
       Reader per-bab dengan gerbang premium. HARUS di atas
       handler /chapters/:chapter_id (UUID) di bawah: hanya
       :x numerik yang ditangani di sini, UUID jatuh ke handler
       lama — jadi KEDUA penanda didukung. Isi bab terkunci
       TIDAK PERNAH dikembalikan: tamu -> 401, login tapi belum
       unlock -> 402. */
    if (
      request.method === "GET" && parts.length === 5 && parts[0] === "api" &&
      parts[1] === "novels" && parts[3] === "chapters" &&
      /^\d+$/.test(parts[4])
    ) {
      const novelId = decodeURIComponent(parts[2]);
      const chapterNum = parseInt(parts[4], 10);
      if (chapterNum < 1) {
        return json({ error: "Bab tidak ditemukan." }, 404, origin);
      }
      const session = await requireAuth(request).catch(() => null);
      const meta = await novelMeta(novelId, session);
      if (!meta) {
        return json({ error: "Novel tidak ditemukan." }, 404, origin);
      }
      if (!novelVisible(meta, session)) {
        return json({ error: "Novel tidak ditemukan." }, 404, origin);
      }
      const isPremium = !!meta.is_premium;
      const isOwner = isNovelOwner(meta, session);
      // Pemilik membaca babnya sendiri (termasuk yang
      // ditangguhkan) lewat service-role; publik tetap anon +
      // status approved.
      const chFetch = isOwner ? sbServiceJson : sbJson;
      const chStatus = isOwner ? "" : "&status=eq.approved";
      // coin_price ikut dibaca; fallback tanpa kolom itu bila
      // migrasi premium belum jalan (harga dianggap 0).
      let cRows: ChapterRow[];
      try {
        cRows = await chFetch(
          "chapters?select=id,chapter_number,title,content,coin_price&novel_id=eq." +
            encodeURIComponent(novelId) + "&chapter_number=eq." +
            chapterNum + chStatus,
        ) as ChapterRow[];
      } catch (_e) {
        cRows = await chFetch(
          "chapters?select=id,chapter_number,title,content&novel_id=eq." +
            encodeURIComponent(novelId) + "&chapter_number=eq." +
            chapterNum + chStatus,
        ) as ChapterRow[];
      }
      if (!cRows || !cRows.length) {
        return json({ error: "Bab tidak ditemukan." }, 404, origin);
      }
      const c = cRows[0];
      const cp = chapterCoinPrice(c);
      const unlocked = (!isOwner && session)
        ? (await fetchUnlockedNumbers(novelId, session.author_id))
          .has(chapterNum)
        : isOwner;
      const locked = isChapterLocked(
        isPremium,
        chapterNum,
        cp,
        isOwner,
        unlocked,
      );
      if (locked) {
        const payload = {
          locked: true,
          coin_price: cp,
          diamond_price: chapterDiamondPrice(cp),
        };
        if (!session) {
          return json({ error: "login_required", ...payload }, 401, origin);
        }
        return json(payload, 402, origin);
      }
      return json({
        id: c.id,
        n: chapterNum,
        title: c.title,
        content: (c.content as string) || "",
      }, 200, origin);
    }

    /* ---- POST /api/novels/:id/chapters/:x/unlock ----
       Buka bab berbayar. :x boleh nomor bab (angka) ATAU
       chapter_id (UUID) — selaras dengan pola endpoint bab
       yang sudah ada. Wajib login. Pemilik = no-op gratis
       (TANPA RPC, TANPA potong saldo, TANPA ledger/royalti).
       Field kepemilikan dari body klien (is_owner / author_id /
       apa pun) SELALU diabaikan — pemilik hanya dari sesi +
       baris novel di DB. Pembayaran lewat RPC unlock_chapter
       (SECURITY DEFINER, atomik: cek saldo, potong, catat
       unlock + transaksi + royalti 70%). */
    if (
      request.method === "POST" && parts.length === 6 && parts[0] === "api" &&
      parts[1] === "novels" && parts[3] === "chapters" &&
      parts[5] === "unlock"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      if (unlockRateLimited(session.author_id)) {
        return json(
          { error: "Terlalu banyak percobaan. Coba lagi sebentar lagi." },
          429,
          origin,
        );
      }
      const novelId = decodeURIComponent(parts[2]);
      const chapterRef = decodeURIComponent(parts[4]);
      const meta = await novelMeta(novelId, session);
      if (!meta) {
        return json({ error: "Novel tidak ditemukan." }, 404, origin);
      }
      if (!novelVisible(meta, session)) {
        return json({ error: "Novel tidak ditemukan." }, 404, origin);
      }
      // Pemilik: gratis, tanpa menyentuh RPC / saldo / ledger.
      // (Dicek SEBELUM body dibaca — body tidak bisa mengubah
      // hasil ini.)
      if (isNovelOwner(meta, session)) {
        return json(
          { unlocked: true, owner: true, free: true },
          200,
          origin,
        );
      }
      const body = await readJsonBody(request);
      const currency = body && body.currency === "diamond"
        ? "diamond"
        : body && body.currency === "coin"
        ? "coin"
        : null;
      if (!currency) {
        return badRequest(origin, "currency harus 'coin' atau 'diamond'.");
      }
      // Selesaikan penanda bab: angka -> chapter_number, UUID
      // (atau apa pun selain angka) -> id bab dalam novel ini.
      // Nomor bab hasil resolusi dipakai untuk SEMUA logika di
      // bawah (gratis / unlock / RPC) supaya kedua penanda
      // berperilaku identik.
      const chapterFilter = /^\d+$/.test(chapterRef)
        ? "chapter_number=eq." + parseInt(chapterRef, 10)
        : "id=eq." + encodeURIComponent(chapterRef);
      let cRows: ChapterRow[];
      try {
        cRows = await sbJson(
          "chapters?select=id,chapter_number,coin_price&novel_id=eq." +
            encodeURIComponent(novelId) + "&" + chapterFilter +
            "&status=eq.approved",
        ) as ChapterRow[];
      } catch (_e) {
        cRows = await sbJson(
          "chapters?select=id,chapter_number&novel_id=eq." +
            encodeURIComponent(novelId) + "&" + chapterFilter +
            "&status=eq.approved",
        ) as ChapterRow[];
      }
      if (!cRows || !cRows.length) {
        return json({ error: "Bab tidak ditemukan." }, 404, origin);
      }
      const chapterNum = Number(cRows[0].chapter_number) || 0;
      if (chapterNum < 1) {
        return json({ error: "Bab tidak ditemukan." }, 404, origin);
      }
      const cp = chapterCoinPrice(cRows[0]);
      const isPremium = !!meta.is_premium;
      // Bab gratis (bukan premium / bab 1-5 / harga 0): tidak
      // perlu bayar, tidak ada ledger.
      if (!isPremium || chapterNum <= PREMIUM_FREE_CHAPTERS || cp <= 0) {
        return json(
          {
            unlocked: true,
            free: true,
            coin_price: cp,
            diamond_price: chapterDiamondPrice(cp),
          },
          200,
          origin,
        );
      }
      // Sudah unlock -> 200 tanpa tagih (RPC juga idempotent,
      // tapi cek di sini supaya tidak ada panggilan bayar).
      const unlockedSet = await fetchUnlockedNumbers(
        novelId,
        session.author_id,
      );
      if (unlockedSet.has(chapterNum)) {
        const bal = await fetchWalletBalances(session);
        return json(
          {
            unlocked: true,
            already_unlocked: true,
            coin_balance: bal ? bal.coin_balance : null,
            diamond_balance: bal ? bal.diamond_balance : null,
          },
          200,
          origin,
        );
      }
      // Harga diamond = coin_price x 3; royalti dihitung RPC
      // dari coin_equivalent (= coin_price apa pun mata uangnya).
      const pricePaid = currency === "coin"
        ? cp
        : cp * DIAMOND_PER_KOIN;
      const rpcRes = await sbServiceFetch("rpc/unlock_chapter", {
        method: "POST",
        body: JSON.stringify({
          p_user_id: session.author_id,
          p_novel_id: novelId,
          p_chapter_number: chapterNum,
          p_currency: currency,
          p_price_paid: pricePaid,
          p_coin_equivalent: cp,
          p_author_id: String(meta.author_id),
        }),
      });
      const rpcText = await rpcRes.text();
      let rpcData: unknown = null;
      try {
        rpcData = rpcText ? JSON.parse(rpcText) : null;
      } catch (_e) {
        rpcData = null;
      }
      if (!rpcRes.ok) {
        const msg = String(
          (rpcData && typeof rpcData === "object" &&
            (rpcData as Record<string, unknown>).message) || rpcText || "",
        );
        if (
          rpcRes.status === 404 || /Could not find the function/i.test(msg)
        ) {
          return json({ error: PREMIUM_503 }, 503, origin);
        }
        if (/insufficient_balance/i.test(msg)) {
          return json(
            {
              error: "saldo_tidak_cukup",
              locked: true,
              coin_price: cp,
              diamond_price: chapterDiamondPrice(cp),
            },
            402,
            origin,
          );
        }
        return json(
          { error: msg || "Gagal membuka bab." },
          400,
          origin,
        );
      }
      const rpcRow = Array.isArray(rpcData)
        ? (rpcData[0] as Record<string, unknown> | undefined)
        : (rpcData as Record<string, unknown> | null);
      const bal = await fetchWalletBalances(session);
      if (rpcRow && rpcRow.already_unlocked === true) {
        return json(
          {
            unlocked: true,
            already_unlocked: true,
            coin_balance: bal ? bal.coin_balance : null,
            diamond_balance: bal ? bal.diamond_balance : null,
          },
          200,
          origin,
        );
      }
      return json(
        {
          unlocked: true,
          chapter: chapterNum,
          currency,
          price_paid: pricePaid,
          coin_balance: bal ? bal.coin_balance : null,
          diamond_balance: bal ? bal.diamond_balance : null,
        },
        200,
        origin,
      );
    }

    /* ---- GET /api/novels/:id/unlocks ----
       Nomor bab yang sudah di-unlock caller untuk novel ini.
       Wajib login. */
    if (
      request.method === "GET" && parts.length === 4 && parts[0] === "api" &&
      parts[1] === "novels" && parts[3] === "unlocks"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const novelId = decodeURIComponent(parts[2]);
      const meta = await novelMeta(novelId, session);
      if (!meta) {
        return json({ error: "Novel tidak ditemukan." }, 404, origin);
      }
      if (!novelVisible(meta, session)) {
        return json({ error: "Novel tidak ditemukan." }, 404, origin);
      }
      const unlocked = await fetchUnlockedNumbers(
        novelId,
        session.author_id,
      );
      return json(
        { unlocked: [...unlocked].sort((a, b) => a - b) },
        200,
        origin,
      );
    }

    /* ---- GET /api/novels/:id/pricing ----
       Harga bab untuk pemilik novel. Orang lain -> 403. */
    if (
      request.method === "GET" && parts.length === 4 && parts[0] === "api" &&
      parts[1] === "novels" && parts[3] === "pricing"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const novelId = decodeURIComponent(parts[2]);
      const meta = await novelMeta(novelId, session);
      if (!meta) {
        return json({ error: "Novel tidak ditemukan." }, 404, origin);
      }
      if (!isNovelOwner(meta, session)) {
        return forbidden(
          origin,
          "Hanya pemilik novel yang bisa melihat harga bab.",
        );
      }
      // Harga bab untuk pemilik: baca lewat service-role supaya
      // bab yang ditangguhkan ikut terlihat harganya.
      const prices = await fetchChapterPrices(novelId, true);
      if (prices === null) {
        return json({ error: PREMIUM_503 }, 503, origin);
      }
      const out: Record<string, number> = {};
      prices.forEach((v, k) => {
        out[String(k)] = v;
      });
      return json(
        { is_premium: !!meta.is_premium, prices: out },
        200,
        origin,
      );
    }

    /* ---- POST /api/novels/:id/pricing ----
       Simpan is_premium + harga koin per bab. Hanya pemilik
       (403 bila bukan). Bab 1-5 DIPAKSA 0 di server walau
       klien mengirim lain. Validasi harga: bulat >= 0 koin,
       TANPA batas atas (perintah pemilik 2026-12-01). */
    if (
      request.method === "POST" && parts.length === 4 && parts[0] === "api" &&
      parts[1] === "novels" && parts[3] === "pricing"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const banned = await requireNotBanned(session, origin);
      if (banned) return banned;
      const novelId = decodeURIComponent(parts[2]);
      const meta = await novelMeta(novelId, session);
      if (!meta) {
        return json({ error: "Novel tidak ditemukan." }, 404, origin);
      }
      if (!isNovelOwner(meta, session)) {
        return forbidden(
          origin,
          "Hanya pemilik novel yang bisa mengatur harga bab.",
        );
      }
      // Pastikan kolom premium sudah ada sebelum menyimpan.
      const existing = await fetchChapterPrices(novelId, true);
      if (existing === null) {
        return json({ error: PREMIUM_503 }, 503, origin);
      }
      const body = await readJsonBody(request);
      if (!body || typeof body.is_premium !== "boolean") {
        return badRequest(origin, "is_premium (boolean) wajib diisi.");
      }
      const rawPrices = body.prices;
      if (
        !rawPrices || typeof rawPrices !== "object" ||
        Array.isArray(rawPrices)
      ) {
        return badRequest(
          origin,
          "prices wajib berupa objek {nomor_bab: harga_koin}.",
        );
      }
      const clean = new Map<number, number>();
      for (const [k, v] of Object.entries(
        rawPrices as Record<string, unknown>,
      )) {
        if (!/^\d+$/.test(k)) {
          return badRequest(origin, "Nomor bab harus bilangan bulat >= 1.");
        }
        const num = parseInt(k, 10);
        if (num < 1) {
          return badRequest(origin, "Nomor bab harus bilangan bulat >= 1.");
        }
        const price = Number(v);
        if (!Number.isInteger(price) || price < 0) {
          return badRequest(
            origin,
            "Harga bab harus bilangan bulat >= 0 koin (tanpa batas atas).",
          );
        }
        // Bab 1-5 dipaksa gratis di server.
        clean.set(num, num <= PREMIUM_FREE_CHAPTERS ? 0 : price);
      }
      try {
        await sbServiceJson(
          "novels?id=eq." + encodeURIComponent(novelId),
          {
            method: "PATCH",
            body: JSON.stringify({ is_premium: body.is_premium }),
          },
        );
      } catch (_e) {
        return json({ error: PREMIUM_503 }, 503, origin);
      }
      const chRows = await sbServiceJson(
        "chapters?select=chapter_number&novel_id=eq." +
          encodeURIComponent(novelId),
      ) as Record<string, unknown>[];
      for (const r of chRows || []) {
        const num = Number(r.chapter_number) || 0;
        if (num < 1) continue;
        // Bab 1-5 selalu dipaksa 0, walau klien tidak mengirimnya.
        const price = num <= PREMIUM_FREE_CHAPTERS
          ? 0
          : clean.get(num);
        if (price === undefined) continue;
        await sbServiceJson(
          "chapters?novel_id=eq." + encodeURIComponent(novelId) +
            "&chapter_number=eq." + num,
          {
            method: "PATCH",
            body: JSON.stringify({ coin_price: price }),
          },
        );
      }
      const saved = await fetchChapterPrices(novelId, true);
      const out: Record<string, number> = {};
      if (saved) {
        saved.forEach((v, k) => {
          out[String(k)] = v;
        });
      }
      return json(
        { ok: true, is_premium: body.is_premium, prices: out },
        200,
        origin,
      );
    }

    /* ---- GET /api/novels/:id/chapters/:chapter_id ---- */
    if (
      request.method === "GET" && parts.length === 5 && parts[0] === "api" &&
      parts[1] === "novels" && parts[3] === "chapters"
    ) {
      const novelId = decodeURIComponent(parts[2]);
      const chapterId = decodeURIComponent(parts[4]);
      const chSession = await requireAuth(request).catch(() => null);
      const nMeta = await novelMeta(novelId, chSession);
      if (!nMeta) {
        return json({ error: "Novel tidak ditemukan." }, 404, origin);
      }
      if (!novelVisible(nMeta, chSession)) {
        return json({ error: "Novel tidak ditemukan." }, 404, origin);
      }
      // coin_price ikut dibaca untuk gerbang premium; fallback
      // tanpa kolom itu bila migrasi premium belum jalan.
      // Pemilik membaca babnya sendiri (termasuk yang
      // ditangguhkan) lewat service-role; publik tetap anon +
      // status approved.
      const cIsOwner = isNovelOwner(nMeta, chSession);
      const chFetch = cIsOwner ? sbServiceJson : sbJson;
      const chStatus = cIsOwner ? "" : "&status=eq.approved";
      let cRows: ChapterRow[];
      try {
        cRows = await chFetch(
          "chapters?select=id,chapter_number,title,content,coin_price&novel_id=eq." +
            encodeURIComponent(novelId) + "&id=eq." +
            encodeURIComponent(chapterId) + chStatus,
        ) as ChapterRow[];
      } catch (_e) {
        cRows = await chFetch(
          "chapters?select=id,chapter_number,title,content&novel_id=eq." +
            encodeURIComponent(novelId) + "&id=eq." +
            encodeURIComponent(chapterId) + chStatus,
        ) as ChapterRow[];
      }
      if (!cRows || !cRows.length) {
        return json({ error: "Bab tidak ditemukan." }, 404, origin);
      }
      const c = cRows[0];
      // Gerbang premium (audit 2026-12-01): endpoint lama ini
      // JANGAN jadi jalan pintas membaca bab terkunci.
      const cNum = Number(c.chapter_number) || 0;
      const cPrice = chapterCoinPrice(c);
      const cUnlocked = (!cIsOwner && chSession)
        ? (await fetchUnlockedNumbers(novelId, chSession.author_id))
          .has(cNum)
        : cIsOwner;
      if (
        isChapterLocked(!!nMeta.is_premium, cNum, cPrice, cIsOwner, cUnlocked)
      ) {
        const payload = {
          locked: true,
          coin_price: cPrice,
          diamond_price: chapterDiamondPrice(cPrice),
        };
        if (!chSession) {
          return json({ error: "login_required", ...payload }, 401, origin);
        }
        return json(payload, 402, origin);
      }
      return json({
        id: c.id,
        n: c.chapter_number,
        title: c.title,
        content: (c.content as string) || "",
      }, 200, origin);
    }

    /* ---- GET /api/novels/:id/reviews ---- */
    if (
      request.method === "GET" && parts.length === 4 && parts[0] === "api" &&
      parts[1] === "novels" && parts[3] === "reviews"
    ) {
      const novelId = decodeURIComponent(parts[2]);
      const revRows = await sbJson(
        "reviews?select=*&novel_id=eq." + encodeURIComponent(novelId) +
          "&status=eq.approved&order=created_at.desc,id.desc",
      ) as Record<string, unknown>[];
      return json(
        (revRows || []).map((r) => ({
          id: r.id,
          author_id: (r.author_id as string) || null,
          name: r.reviewer_name,
          rating: r.rating,
          comment: r.comment,
          date: ((r.created_at as string) || "").slice(0, 10),
        })),
        200,
        origin,
      );
    }

    /* ---- GET /api/chapters?novel_id=... ---- */
    if (
      request.method === "GET" && parts.length === 2 && parts[0] === "api" &&
      parts[1] === "chapters"
    ) {
      const novelId = url.searchParams.get("novel_id");
      if (!novelId) {
        return badRequest(origin, "Parameter novel_id wajib diisi.");
      }
      // Draf / terjadwal tidak boleh dibaca lewat endpoint ini
      // kecuali oleh pemiliknya.
      const chSession = await requireAuth(request).catch(() => null);
      const chNovel = await novelMeta(novelId, chSession);
      if (!chNovel) {
        return json({ error: "Novel tidak ditemukan." }, 404, origin);
      }
      if (!novelVisible(chNovel, chSession)) {
        return json({ error: "Novel tidak ditemukan." }, 404, origin);
      }
      // Gerbang premium (audit 2026-12-01): bab terkunci
      // dikembalikan TANPA field content sama sekali (bukan
      // string kosong) + info kunci; pemilik dapat isi penuh.
      const listIsPremium = !!chNovel.is_premium;
      const listIsOwner = isNovelOwner(chNovel, chSession);
      // Pemilik melihat semua babnya (termasuk yang ditangguhkan)
      // lewat service-role; publik tetap anon + status approved.
      const chapters = await (listIsOwner ? sbServiceJson : sbJson)(
        "chapters?select=id,chapter_number,title,content&novel_id=eq." +
          encodeURIComponent(novelId) +
          (listIsOwner ? "" : "&status=eq.approved") +
          "&order=chapter_number.asc",
      ) as ChapterRow[];
      const listPrices = listIsPremium
        ? await fetchChapterPrices(novelId, listIsOwner)
        : new Map<number, number>();
      const listUnlocked = (!listIsOwner && chSession)
        ? await fetchUnlockedNumbers(novelId, chSession.author_id)
        : new Set<number>();
      return json(
        chapters.map((c) => {
          const num = Number(c.chapter_number) || 0;
          const cp = listIsPremium
            ? (listPrices
              ? (listPrices.get(num) ?? 0)
              : (num > PREMIUM_FREE_CHAPTERS ? 1 : 0))
            : 0;
          const locked = listIsOwner
            ? false
            : isChapterLocked(
              listIsPremium,
              num,
              cp,
              false,
              listUnlocked.has(num),
            );
          if (locked) {
            return {
              id: c.id,
              n: c.chapter_number,
              title: c.title,
              locked: true,
              coin_price: cp,
              diamond_price: chapterDiamondPrice(cp),
            };
          }
          return {
            id: c.id,
            n: c.chapter_number,
            title: c.title,
            content: (c.content as string) || "",
          };
        }),
        200,
        origin,
      );
    }

    /* ---- POST /api/novels ---- */
    if (
      request.method === "POST" && parts.length === 2 && parts[0] === "api" &&
      parts[1] === "novels"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const banned = await requireNotBanned(session, origin);
      if (banned) return banned;
      const body = await readJsonBody(request);
      if (!body || !body.title || !body.synopsis) {
        return badRequest(
          origin,
          "Judul dan sinopsis wajib diisi.",
        );
      }
      const genres = parseGenres(body);
      if (!genres) {
        return badRequest(
          origin,
          "Pilih 1 sampai 10 genre (boleh menulis genre sendiri).",
        );
      }
      // Draf: status 'draft', hanya terlihat oleh penulisnya.
      // Draf boleh berisi bagian < 1.000 kata (masih ditulis);
      // syarat 1.000 kata dicek saat diterbitkan (PATCH status).
      const isDraft = body.draft === true ||
        String(body.status || "") === "draft";
      const isMature = body.is_mature === true;
      let publishAt: string | null = null;
      if (body.publish_at) {
        const d = new Date(String(body.publish_at));
        if (isNaN(d.getTime())) {
          return badRequest(origin, "Tanggal terbit tidak valid.");
        }
        publishAt = d.toISOString();
      }
      // Bagian novel boleh dikirim sekaligus bersama novel
      // (dipakai halaman Tulis). Semua bagian divalidasi dulu
      // sebelum novel dibuat, supaya tidak ada novel tanpa bab.
      const chapters = Array.isArray(body.chapters) ? body.chapters : [];
      for (const ch of chapters) {
        const cTitle = String((ch || {}).title || "").trim();
        const cText = String((ch || {}).content ?? (ch || {}).text ?? "");
        if (!cTitle || !cText) {
          return badRequest(origin, "Setiap bagian harus punya judul dan isi.");
        }
        if (!isDraft && countWords(cText) < MIN_CHAPTER_WORDS) {
          return badRequest(
            origin,
            "Setiap bagian minimal 1.000 kata.",
          );
        }
      }
      // Nama penulis SELALU dari database berdasarkan sesi,
      // bukan dari kiriman klien.
      const authorRows = await sbJson(
        "authors?select=display_name&id=eq." +
          encodeURIComponent(session.author_id),
      ) as Record<string, unknown>[];
      const authorName = authorRows && authorRows[0]
        ? String(authorRows[0].display_name || "")
        : "";
      if (!authorName) return unauthorized(origin);
      const coverUrl = cleanHttpUrl(body.cover_url);
      if (coverUrl === null) {
        return badRequest(origin, "URL sampul novel tidak valid.");
      }
      // Insert dengan kolom baru (draft / publish_at / is_mature).
      // Pra-migrasi kolom itu belum ada: coba dulu, bila gagal
      // dan bukan draf, ulangi tanpa kolom baru.
      const novelPayload: Record<string, unknown> = {
        title: String(body.title).slice(0, 120),
        author_name: authorName,
        author_id: session.author_id,
        genre: genres[0],
        genres,
        synopsis: String(body.synopsis).slice(0, 1000),
        cover_url: coverUrl || null,
        status: isDraft ? "draft" : "approved",
        novel_status: body.novel_status === "Tamat" ? "Tamat" : "Berlanjut",
        cover_hue: Math.floor(Math.random() * 360),
        publish_at: publishAt,
        is_mature: isMature,
      };
      let rows: NovelRow[];
      try {
        rows = await sbJson("novels", {
          method: "POST",
          body: JSON.stringify(novelPayload),
        }) as NovelRow[];
      } catch (e) {
        if (isDraft) {
          return json(
            {
              error:
                "Fitur draf belum aktif. Jalankan migrasi supabase-migration-2026-12-01-features.sql dulu.",
            },
            503,
            origin,
          );
        }
        const legacy = { ...novelPayload };
        delete legacy.publish_at;
        delete legacy.is_mature;
        rows = await sbJson("novels", {
          method: "POST",
          body: JSON.stringify(legacy),
        }) as NovelRow[];
      }
      const novelId = rows && rows[0] ? rows[0].id : null;
      try {
        for (let idx = 0; idx < chapters.length; idx++) {
          const ch = chapters[idx] || {};
          await sbJson("chapters", {
            method: "POST",
            body: JSON.stringify({
              novel_id: novelId,
              chapter_number: idx + 1,
              title: String(ch.title || "").trim().slice(0, 120),
              content: String(ch.content ?? ch.text ?? ""),
              status: "approved",
            }),
          });
        }
      } catch (e) {
        // Gagal menyimpan bab: hapus dulu bab yang sempat
        // ter-insert, lalu hapus novelnya, supaya tidak ada
        // novel tanpa bab (best-effort, abaikan bila gagal).
        try {
          await sbJson(
            "chapters?novel_id=eq." + encodeURIComponent(String(novelId)),
            { method: "DELETE" },
          );
        } catch { /* abaikan */ }
        try {
          await sbJson(
            "novels?id=eq." + encodeURIComponent(String(novelId)),
            { method: "DELETE" },
          );
        } catch { /* abaikan */ }
        return badRequest(
          origin,
          e instanceof Error ? e.message : "Gagal menyimpan bagian novel.",
        );
      }
      return json({ id: novelId }, 201, origin);
    }

    /* ---- PATCH /api/novels/:id ----
       Edit naskah yang sudah terbit (hanya pemiliknya).
       Kepemilikan dicek dengan membandingkan author_id dari
       sesi dengan author_id novel di database. Status novel
       tidak bisa diubah. */
    if (
      request.method === "PATCH" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "novels"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const banned = await requireNotBanned(session, origin);
      if (banned) return banned;
      const novelId = decodeURIComponent(parts[2]);
      const body = await readJsonBody(request);
      if (!body) {
        return badRequest(origin, "Body tidak valid.");
      }
      // Baca lewat service-role: novel draf / ditangguhkan tidak
      // lolos RLS baca anon, jadi pemilik terkunci dari karyanya
      // sendiri bila lewat anon. Kepemilikan tetap dicek di
      // bawah (author_id sesi vs baris DB); tulisnya tetap
      // lewat anon supaya policy novels_update hasil migrasi
      // suspend tetap menjadi penjaga.
      const rows = await sbServiceJson(
        "novels?id=eq." + encodeURIComponent(novelId),
      ) as NovelRow[];
      const novel = rows && rows[0] ? rows[0] : null;
      if (!novel) {
        return json({ error: "Novel tidak ditemukan." }, 404, origin);
      }
      if (String(novel.author_id) !== session.author_id) {
        return forbidden(
          origin,
          "Hanya pemilik novel yang bisa mengeditnya.",
        );
      }
      const patch: Record<string, unknown> = {};
      if (body.title !== undefined) {
        if (!String(body.title).trim()) {
          return badRequest(origin, "Judul wajib diisi.");
        }
        patch.title = String(body.title).slice(0, 120);
      }
      if (body.genres !== undefined || body.genre !== undefined) {
        const genres = parseGenres(body);
        if (!genres) {
          return badRequest(
            origin,
            "Pilih 1 sampai 10 genre (boleh menulis genre sendiri).",
          );
        }
        patch.genre = genres[0];
        patch.genres = genres;
      }
      if (body.novel_status !== undefined) {
        const st = String(body.novel_status);
        if (st !== "Berlanjut" && st !== "Tamat") {
          return badRequest(
            origin,
            "Status novel harus Berlanjut atau Tamat.",
          );
        }
        patch.novel_status = st;
      }
      if (body.synopsis !== undefined) {
        if (!String(body.synopsis).trim()) {
          return badRequest(origin, "Sinopsis wajib diisi.");
        }
        patch.synopsis = String(body.synopsis).slice(0, 1000);
      }
      if (body.cover_url !== undefined) {
        const coverUrl = cleanHttpUrl(body.cover_url);
        if (coverUrl === null) {
          return badRequest(origin, "URL sampul novel tidak valid.");
        }
        patch.cover_url = coverUrl || null;
      }
      if (body.is_mature !== undefined) {
        patch.is_mature = body.is_mature === true;
      }
      if (body.publish_at !== undefined) {
        if (!body.publish_at) {
          patch.publish_at = null;
        } else {
          const d = new Date(String(body.publish_at));
          if (isNaN(d.getTime())) {
            return badRequest(origin, "Tanggal terbit tidak valid.");
          }
          patch.publish_at = d.toISOString();
        }
      }
      if (body.status !== undefined) {
        const st = String(body.status);
        if (st !== "draft" && st !== "approved") {
          return badRequest(origin, "Status harus draft atau approved.");
        }
        if (String(novel.status) === "suspended") {
          // Novel ditangguhkan: pemilik tidak bisa membuka
          // penangguhannya sendiri (mis. suspended -> approved)
          // — itu wewenang admin CMS.
          return badRequest(
            origin,
            "Novel ini ditangguhkan. Hanya admin yang bisa membuka penangguhannya.",
          );
        }
        if (st === "approved" && String(novel.status) === "draft") {
          // Menerbitkan draf: semua bagian harus sudah memenuhi
          // syarat minimal 1.000 kata.
          const chs = await sbJson(
            "chapters?select=content&novel_id=eq." +
              encodeURIComponent(novelId),
          ) as ChapterRow[];
          if (!chs || !chs.length) {
            return badRequest(
              origin,
              "Tambah minimal 1 bagian dulu sebelum menerbitkan.",
            );
          }
          for (const c of chs) {
            if (countWords(String(c.content || "")) < MIN_CHAPTER_WORDS) {
              return badRequest(
                origin,
                "Semua bagian harus minimal 1.000 kata sebelum diterbitkan.",
              );
            }
          }
        }
        patch.status = st;
      }
      if (Object.keys(patch).length === 0) {
        return badRequest(origin, "Tidak ada perubahan yang dikirim.");
      }
      try {
        await sbJson("novels?id=eq." + encodeURIComponent(novelId), {
          method: "PATCH",
          body: JSON.stringify(patch),
        });
      } catch (_e) {
        if (
          patch.is_mature !== undefined || patch.publish_at !== undefined ||
          patch.status !== undefined
        ) {
          return json(
            {
              error:
                "Fitur ini butuh migrasi supabase-migration-2026-12-01-features.sql.",
            },
            503,
            origin,
          );
        }
        throw _e;
      }
      return json({ id: novelId }, 200, origin);
    }

    /* ---- DELETE /api/novels/:id ----
       Hapus novel beserta semua babnya (hanya pemilik).
       author_id diambil dari sesi (query ?author_id=...
       diabaikan). Bab dan ulasan ikut terhapus
       (ON DELETE CASCADE). */
    if (
      request.method === "DELETE" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "novels"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const banned = await requireNotBanned(session, origin);
      if (banned) return banned;
      const novelId = decodeURIComponent(parts[2]);
      // Baca lewat service-role (lihat PATCH novel di atas:
      // draf / ditangguhkan tidak lolos RLS baca anon).
      const rows = await sbServiceJson(
        "novels?id=eq." + encodeURIComponent(novelId),
      ) as NovelRow[];
      const novel = rows && rows[0] ? rows[0] : null;
      if (!novel) {
        return json({ error: "Novel tidak ditemukan." }, 404, origin);
      }
      if (String(novel.author_id) !== session.author_id) {
        return forbidden(
          origin,
          "Hanya pemilik novel yang bisa menghapusnya.",
        );
      }
      // Bersihkan data terkait yang tidak ikut CASCADE (abaikan bila gagal).
      for (const t of ["comments", "bookmarks", "likes"]) {
        try {
          await sbJson(t + "?novel_id=eq." + encodeURIComponent(novelId), {
            method: "DELETE",
          });
        } catch { /* abaikan */ }
      }
      await sbJson("novels?id=eq." + encodeURIComponent(novelId), {
        method: "DELETE",
      });
      return json({ id: novelId }, 200, origin);
    }

    /* ---- POST /api/chapters ---- */
    if (
      request.method === "POST" && parts.length === 2 && parts[0] === "api" &&
      parts[1] === "chapters"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const banned = await requireNotBanned(session, origin);
      if (banned) return banned;
      const body = await readJsonBody(request);
      if (!body || !body.novel_id || !body.title || !body.content) {
        return badRequest(
          origin,
          "novel_id, judul, dan isi wajib diisi.",
        );
      }
      const nRows = await sbJson(
        "novels?id=eq." + encodeURIComponent(String(body.novel_id)),
      ) as NovelRow[];
      const novel = nRows && nRows[0] ? nRows[0] : null;
      if (!novel) {
        return json({ error: "Novel tidak ditemukan." }, 404, origin);
      }
      if (String(novel.author_id) !== session.author_id) {
        return forbidden(
          origin,
          "Hanya pemilik novel yang bisa menambah bab.",
        );
      }
      if (countWords(String(body.content)) < MIN_CHAPTER_WORDS) {
        return badRequest(origin, "Isi bab minimal 1.000 kata.");
      }
      // Urutan hanya kunci internal (tidak pernah ditampilkan):
      // tulisan baru selalu menempel di urutan terakhir.
      const existing = await sbJson(
        "chapters?select=id,chapter_number&novel_id=eq." +
          encodeURIComponent(String(body.novel_id)),
      ) as ChapterRow[];
      const num = (existing || []).reduce(
        (m, c) => Math.max(m, Number(c.chapter_number) || 0),
        0,
      ) + 1;
      const rows = await sbJson("chapters", {
        method: "POST",
        body: JSON.stringify({
          novel_id: body.novel_id,
          chapter_number: num,
          title: String(body.title).slice(0, 120),
          content: String(body.content),
          status: "approved",
        }),
      }) as NovelRow[];
      const newChapterId = rows && rows[0] ? rows[0].id : null;
      // Beri tahu semua pengikut penulis (hanya bila novelnya
      // sudah terbit dan jadwal terbitnya sudah lewat).
      if (newChapterId && String(novel.status) === "approved") {
        const pa = novel.publish_at as string | null;
        if (!pa || new Date(pa).getTime() <= Date.now()) {
          await tryRpc("notify_followers", {
            p_token_hash: session.token_hash,
            p_author_id: session.author_id,
            p_type: "chapter",
            p_title: "Bab baru: " + String(novel.title || "").slice(0, 80),
            p_body: "Bab \"" + String(body.title).slice(0, 80) +
              "\" sudah terbit.",
            p_link: "/novel/" + String(body.novel_id),
          });
        }
      }
      return json({ id: newChapterId }, 201, origin);
    }

    /* ---- PATCH /api/chapters/:id ----
       Edit tulisan yang sudah terbit (hanya pemilik novelnya).
       Judul dan isi bisa diubah. Isi baru minimal 1.000 kata. */
    if (
      request.method === "PATCH" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "chapters"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const banned = await requireNotBanned(session, origin);
      if (banned) return banned;
      const chapterId = decodeURIComponent(parts[2]);
      const body = await readJsonBody(request);
      if (!body) {
        return badRequest(origin, "Body tidak valid.");
      }
      // Baca bab + novel lewat service-role: bab/novel draf /
      // ditangguhkan tidak lolos RLS baca anon. Kepemilikan
      // tetap dicek di bawah; tulisnya tetap lewat anon supaya
      // policy chapters_update hasil migrasi suspend tetap
      // menjadi penjaga.
      const chRows = await sbServiceJson(
        "chapters?id=eq." + encodeURIComponent(chapterId),
      ) as ChapterRow[];
      const ch = chRows && chRows[0] ? chRows[0] : null;
      if (!ch) {
        return json({ error: "Bab tidak ditemukan." }, 404, origin);
      }
      const nRows = await sbServiceJson(
        "novels?id=eq." + encodeURIComponent(String(ch.novel_id)),
      ) as NovelRow[];
      const novel = nRows && nRows[0] ? nRows[0] : null;
      if (!novel || String(novel.author_id) !== session.author_id) {
        return forbidden(
          origin,
          "Hanya pemilik novel yang bisa mengedit bab ini.",
        );
      }
      const patch: Record<string, unknown> = {};
      if (body.title !== undefined) {
        if (!String(body.title).trim()) {
          return badRequest(origin, "Judul wajib diisi.");
        }
        patch.title = String(body.title).slice(0, 120);
      }
      if (body.content !== undefined) {
        if (countWords(String(body.content)) < MIN_CHAPTER_WORDS) {
          return badRequest(origin, "Isi bab minimal 1.000 kata.");
        }
        patch.content = String(body.content);
      }
      if (Object.keys(patch).length === 0) {
        return badRequest(origin, "Tidak ada perubahan yang dikirim.");
      }
      await sbJson("chapters?id=eq." + encodeURIComponent(chapterId), {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
      return json({ id: chapterId }, 200, origin);
    }

    /* ---- DELETE /api/chapters/:id ----
       Hapus satu bab (hanya pemilik novelnya).
       author_id diambil dari sesi (query ?author_id=...
       diabaikan). */
    if (
      request.method === "DELETE" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "chapters"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const banned = await requireNotBanned(session, origin);
      if (banned) return banned;
      const chapterId = decodeURIComponent(parts[2]);
      // Baca lewat service-role (lihat PATCH bab di atas).
      const chRows = await sbServiceJson(
        "chapters?id=eq." + encodeURIComponent(chapterId),
      ) as ChapterRow[];
      const ch = chRows && chRows[0] ? chRows[0] : null;
      if (!ch) {
        return json({ error: "Bab tidak ditemukan." }, 404, origin);
      }
      const nRows = await sbServiceJson(
        "novels?id=eq." + encodeURIComponent(String(ch.novel_id)),
      ) as NovelRow[];
      const novel = nRows && nRows[0] ? nRows[0] : null;
      if (!novel || String(novel.author_id) !== session.author_id) {
        return forbidden(
          origin,
          "Hanya pemilik novel yang bisa menghapus bab ini.",
        );
      }
      await sbJson("chapters?id=eq." + encodeURIComponent(chapterId), {
        method: "DELETE",
      });
      return json({ id: chapterId }, 200, origin);
    }

    /* ---- POST /api/upload-cover ----
       Unggah sampul novel ke Supabase Storage (bucket "covers").
       Body: multipart/form-data, field "file". Validasi di sini:
       hanya image/jpeg, image/png, image/webp; maksimal 5 MB.
       Nama file unik: covers/<uuid>.<ext>. Kunci Supabase
       dipakai dari env secrets (anon key + RLS); TIDAK PERNAH
       service role. Mengembalikan { "url": "<public URL>" }. */
    if (
      request.method === "POST" && parts.length === 2 && parts[0] === "api" &&
      parts[1] === "upload-cover"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const banned = await requireNotBanned(session, origin);
      if (banned) return banned;
      let form: FormData;
      try {
        form = await request.formData();
      } catch (_e) {
        return badRequest(
          origin,
          'Body harus multipart/form-data dengan field "file".',
        );
      }
      const file = form.get("file");
      if (!file || typeof file !== "object" || !(file as File).type) {
        return badRequest(
          origin,
          'File sampul wajib diunggah (field "file").',
        );
      }
      const f = file as File;
      const okTypes: Record<string, string> = {
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/webp": "webp",
      };
      const ext = okTypes[f.type];
      if (!ext) {
        return badRequest(origin, "Format sampul harus JPG, PNG, atau WebP.");
      }
      if (f.size > 5 * 1024 * 1024) {
        return badRequest(origin, "Ukuran sampul maksimal 5 MB.");
      }
      const key = "covers/" + crypto.randomUUID() + "." + ext;
      const upRes = await fetch(SUPABASE_URL + "/storage/v1/object/" + key, {
        method: "POST",
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: "Bearer " + SUPABASE_ANON_KEY,
          "Content-Type": f.type,
          "x-upsert": "false",
        },
        body: f,
      });
      if (!upRes.ok) {
        let msg = "Gagal mengunggah sampul ke penyimpanan.";
        try {
          const j = JSON.parse(await upRes.text()) as Record<string, unknown>;
          if (j && j.message) msg = String(j.message);
        } catch (_e) {
          /* pakai pesan default */
        }
        return json({ error: msg }, 500, origin);
      }
      const publicUrl = SUPABASE_URL + "/storage/v1/object/public/" + key;
      return json({ url: publicUrl }, 201, origin);
    }

    /* ---- POST /api/reviews ----
       Butuh login; nama pengulas diambil dari sesi (bukan kiriman
       klien). Satu pengguna = satu ulasan per novel; ulasan lama
       diperbarui bila sudah ada (tidak menumpuk). */
    if (
      request.method === "POST" && parts.length === 2 && parts[0] === "api" &&
      parts[1] === "reviews"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const banned = await requireNotBanned(session, origin);
      if (banned) return banned;
      const body = await readJsonBody(request);
      if (!body || !body.novel_id || !body.comment) {
        return badRequest(origin, "Ulasan dan novel wajib diisi.");
      }
      const rating = parseInt(String(body.rating), 10);
      if (!(rating >= 1 && rating <= 5)) {
        return badRequest(origin, "Rating harus 1 sampai 5.");
      }
      const rAuthors = await sbJson(
        "authors?select=display_name&id=eq." +
          encodeURIComponent(session.author_id),
      ) as Record<string, unknown>[];
      const rName = rAuthors && rAuthors[0]
        ? String(rAuthors[0].display_name).slice(0, 60)
        : "Anonim";
      let existing: Record<string, unknown>[] = [];
      try {
        existing = await sbJson(
          "reviews?select=id&novel_id=eq." +
            encodeURIComponent(String(body.novel_id)) + "&author_id=eq." +
            encodeURIComponent(session.author_id),
        ) as Record<string, unknown>[];
      } catch (_e) { /* pra-migrasi: kolom author_id belum ada */ }
      if (existing && existing.length) {
        await sbJson(
          "reviews?id=eq." + encodeURIComponent(String(existing[0].id)),
          {
            method: "PATCH",
            body: JSON.stringify({
              rating,
              comment: String(body.comment).slice(0, 1000),
            }),
          },
        );
        return json({ id: existing[0].id, updated: true }, 200, origin);
      }
      const reviewPayload: Record<string, unknown> = {
        novel_id: body.novel_id,
        author_id: session.author_id,
        reviewer_name: rName,
        rating,
        comment: String(body.comment).slice(0, 1000),
        status: "approved",
      };
      let rows: NovelRow[];
      try {
        rows = await sbJson("reviews", {
          method: "POST",
          body: JSON.stringify(reviewPayload),
        }) as NovelRow[];
      } catch (_e) {
        // Pra-migrasi: kolom author_id belum ada.
        const legacy = { ...reviewPayload };
        delete legacy.author_id;
        rows = await sbJson("reviews", {
          method: "POST",
          body: JSON.stringify(legacy),
        }) as NovelRow[];
      }
      return json({ id: rows && rows[0] ? rows[0].id : null }, 201, origin);
    }

    /* ---- POST /api/auth/register ---- */
    if (
      request.method === "POST" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "auth" && parts[2] === "register"
    ) {
      const body = await readJsonBody(request);
      if (!body || !isValidUsername(body.username)) {
        return badRequest(
          origin,
          "Username hanya boleh huruf, angka, dan underscore, minimal 3 karakter.",
        );
      }
      if (!body.display_name || !String(body.display_name).trim()) {
        return badRequest(origin, "Nama tampilan wajib diisi.");
      }
      if (!isValidPassword(body.password)) {
        return badRequest(origin, "Kata sandi minimal 8 karakter.");
      }
      if (body.password !== body.password_confirm) {
        return badRequest(origin, "Konfirmasi kata sandi tidak cocok.");
      }
      const username = String(body.username).toLowerCase();
      const existing = await sbJson(
        "authors?select=id&username=eq." + encodeURIComponent(username),
      ) as NovelRow[];
      if (existing && existing.length) {
        return json(
          { error: "Username sudah dipakai. Pilih username lain." },
          409,
          origin,
        );
      }
      // Hash PBKDF2 (lihat helper di atas). ?select= membatasi
      // representasi balikan ke kolom aman — penting setelah
      // migrasi keamanan mencabut akses anon ke password_hash.
      const pw = await pbkdf2Hash(String(body.password));
      const rows = await sbJson(
        "authors?select=id,username,display_name,bio,avatar_url,banner_url",
        {
          method: "POST",
          body: JSON.stringify({
            username,
            display_name: String(body.display_name).trim().slice(0, 80),
            password_hash: pw.hash,
            salt: pw.salt,
          }),
        },
      ) as NovelRow[];
      const author = rows && rows[0];
      // Referral (?ref=KODE di URL daftar): tautkan akun baru ke
      // pengundang. Tidak pernah menggagalkan registrasi —
      // kode salah / sudah punya pengundang = diabaikan diam-diam
      // (RPC mengembalikan false, bukan error).
      if (author && author.id && body.ref && typeof body.ref === "string") {
        const refCode = body.ref.trim().toUpperCase();
        if (/^[A-Z0-9-]{3,32}$/.test(refCode)) {
          try {
            await sbFetch("rpc/register_referral", {
              method: "POST",
              body: JSON.stringify({
                p_code: refCode,
                p_invitee_id: String(author.id),
              }),
            });
          } catch (_e) { /* referral opsional — abaikan */ }
        }
      }
      const token = author && author.id
        ? await createSession(String(author.id))
        : "sess_" + randomHex(24);
      return json(
        {
          username: author ? author.username : username,
          display_name: author
            ? author.display_name
            : String(body.display_name).trim(),
          bio: author ? ((author.bio as string) || "") : "",
          avatar_url: author ? ((author.avatar_url as string) || "") : "",
          banner_url: author ? ((author.banner_url as string) || "") : "",
          author_id: author ? author.id : null,
          email: "",
          has_google: false,
          // Akun baru: belum ada top-up -> VIP 0, tanpa border.
          vip_level: 0,
          total_topup_rp: 0,
          avatar_border: 0,
          token,
        },
        201,
        origin,
      );
    }

    /* ---- POST /api/auth/login ----
       Jalur UTAMA: baca hash lewat service-role, verifikasi di
       Edge (verifyPasswordEdge, WebCrypto ~50ms). JANGAN lagi
       verifikasi PBKDF2 di SQL — loop PL/pgSQL ~8 detik kena
       batas waktu PostgREST dan verify_password menelan
       timeout itu jadi "salah" (lihat catatan di atas).
       Fallback bila service key tidak tersedia: RPC
       login_author (cepat hanya untuk hash lama SHA-256).
       Bila RPC gagal padahal username ADA, kembalikan 503
       ("sedang diperbaiki"), BUKAN 401 — kegagalan sistem
       tidak boleh disamarkan jadi "kata sandi salah".
       Hash lama otomatis di-upgrade ke PBKDF2 saat login
       berhasil. Rate limit: 5 gagal -> kunci 15 menit (429).
       Pesan gagal kredensial SELALU sama, entah username
       salah atau kata sandi salah. */
    if (
      request.method === "POST" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "auth" && parts[2] === "login"
    ) {
      const body = await readJsonBody(request);
      if (!body || !body.username || !body.password) {
        return badRequest(origin, "Username dan kata sandi wajib diisi.");
      }
      const username = String(body.username).toLowerCase();
      const password = String(body.password);
      const ip = clientIp(request);
      if (await loginLocked(username, ip)) {
        return json(
          {
            error: "Terlalu banyak percobaan gagal. Coba lagi dalam 15 menit.",
          },
          429,
          origin,
        );
      }
      const fail = async () => {
        await recordLoginFailure(username, ip);
        return json(
          { error: "Username atau kata sandi salah." },
          401,
          origin,
        );
      };
      // Jalur utama (service key tersedia): verifikasi di Edge.
      if (SUPABASE_SERVICE_ROLE_KEY) {
        const svcAuthor = await readAuthorAuthRow({ username });
        if (!svcAuthor) {
          // Samakan kerja (anti-enumerasi): hitung hash dummy.
          try {
            await verifyPasswordEdge(password, DUMMY_PBKDF2_HASH, "");
          } catch { /* abaikan */ }
          return fail();
        }
        const okSvc = await verifyPasswordEdge(
          password,
          String(svcAuthor.password_hash || ""),
          String(svcAuthor.salt || ""),
        );
        if (!okSvc) return fail();
        return finishLogin(
          {
            id: String(svcAuthor.id),
            username: String(svcAuthor.username),
            display_name: String(svcAuthor.display_name || ""),
            bio: String(svcAuthor.bio || ""),
            avatar_url: String(svcAuthor.avatar_url || ""),
            banner_url: String(svcAuthor.banner_url || ""),
            legacy_hash:
              !String(svcAuthor.password_hash || "").startsWith("pbkdf2$"),
          },
          password,
          username,
          ip,
          origin,
        );
      }
      // Fallback: service key tidak tersedia -> RPC login_author.
      const viaRpc = await loginAuthorRpc(username, password);
      if (viaRpc.rpc) {
        if (!viaRpc.author) {
          // RPC tidak bisa membedakan "kata sandi salah" dari
          // "timeout PBKDF2 di SQL". Bila username tidak ada,
          // ini kredensial salah (401). Bila username ADA,
          // jangan tuduh kata sandinya salah — laporkan 503.
          if (!(await authorExistsByUsername(username))) return fail();
          return json(
            {
              error:
                "Login kata sandi sedang diperbaiki, silakan masuk dengan Google.",
            },
            503,
            origin,
          );
        }
        return finishLogin(viaRpc.author, password, username, ip, origin);
      }
      // Fallback pra-migrasi: baca hash langsung, verifikasi di Edge.
      // (Mati bila migrasi keamanan sudah jalan: anon tidak bisa
      //  lagi membaca password_hash — kegagalan di sini -> 503.)
      let rows: NovelRow[];
      try {
        rows = await sbJson(
          "authors?select=id,username,display_name,bio,avatar_url,banner_url,password_hash,salt&username=eq." +
            encodeURIComponent(username),
        ) as NovelRow[];
      } catch (_e) {
        return json(
          {
            error:
              "Login kata sandi sedang diperbaiki, silakan masuk dengan Google.",
          },
          503,
          origin,
        );
      }
      if (!rows || !rows.length) return fail();
      const author = rows[0];
      const ok = await verifyPasswordEdge(
        password,
        String(author.password_hash || ""),
        String(author.salt || ""),
      );
      if (!ok) return fail();
      return finishLogin(
        {
          id: String(author.id),
          username: String(author.username),
          display_name: String(author.display_name || ""),
          bio: (author.bio as string) || "",
          avatar_url: (author.avatar_url as string) || "",
          banner_url: (author.banner_url as string) || "",
          legacy_hash:
            !String(author.password_hash || "").startsWith("pbkdf2$"),
        },
        password,
        username,
        ip,
        origin,
      );
    }

    /* ---- GET /api/auth/google/url?state=... ----
       Kembalikan URL authorize Google. Frontend mengarahkan
       browser ke URL ini; Google mengembalikan user ke
       redirect URI dengan ?code=...&state=... . Bila
       GOOGLE_CLIENT_ID belum di-set, login Google belum
       aktif (503) — login Nama + Kata Sandi tetap jalan. */
    if (
      request.method === "GET" && parts.length === 4 && parts[0] === "api" &&
      parts[1] === "auth" && parts[2] === "google" && parts[3] === "url"
    ) {
      if (!GOOGLE_CLIENT_ID) {
        return json(
          { error: "Login Google belum diaktifkan." },
          503,
          origin,
        );
      }
      const state = url.searchParams.get("state") || "";
      return json({ url: googleAuthUrl(state) }, 200, origin);
    }

    /* ---- POST /api/auth/google {code, redirect_uri} ----
       Tukar authorization code -> token di Google, verifikasi
       id_token, lalu cari/buat akun dan kembalikan sesi dengan
       bentuk JSON yang SAMA PERSIS seperti login/register
       ({username, display_name, bio, avatar_url, banner_url,
       author_id, token}).
       - Cari dulu by google_id (sub Google), lalu by email.
       - Ketemu by email tapi google_id masih kosong: isi
         google_id-nya (tautkan akun lama ke Google).
       - Belum ada: buat author baru dari profil Google
         (username dari prefix email, password_hash/salt null).
       - Akun lama Nama + Kata Sandi TIDAK berubah. */
    if (
      request.method === "POST" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "auth" && parts[2] === "google"
    ) {
      if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
        return json(
          { error: "Login Google belum diaktifkan." },
          503,
          origin,
        );
      }
      const body = await readJsonBody(request);
      const code = body ? String(body.code || "") : "";
      const redirectUri = body ? String(body.redirect_uri || "") : "";
      if (!code) {
        return badRequest(origin, "Kode login Google wajib diisi.");
      }
      if (redirectUri !== GOOGLE_REDIRECT_URI) {
        return badRequest(origin, "redirect_uri tidak valid.");
      }
      let tokenRes: Response;
      try {
        tokenRes = await fetch("https://oauth2.googleapis.com/token", {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams({
            code,
            client_id: GOOGLE_CLIENT_ID,
            client_secret: GOOGLE_CLIENT_SECRET,
            redirect_uri: GOOGLE_REDIRECT_URI,
            grant_type: "authorization_code",
          }),
        });
      } catch (_e) {
        return json(
          { error: "Login Google gagal. Coba lagi." },
          401,
          origin,
        );
      }
      if (!tokenRes.ok) {
        return json(
          { error: "Login Google gagal. Coba lagi." },
          401,
          origin,
        );
      }
      let tokenJson: Record<string, unknown>;
      try {
        tokenJson = await tokenRes.json() as Record<string, unknown>;
      } catch (_e) {
        return json(
          { error: "Login Google gagal. Coba lagi." },
          401,
          origin,
        );
      }
      const idToken = String(tokenJson.id_token || "");
      if (!idToken) {
        return json(
          { error: "Login Google gagal. Coba lagi." },
          401,
          origin,
        );
      }
      const profile = await verifyGoogleIdToken(idToken);
      if (!profile) {
        return json(
          { error: "Login Google gagal. Coba lagi." },
          401,
          origin,
        );
      }
      const email = profile.email.toLowerCase();
      const selectCols =
        "select=id,username,display_name,bio,avatar_url,banner_url,google_id,email";
      // PENAUTAN ("Hubungkan Google"): bila pemanggil SUDAH login
      // (header Authorization membawa sesi aktif), tautkan identitas
      // Google ini ke akun yang sedang login — JANGAN membuat akun
      // baru atau berpindah akun diam-diam. Bug lama: penautan hanya
      // terjadi bila email Google cocok dengan email akun; akun Nama
      // + Kata Sandi yang email-nya kosong/beda tidak pernah
      // tertaut (malah dibuatkan akun Google baru dan sesinya
      // diganti), lalu setelah masuk lagi ke akun lama tombol
      // "Hubungkan Google" tetap muncul.
      const currentSession = await requireAuth(request).catch(() => null);
      if (currentSession) {
        const meRows = await sbServiceJson(
          "authors?" + selectCols + "&id=eq." +
            encodeURIComponent(currentSession.author_id),
        ) as NovelRow[];
        const me = meRows && meRows[0] ? meRows[0] : null;
        if (!me) return unauthorized(origin);
        if (me.google_id && String(me.google_id) !== profile.sub) {
          return json(
            { error: "Akun ini sudah tertaut ke akun Google lain." },
            409,
            origin,
          );
        }
        const subOwner = await sbJson(
          "authors?select=id&google_id=eq." +
            encodeURIComponent(profile.sub),
        ) as NovelRow[];
        if (
          subOwner && subOwner[0] &&
          String(subOwner[0].id) !== String(me.id)
        ) {
          return json(
            { error: "Akun Google ini sudah tertaut ke akun lain." },
            409,
            origin,
          );
        }
        if (!me.google_id) {
          const viaNew = await tryRpc("link_author_google", {
            p_token_hash: currentSession.token_hash,
            p_google_id: profile.sub,
          });
          if (viaNew === null) {
            // Fallback: update langsung via service-role.
            await sbServiceJson(
              "authors?id=eq." + encodeURIComponent(String(me.id)),
              {
                method: "PATCH",
                body: JSON.stringify({ google_id: profile.sub }),
              },
            );
          }
          // Isi email dari Google bila email akun masih kosong
          // (aturan isi-sekali; dipakai pemulihan akun).
          if (!me.email) {
            try {
              await sbServiceJson(
                "authors?id=eq." + encodeURIComponent(String(me.id)),
                {
                  method: "PATCH",
                  body: JSON.stringify({ email }),
                },
              );
            } catch { /* abaikan */ }
          }
        }
        // Sesi baru untuk author yang SAMA — akun tidak berpindah.
        const myToken = await createSession(String(me.id));
        const myVip = await authorVipState(String(me.id));
        return json(
          {
            username: me.username,
            display_name: me.display_name,
            bio: (me.bio as string) || "",
            avatar_url: (me.avatar_url as string) || "",
            banner_url: (me.banner_url as string) || "",
            author_id: me.id,
            email: (me.email as string) || email,
            has_google: true,
            vip_level: myVip.vip_level,
            total_topup_rp: myVip.total_topup_rp,
            avatar_border: myVip.avatar_border,
            token: myToken,
          },
          200,
          origin,
        );
      }
      // Sesi dibuat di sini bila perlu menautkan akun lama: RPC
      // link_author_google (baru) menyelesaikan author_id dari
      // token sesi, bukan dari kiriman klien.
      let linkedToken: string | null = null;
      const byGoogle = await sbJson(
        "authors?" + selectCols + "&google_id=eq." +
          encodeURIComponent(profile.sub),
      ) as NovelRow[];
      let author = byGoogle && byGoogle[0] ? byGoogle[0] : null;
      if (!author) {
        const byEmail = await sbJson(
          "authors?" + selectCols + "&email=eq." +
            encodeURIComponent(email),
        ) as NovelRow[];
        if (byEmail && byEmail[0]) {
          author = byEmail[0];
          if (author.google_id && String(author.google_id) !== profile.sub) {
            // Email ini sudah tertaut ke akun Google lain.
            return json(
              { error: "Login Google gagal. Coba lagi." },
              401,
              origin,
            );
          }
          if (!author.google_id) {
            // Tautkan akun lama ke Google. Sesi dibuat dulu,
            // lalu RPC baru menautkan lewat token sesi tersebut.
            // Bila RPC belum ada (pra-migrasi), fallback ke RPC
            // lama; bila itu pun gagal, login tetap jalan dan
            // penautan dicoba lagi di login berikut.
            linkedToken = await createSession(String(author.id));
            const linkHash = await sha256Hex(linkedToken);
            const viaNew = await tryRpc("link_author_google", {
              p_token_hash: linkHash,
              p_google_id: profile.sub,
            });
            if (viaNew === null) {
              try {
                await sbJson("rpc/link_author_google", {
                  method: "POST",
                  body: JSON.stringify({
                    p_author_id: author.id,
                    p_google_id: profile.sub,
                  }),
                });
                author.google_id = profile.sub;
              } catch { /* abaikan: login tetap jalan */ }
            } else {
              author.google_id = profile.sub;
            }
          }
        }
      }
      if (!author) {
        const username = await uniqueUsernameFromEmail(email);
        const displayName =
          (profile.name || email.split("@")[0]).trim().slice(0, 80) ||
          username;
        let rows: NovelRow[] | null = null;
        // Balapan username: bila insert bentrok (username sudah
        // dipakai), coba sekali lagi dengan username lain.
        // ?select= membatasi balikan ke kolom aman (penting
        // setelah migrasi keamanan mencabut akses anon ke
        // password_hash).
        for (let attempt = 0; attempt < 2 && !rows; attempt++) {
          const tryUsername = attempt === 0
            ? username
            : username + randomHex(4);
          try {
            rows = await sbJson(
              "authors?select=id,username,display_name,bio,avatar_url,banner_url",
              {
                method: "POST",
                body: JSON.stringify({
                  username: tryUsername,
                  display_name: displayName,
                  password_hash: null,
                  salt: null,
                  google_id: profile.sub,
                  email,
                  avatar_url: profile.picture
                    ? (cleanHttpUrl(profile.picture) || null)
                    : null,
                }),
              },
            ) as NovelRow[];
          } catch (e) {
            if (attempt === 1) throw e;
          }
        }
        author = rows && rows[0] ? rows[0] : null;
        if (!author || !author.id) {
          return json(
            { error: "Login Google gagal. Coba lagi." },
            500,
            origin,
          );
        }
      }
      const token = linkedToken ?? await createSession(String(author.id));
      const gVip = await authorVipState(String(author.id));
      return json(
        {
          username: author.username,
          display_name: author.display_name,
          bio: (author.bio as string) || "",
          avatar_url: (author.avatar_url as string) || "",
          banner_url: (author.banner_url as string) || "",
          author_id: author.id,
          email,
          has_google: true,
          vip_level: gVip.vip_level,
          total_topup_rp: gVip.total_topup_rp,
          avatar_border: gVip.avatar_border,
          token,
        },
        200,
        origin,
      );
    }

    /* ---- POST /api/auth/logout ----
       Hapus sesi yang dipakai dari tabel sessions. */
    if (
      request.method === "POST" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "auth" && parts[2] === "logout"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      await deleteSessionByHash(session.token_hash);
      return json({ ok: true }, 200, origin);
    }

    /* ---- GET /api/auth/me ----
       Profil sesi saat ini + status VIP, bentuknya SAMA
       seperti payload finishLogin (login/register/Google)
       ditambah vip_next. Frontend memanggil ini saat init
       untuk me-refresh VIP tanpa login ulang. */
    if (
      request.method === "GET" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "auth" && parts[2] === "me"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      // name_cover ikut di-select; pra-migrasi (kolom belum ada)
      // select gagal — ulangi tanpa kolom itu, name_cover = null.
      let meRows: Record<string, unknown>[] | null = null;
      try {
        meRows = await sbServiceJson(
          "authors?select=id,username,display_name,bio,avatar_url,banner_url,email,google_id,name_cover&id=eq." +
            encodeURIComponent(session.author_id),
        ) as Record<string, unknown>[];
      } catch (_e) {
        meRows = await sbServiceJson(
          "authors?select=id,username,display_name,bio,avatar_url,banner_url,email,google_id&id=eq." +
            encodeURIComponent(session.author_id),
        ) as Record<string, unknown>[];
      }
      const a = meRows && meRows[0] ? meRows[0] : null;
      if (!a) return json({ error: "Akun tidak ditemukan." }, 404, origin);
      const vip = await authorVipState(session.author_id);
      return json(
        {
          author_id: session.author_id,
          username: String(a.username || ""),
          display_name: String(a.display_name || ""),
          bio: String((a.bio as string) || ""),
          avatar_url: String((a.avatar_url as string) || ""),
          banner_url: String((a.banner_url as string) || ""),
          email: String((a.email as string) || ""),
          has_google: !!((a.google_id as string) || ""),
          vip_level: vip.vip_level,
          total_topup_rp: vip.total_topup_rp,
          avatar_border: vip.avatar_border,
          name_cover: (a.name_cover as string) || null,
          vip_next: vipNextFor(
            vip.vip_level,
            vip.total_topup_rp,
            vip.has_override,
          ),
        },
        200,
        origin,
      );
    }

    /* ---- GET /api/novels/:id/comments ---- */
    if (
      request.method === "GET" && parts.length === 4 && parts[0] === "api" &&
      parts[1] === "novels" && parts[3] === "comments"
    ) {
      const novelId = decodeURIComponent(parts[2]);
      // select=* supaya tahan bila kolom baru (parent_id/likes)
      // belum ada (pra-migrasi fitur). Embed authors(username)
      // supaya nama komentator bisa ditautkan ke halaman
      // penulis; bila embed gagal, pakai select polos.
      let rows: Record<string, unknown>[];
      try {
        rows = await sbJson(
          "comments?select=*,authors(username)&novel_id=eq." +
            encodeURIComponent(novelId) +
            "&status=eq.approved&order=created_at.asc,id.asc",
        ) as Record<string, unknown>[];
      } catch (_e) {
        rows = await sbJson(
          "comments?select=*&novel_id=eq." +
            encodeURIComponent(novelId) +
            "&status=eq.approved&order=created_at.asc,id.asc",
        ) as Record<string, unknown>[];
      }
      // Komentar mana yang sudah disukai user ini (bila login).
      let likedSet = new Set<string>();
      const cSession = await requireAuth(request).catch(() => null);
      if (cSession) {
        const liked = await tryRpc("get_liked_comments", {
          p_token_hash: cSession.token_hash,
        }) as Record<string, unknown>[] | null;
        if (liked !== null) {
          (liked || []).forEach((r) => likedSet.add(String(r.comment_id)));
        } else {
          try {
            const dl = await sbJson(
              "comment_likes?select=comment_id&author_id=eq." +
                encodeURIComponent(cSession.author_id),
            ) as Record<string, unknown>[];
            (dl || []).forEach((r) => likedSet.add(String(r.comment_id)));
          } catch { /* pra-migrasi: abaikan */ }
        }
      }
      // Lencana komentator dari computeUserBadges (satu sumber kebenaran).
      const commentBadges = await computeUserBadges(
        (rows || []).map((r) => String((r.author_id as string) || "")),
      );
      return json(
        (rows || []).map((r) => ({
          id: r.id,
          badge: commentBadges.get(String((r.author_id as string) || "")) || null,
          name: r.author_name,
          author_id: (r.author_id as string) || null,
          author_username:
            ((r.authors as Record<string, unknown> | null)?.username as string) ||
            null,
          parent_id: (r.parent_id as string) || null,
          likes: Number(r.likes) || 0,
          liked: likedSet.has(String(r.id)),
          content: r.content,
          date: ((r.created_at as string) || "").slice(0, 10),
        })),
        200,
        origin,
      );
    }

    /* ---- POST /api/comments/:id/like ---- */
    if (
      request.method === "POST" && parts.length === 4 && parts[0] === "api" &&
      parts[1] === "comments" && parts[3] === "like"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const banned = await requireNotBanned(session, origin);
      if (banned) return banned;
      const commentId = decodeURIComponent(parts[2]);
      const res = await tryRpc("toggle_comment_like", {
        p_token_hash: session.token_hash,
        p_comment_id: commentId,
      }) as Record<string, unknown>[] | null;
      if (res === null) {
        return json(
          {
            error:
              "Fitur suka komentar belum aktif. Jalankan migrasi supabase-migration-2026-12-01-features.sql dulu.",
          },
          503,
          origin,
        );
      }
      const row = res && res[0] ? res[0] : {};
      return json(
        { liked: !!row.liked, likes: Number(row.likes) || 0 },
        200,
        origin,
      );
    }

    /* ---- POST /api/comments ---- */
    if (
      request.method === "POST" && parts.length === 2 && parts[0] === "api" &&
      parts[1] === "comments"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const banned = await requireNotBanned(session, origin);
      if (banned) return banned;
      const body = await readJsonBody(request);
      if (!body || !body.novel_id || !body.content) {
        return badRequest(
          origin,
          "Novel dan isi komentar wajib diisi.",
        );
      }
      if (!String(body.content).trim()) {
        return badRequest(origin, "Isi komentar wajib diisi.");
      }
      // Balasan: parent_id harus komentar di novel yang sama.
      const parentId = body.parent_id ? String(body.parent_id) : null;
      if (parentId) {
        const parent = await sbJson(
          "comments?select=id,novel_id&id=eq." +
            encodeURIComponent(parentId),
        ) as Record<string, unknown>[];
        if (
          !parent || !parent.length ||
          String(parent[0].novel_id) !== String(body.novel_id)
        ) {
          return badRequest(origin, "Komentar yang dibalas tidak ditemukan.");
        }
      }
      const authors = await sbJson(
        "authors?select=display_name&id=eq." +
          encodeURIComponent(session.author_id),
      ) as Record<string, unknown>[];
      const name = authors && authors[0]
        ? String(authors[0].display_name)
        : "Anonim";
      const commentPayload: Record<string, unknown> = {
        novel_id: body.novel_id,
        author_id: session.author_id,
        author_name: name.slice(0, 80),
        content: String(body.content).slice(0, 1000),
        status: "approved",
        parent_id: parentId,
      };
      let rows: Record<string, unknown>[];
      try {
        rows = await sbJson("comments", {
          method: "POST",
          body: JSON.stringify(commentPayload),
        }) as Record<string, unknown>[];
      } catch (_e) {
        // Pra-migrasi: kolom parent_id belum ada.
        const legacy = { ...commentPayload };
        delete legacy.parent_id;
        rows = await sbJson("comments", {
          method: "POST",
          body: JSON.stringify(legacy),
        }) as Record<string, unknown>[];
      }
      return json({ id: rows && rows[0] ? rows[0].id : null }, 201, origin);
    }

    /* ---- GET /api/bookmarks?author_id=... ---- */
    if (
      request.method === "GET" && parts.length === 2 && parts[0] === "api" &&
      parts[1] === "bookmarks"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const rows = await sbJson(
        "bookmarks?select=novel_id&author_id=eq." +
          encodeURIComponent(session.author_id),
      ) as Record<string, unknown>[];
      return json(
        { novel_ids: (rows || []).map((r) => r.novel_id) },
        200,
        origin,
      );
    }

    /* ---- POST /api/bookmarks/toggle ---- */
    if (
      request.method === "POST" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "bookmarks" && parts[2] === "toggle"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const body = await readJsonBody(request);
      if (!body || !body.novel_id) {
        return badRequest(origin, "novel_id wajib diisi.");
      }
      const q = "author_id=eq." + encodeURIComponent(session.author_id) +
        "&novel_id=eq." + encodeURIComponent(String(body.novel_id));
      const existing = await sbJson(
        "bookmarks?select=novel_id&" + q,
      ) as Record<string, unknown>[];
      if (existing && existing.length) {
        await sbJson("bookmarks?" + q, { method: "DELETE" });
        return json({ bookmarked: false }, 200, origin);
      }
      await sbJson("bookmarks", {
        method: "POST",
        body: JSON.stringify({
          author_id: session.author_id,
          novel_id: body.novel_id,
        }),
      });
      return json({ bookmarked: true }, 200, origin);
    }

    /* ---- GET /api/likes?author_id=... ---- */
    if (
      request.method === "GET" && parts.length === 2 && parts[0] === "api" &&
      parts[1] === "likes"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const rows = await sbJson(
        "likes?select=novel_id&author_id=eq." +
          encodeURIComponent(session.author_id),
      ) as Record<string, unknown>[];
      return json(
        { novel_ids: (rows || []).map((r) => r.novel_id) },
        200,
        origin,
      );
    }

    /* ---- POST /api/likes/toggle ---- */
    if (
      request.method === "POST" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "likes" && parts[2] === "toggle"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const body = await readJsonBody(request);
      if (!body || !body.novel_id) {
        return badRequest(origin, "novel_id wajib diisi.");
      }
      const q = "author_id=eq." + encodeURIComponent(session.author_id) +
        "&novel_id=eq." + encodeURIComponent(String(body.novel_id));
      const existing = await sbJson(
        "likes?select=novel_id&" + q,
      ) as Record<string, unknown>[];
      if (existing && existing.length) {
        await sbJson("likes?" + q, { method: "DELETE" });
        return json({ liked: false }, 200, origin);
      }
      await sbJson("likes", {
        method: "POST",
        body: JSON.stringify({
          author_id: session.author_id,
          novel_id: body.novel_id,
        }),
      });
      return json({ liked: true }, 200, origin);
    }

    /* ---- GET /api/progress ---- (progres baca ikut akun) */
    if (
      request.method === "GET" && parts.length === 2 && parts[0] === "api" &&
      parts[1] === "progress"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const rows = await tryRpc("get_reading_progress", {
        p_token_hash: session.token_hash,
      }) as Record<string, unknown>[] | null;
      return json(rows || [], 200, origin);
    }

    /* ---- POST /api/progress ---- */
    if (
      request.method === "POST" && parts.length === 2 && parts[0] === "api" &&
      parts[1] === "progress"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const body = await readJsonBody(request);
      if (!body || !body.novel_id) {
        return badRequest(origin, "novel_id wajib diisi.");
      }
      const ci = parseInt(String(body.chapter_index ?? 0), 10);
      const saved = await tryRpc("save_reading_progress", {
        p_token_hash: session.token_hash,
        p_novel_id: String(body.novel_id),
        p_chapter_id: body.chapter_id ? String(body.chapter_id) : null,
        p_chapter_index: isNaN(ci) ? 0 : ci,
      });
      if (saved === null) {
        return json(
          {
            error:
              "Fitur progres belum aktif. Jalankan migrasi supabase-migration-2026-12-01-features.sql dulu.",
          },
          503,
          origin,
        );
      }
      return json({ ok: true }, 200, origin);
    }

    /* ---- GET /api/drafts ---- */
    if (
      request.method === "GET" && parts.length === 2 && parts[0] === "api" &&
      parts[1] === "drafts"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const rows = await tryRpc("get_drafts", {
        p_token_hash: session.token_hash,
      }) as Record<string, unknown>[] | null;
      return json(rows || [], 200, origin);
    }

    /* ---- POST /api/drafts ---- (buat / autosave draf) */
    if (
      request.method === "POST" && parts.length === 2 && parts[0] === "api" &&
      parts[1] === "drafts"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const banned = await requireNotBanned(session, origin);
      if (banned) return banned;
      const body = await readJsonBody(request);
      if (!body) return badRequest(origin, "Body tidak valid.");
      const saved = await tryRpc("save_draft", {
        p_token_hash: session.token_hash,
        p_draft_id: body.id ? String(body.id) : null,
        p_novel_id: body.novel_id ? String(body.novel_id) : null,
        p_title: String(body.title || "").slice(0, 120),
        p_synopsis: String(body.synopsis || "").slice(0, 1000),
        p_genre: String(body.genre || "").slice(0, 200),
        p_content: (body.content || {}) as Record<string, unknown>,
      });
      if (saved === null) {
        return json(
          {
            error:
              "Fitur draf belum aktif. Jalankan migrasi supabase-migration-2026-12-01-features.sql dulu.",
          },
          503,
          origin,
        );
      }
      return json({ id: saved }, 200, origin);
    }

    /* ---- DELETE /api/drafts/:id ---- */
    if (
      request.method === "DELETE" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "drafts"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const banned = await requireNotBanned(session, origin);
      if (banned) return banned;
      const draftId = decodeURIComponent(parts[2]);
      const done = await tryRpc("delete_draft", {
        p_token_hash: session.token_hash,
        p_draft_id: draftId,
      });
      if (done === null) {
        return json(
          {
            error:
              "Fitur draf belum aktif. Jalankan migrasi supabase-migration-2026-12-01-features.sql dulu.",
          },
          503,
          origin,
        );
      }
      return json({ ok: true }, 200, origin);
    }

    /* ---- GET /api/contracts/mine ---- */
    if (
      request.method === "GET" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "contracts" && parts[2] === "mine"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const rows = await tryRpc("get_my_contract_applications", {
        p_token_hash: session.token_hash,
      }) as Record<string, unknown>[] | null;
      if (rows === null) {
        return json(
          {
            error:
              "Fitur pengajuan kontrak belum aktif. Jalankan migrasi supabase-migration-2026-12-01-contracts.sql dulu.",
          },
          503,
          origin,
        );
      }
      return json(rows || [], 200, origin);
    }

    /* ---- GET /api/earnings ----
       Penghasilan royalti penulis. HANYA BACA.
       Penghasilan adalah saldo TERPISAH dari dompet koin utama
       (coin_wallets): angka di sini berasal dari ledger
       author_royalties (migrasi premium) dan TIDAK PERNAH
       dibaca dari / ditulis ke coin_wallets — royalti tidak
       bisa dipakai membaca / membuka bab, hanya bisa ditarik
       (penarikan manual; form penarikan tidak ada di sini).
       Gate: hanya terbuka bila akun punya ≥1 kontrak berstatus
       'approved' (tanda tangan kontrak = level AKUN, bukan per
       novel — satu kontrak approved membuka penghasilan untuk
       semua novelnya). Tanpa kontrak approved -> {has_contract:
       false} tanpa angka apa pun. Hanya milik sesi sendiri
       yang dikembalikan (filter author_id sesi). */
    if (
      request.method === "GET" && parts.length === 2 && parts[0] === "api" &&
      parts[1] === "earnings"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      let apps: Record<string, unknown>[];
      try {
        apps = await sbServiceJson(
          "contract_applications?select=id&author_id=eq." +
            encodeURIComponent(session.author_id) +
            "&status=eq.approved&limit=1",
        ) as Record<string, unknown>[];
      } catch (_e) {
        return json(
          {
            error:
              "Fitur kontrak belum aktif. Jalankan migrasi supabase-migration-2026-12-01-contracts.sql dulu.",
          },
          503,
          origin,
        );
      }
      if (!apps || !apps.length) {
        return json({ has_contract: false }, 200, origin);
      }
      let rows: Record<string, unknown>[];
      try {
        rows = await sbServiceJson(
          "author_royalties?select=id,novel_id,chapter_number,coins_spent,author_share,source,created_at&author_id=eq." +
            encodeURIComponent(session.author_id) +
            "&order=created_at.desc&limit=1000",
        ) as Record<string, unknown>[];
      } catch (_e) {
        return json(
          {
            error:
              "Fitur penghasilan belum aktif. Jalankan migrasi supabase-migration-2026-12-01-premium.sql dulu.",
          },
          503,
          origin,
        );
      }
      rows = rows || [];
      const novelIds = [...new Set(rows.map((r) => String(r.novel_id)))];
      const titles: Record<string, string> = {};
      if (novelIds.length) {
        try {
          const nRows = await sbServiceJson(
            "novels?select=id,title&id=in.(" + novelIds.join(",") + ")",
          ) as Record<string, unknown>[];
          (nRows || []).forEach((n) => {
            titles[String(n.id)] = String(n.title || "");
          });
        } catch (_e) {
          /* Judul gagal dimuat — rincian tetap jalan dengan id. */
        }
      }
      let earningsCoins = 0;
      const byNovelMap = new Map<
        string,
        { novel_id: string; title: string; coins: number; unlocks: number }
      >();
      for (const r of rows) {
        const share = Number(r.author_share) || 0;
        const nid = String(r.novel_id);
        earningsCoins += share;
        const entry = byNovelMap.get(nid) ||
          { novel_id: nid, title: titles[nid] || "", coins: 0, unlocks: 0 };
        entry.coins += share;
        entry.unlocks += 1;
        byNovelMap.set(nid, entry);
      }
      const by_novel = [...byNovelMap.values()]
        .map((e) => ({
          novel_id: e.novel_id,
          title: e.title,
          coins: Math.round(e.coins * 100) / 100,
          rp: Math.round(e.coins * COIN_VALUE_RP),
          unlocks: e.unlocks,
        }))
        .sort((a, b) => b.coins - a.coins);
      const history = rows.slice(0, 50).map((r) => ({
        id: String(r.id),
        novel_id: String(r.novel_id),
        title: titles[String(r.novel_id)] || "",
        chapter_number: Number(r.chapter_number) || 0,
        coins_spent: Number(r.coins_spent) || 0,
        author_share: Number(r.author_share) || 0,
        created_at: String(r.created_at || ""),
      }));
      return json(
        {
          has_contract: true,
          earnings_coins: Math.round(earningsCoins * 100) / 100,
          earnings_rp: Math.round(earningsCoins * COIN_VALUE_RP),
          by_novel,
          history,
        },
        200,
        origin,
      );
    }

    /* ---- POST /api/contracts/apply ----
       Opt-in: kontrak HANYA terjadi kalau penulis sendiri yang
       mengajukan. Novel tidak pernah dikunci otomatis.
       tryRpc menelan pesan error RPC; pakai sbFetch langsung
       supaya pesan validasi dari RPC (mis. "baru 342 dibaca,
       butuh 1.000 pembaca") sampai ke penulis. */
    if (
      request.method === "POST" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "contracts" && parts[2] === "apply"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const banned = await requireNotBanned(session, origin);
      if (banned) return banned;
      const body = await readJsonBody(request);
      if (!body || !body.novel_id) {
        return badRequest(origin, "novel_id wajib diisi.");
      }
      const res = await sbFetch("rpc/apply_for_contract", {
        method: "POST",
        body: JSON.stringify({
          p_token_hash: session.token_hash,
          p_novel_id: String(body.novel_id),
        }),
      });
      const text = await res.text();
      let data: unknown = null;
      try {
        data = text ? JSON.parse(text) : null;
      } catch (_e) {
        data = null;
      }
      if (!res.ok) {
        const msg = String((data && typeof data === "object" &&
          (data as Record<string, unknown>).message) || "");
        if (
          res.status === 404 || /Could not find the function/i.test(msg)
        ) {
          return json(
            {
              error:
                "Fitur pengajuan kontrak belum aktif. Jalankan migrasi supabase-migration-2026-12-01-contracts.sql dulu.",
            },
            503,
            origin,
          );
        }
        const m = msg || "Pengajuan kontrak gagal.";
        const status = /Sudah ada pengajuan/i.test(m) ? 409 : 400;
        return json({ error: m }, status, origin);
      }
      const row = Array.isArray(data) && data[0] ? data[0] : null;
      return json({ ok: true, application: row }, 200, origin);
    }

    /* ---- POST /api/contracts/:id/cancel ---- */
    if (
      request.method === "POST" && parts.length === 4 && parts[0] === "api" &&
      parts[1] === "contracts" && parts[3] === "cancel"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const appId = decodeURIComponent(parts[2]);
      const res = await sbFetch("rpc/cancel_contract_application", {
        method: "POST",
        body: JSON.stringify({
          p_token_hash: session.token_hash,
          p_application_id: appId,
        }),
      });
      const text = await res.text();
      let data: unknown = null;
      try {
        data = text ? JSON.parse(text) : null;
      } catch (_e) {
        data = null;
      }
      if (!res.ok) {
        const msg = String((data && typeof data === "object" &&
          (data as Record<string, unknown>).message) || "");
        if (
          res.status === 404 || /Could not find the function/i.test(msg)
        ) {
          return json(
            {
              error:
                "Fitur pengajuan kontrak belum aktif. Jalankan migrasi supabase-migration-2026-12-01-contracts.sql dulu.",
            },
            503,
            origin,
          );
        }
        return json({ error: msg || "Pembatalan gagal." }, 400, origin);
      }
      const row = Array.isArray(data) && data[0] ? data[0] : null;
      return json({ ok: true, application: row }, 200, origin);
    }

    /* ---- Koin, diamond, misi harian & referral ----
       Pola sama seperti kontrak: RPC SECURITY DEFINER lewat
       tryRpc; bila RPC belum ada (migrasi belum dijalankan),
       jawab 503 yang jujur "belum aktif", bukan error samar.
       1 koin = Rp100 (COIN_VALUE_RP). DUA MATA UANG sejak
       v=20261201n: koin = berbayar (top-up + referral);
       diamond = gratisan HANYA dari misi, 3 diamond = 1 koin
       (DIAMOND_PER_KOIN) — tidak bisa dibeli, tidak bisa
       ditukar jadi koin, tidak kedaluwarsa. Misi memberi
       DIAMOND (claim_mission versi migrasi diamonds).
       Validasi misi selalu di sisi server (RPC): progres baca
       dari akumulasi server, satu klaim per misi per hari.
       Check-in = siklus 7 hari: hari 1,2,4,5,6 = 1 diamond;
       hari 3 & 7 = 3 diamond; bolos = streak reset.
       Referral: hadiah 10% top-up pertama teman (maks 100
       koin) — dihitung RPC grant_referral_reward, dipanggil
       endpoint top-up nanti; endpoint ini TIDAK memberi hadiah. */
    const COINS_503 =
      "Fitur koin & misi belum aktif. Jalankan migrasi supabase-migration-2026-12-01-coins.sql dulu.";
    const DIAMONDS_503 =
      "Fitur diamond belum aktif. Jalankan migrasi supabase-migration-2026-12-01-diamonds.sql dulu.";

    /* ---- GET /api/coins/balance ----
       Mengembalikan saldo KOIN + DIAMOND + nilai tukar.
       get_wallet (migrasi diamonds) adalah sumber utama;
       bila migrasi diamond belum jalan, fallback ke
       get_coin_balance (koin saja, diamond = 0). */
    if (
      request.method === "GET" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "coins" && parts[2] === "balance"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const walletRows = await tryRpc("get_wallet", {
        p_token_hash: session.token_hash,
      }) as Record<string, unknown>[] | null;
      if (walletRows !== null) {
        const w = walletRows[0] || {};
        return json(
          {
            balance: Number(w.balance) || 0,
            diamond_balance: Number(w.diamond_balance) || 0,
            diamond_per_koin: DIAMOND_PER_KOIN,
            diamonds_active: true,
            coin_value_rp: COIN_VALUE_RP,
          },
          200,
          origin,
        );
      }
      const rows = await tryRpc("get_coin_balance", {
        p_token_hash: session.token_hash,
      }) as Record<string, unknown>[] | null;
      if (rows === null) {
        return json({ error: COINS_503 }, 503, origin);
      }
      return json(
        {
          balance: Number((rows[0] || {}).balance) || 0,
          diamond_balance: 0,
          diamond_per_koin: DIAMOND_PER_KOIN,
          diamonds_active: false,
          coin_value_rp: COIN_VALUE_RP,
        },
        200,
        origin,
      );
    }

    /* ---- GET /api/coins/history ---- */
    if (
      request.method === "GET" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "coins" && parts[2] === "history"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const rows = await tryRpc("get_coin_history", {
        p_token_hash: session.token_hash,
        p_limit: 50,
      }) as Record<string, unknown>[] | null;
      if (rows === null) {
        return json({ error: COINS_503 }, 503, origin);
      }
      return json(rows || [], 200, origin);
    }

    /* Misi harian AKTIF (keputusan user 2026-12-01 03:57 WIB):
       hanya checkin + read. Misi like & komentar DIHAPUS untuk
       mengurangi subsidi gratisan. Hadiah misi = DIAMOND sejak
       v=20261201n (migrasi diamonds). RPC di DB (migrasi coins)
       masih berisi definisi lama — Edge yang menyaring: status
       difilter ke misi aktif, klaim di luar daftar ditolak di
       sini sebelum memanggil RPC. Fitur Like & komentar novel
       sendiri TETAP ADA; yang dihapus hanya hadiah misinya. */
    const ACTIVE_MISSIONS = ["checkin", "read"];

    /* ---- GET /api/missions ---- */
    if (
      request.method === "GET" && parts.length === 2 && parts[0] === "api" &&
      parts[1] === "missions"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const rows = await tryRpc("get_mission_status", {
        p_token_hash: session.token_hash,
      }) as Record<string, unknown>[] | null;
      if (rows === null) {
        return json({ error: COINS_503 }, 503, origin);
      }
      // Hanya misi aktif yang dikembalikan (like/komentar sudah dihapus).
      // Hadiah misi = diamond (angka reward sama seperti dulu,
      // mata uangnya yang berubah — migrasi diamonds).
      const active = (rows || []).filter((r) =>
        ACTIVE_MISSIONS.includes(String(r.mission_key))
      ).map((r) => ({ ...r, currency: "diamond" }));
      return json(active, 200, origin);
    }

    /* ---- POST /api/missions/claim ---- */
    if (
      request.method === "POST" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "missions" && parts[2] === "claim"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const body = await readJsonBody(request);
      if (!body || !body.mission_key) {
        return badRequest(origin, "mission_key wajib diisi.");
      }
      const missionKey = String(body.mission_key);
      if (!ACTIVE_MISSIONS.includes(missionKey)) {
        return badRequest(origin, "Misi ini sudah tidak tersedia.");
      }
      // Klaim memberi DIAMOND — pastikan migrasi diamonds sudah
      // jalan (get_wallet ada). Bila belum, JANGAN klaim lewat
      // RPC lama: RPC lama memberi koin, dan itu akan salah
      // label sebagai diamond. Jawab 503 yang jujur.
      const walletProbe = await tryRpc("get_wallet", {
        p_token_hash: session.token_hash,
      });
      if (walletProbe === null) {
        return json({ error: DIAMONDS_503 }, 503, origin);
      }
      const res = await sbFetch("rpc/claim_mission", {
        method: "POST",
        body: JSON.stringify({
          p_token_hash: session.token_hash,
          p_mission_key: missionKey,
        }),
      });
      const text = await res.text();
      let data: unknown = null;
      try {
        data = text ? JSON.parse(text) : null;
      } catch (_e) {
        data = null;
      }
      if (!res.ok) {
        const msg = String((data && typeof data === "object" &&
          (data as Record<string, unknown>).message) || "");
        if (
          res.status === 404 || /Could not find the function/i.test(msg)
        ) {
          return json({ error: COINS_503 }, 503, origin);
        }
        return json({ error: msg || "Klaim misi gagal." }, 400, origin);
      }
      const row = Array.isArray(data) && data[0] ? data[0] : {};
      // claim_mission versi diamonds mengembalikan balance =
      // saldo DIAMOND baru (bukan koin) — lihat migrasi.
      return json(
        {
          ok: true,
          reward: Number(row.reward) || 0,
          currency: "diamond",
          diamond_balance: Number(row.balance) || 0,
        },
        200,
        origin,
      );
    }

    /* ---- POST /api/missions/reading-heartbeat ----
       Dipanggil reader tiap 60 detik saat membaca aktif
       (modal reader terbuka + tab terlihat). Server yang
       mengakumulasi — klien tidak bisa mengklaim detik
       seenaknya: maksimal 300 detik per panggilan dan total
       harian maks 4 jam (dibatasi di RPC). */
    if (
      request.method === "POST" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "missions" && parts[2] === "reading-heartbeat"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const body = await readJsonBody(request);
      const secs = parseInt(String(body?.seconds ?? 0), 10);
      if (!body || isNaN(secs) || secs < 1 || secs > 300) {
        return badRequest(origin, "seconds harus 1–300.");
      }
      const rows = await tryRpc("add_reading_seconds", {
        p_token_hash: session.token_hash,
        p_seconds: secs,
      }) as Record<string, unknown>[] | null;
      if (rows === null) {
        return json({ error: COINS_503 }, 503, origin);
      }
      const row = rows[0] || {};
      return json(
        { ok: true, day: row.day || null, seconds: Number(row.seconds) || 0 },
        200,
        origin,
      );
    }

    /* ---- GET /api/referrals/mine ---- */
    if (
      request.method === "GET" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "referrals" && parts[2] === "mine"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const rows = await tryRpc("get_my_referral", {
        p_token_hash: session.token_hash,
      }) as Record<string, unknown>[] | null;
      if (rows === null) {
        return json({ error: COINS_503 }, 503, origin);
      }
      const row = rows[0] || {};
      return json(
        {
          code: row.code || "",
          invite_url: row.invite_url || "",
          invited_count: Number(row.invited_count) || 0,
          rewarded_count: Number(row.rewarded_count) || 0,
          pending_count: Number(row.pending_count) || 0,
          earned_coins: Number(row.earned_coins) || 0,
          reward_rate: REFERRAL_REWARD_RATE,
          reward_max_coins: REFERRAL_REWARD_MAX_COINS,
        },
        200,
        origin,
      );
    }

    /* ---- POST /api/referrals/attach ----
       Dipakai frontend setelah login Google bila akun baru
       dibuat lewat link undangan (?ref=). RPC yang menolak
       bila kode tidak ada, pengundang = diri sendiri, akun
       sudah lama dibuat, atau sudah punya pengundang. */
    if (
      request.method === "POST" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "referrals" && parts[2] === "attach"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const body = await readJsonBody(request);
      if (!body || !body.ref_code) {
        return badRequest(origin, "ref_code wajib diisi.");
      }
      const rows = await tryRpc("attach_referral", {
        p_token_hash: session.token_hash,
        p_code: String(body.ref_code).toUpperCase(),
      }) as Record<string, unknown>[] | null;
      if (rows === null) {
        return json({ error: COINS_503 }, 503, origin);
      }
      const row = rows[0] || {};
      return json(
        { ok: !!row.ok, inviter_name: row.inviter_name || null },
        200,
        origin,
      );
    }

    /* ---- Chat Global (keputusan user 2026-12-01 04:57 WIB) ----
       Satu ruang chat supaya user saling berinteraksi dan penulis
       bisa promosi langsung ke pembaca. Moderasi ikut dari hari
       pertama — bukan chat polos:
         - Tamu hanya MEMBACA; kirim butuh login + umur akun
           minimal 24 jam (dicek Edge di sini DAN di RPC).
         - Rate limit + pangkas 200 pesan ditegakkan RPC
           chat_send_message (atomik, pola sama seperti
           claim_mission): jeda 5 detik, maks 6 pesan/menit.
         - Filter kata kasar (ID + EN, dasar) + blokir tautan
           untuk akun berumur di bawah 7 hari dicek di sini
           (daftar kata lebih mudah dirawat di kode TS).
         - Panjang pesan maks 500 karakter, teks saja.
         - Hapus (soft delete) & bisukan hanya admin (email
           pemilik, pola ADMIN_EMAIL yang sama seperti CMS).
         - Bila migrasi chat belum dijalankan, jawab 503 yang
           jujur — bukan error samar, bukan pesan palsu. */
    const CHAT_503 =
      "Fitur chat global belum aktif. Jalankan migrasi supabase-migration-2026-12-01-chat.sql dulu.";
    const CHAT_MAX_LEN = 500;
    const CHAT_BAD_WORDS = [
      // Indonesia (dasar)
      "anjing", "bangsat", "kontol", "memek", "tolol", "goblok", "babi",
      "jancuk", "jancok", "kampret", "asu", "bajingan", "bego", "brengsek",
      "ngentot", "ngewe", "pepek", "lonte", "pelacur", "sundal", "taik",
      "jembot", "coli", "sange",
      // Inggris (dasar)
      "fuck", "shit", "bitch", "dick", "pussy", "cock", "whore", "slut",
      "bastard", "asshole", "cunt", "wank", "porn",
    ];
    const CHAT_URL_RE = /(https?:\/\/|www\.)[^\s]+/i;
    const CHAT_DOMAIN_RE =
      /\b[a-z0-9-]+\.(com|net|org|id|xyz|me|gg|ly|co|io|app|site|online|top|club|fun|link|store|shop|info|biz)\b/i;
    function chatHasBadWord(text: string): boolean {
      const tokens = text.toLowerCase().split(/[^a-z]+/).filter(Boolean);
      return tokens.some((t) => CHAT_BAD_WORDS.includes(t));
    }
    function chatHasUrl(text: string): boolean {
      return CHAT_URL_RE.test(text) || CHAT_DOMAIN_RE.test(text);
    }
    function chatRpcError(
      res: Response,
      data: unknown,
      fallback: string,
      origin: string,
    ): Response {
      const msg = String((data && typeof data === "object" &&
        (data as Record<string, unknown>).message) || "");
      if (
        res.status === 404 || /Could not find the function/i.test(msg)
      ) {
        return json({ error: CHAT_503 }, 503, origin);
      }
      return json({ error: msg || fallback }, 400, origin);
    }

    /* ---- GET /api/chat/messages ---- (publik, tamu boleh baca) */
    if (
      request.method === "GET" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "chat" && parts[2] === "messages"
    ) {
      let rows: Record<string, unknown>[];
      try {
        rows = await sbJson(
          "chat_messages?select=id,author_id,author_name,author_username,body,created_at&deleted=eq.false&order=created_at.desc&limit=100",
        ) as Record<string, unknown>[];
      } catch (_e) {
        return json({ error: CHAT_503 }, 503, origin);
      }
      const list = (rows || []).slice().reverse();
      // Lencana dari computeUserBadges (satu sumber kebenaran).
      const ids = [...new Set(list.map((m) => String(m.author_id || "")))]
        .filter(Boolean);
      const badges = await computeUserBadges(ids);
      return json(
        {
          messages: list.map((m) => ({
            id: m.id,
            author_id: m.author_id,
            author_name: m.author_name,
            author_username: m.author_username,
            body: m.body,
            created_at: m.created_at,
            badge: badges.get(String(m.author_id)) || null,
          })),
          count: list.length,
        },
        200,
        origin,
      );
    }

    /* ---- POST /api/chat/send ---- */
    if (
      request.method === "POST" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "chat" && parts[2] === "send"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const banned = await requireNotBanned(session, origin);
      if (banned) return banned;
      const body = await readJsonBody(request);
      const text = body && typeof body.body === "string"
        ? body.body.trim()
        : "";
      if (!text) return badRequest(origin, "Pesan tidak boleh kosong.");
      if (text.length > CHAT_MAX_LEN) {
        return badRequest(origin, "Pesan maksimal 500 karakter.");
      }
      // Umur akun: >= 24 jam untuk kirim; < 7 hari tidak boleh kirim tautan.
      // (RPC chat_send_message memvalidasi umur 24 jam sekali lagi.)
      let createdAt = "";
      try {
        const auths = await sbJson(
          "authors?select=created_at&id=eq." +
            encodeURIComponent(session.author_id),
        ) as Record<string, unknown>[];
        createdAt = auths && auths[0]
          ? String(auths[0].created_at || "")
          : "";
      } catch (_e) { /* lanjut: RPC yang memvalidasi */ }
      const ageMs = createdAt
        ? Date.now() - new Date(createdAt).getTime()
        : Infinity;
      if (ageMs < 24 * 60 * 60 * 1000) {
        return badRequest(
          origin,
          "Akunmu masih baru — chat global baru bisa dipakai 24 jam setelah daftar.",
        );
      }
      if (chatHasBadWord(text)) {
        return badRequest(
          origin,
          "Pesanmu mengandung kata yang tidak diperbolehkan.",
        );
      }
      if (ageMs < 7 * 24 * 60 * 60 * 1000 && chatHasUrl(text)) {
        return badRequest(
          origin,
          "Akun baru belum bisa mengirim tautan — tunggu sampai akunmu berumur 7 hari.",
        );
      }
      const res = await sbFetch("rpc/chat_send_message", {
        method: "POST",
        body: JSON.stringify({
          p_token_hash: session.token_hash,
          p_body: text,
        }),
      });
      const rtext = await res.text();
      let data: unknown = null;
      try {
        data = rtext ? JSON.parse(rtext) : null;
      } catch (_e) {
        data = null;
      }
      if (!res.ok) {
        return chatRpcError(res, data, "Gagal mengirim pesan.", origin);
      }
      const row = Array.isArray(data) && data[0] ? data[0] : {};
      return json({ ok: true, id: row.id || null }, 200, origin);
    }

    /* ---- POST /api/chat/report ---- */
    if (
      request.method === "POST" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "chat" && parts[2] === "report"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const body = await readJsonBody(request);
      const messageId = body && body.message_id
        ? String(body.message_id)
        : "";
      if (!messageId) return badRequest(origin, "message_id wajib diisi.");
      const reason = body && typeof body.reason === "string"
        ? body.reason.trim().slice(0, 200)
        : "";
      // Pesan harus ada & belum dihapus.
      let found: Record<string, unknown>[];
      try {
        found = await sbJson(
          "chat_messages?select=id&deleted=eq.false&id=eq." +
            encodeURIComponent(messageId),
        ) as Record<string, unknown>[];
      } catch (_e) {
        return json({ error: CHAT_503 }, 503, origin);
      }
      if (!found || !found.length) {
        return badRequest(origin, "Pesan tidak ditemukan.");
      }
      try {
        await sbJson("chat_reports", {
          method: "POST",
          body: JSON.stringify({
            message_id: messageId,
            reporter_id: session.author_id,
            reason,
          }),
        });
      } catch (e) {
        const msg = e instanceof Error ? e.message : "";
        if (/duplicate|unique/i.test(msg)) {
          return badRequest(origin, "Pesan ini sudah kamu laporkan.");
        }
        return json({ error: msg || "Gagal mengirim laporan." }, 400, origin);
      }
      return json({ ok: true }, 200, origin);
    }

    /* ---- POST /api/chat/delete ---- (admin saja) */
    if (
      request.method === "POST" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "chat" && parts[2] === "delete"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const adminId = await adminAuthorId(session.author_id);
      if (!adminId) return adminOnly(origin);
      const body = await readJsonBody(request);
      const messageId = body && body.message_id
        ? String(body.message_id)
        : "";
      if (!messageId) return badRequest(origin, "message_id wajib diisi.");
      const res = await sbFetch("rpc/chat_delete_message", {
        method: "POST",
        body: JSON.stringify({
          p_token_hash: session.token_hash,
          p_message_id: messageId,
          p_admin_email: ADMIN_EMAIL,
        }),
      });
      const rtext = await res.text();
      let data: unknown = null;
      try {
        data = rtext ? JSON.parse(rtext) : null;
      } catch (_e) {
        data = null;
      }
      if (!res.ok) {
        return chatRpcError(res, data, "Gagal menghapus pesan.", origin);
      }
      return json({ ok: true }, 200, origin);
    }

    /* ---- POST /api/chat/mute ---- (admin saja, durasi 1–720 jam) */
    if (
      request.method === "POST" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "chat" && parts[2] === "mute"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const adminId = await adminAuthorId(session.author_id);
      if (!adminId) return adminOnly(origin);
      const body = await readJsonBody(request);
      const targetId = body && body.author_id ? String(body.author_id) : "";
      const hours = parseInt(String(body?.hours ?? 0), 10);
      if (!targetId) return badRequest(origin, "author_id wajib diisi.");
      if (isNaN(hours) || hours < 1 || hours > 720) {
        return badRequest(origin, "Durasi bisu harus 1–720 jam.");
      }
      const reason = body && typeof body.reason === "string"
        ? body.reason.trim().slice(0, 200)
        : "";
      const res = await sbFetch("rpc/chat_mute_user", {
        method: "POST",
        body: JSON.stringify({
          p_token_hash: session.token_hash,
          p_target_id: targetId,
          p_hours: hours,
          p_reason: reason,
          p_admin_email: ADMIN_EMAIL,
        }),
      });
      const rtext = await res.text();
      let data: unknown = null;
      try {
        data = rtext ? JSON.parse(rtext) : null;
      } catch (_e) {
        data = null;
      }
      if (!res.ok) {
        return chatRpcError(res, data, "Gagal membisukan akun.", origin);
      }
      // RPC mengembalikan skalar timestamptz (bukan tabel).
      const until = typeof data === "string" ? data : null;
      return json({ ok: true, muted_until: until }, 200, origin);
    }

    /* ---- POST /api/follows/toggle ---- */
    if (
      request.method === "POST" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "follows" && parts[2] === "toggle"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const body = await readJsonBody(request);
      if (!body || !body.author_id) {
        return badRequest(origin, "author_id wajib diisi.");
      }
      const res = await tryRpc("toggle_follow", {
        p_token_hash: session.token_hash,
        p_author_id: String(body.author_id),
      }) as Record<string, unknown>[] | null;
      if (res === null) {
        return json(
          {
            error:
              "Fitur follow belum aktif. Jalankan migrasi supabase-migration-2026-12-01-features.sql dulu.",
          },
          503,
          origin,
        );
      }
      const row = res && res[0] ? res[0] : {};
      return json(
        {
          followed: !!row.followed,
          follower_count: Number(row.follower_count) || 0,
        },
        200,
        origin,
      );
    }

    /* ---- GET /api/follows ---- (penulis yang diikuti user ini) */
    if (
      request.method === "GET" && parts.length === 2 && parts[0] === "api" &&
      parts[1] === "follows"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const rows = await tryRpc("get_followed_authors", {
        p_token_hash: session.token_hash,
      }) as Record<string, unknown>[] | null;
      return json(
        { author_ids: (rows || []).map((r) => r.author_id) },
        200,
        origin,
      );
    }

    /* ---- GET /api/authors/:username ---- (halaman penulis publik) */
    if (
      request.method === "GET" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "authors"
    ) {
      const username = decodeURIComponent(parts[2]);
      const rows = await tryRpc("get_author_public", {
        p_username: username,
      }) as Record<string, unknown>[] | null;
      if (rows !== null) {
        if (!rows || !rows.length) {
          return json({ error: "Penulis tidak ditemukan." }, 404, origin);
        }
        const aBadges = await computeUserBadges([String(rows[0].id)]);
        // VIP + border publik (bukan demo): level efektif + pilihan
        // border user itu. total_topup_rp / vip_override TIDAK
        // PERNAH dikembalikan ke publik.
        const aVip = await authorVipState(String(rows[0].id));
        return json(
          {
            ...rows[0],
            badge: aBadges.get(String(rows[0].id)) || "pengguna",
            vip_level: aVip.vip_level,
            avatar_border: aVip.avatar_border,
            name_cover: await authorNameCover(String(rows[0].id)),
          },
          200,
          origin,
        );
      }
      // Fallback pra-migrasi: info dasar tanpa jumlah pengikut.
      const aRows = await sbJson(
        "authors?select=id,username,display_name,bio,avatar_url,banner_url&username=eq." +
          encodeURIComponent(username),
      ) as Record<string, unknown>[];
      if (!aRows || !aRows.length) {
        return json({ error: "Penulis tidak ditemukan." }, 404, origin);
      }
      const a = aRows[0];
      const nCount = await sbJson(
        "novels?select=id,read_count&author_id=eq." +
          encodeURIComponent(String(a.id)) + "&status=eq.approved",
      ) as Record<string, unknown>[];
      const totalReads = (nCount || []).reduce(
        (s, r) => s + (Number(r.read_count) || 0),
        0,
      );
      const aBadges = await computeUserBadges([String(a.id)]);
      const aBadge = aBadges.get(String(a.id)) || "pengguna";
      const aVip = await authorVipState(String(a.id));
      return json({
        id: a.id,
        username: a.username,
        display_name: a.display_name,
        bio: a.bio,
        avatar_url: a.avatar_url,
        banner_url: a.banner_url,
        follower_count: 0,
        following_count: 0,
        novel_count: (nCount || []).length,
        total_reads: totalReads,
        badge: aBadge,
        vip_level: aVip.vip_level,
        avatar_border: aVip.avatar_border,
        name_cover: await authorNameCover(String(a.id)),
      }, 200, origin);
    }

    /* ---- GET /api/notifications ---- */
    if (
      request.method === "GET" && parts.length === 2 && parts[0] === "api" &&
      parts[1] === "notifications"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const rows = await tryRpc("get_notifications", {
        p_token_hash: session.token_hash,
      }) as Record<string, unknown>[] | null;
      return json(rows || [], 200, origin);
    }

    /* ---- POST /api/notifications/read ---- */
    if (
      request.method === "POST" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "notifications" && parts[2] === "read"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const body = await readJsonBody(request);
      const ids = body && Array.isArray(body.ids)
        ? body.ids.map((x: unknown) => String(x))
        : null;
      await tryRpc("mark_notifications_read", {
        p_token_hash: session.token_hash,
        p_ids: ids,
      });
      return json({ ok: true }, 200, origin);
    }

    /* ---- POST /api/reports ---- (laporkan novel / komentar) */
    if (
      request.method === "POST" && parts.length === 2 && parts[0] === "api" &&
      parts[1] === "reports"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const body = await readJsonBody(request);
      if (
        !body || !body.target_type || !body.target_id || !body.reason ||
        !String(body.reason).trim()
      ) {
        return badRequest(
          origin,
          "Jenis target, target, dan alasan wajib diisi.",
        );
      }
      const id = await tryRpc("create_report", {
        p_token_hash: session.token_hash,
        p_target_type: String(body.target_type),
        p_target_id: String(body.target_id),
        p_reason: String(body.reason).slice(0, 500),
      });
      if (id === null) {
        return json(
          {
            error:
              "Fitur laporan belum aktif. Jalankan migrasi supabase-migration-2026-12-01-features.sql dulu.",
          },
          503,
          origin,
        );
      }
      return json({ id }, 201, origin);
    }

    /* ---- PATCH /api/auth/profile ----
       Ubah nama tampilan & bio. authors tidak punya policy
       update untuk anon, jadi perubahan lewat fungsi
       security-definer update_author_profile (lihat SQL). */
    if (
      request.method === "PATCH" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "auth" && parts[2] === "profile"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const banned = await requireNotBanned(session, origin);
      if (banned) return banned;
      const body = await readJsonBody(request);
      if (!body) {
        return badRequest(origin, "Body tidak valid.");
      }
      const rows = await sbJson(
        "authors?select=display_name,bio,avatar_url,banner_url,email&id=eq." +
          encodeURIComponent(session.author_id),
      ) as Record<string, unknown>[];
      if (!rows || !rows.length) {
        return json({ error: "Akun tidak ditemukan." }, 404, origin);
      }
      const cur = rows[0];
      // Email (untuk pemulihan via Google): hanya boleh diisi
      // bila masih kosong; tidak bisa menimpa email yang sudah
      // ada. Email yang sudah dipakai akun lain ditolak.
      const curEmail = String((cur.email as string) || "");
      let finalEmail = curEmail;
      if (body.email !== undefined) {
        const newEmail = String(body.email || "").trim().toLowerCase();
        if (newEmail) {
          if (curEmail && newEmail !== curEmail) {
            return badRequest(
              origin,
              "Email sudah terdaftar di akun ini dan tidak bisa diubah. Hubungi admin bila perlu diganti.",
            );
          }
          if (!curEmail) {
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
              return badRequest(origin, "Format email tidak valid.");
            }
            let taken: Record<string, unknown>[] = [];
            try {
              taken = await sbJson(
                "authors?select=id&email=eq." +
                  encodeURIComponent(newEmail),
              ) as Record<string, unknown>[];
            } catch (_e) { /* abaikan */ }
            if (taken && taken.length) {
              return json(
                { error: "Email sudah dipakai akun lain." },
                409,
                origin,
              );
            }
            const viaEmail = await tryRpc("set_author_email", {
              p_token_hash: session.token_hash,
              p_email: newEmail,
            });
            if (viaEmail === null) {
              return json(
                {
                  error:
                    "Fitur email belum aktif. Jalankan migrasi supabase-migration-2026-12-01-features.sql dulu.",
                },
                503,
                origin,
              );
            }
            finalEmail = newEmail;
          }
        }
      }
      const displayName = body.display_name !== undefined
        ? String(body.display_name).trim().slice(0, 80)
        : String(cur.display_name);
      const bio = body.bio !== undefined
        ? String(body.bio).slice(0, 500)
        : ((cur.bio as string) || "");
      const avatarUrl = body.avatar_url !== undefined
        ? cleanHttpUrl(body.avatar_url)
        : ((cur.avatar_url as string) || "");
      const bannerUrl = body.banner_url !== undefined
        ? cleanHttpUrl(body.banner_url)
        : ((cur.banner_url as string) || "");
      if (avatarUrl === null || bannerUrl === null) {
        return badRequest(origin, "URL gambar profil / sampul tidak valid.");
      }
      if (!displayName) {
        return badRequest(origin, "Nama tampilan wajib diisi.");
      }
      // RPC baru menyelesaikan author_id dari token sesi; RPC
      // lama (p_author_id) dipakai sebagai fallback pra-migrasi.
      const viaNew = await tryRpc("update_author_profile", {
        p_token_hash: session.token_hash,
        p_display_name: displayName,
        p_bio: bio,
        p_avatar_url: avatarUrl,
        p_banner_url: bannerUrl,
      });
      if (viaNew === null) {
        const res = await sbFetch("rpc/update_author_profile", {
          method: "POST",
          body: JSON.stringify({
            p_author_id: session.author_id,
            p_display_name: displayName,
            p_bio: bio,
            p_avatar_url: avatarUrl,
            p_banner_url: bannerUrl,
          }),
        });
        if (!res.ok) {
          return json(
            { error: "Gagal menyimpan perubahan profil." },
            500,
            origin,
          );
        }
      }
      return json({ ok: true, display_name: displayName, bio, avatar_url: avatarUrl, banner_url: bannerUrl, email: finalEmail }, 200, origin);
    }

    /* ---- POST /api/profile/avatar-border {level} ----
       Pilih bingkai avatar (0 = tanpa border, 1-10 = VIP 1-10).
       Level hanya bisa dipakai bila <= vip_level efektif user.
       authors tidak punya policy tulis untuk anon, jadi update
       lewat service-role. */
    if (
      request.method === "POST" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "profile" && parts[2] === "avatar-border"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const banned = await requireNotBanned(session, origin);
      if (banned) return banned;
      const body = await readJsonBody(request);
      const levelRaw = body ? body.level : undefined;
      const level = typeof levelRaw === "number"
        ? levelRaw
        : Number(levelRaw);
      if (!Number.isInteger(level) || level < 0 || level > 10) {
        return badRequest(origin, "Level border harus bilangan bulat 0-10.");
      }
      const vip = await authorVipState(session.author_id);
      if (level > vip.vip_level) {
        return json(
          {
            error: "vip_tidak_cukup",
            need_level: level,
            need_rp: vip.has_override
              ? 0
              : Math.max(0, VIP_THRESHOLDS[level - 1] - vip.total_topup_rp),
          },
          403,
          origin,
        );
      }
      try {
        await sbServiceJson(
          "authors?id=eq." + encodeURIComponent(session.author_id),
          {
            method: "PATCH",
            body: JSON.stringify({ avatar_border: level }),
          },
        );
      } catch (_e) {
        return json({ error: "Gagal menyimpan border avatar." }, 500, origin);
      }
      return json(
        { ok: true, avatar_border: level, vip_level: vip.vip_level },
        200,
        origin,
      );
    }

    /* ---- PATCH /api/auth/password ----
       Ganti kata sandi (hash PBKDF2 baru, disimpan lewat RPC
       change_author_password). Bila akun SUDAH punya kata sandi,
       kata sandi lama wajib benar — sesi curian saja tidak cukup
       untuk mengunci pemilik asli keluar. Akun Google-only (tanpa
       kata sandi) boleh set kata sandi baru tanpa kata sandi lama:
       ini jalan pemulihan bagi akun Google. */
    if (
      request.method === "PATCH" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "auth" && parts[2] === "password"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const banned = await requireNotBanned(session, origin);
      if (banned) return banned;
      const body = await readJsonBody(request);
      if (!body || !isValidPassword(body.new_password)) {
        return badRequest(
          origin,
          "Kata sandi baru minimal 8 karakter.",
        );
      }
      const newPassword = String(body.new_password);
      /* Kata sandi lama diverifikasi DI EDGE (bukan di SQL):
         verify_session_password memanggil verify_password di
         database, dan PBKDF2 di PL/pgSQL (~8 detik) kena batas
         waktu statement PostgREST — akun PBKDF2 selalu gagal
         ganti kata sandi (timeout jadi null/401 yang salah).
         Jalur utama: baca hash lewat service-role, verifikasi
         dengan verifyPasswordEdge (WebCrypto, ~50ms). RPC hanya
         dipakai bila service key tidak tersedia; kegagalan
         sistem -> 503, bukan 401. */
      const pwState = await authorPasswordState(session.author_id);
      if (pwState) {
        if (pwState.has_password) {
          if (!body.current_password) {
            return badRequest(origin, "Kata sandi lama wajib diisi.");
          }
          const ok = await verifyPasswordEdge(
            String(body.current_password),
            pwState.hash,
            pwState.salt,
          );
          if (!ok) {
            return json({ error: "Kata sandi lama salah." }, 401, origin);
          }
        }
      } else {
        const state = await authorAuthState(session.token_hash);
        if (!state) {
          return json(
            {
              error:
                "Ganti kata sandi sedang diperbaiki, silakan coba lagi nanti.",
            },
            503,
            origin,
          );
        }
        if (state.has_password) {
          if (!body.current_password) {
            return badRequest(origin, "Kata sandi lama wajib diisi.");
          }
          const ok = await verifySessionPassword(
            session.token_hash,
            String(body.current_password),
          );
          if (ok === null) {
            return json(
              {
                error:
                  "Ganti kata sandi sedang diperbaiki, silakan coba lagi nanti.",
              },
              503,
              origin,
            );
          }
          if (!ok) {
            return json({ error: "Kata sandi lama salah." }, 401, origin);
          }
        }
      }
      const pw = await pbkdf2Hash(newPassword);
      await storePasswordHash(
        session.author_id,
        session.token_hash,
        pw.hash,
        pw.salt,
      );
      // Hapus semua sesi lain milik penulis ini (perangkat lain
      // ikut logout); sesi yang sedang dipakai tetap jalan.
      // Best-effort: kata sandi sudah terganti.
      const cleared = await tryRpc("delete_other_sessions", {
        p_token_hash: session.token_hash,
      });
      if (cleared === null) {
        try {
          await sbJson(
            "sessions?author_id=eq." +
              encodeURIComponent(session.author_id) +
              "&token_hash=neq." + encodeURIComponent(session.token_hash),
            { method: "DELETE" },
          );
        } catch { /* abaikan */ }
      }
      return json({ ok: true }, 200, origin);
    }

    /* ---- POST /api/reads/:id ---- */
    if (
      request.method === "POST" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "reads"
    ) {
      const novelId = decodeURIComponent(parts[2]);
      await sbFetch("rpc/increment_novel_reads", {
        method: "POST",
        body: JSON.stringify({ p_novel_id: novelId }),
      });
      return json({ ok: true }, 200, origin);
    }

    /* ---- GET /api/banners ---- (publik, hanya yang aktif) */
    if (
      request.method === "GET" && parts.length === 2 && parts[0] === "api" &&
      parts[1] === "banners"
    ) {
      /* placement: 'home' (default — carousel utama beranda), 'home-2'
         (banner kedua di beranda), 'jelajahi', 'peringkat', ... atau
         'all' (semua penempatan — situs ambil sekali lalu kelompokkan). */
      const placement =
        new URL(request.url).searchParams.get("placement") || "home";
      const placeFilter = placement === "all"
        ? ""
        : "&placement=eq." + encodeURIComponent(placement);
      const rows = await sbJson(
        "site_banners?select=*&is_active=eq.true" + placeFilter +
          "&order=sort_order.asc&order=created_at.asc,id.asc",
      ) as Record<string, unknown>[];
      return json((rows || []).map(mapBanner), 200, origin);
    }

    /* ---- GET /api/settings ---- (publik: latar + teks situs dari CMS) */
    if (
      request.method === "GET" && parts.length === 2 && parts[0] === "api" &&
      parts[1] === "settings"
    ) {
      try {
        /* Baca lewat service role: site_settings sengaja TIDAK punya
           kebijakan SELECT publik (tulis hanya lewat CMS), jadi baca
           anon selalu kosong karena RLS. Isinya memang untuk tampil
           publik di situs, jadi endpoint ini yang membacakannya. */
        const rows = await sbServiceJson(
          "site_settings?select=key,value&order=key.asc",
        ) as Record<string, unknown>[];
        const settings: Record<string, unknown> = {};
        for (const r of rows || []) settings[String(r.key)] = r.value;
        return json({ settings }, 200, origin);
      } catch {
        /* Tabel belum ada (sebelum migrasi) — situs pakai default. */
        return json({ settings: {} }, 200, origin);
      }
    }

    /* ---- GET /api/events ---- (publik, hanya yang aktif) */
    if (
      request.method === "GET" && parts.length === 2 && parts[0] === "api" &&
      parts[1] === "events"
    ) {
      const rows = await sbJson(
        "site_events?select=*&is_active=eq.true&order=sort_order.asc&order=created_at.asc,id.asc",
      ) as Record<string, unknown>[];
      return json((rows || []).map(mapEvent), 200, origin);
    }

    /* ---- GET /api/admin/check ---- */
    if (
      request.method === "GET" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "admin" && parts[2] === "check"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const adminId = await adminAuthorId(session.author_id);
      return json({ is_admin: !!adminId }, 200, origin);
    }

    /* ---- GET /api/admin/authors ---- */
    if (
      request.method === "GET" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "admin" && parts[2] === "authors"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const adminId = await adminAuthorId(session.author_id);
      if (!adminId) return adminOnly(origin);
      const authors = await sbJson(
        "authors?select=id,username,display_name,bio,created_at&order=created_at.asc,id.asc",
      ) as Record<string, unknown>[];
      const novels = await sbJson(
        "novels?select=id,author_id",
      ) as Record<string, unknown>[];
      const chapters = await sbJson(
        "chapters?select=id,novel_id",
      ) as Record<string, unknown>[];
      const novelAuthor: Record<string, string> = {};
      (novels || []).forEach((n) => {
        novelAuthor[String(n.id)] = String(n.author_id || "");
      });
      const chByAuthor: Record<string, number> = {};
      (chapters || []).forEach((c) => {
        const a = novelAuthor[String(c.novel_id)] || "";
        if (a) chByAuthor[a] = (chByAuthor[a] || 0) + 1;
      });
      return json((authors || []).map((a) => {
        const aid = String(a.id);
        return {
          id: a.id,
          username: a.username,
          display_name: a.display_name,
          bio: (a.bio as string) || "",
          created_at: a.created_at,
          novels: (novels || []).filter((n) => String(n.author_id) === aid)
            .length,
          chapters: chByAuthor[aid] || 0,
        };
      }), 200, origin);
    }

    /* ---- PATCH /api/admin/authors/:id ---- */
    if (
      request.method === "PATCH" && parts.length === 4 && parts[0] === "api" &&
      parts[1] === "admin" && parts[2] === "authors"
    ) {
      const body = await readJsonBody(request);
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const adminId = await adminAuthorId(session.author_id);
      if (!adminId) return adminOnly(origin);
      const targetId = decodeURIComponent(parts[3]);
      const patch: Record<string, unknown> = {};
      if (body && body.display_name !== undefined) {
        if (!String(body.display_name).trim()) {
          return badRequest(origin, "Nama tampilan wajib diisi.");
        }
        patch.display_name = String(body.display_name).slice(0, 80);
      }
      if (body && body.bio !== undefined) {
        patch.bio = String(body.bio).slice(0, 500);
      }
      if (Object.keys(patch).length === 0) {
        return badRequest(origin, "Tidak ada perubahan yang dikirim.");
      }
      // RPC admin (cek admin DI DALAM fungsi); fallback ke PATCH
      // langsung pra-migrasi.
      const viaRpc = await tryRpc("admin_update_author", {
        p_token_hash: session.token_hash,
        p_target_id: targetId,
        p_display_name: patch.display_name !== undefined
          ? String(patch.display_name)
          : null,
        p_bio: patch.bio !== undefined ? String(patch.bio) : null,
      });
      if (viaRpc === null) {
        await sbJson("authors?id=eq." + encodeURIComponent(targetId), {
          method: "PATCH",
          body: JSON.stringify(patch),
        });
      }
      return json({ id: targetId }, 200, origin);
    }

    /* ---- DELETE /api/admin/authors/:id ----
       Hapus penulis. Novelnya TETAP ADA (novels.author_id
       ON DELETE SET NULL) — hanya akunnya yang hilang. */
    if (
      request.method === "DELETE" && parts.length === 4 && parts[0] === "api" &&
      parts[1] === "admin" && parts[2] === "authors"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const adminId = await adminAuthorId(session.author_id);
      if (!adminId) return adminOnly(origin);
      const targetId = decodeURIComponent(parts[3]);
      if (targetId === adminId) {
        return badRequest(origin, "Akun admin sendiri tidak bisa dihapus.");
      }
      // RPC admin (cek admin DI DALAM fungsi); fallback ke DELETE
      // langsung pra-migrasi.
      const viaRpc = await tryRpc("admin_delete_author", {
        p_token_hash: session.token_hash,
        p_target_id: targetId,
      });
      if (viaRpc === null) {
        await sbJson("authors?id=eq." + encodeURIComponent(targetId), {
          method: "DELETE",
        });
      }
      return json({ id: targetId }, 200, origin);
    }

    /* ---- PATCH /api/admin/novels/:id ----
       Edit novel siapa pun (admin). Validasi sama seperti
       PATCH /api/novels/:id milik pemilik. */
    if (
      request.method === "PATCH" && parts.length === 4 && parts[0] === "api" &&
      parts[1] === "admin" && parts[2] === "novels"
    ) {
      const body = await readJsonBody(request);
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const adminId = await adminAuthorId(session.author_id);
      if (!adminId) return adminOnly(origin);
      const novelId = decodeURIComponent(parts[3]);
      const rows = await sbJson(
        "novels?id=eq." + encodeURIComponent(novelId),
      ) as NovelRow[];
      if (!rows || !rows.length) {
        return json({ error: "Novel tidak ditemukan." }, 404, origin);
      }
      const patch: Record<string, unknown> = {};
      if (body && body.title !== undefined) {
        if (!String(body.title).trim()) {
          return badRequest(origin, "Judul wajib diisi.");
        }
        patch.title = String(body.title).slice(0, 120);
      }
      if (body && (body.genres !== undefined || body.genre !== undefined)) {
        const genres = parseGenres(body);
        if (!genres) {
          return badRequest(
            origin,
            "Pilih 1 sampai 10 genre (boleh menulis genre sendiri).",
          );
        }
        patch.genre = genres[0];
        patch.genres = genres;
      }
      if (body && body.novel_status !== undefined) {
        const st = String(body.novel_status);
        if (st !== "Berlanjut" && st !== "Tamat") {
          return badRequest(
            origin,
            "Status novel harus Berlanjut atau Tamat.",
          );
        }
        patch.novel_status = st;
      }
      if (body && body.synopsis !== undefined) {
        if (!String(body.synopsis).trim()) {
          return badRequest(origin, "Sinopsis wajib diisi.");
        }
        patch.synopsis = String(body.synopsis).slice(0, 1000);
      }
      if (body && body.cover_url !== undefined) {
        const coverUrl = cleanHttpUrl(body.cover_url);
        if (coverUrl === null) {
          return badRequest(origin, "URL sampul novel tidak valid.");
        }
        patch.cover_url = coverUrl || null;
      }
      if (Object.keys(patch).length === 0) {
        return badRequest(origin, "Tidak ada perubahan yang dikirim.");
      }
      await sbJson("novels?id=eq." + encodeURIComponent(novelId), {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
      return json({ id: novelId }, 200, origin);
    }

    /* ---- DELETE /api/admin/novels/:id ----
       Hapus novel siapa pun (admin). Bab dan ulasan ikut
       terhapus (ON DELETE CASCADE). */
    if (
      request.method === "DELETE" && parts.length === 4 && parts[0] === "api" &&
      parts[1] === "admin" && parts[2] === "novels"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const adminId = await adminAuthorId(session.author_id);
      if (!adminId) return adminOnly(origin);
      const novelId = decodeURIComponent(parts[3]);
      const rows = await sbJson(
        "novels?id=eq." + encodeURIComponent(novelId),
      ) as NovelRow[];
      if (!rows || !rows.length) {
        return json({ error: "Novel tidak ditemukan." }, 404, origin);
      }
      for (const t of ["comments", "bookmarks", "likes"]) {
        try {
          await sbJson(t + "?novel_id=eq." + encodeURIComponent(novelId), {
            method: "DELETE",
          });
        } catch { /* abaikan */ }
      }
      await sbJson("novels?id=eq." + encodeURIComponent(novelId), {
        method: "DELETE",
      });
      return json({ id: novelId }, 200, origin);
    }

    /* ---- POST /api/admin/chapters ----
       Tambah bab ke novel siapa pun (admin). Minimal 1.000 kata. */
    if (
      request.method === "POST" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "admin" && parts[2] === "chapters"
    ) {
      const body = await readJsonBody(request);
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const adminId = await adminAuthorId(session.author_id);
      if (!adminId) return adminOnly(origin);
      if (!body || !body.novel_id || !body.title || !body.content) {
        return badRequest(
          origin,
          "novel_id, judul, dan isi wajib diisi.",
        );
      }
      if (countWords(String(body.content)) < MIN_CHAPTER_WORDS) {
        return badRequest(origin, "Isi bab minimal 1.000 kata.");
      }
      const nRows = await sbJson(
        "novels?id=eq." + encodeURIComponent(String(body.novel_id)),
      ) as NovelRow[];
      if (!nRows || !nRows.length) {
        return json({ error: "Novel tidak ditemukan." }, 404, origin);
      }
      const existing = await sbJson(
        "chapters?select=id,chapter_number&novel_id=eq." +
          encodeURIComponent(String(body.novel_id)),
      ) as ChapterRow[];
      const num = (existing || []).reduce(
        (m, c) => Math.max(m, Number(c.chapter_number) || 0),
        0,
      ) + 1;
      const rows = await sbJson("chapters", {
        method: "POST",
        body: JSON.stringify({
          novel_id: body.novel_id,
          chapter_number: num,
          title: String(body.title).slice(0, 120),
          content: String(body.content),
          status: "approved",
        }),
      }) as NovelRow[];
      return json({ id: rows && rows[0] ? rows[0].id : null }, 201, origin);
    }

    /* ---- PATCH /api/admin/chapters/:id ---- */
    if (
      request.method === "PATCH" && parts.length === 4 && parts[0] === "api" &&
      parts[1] === "admin" && parts[2] === "chapters"
    ) {
      const body = await readJsonBody(request);
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const adminId = await adminAuthorId(session.author_id);
      if (!adminId) return adminOnly(origin);
      const chapterId = decodeURIComponent(parts[3]);
      const chRows = await sbJson(
        "chapters?id=eq." + encodeURIComponent(chapterId),
      ) as ChapterRow[];
      if (!chRows || !chRows.length) {
        return json({ error: "Bab tidak ditemukan." }, 404, origin);
      }
      const patch: Record<string, unknown> = {};
      if (body && body.title !== undefined) {
        if (!String(body.title).trim()) {
          return badRequest(origin, "Judul wajib diisi.");
        }
        patch.title = String(body.title).slice(0, 120);
      }
      if (body && body.content !== undefined) {
        if (countWords(String(body.content)) < MIN_CHAPTER_WORDS) {
          return badRequest(origin, "Isi bab minimal 1.000 kata.");
        }
        patch.content = String(body.content);
      }
      if (Object.keys(patch).length === 0) {
        return badRequest(origin, "Tidak ada perubahan yang dikirim.");
      }
      await sbJson("chapters?id=eq." + encodeURIComponent(chapterId), {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
      return json({ id: chapterId }, 200, origin);
    }

    /* ---- DELETE /api/admin/chapters/:id ---- */
    if (
      request.method === "DELETE" && parts.length === 4 && parts[0] === "api" &&
      parts[1] === "admin" && parts[2] === "chapters"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const adminId = await adminAuthorId(session.author_id);
      if (!adminId) return adminOnly(origin);
      const chapterId = decodeURIComponent(parts[3]);
      const chRows = await sbJson(
        "chapters?id=eq." + encodeURIComponent(chapterId),
      ) as ChapterRow[];
      if (!chRows || !chRows.length) {
        return json({ error: "Bab tidak ditemukan." }, 404, origin);
      }
      await sbJson("chapters?id=eq." + encodeURIComponent(chapterId), {
        method: "DELETE",
      });
      return json({ id: chapterId }, 200, origin);
    }

    /* ---- GET /api/admin/banners ---- (admin, semua) */
    if (
      request.method === "GET" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "admin" && parts[2] === "banners"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const adminId = await adminAuthorId(session.author_id);
      if (!adminId) return adminOnly(origin);
      const rows = await sbJson(
        "site_banners?select=*&order=sort_order.asc&order=created_at.asc,id.asc",
      ) as Record<string, unknown>[];
      return json((rows || []).map(mapBanner), 200, origin);
    }

    /* ---- POST /api/admin/banners ---- */
    if (
      request.method === "POST" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "admin" && parts[2] === "banners"
    ) {
      const body = await readJsonBody(request);
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const adminId = await adminAuthorId(session.author_id);
      if (!adminId) return adminOnly(origin);
      if (!body || !body.title || !body.image_url) {
        return badRequest(origin, "Judul dan gambar banner wajib diisi.");
      }
      const imageUrl = cleanHttpUrl(body.image_url);
      if (imageUrl === null || !imageUrl) {
        return badRequest(origin, "URL gambar banner tidak valid.");
      }
      const targets = ["beranda", "jelajahi", "peringkat", "event", "tulis", "perpustakaan", "akun"];
      const row = {
        badge: String(body.badge || "").slice(0, 80),
        title: String(body.title).slice(0, 120),
        subtitle: String(body.subtitle || "").slice(0, 500),
        image_url: imageUrl,
        btn1_text: String(body.btn1_text || "").slice(0, 40),
        btn1_target: targets.includes(String(body.btn1_target || ""))
          ? String(body.btn1_target)
          : "tulis",
        btn2_text: String(body.btn2_text || "").slice(0, 40),
        btn2_target: targets.includes(String(body.btn2_target || ""))
          ? String(body.btn2_target)
          : "event",
        sort_order: Number(body.sort_order) || 0,
        is_active: body.is_active !== false,
      };
      // RPC admin (cek admin DI DALAM fungsi); fallback ke POST
      // langsung pra-migrasi.
      const viaRpc = await tryRpc("admin_save_banner", {
        p_token_hash: session.token_hash,
        p_id: null,
        ...row,
      });
      if (viaRpc !== null) {
        const id = typeof viaRpc === "string"
          ? viaRpc
          : (Array.isArray(viaRpc) && (viaRpc[0] as Record<string, unknown>)?.id
            ? String((viaRpc[0] as Record<string, unknown>).id)
            : null);
        return json({ id }, 201, origin);
      }
      const rows = await sbJson("site_banners", {
        method: "POST",
        body: JSON.stringify(row),
      }) as Record<string, unknown>[];
      return json({ id: rows && rows[0] ? rows[0].id : null }, 201, origin);
    }

    /* ---- PATCH /api/admin/banners/:id ---- */
    if (
      request.method === "PATCH" && parts.length === 4 && parts[0] === "api" &&
      parts[1] === "admin" && parts[2] === "banners"
    ) {
      const body = await readJsonBody(request);
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const adminId = await adminAuthorId(session.author_id);
      if (!adminId) return adminOnly(origin);
      const bannerId = decodeURIComponent(parts[3]);
      const targets = ["beranda", "jelajahi", "peringkat", "event", "tulis", "perpustakaan", "akun"];
      const patch: Record<string, unknown> = {};
      if (body && body.badge !== undefined) patch.badge = String(body.badge).slice(0, 80);
      if (body && body.title !== undefined) {
        if (!String(body.title).trim()) return badRequest(origin, "Judul wajib diisi.");
        patch.title = String(body.title).slice(0, 120);
      }
      if (body && body.subtitle !== undefined) patch.subtitle = String(body.subtitle).slice(0, 500);
      if (body && body.image_url !== undefined) {
        if (!String(body.image_url).trim()) return badRequest(origin, "Gambar banner wajib diisi.");
        const imageUrl = cleanHttpUrl(body.image_url);
        if (imageUrl === null || !imageUrl) {
          return badRequest(origin, "URL gambar banner tidak valid.");
        }
        patch.image_url = imageUrl;
      }
      if (body && body.btn1_text !== undefined) patch.btn1_text = String(body.btn1_text).slice(0, 40);
      if (body && body.btn1_target !== undefined && targets.includes(String(body.btn1_target))) patch.btn1_target = String(body.btn1_target);
      if (body && body.btn2_text !== undefined) patch.btn2_text = String(body.btn2_text).slice(0, 40);
      if (body && body.btn2_target !== undefined && targets.includes(String(body.btn2_target))) patch.btn2_target = String(body.btn2_target);
      if (body && body.sort_order !== undefined) patch.sort_order = Number(body.sort_order) || 0;
      if (body && body.is_active !== undefined) patch.is_active = body.is_active === true;
      if (Object.keys(patch).length === 0) {
        return badRequest(origin, "Tidak ada perubahan yang dikirim.");
      }
      // RPC admin butuh field lengkap: gabungkan patch ke baris
      // saat ini, lalu simpan lewat admin_save_banner. Fallback
      // ke PATCH langsung pra-migrasi.
      const cur = await sbJson(
        "site_banners?select=*&id=eq." + encodeURIComponent(bannerId),
      ) as Record<string, unknown>[];
      const viaRpc = await tryRpc("admin_save_banner", {
        p_token_hash: session.token_hash,
        p_id: bannerId,
        badge: patch.badge !== undefined
          ? patch.badge
          : ((cur && cur[0] && cur[0].badge) || ""),
        title: patch.title !== undefined
          ? patch.title
          : ((cur && cur[0] && cur[0].title) || ""),
        subtitle: patch.subtitle !== undefined
          ? patch.subtitle
          : ((cur && cur[0] && cur[0].subtitle) || ""),
        image_url: patch.image_url !== undefined
          ? patch.image_url
          : ((cur && cur[0] && cur[0].image_url) || ""),
        btn1_text: patch.btn1_text !== undefined
          ? patch.btn1_text
          : ((cur && cur[0] && cur[0].btn1_text) || ""),
        btn1_target: patch.btn1_target !== undefined
          ? patch.btn1_target
          : ((cur && cur[0] && cur[0].btn1_target) || "tulis"),
        btn2_text: patch.btn2_text !== undefined
          ? patch.btn2_text
          : ((cur && cur[0] && cur[0].btn2_text) || ""),
        btn2_target: patch.btn2_target !== undefined
          ? patch.btn2_target
          : ((cur && cur[0] && cur[0].btn2_target) || "event"),
        sort_order: patch.sort_order !== undefined
          ? patch.sort_order
          : ((cur && cur[0] && cur[0].sort_order) || 0),
        is_active: patch.is_active !== undefined
          ? patch.is_active
          : ((cur && cur[0] && cur[0].is_active) !== false),
      });
      if (viaRpc === null) {
        await sbJson("site_banners?id=eq." + encodeURIComponent(bannerId), {
          method: "PATCH",
          body: JSON.stringify(patch),
        });
      }
      return json({ id: bannerId }, 200, origin);
    }

    /* ---- DELETE /api/admin/banners/:id ---- */
    if (
      request.method === "DELETE" && parts.length === 4 && parts[0] === "api" &&
      parts[1] === "admin" && parts[2] === "banners"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const adminId = await adminAuthorId(session.author_id);
      if (!adminId) return adminOnly(origin);
      const bannerId = decodeURIComponent(parts[3]);
      const viaRpc = await tryRpc("admin_delete_banner", {
        p_token_hash: session.token_hash,
        p_id: bannerId,
      });
      if (viaRpc === null) {
        await sbJson("site_banners?id=eq." + encodeURIComponent(bannerId), {
          method: "DELETE",
        });
      }
      return json({ id: bannerId }, 200, origin);
    }

    /* ---- GET /api/admin/events ---- (admin, semua) */
    if (
      request.method === "GET" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "admin" && parts[2] === "events"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const adminId = await adminAuthorId(session.author_id);
      if (!adminId) return adminOnly(origin);
      const rows = await sbJson(
        "site_events?select=*&order=sort_order.asc&order=created_at.asc,id.asc",
      ) as Record<string, unknown>[];
      return json((rows || []).map(mapEvent), 200, origin);
    }

    /* ---- POST /api/admin/events ---- */
    if (
      request.method === "POST" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "admin" && parts[2] === "events"
    ) {
      const body = await readJsonBody(request);
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const adminId = await adminAuthorId(session.author_id);
      if (!adminId) return adminOnly(origin);
      if (!body || !String(body.title || "").trim()) {
        return badRequest(origin, "Judul event wajib diisi.");
      }
      const row = {
        title: String(body.title).slice(0, 120),
        body: String(body.body || "").slice(0, 5000),
        sort_order: Number(body.sort_order) || 0,
        is_active: body.is_active !== false,
      };
      // RPC admin (cek admin DI DALAM fungsi); fallback ke POST
      // langsung pra-migrasi.
      const viaRpc = await tryRpc("admin_save_event", {
        p_token_hash: session.token_hash,
        p_id: null,
        ...row,
      });
      if (viaRpc !== null) {
        const id = typeof viaRpc === "string"
          ? viaRpc
          : (Array.isArray(viaRpc) && (viaRpc[0] as Record<string, unknown>)?.id
            ? String((viaRpc[0] as Record<string, unknown>).id)
            : null);
        return json({ id }, 201, origin);
      }
      const rows = await sbJson("site_events", {
        method: "POST",
        body: JSON.stringify(row),
      }) as Record<string, unknown>[];
      return json({ id: rows && rows[0] ? rows[0].id : null }, 201, origin);
    }

    /* ---- PATCH /api/admin/events/:id ---- */
    if (
      request.method === "PATCH" && parts.length === 4 && parts[0] === "api" &&
      parts[1] === "admin" && parts[2] === "events"
    ) {
      const body = await readJsonBody(request);
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const adminId = await adminAuthorId(session.author_id);
      if (!adminId) return adminOnly(origin);
      const eventId = decodeURIComponent(parts[3]);
      const patch: Record<string, unknown> = {};
      if (body && body.title !== undefined) {
        if (!String(body.title).trim()) return badRequest(origin, "Judul wajib diisi.");
        patch.title = String(body.title).slice(0, 120);
      }
      if (body && body.body !== undefined) patch.body = String(body.body).slice(0, 5000);
      if (body && body.sort_order !== undefined) patch.sort_order = Number(body.sort_order) || 0;
      if (body && body.is_active !== undefined) patch.is_active = body.is_active === true;
      if (Object.keys(patch).length === 0) {
        return badRequest(origin, "Tidak ada perubahan yang dikirim.");
      }
      // RPC admin butuh field lengkap: gabungkan patch ke baris
      // saat ini, lalu simpan lewat admin_save_event. Fallback
      // ke PATCH langsung pra-migrasi.
      const cur = await sbJson(
        "site_events?select=*&id=eq." + encodeURIComponent(eventId),
      ) as Record<string, unknown>[];
      const viaRpc = await tryRpc("admin_save_event", {
        p_token_hash: session.token_hash,
        p_id: eventId,
        title: patch.title !== undefined
          ? patch.title
          : ((cur && cur[0] && cur[0].title) || ""),
        body: patch.body !== undefined
          ? patch.body
          : ((cur && cur[0] && cur[0].body) || ""),
        sort_order: patch.sort_order !== undefined
          ? patch.sort_order
          : ((cur && cur[0] && cur[0].sort_order) || 0),
        is_active: patch.is_active !== undefined
          ? patch.is_active
          : ((cur && cur[0] && cur[0].is_active) !== false),
      });
      if (viaRpc === null) {
        await sbJson("site_events?id=eq." + encodeURIComponent(eventId), {
          method: "PATCH",
          body: JSON.stringify(patch),
        });
      }
      return json({ id: eventId }, 200, origin);
    }

    /* ---- DELETE /api/admin/events/:id ---- */
    if (
      request.method === "DELETE" && parts.length === 4 && parts[0] === "api" &&
      parts[1] === "admin" && parts[2] === "events"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const adminId = await adminAuthorId(session.author_id);
      if (!adminId) return adminOnly(origin);
      const eventId = decodeURIComponent(parts[3]);
      const viaRpc = await tryRpc("admin_delete_event", {
        p_token_hash: session.token_hash,
        p_id: eventId,
      });
      if (viaRpc === null) {
        await sbJson("site_events?id=eq." + encodeURIComponent(eventId), {
          method: "DELETE",
        });
      }
      return json({ id: eventId }, 200, origin);
    }

    return json({ error: "Endpoint tidak ditemukan." }, 404, origin);
  } catch (e) {
    console.error("api error:", e);
    return json(
      { error: "Gagal memproses permintaan. Coba lagi sebentar lagi." },
      500,
      origin,
    );
  }
}

Deno.serve(handler);
