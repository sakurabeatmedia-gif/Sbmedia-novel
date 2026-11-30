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
     GET  /api/novels                 daftar novel (approved)
     GET  /api/novels/:id             detail novel + bab + ulasan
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
     PATCH /api/auth/profile          ubah nama tampilan & bio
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
       Yang disimpan: salt acak per pengguna + hash
       SHA-256(salt + password) di tabel `authors`.
     - Token sesi ("sess_" + 24 byte acak) dibuat saat
       register/login dan disimpan di tabel `sessions`
       sebagai HASH SHA-256 (token mentah TIDAK PERNAH
       disimpan). Setiap request tulis WAJIB membawa header
       Authorization: Bearer <token>; function memverifikasi
       token ke tabel sessions dan mengambil author_id dari
       sesi — author_id kiriman klien diabaikan. Sesi berlaku
       30 hari dan last_used_at-nya diperbarui tiap dipakai.
       Logout menghapus baris sesi. Ganti kata sandi akan
       menghapus semua sesi lain milik penulis itu.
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
): Promise<{ rows: Record<string, unknown>[]; total: number | null }> {
  const sep = path.includes("?") ? "&" : "?";
  const res = await sbFetch(
    path + sep + "limit=1000&offset=" + offset,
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
  return typeof p === "string" && p.length >= 6;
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
   dan memakai author_id dari sesi, bukan dari kiriman klien. */
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

type Session = { author_id: string; token_hash: string };

async function createSession(authorId: string): Promise<string> {
  const token = "sess_" + randomHex(24);
  const tokenHash = await sha256Hex(token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
  await sbJson("sessions", {
    method: "POST",
    body: JSON.stringify({
      token_hash: tokenHash,
      author_id: authorId,
      expires_at: expiresAt,
    }),
  });
  return token;
}

/* Verifikasi header Authorization: Bearer <token>.
   Kembalikan sesi (author_id + token_hash) bila token ada di
   tabel sessions dan belum kedaluwarsa; null bila tidak.
   Sesi yang valid diperbarui last_used_at-nya (best-effort);
   sesi kedaluwarsa dihapus secara oportunistik (best-effort). */
async function requireAuth(request: Request): Promise<Session | null> {
  const header = request.headers.get("Authorization") || "";
  const m = /^Bearer\s+(sess_[0-9a-f]+)$/.exec(header.trim());
  if (!m) return null;
  const token = m[1];
  const tokenHash = await sha256Hex(token);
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
    // Sesi kedaluwarsa: hapus oportunistik, abaikan bila gagal.
    try {
      await sbJson(
        "sessions?token_hash=eq." + encodeURIComponent(tokenHash),
        { method: "DELETE" },
      );
    } catch { /* abaikan */ }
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
  // "verified_email". Bila salah satunya ada, wajib "true".
  const verified = info.email_verified !== undefined
    ? info.email_verified
    : info.verified_email;
  if (verified !== undefined && String(verified) !== "true") return null;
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

/* Username yang boleh masuk CMS (pisah koma). Bisa diubah lewat
   secret ADMIN_USERNAMES; bila tidak di-set, hanya fikri
   (akun pemilik; BUKAN akun penulis seperti karina_imuet). */
const ADMIN_USERNAMES = (Deno.env.get("ADMIN_USERNAMES") || "fikri")
  .split(",").map((x) => x.trim().toLowerCase()).filter(Boolean);

/* Periksa apakah author_id (yang SUDAH berasal dari sesi yang
   terverifikasi) adalah admin CMS. Kembalikan author_id bila
   admin, null bila bukan (pemanggil mengirim 403 sendiri). */
async function adminAuthorId(authorId: string): Promise<string | null> {
  if (!authorId) return null;
  const rows = await sbJson(
    "authors?select=id,username&id=eq." + encodeURIComponent(authorId),
  ) as Record<string, unknown>[];
  const u = rows && rows[0]
    ? String(rows[0].username || "").toLowerCase()
    : "";
  return u && ADMIN_USERNAMES.includes(u) ? authorId : null;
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
  };
}

function mapNovelDetail(n: NovelRow): Record<string, unknown> {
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
    chapters: ((n.chapters as ChapterRow[]) || [])
      .sort((a, b) => (a.chapter_number as number) - (b.chapter_number as number))
      .map((c) => ({
        id: c.id,
        n: c.chapter_number,
        title: c.title,
        content: (c.content as string) || "",
      })),
    reviews: ((n.reviews as ReviewRow[]) || []).map((r) => ({
      name: r.reviewer_name,
      rating: r.rating,
      comment: r.comment,
      date: ((r.created_at as string) || "").slice(0, 10),
    })),
  };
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
      const novels = await sbAllRows(
        "novels?select=*&status=eq.approved&order=created_at.desc",
      ) as NovelRow[];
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
      return json(novels.map((n) => {
        const id = String(n.id);
        return mapNovelList(n, chCount[id] || 0, revCount[id] || 0, revAvg[id] || 0);
      }), 200, origin);
    }

    /* ---- GET /api/novels/:id ---- */
    if (
      request.method === "GET" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "novels"
    ) {
      const id = decodeURIComponent(parts[2]);
      const rows = await sbJson(
        "novels?select=*,chapters(id,chapter_number,title,content),reviews(id,reviewer_name,rating,comment,created_at)&id=eq." +
          encodeURIComponent(id) + "&status=eq.approved",
      ) as NovelRow[];
      if (!rows || !rows.length) {
        return json({ error: "Novel tidak ditemukan." }, 404, origin);
      }
      return json(mapNovelDetail(rows[0]), 200, origin);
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
      const chapters = await sbJson(
        "chapters?select=id,chapter_number,title,content&novel_id=eq." +
          encodeURIComponent(novelId) + "&status=eq.approved&order=chapter_number.asc",
      ) as ChapterRow[];
      return json(
        chapters.map((c) => ({
          id: c.id,
          n: c.chapter_number,
          title: c.title,
          content: (c.content as string) || "",
        })),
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
        if (countWords(cText) < MIN_CHAPTER_WORDS) {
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
      const rows = await sbJson("novels", {
        method: "POST",
        body: JSON.stringify({
          title: String(body.title).slice(0, 120),
          author_name: authorName,
          author_id: session.author_id,
          genre: genres[0],
          genres,
          synopsis: String(body.synopsis).slice(0, 1000),
          cover_url: body.cover_url
            ? String(body.cover_url).slice(0, 500)
            : null,
          status: "approved",
          novel_status: body.novel_status === "Tamat" ? "Tamat" : "Berlanjut",
          cover_hue: Math.floor(Math.random() * 360),
        }),
      }) as NovelRow[];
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
      const novelId = decodeURIComponent(parts[2]);
      const body = await readJsonBody(request);
      if (!body) {
        return badRequest(origin, "Body tidak valid.");
      }
      const rows = await sbJson(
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
        patch.cover_url = body.cover_url
          ? String(body.cover_url).slice(0, 500)
          : null;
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
      const novelId = decodeURIComponent(parts[2]);
      const rows = await sbJson(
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
      return json({ id: rows && rows[0] ? rows[0].id : null }, 201, origin);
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
      const chapterId = decodeURIComponent(parts[2]);
      const body = await readJsonBody(request);
      if (!body) {
        return badRequest(origin, "Body tidak valid.");
      }
      const chRows = await sbJson(
        "chapters?id=eq." + encodeURIComponent(chapterId),
      ) as ChapterRow[];
      const ch = chRows && chRows[0] ? chRows[0] : null;
      if (!ch) {
        return json({ error: "Bab tidak ditemukan." }, 404, origin);
      }
      const nRows = await sbJson(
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
      const chapterId = decodeURIComponent(parts[2]);
      const chRows = await sbJson(
        "chapters?id=eq." + encodeURIComponent(chapterId),
      ) as ChapterRow[];
      const ch = chRows && chRows[0] ? chRows[0] : null;
      if (!ch) {
        return json({ error: "Bab tidak ditemukan." }, 404, origin);
      }
      const nRows = await sbJson(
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
       hanya image/jpeg, image/png, image/webp; maksimal 2 MB.
       Nama file unik: covers/<uuid>.<ext>. Kunci Supabase
       dipakai dari env secrets (anon key + RLS); TIDAK PERNAH
       service role. Mengembalikan { "url": "<public URL>" }. */
    if (
      request.method === "POST" && parts.length === 2 && parts[0] === "api" &&
      parts[1] === "upload-cover"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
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
      if (f.size > 2 * 1024 * 1024) {
        return badRequest(origin, "Ukuran sampul maksimal 2 MB.");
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

    /* ---- POST /api/reviews ---- */
    if (
      request.method === "POST" && parts.length === 2 && parts[0] === "api" &&
      parts[1] === "reviews"
    ) {
      const body = await readJsonBody(request);
      if (!body || !body.novel_id || !body.reviewer_name || !body.comment) {
        return badRequest(origin, "Nama, ulasan, dan novel wajib diisi.");
      }
      const rating = parseInt(String(body.rating), 10);
      if (!(rating >= 1 && rating <= 5)) {
        return badRequest(origin, "Rating harus 1 sampai 5.");
      }
      const rows = await sbJson("reviews", {
        method: "POST",
        body: JSON.stringify({
          novel_id: body.novel_id,
          reviewer_name: String(body.reviewer_name).slice(0, 60),
          rating,
          comment: String(body.comment).slice(0, 1000),
          status: "approved",
        }),
      }) as NovelRow[];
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
        return badRequest(origin, "Kata sandi minimal 6 karakter.");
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
      const salt = randomHex(16);
      const passwordHash = await sha256Hex(salt + String(body.password));
      const rows = await sbJson("authors", {
        method: "POST",
        body: JSON.stringify({
          username,
          display_name: String(body.display_name).trim().slice(0, 80),
          password_hash: passwordHash,
          salt,
        }),
      }) as NovelRow[];
      const author = rows && rows[0];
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
          token,
        },
        201,
        origin,
      );
    }

    /* ---- POST /api/auth/login ---- */
    if (
      request.method === "POST" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "auth" && parts[2] === "login"
    ) {
      const body = await readJsonBody(request);
      if (!body || !body.username || !body.password) {
        return badRequest(origin, "Username dan kata sandi wajib diisi.");
      }
      const username = String(body.username).toLowerCase();
      const rows = await sbJson(
        "authors?select=id,username,display_name,bio,avatar_url,banner_url,password_hash,salt&username=eq." +
          encodeURIComponent(username),
      ) as NovelRow[];
      if (!rows || !rows.length) {
        return json({ error: "Username atau kata sandi salah." }, 401, origin);
      }
      const author = rows[0];
      const hash = await sha256Hex(
        String(author.salt) + String(body.password),
      );
      if (!safeEqual(hash, author.password_hash)) {
        return json({ error: "Username atau kata sandi salah." }, 401, origin);
      }
      /* Token sesi server-side: dibuat + disimpan (sebagai
         hash) di tabel sessions; frontend menyimpannya di
         localStorage dan mengirimnya sebagai Bearer token. */
      const token = await createSession(String(author.id));
      return json(
        {
          username: author.username,
          display_name: author.display_name,
          bio: (author.bio as string) || "",
          avatar_url: (author.avatar_url as string) || "",
          banner_url: (author.banner_url as string) || "",
          author_id: author.id,
          token,
        },
        200,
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
            // Tautkan akun lama ke Google via RPC security definer
            // (tabel authors tidak punya policy UPDATE untuk anon,
            // jadi PATCH langsung ditolak RLS). Best-effort: kalau
            // RPC belum ada, login tetap jalan dan penautan dicoba
            // lagi di login berikut.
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
        for (let attempt = 0; attempt < 2 && !rows; attempt++) {
          const tryUsername = attempt === 0
            ? username
            : username + randomHex(4);
          try {
            rows = await sbJson("authors", {
              method: "POST",
              body: JSON.stringify({
                username: tryUsername,
                display_name: displayName,
                password_hash: null,
                salt: null,
                google_id: profile.sub,
                email,
                avatar_url: profile.picture
                  ? profile.picture.slice(0, 500)
                  : null,
              }),
            }) as NovelRow[];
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
      const token = await createSession(String(author.id));
      return json(
        {
          username: author.username,
          display_name: author.display_name,
          bio: (author.bio as string) || "",
          avatar_url: (author.avatar_url as string) || "",
          banner_url: (author.banner_url as string) || "",
          author_id: author.id,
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
      await sbJson(
        "sessions?token_hash=eq." + encodeURIComponent(session.token_hash),
        { method: "DELETE" },
      );
      return json({ ok: true }, 200, origin);
    }

    /* ---- GET /api/novels/:id/comments ---- */
    if (
      request.method === "GET" && parts.length === 4 && parts[0] === "api" &&
      parts[1] === "novels" && parts[3] === "comments"
    ) {
      const novelId = decodeURIComponent(parts[2]);
      const rows = await sbJson(
        "comments?select=id,author_name,content,created_at&novel_id=eq." +
          encodeURIComponent(novelId) +
          "&status=eq.approved&order=created_at.asc",
      ) as Record<string, unknown>[];
      return json(
        (rows || []).map((r) => ({
          id: r.id,
          name: r.author_name,
          content: r.content,
          date: ((r.created_at as string) || "").slice(0, 10),
        })),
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
      const authors = await sbJson(
        "authors?select=display_name&id=eq." +
          encodeURIComponent(session.author_id),
      ) as Record<string, unknown>[];
      const name = authors && authors[0]
        ? String(authors[0].display_name)
        : "Anonim";
      const rows = await sbJson("comments", {
        method: "POST",
        body: JSON.stringify({
          novel_id: body.novel_id,
          author_id: session.author_id,
          author_name: name.slice(0, 80),
          content: String(body.content).slice(0, 1000),
          status: "approved",
        }),
      }) as Record<string, unknown>[];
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
      const body = await readJsonBody(request);
      if (!body) {
        return badRequest(origin, "Body tidak valid.");
      }
      const rows = await sbJson(
        "authors?select=display_name,bio,avatar_url,banner_url&id=eq." +
          encodeURIComponent(session.author_id),
      ) as Record<string, unknown>[];
      if (!rows || !rows.length) {
        return json({ error: "Akun tidak ditemukan." }, 404, origin);
      }
      const cur = rows[0];
      const displayName = body.display_name !== undefined
        ? String(body.display_name).trim().slice(0, 80)
        : String(cur.display_name);
      const bio = body.bio !== undefined
        ? String(body.bio).slice(0, 500)
        : ((cur.bio as string) || "");
      const cleanUrl = (v: unknown): string | null => {
        if (v === undefined || v === null || v === "") return "";
        if (typeof v !== "string") return null;
        const u = v.trim().slice(0, 500);
        return /^https?:\/\//.test(u) ? u : null;
      };
      const avatarUrl = body.avatar_url !== undefined
        ? cleanUrl(body.avatar_url)
        : ((cur.avatar_url as string) || "");
      const bannerUrl = body.banner_url !== undefined
        ? cleanUrl(body.banner_url)
        : ((cur.banner_url as string) || "");
      if (avatarUrl === null || bannerUrl === null) {
        return badRequest(origin, "URL gambar profil / sampul tidak valid.");
      }
      if (!displayName) {
        return badRequest(origin, "Nama tampilan wajib diisi.");
      }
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
      return json({ ok: true, display_name: displayName, bio, avatar_url: avatarUrl, banner_url: bannerUrl }, 200, origin);
    }

    /* ---- PATCH /api/auth/password ----
       Ganti kata sandi. Hash dihitung di sini, disimpan lewat
       fungsi security-definer change_author_password. */
    if (
      request.method === "PATCH" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "auth" && parts[2] === "password"
    ) {
      const session = await requireAuth(request);
      if (!session) return unauthorized(origin);
      const body = await readJsonBody(request);
      if (!body || !isValidPassword(body.new_password)) {
        return badRequest(
          origin,
          "Kata sandi baru minimal 6 karakter.",
        );
      }
      const salt = randomHex(16);
      const hash = await sha256Hex(salt + String(body.new_password));
      const res = await sbFetch("rpc/change_author_password", {
        method: "POST",
        body: JSON.stringify({
          p_author_id: session.author_id,
          p_password_hash: hash,
          p_salt: salt,
        }),
      });
      if (!res.ok) {
        return json(
          { error: "Gagal mengganti kata sandi." },
          500,
          origin,
        );
      }
      // Hapus semua sesi lain milik penulis ini (perangkat lain
      // ikut logout); sesi yang sedang dipakai tetap jalan.
      // Best-effort: kata sandi sudah terganti.
      try {
        await sbJson(
          "sessions?author_id=eq." + encodeURIComponent(session.author_id) +
            "&token_hash=neq." + encodeURIComponent(session.token_hash),
          { method: "DELETE" },
        );
      } catch { /* abaikan */ }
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
      const rows = await sbJson(
        "site_banners?select=*&is_active=eq.true&order=sort_order.asc&order=created_at.asc",
      ) as Record<string, unknown>[];
      return json((rows || []).map(mapBanner), 200, origin);
    }

    /* ---- GET /api/events ---- (publik, hanya yang aktif) */
    if (
      request.method === "GET" && parts.length === 2 && parts[0] === "api" &&
      parts[1] === "events"
    ) {
      const rows = await sbJson(
        "site_events?select=*&is_active=eq.true&order=sort_order.asc&order=created_at.asc",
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
        "authors?select=id,username,display_name,bio,created_at&order=created_at.asc",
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
      await sbJson("authors?id=eq." + encodeURIComponent(targetId), {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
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
      await sbJson("authors?id=eq." + encodeURIComponent(targetId), {
        method: "DELETE",
      });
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
        patch.cover_url = body.cover_url
          ? String(body.cover_url).slice(0, 500)
          : null;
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
        "site_banners?select=*&order=sort_order.asc&order=created_at.asc",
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
      const targets = ["beranda", "jelajahi", "peringkat", "event", "tulis", "perpustakaan", "akun"];
      const row = {
        badge: String(body.badge || "").slice(0, 80),
        title: String(body.title).slice(0, 120),
        subtitle: String(body.subtitle || "").slice(0, 500),
        image_url: String(body.image_url).slice(0, 500),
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
        patch.image_url = String(body.image_url).slice(0, 500);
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
      await sbJson("site_banners?id=eq." + encodeURIComponent(bannerId), {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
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
      await sbJson("site_banners?id=eq." + encodeURIComponent(bannerId), {
        method: "DELETE",
      });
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
        "site_events?select=*&order=sort_order.asc&order=created_at.asc",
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
      await sbJson("site_events?id=eq." + encodeURIComponent(eventId), {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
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
      await sbJson("site_events?id=eq." + encodeURIComponent(eventId), {
        method: "DELETE",
      });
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
