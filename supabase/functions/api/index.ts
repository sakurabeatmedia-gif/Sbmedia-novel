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
     GET  /api/chapters?novel_id=...  isi bab sebuah novel
     POST /api/novels                 kirim novel baru (langsung tayang)
     POST /api/chapters               kirim bab baru (langsung tayang, min. 1500 kata)
     PATCH /api/novels/:id             edit novel yang sudah terbit (hanya pemilik)
     PATCH /api/chapters/:id           edit bab yang sudah terbit (hanya pemilik, min. 1500 kata)
     POST /api/reviews                kirim ulasan baru
     POST /api/upload-cover           unggah sampul novel (multipart)
     POST /api/auth/register          daftar akun penulis
     POST /api/auth/login             masuk akun penulis
     POST /api/reads/:id              tambah hitungan baca

   Auth di sini adalah AUTH SEDERHANA UNTUK MVP, bukan auth
   kelas produksi seperti Supabase Auth:
     - Kata sandi TIDAK PERNAH disimpan dalam bentuk asli.
       Yang disimpan: salt acak per pengguna + hash
       SHA-256(salt + password) di tabel `authors`.
     - Token sesi yang dikembalikan login HANYA string acak
       (BUKAN JWT dan BUKAN token aman produksi). Token ini
       tidak diverifikasi server saat mengirim naskah — function
       mempercayai author_name/author_id yang dikirim klien.
       Jangan pakai pola ini untuk data sensitif atau
       pembayaran. Untuk kebutuhan produksi, ganti dengan
       Supabase Auth atau JWT yang ditandatangani server.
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

function corsHeaders(origin: string): Record<string, string> {
  const allowed = ALLOWED_ORIGINS.includes(origin) ? origin : "";
  return {
    "Access-Control-Allow-Origin": allowed,
    "Access-Control-Allow-Methods": "GET, POST, PATCH, OPTIONS",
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

/* ---------- Validasi ---------- */
const MIN_CHAPTER_WORDS = 1500;
const CHAPTER_TYPES = ["Bab", "Prolog", "Epilog", "Interlude"];

/* Genre: 1-4 genre per novel. Boleh dari daftar baku, boleh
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
  if (list.length < 1 || list.length > 4) return null;
  if (list.some((g) => g.length > 30)) return null;
  return list;
}
function countWords(s: unknown): number {
  return String(s || '').trim().split(/\s+/).filter(Boolean).length;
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

async function readJsonBody(request: Request): Promise<Record<string, unknown> | null> {
  try {
    return await request.json() as Record<string, unknown>;
  } catch (_e) {
    return null;
  }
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

type NovelRow = Record<string, unknown>;
type ChapterRow = Record<string, unknown>;
type ReviewRow = Record<string, unknown>;

function mapNovelList(n: NovelRow): Record<string, unknown> {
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
      .map((c) => ({ id: c.id, n: c.chapter_number, type: (c.chapter_type as string) || "Bab", title: c.title, content: "" })),
    reviews: ((n.reviews as ReviewRow[]) || []).map((r) => ({
      name: r.reviewer_name,
      rating: r.rating,
      comment: r.comment,
      date: ((r.created_at as string) || "").slice(0, 10),
    })),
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
        type: (c.chapter_type as string) || "Bab",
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
      const novels = await sbJson(
        "novels?select=*,chapters(id,chapter_number,chapter_type,title),reviews(id,reviewer_name,rating,comment,created_at)&status=eq.approved&order=created_at.desc",
      ) as NovelRow[];
      return json(novels.map(mapNovelList), 200, origin);
    }

    /* ---- GET /api/novels/:id ---- */
    if (
      request.method === "GET" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "novels"
    ) {
      const id = decodeURIComponent(parts[2]);
      const rows = await sbJson(
        "novels?select=*,chapters(id,chapter_number,chapter_type,title,content),reviews(id,reviewer_name,rating,comment,created_at)&id=eq." +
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
        "chapters?select=id,chapter_number,chapter_type,title,content&novel_id=eq." +
          encodeURIComponent(novelId) + "&status=eq.approved&order=chapter_number.asc",
      ) as ChapterRow[];
      return json(
        chapters.map((c) => ({
          id: c.id,
          n: c.chapter_number,
          type: (c.chapter_type as string) || "Bab",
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
      const body = await readJsonBody(request);
      if (!body || !body.title || !body.author_name || !body.synopsis) {
        return badRequest(
          origin,
          "Judul, nama penulis, dan sinopsis wajib diisi.",
        );
      }
      const genres = parseGenres(body);
      if (!genres) {
        return badRequest(
          origin,
          "Pilih 1 sampai 4 genre (boleh menulis genre sendiri).",
        );
      }
      if (!body.author_id) {
        return badRequest(
          origin,
          "Sesi tidak valid. Keluar lalu masuk lagi, kemudian kirim ulang.",
        );
      }
      const rows = await sbJson("novels", {
        method: "POST",
        body: JSON.stringify({
          title: String(body.title).slice(0, 120),
          author_name: String(body.author_name).slice(0, 80),
          author_id: body.author_id || null,
          genre: genres[0],
          genres,
          synopsis: String(body.synopsis).slice(0, 1000),
          cover_url: body.cover_url
            ? String(body.cover_url).slice(0, 500)
            : null,
          status: "approved",
          novel_status: "Berlanjut",
          cover_hue: Math.floor(Math.random() * 360),
        }),
      }) as NovelRow[];
      return json({ id: rows && rows[0] ? rows[0].id : null }, 201, origin);
    }

    /* ---- PATCH /api/novels/:id ----
       Edit naskah yang sudah terbit (hanya pemiliknya).
       Kepemilikan dicek dengan membandingkan author_id yang
       dikirim klien dengan author_id novel di database —
       model yang sama seperti kirim novel baru (MVP, lihat
       catatan di atas). Status novel tidak bisa diubah. */
    if (
      request.method === "PATCH" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "novels"
    ) {
      const novelId = decodeURIComponent(parts[2]);
      const body = await readJsonBody(request);
      if (!body || !body.author_id) {
        return badRequest(origin, "author_id wajib diisi.");
      }
      const rows = await sbJson(
        "novels?id=eq." + encodeURIComponent(novelId),
      ) as NovelRow[];
      const novel = rows && rows[0] ? rows[0] : null;
      if (!novel) {
        return json({ error: "Novel tidak ditemukan." }, 404, origin);
      }
      if (String(novel.author_id) !== String(body.author_id)) {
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
            "Pilih 1 sampai 4 genre (boleh menulis genre sendiri).",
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

    /* ---- POST /api/chapters ---- */
    if (
      request.method === "POST" && parts.length === 2 && parts[0] === "api" &&
      parts[1] === "chapters"
    ) {
      const body = await readJsonBody(request);
      if (!body || !body.novel_id || !body.title || !body.content) {
        return badRequest(
          origin,
          "novel_id, judul bab, dan isi bab wajib diisi.",
        );
      }
      if (countWords(body.content) < MIN_CHAPTER_WORDS) {
        return badRequest(
          origin,
          "Isi bab minimal 1500 kata (saat ini baru " +
            countWords(body.content) + " kata).",
        );
      }
      const typeVal = body.chapter_type ? String(body.chapter_type) : "Bab";
      if (!CHAPTER_TYPES.includes(typeVal)) {
        return badRequest(
          origin,
          "Jenis bab harus Bab, Prolog, Epilog, atau Interlude.",
        );
      }
      const existing = await sbJson(
        "chapters?select=id,chapter_number,chapter_type&novel_id=eq." +
          encodeURIComponent(String(body.novel_id)),
      ) as ChapterRow[];
      let num: number;
      if (typeVal === "Bab") {
        num = Number(body.chapter_number) || 1;
        if (!Number.isInteger(num) || num < 1) {
          return badRequest(origin, "Nomor bab harus angka 1 atau lebih.");
        }
        if (
          (existing || []).some((c) =>
            (c.chapter_type as string) === "Bab" &&
            Number(c.chapter_number) === num
          )
        ) {
          return badRequest(
            origin,
            "Nomor bab " + num + " sudah dipakai. Pilih nomor lain.",
          );
        }
      } else {
        // Prolog/Epilog/Interlude: nomor hanya kunci urut, tidak
        // ditampilkan — isi otomatis nomor berikutnya.
        num = (existing || []).reduce(
          (m, c) => Math.max(m, Number(c.chapter_number) || 0),
          0,
        ) + 1;
      }
      const rows = await sbJson("chapters", {
        method: "POST",
        body: JSON.stringify({
          novel_id: body.novel_id,
          chapter_number: num,
          chapter_type: typeVal,
          title: String(body.title).slice(0, 120),
          content: String(body.content),
          status: "approved",
        }),
      }) as NovelRow[];
      return json({ id: rows && rows[0] ? rows[0].id : null }, 201, origin);
    }

    /* ---- PATCH /api/chapters/:id ----
       Edit bab yang sudah terbit (hanya pemilik novelnya).
       Jenis bab (Bab/Prolog/Epilog/Interlude) bisa diubah.
       Isi bab tetap minimal 1500 kata. Nomor bab tidak bisa
       diubah lewat edit. */
    if (
      request.method === "PATCH" && parts.length === 3 && parts[0] === "api" &&
      parts[1] === "chapters"
    ) {
      const chapterId = decodeURIComponent(parts[2]);
      const body = await readJsonBody(request);
      if (!body || !body.author_id) {
        return badRequest(origin, "author_id wajib diisi.");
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
      if (!novel || String(novel.author_id) !== String(body.author_id)) {
        return forbidden(
          origin,
          "Hanya pemilik novel yang bisa mengedit bab ini.",
        );
      }
      const patch: Record<string, unknown> = {};
      if (body.chapter_type !== undefined) {
        const ct = String(body.chapter_type);
        if (!CHAPTER_TYPES.includes(ct)) {
          return badRequest(
            origin,
            "Jenis bab harus Bab, Prolog, Epilog, atau Interlude.",
          );
        }
        if (ct === "Bab") {
          // Nomor bab yang tersimpan tidak boleh bentrok dengan
          // Bab lain di novel yang sama.
          const sibRows = await sbJson(
            "chapters?select=id,chapter_number,chapter_type&novel_id=eq." +
              encodeURIComponent(String(ch.novel_id)),
          ) as ChapterRow[];
          const clash = (sibRows || []).some((s) =>
            String(s.id) !== String(chapterId) &&
            (s.chapter_type as string) === "Bab" &&
            Number(s.chapter_number) === Number(ch.chapter_number)
          );
          if (clash) {
            return badRequest(
              origin,
              "Nomor bab " + Number(ch.chapter_number) +
                " sudah dipakai Bab lain di novel ini.",
            );
          }
        }
        patch.chapter_type = ct;
      }
      if (body.title !== undefined) {
        if (!String(body.title).trim()) {
          return badRequest(origin, "Judul bab wajib diisi.");
        }
        patch.title = String(body.title).slice(0, 120);
      }
      if (body.content !== undefined) {
        if (countWords(body.content) < MIN_CHAPTER_WORDS) {
          return badRequest(
            origin,
            "Isi bab minimal 1500 kata (saat ini baru " +
              countWords(body.content) + " kata).",
          );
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
      return json(
        {
          username: author ? author.username : username,
          display_name: author
            ? author.display_name
            : String(body.display_name).trim(),
          author_id: author ? author.id : null,
          token: "sess_" + randomHex(24),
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
        "authors?select=id,username,display_name,password_hash,salt&username=eq." +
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
      /* Token sesi sederhana (BUKAN JWT aman produksi — lihat
         komentar di kepala file). Token tidak disimpan di
         server; frontend menyimpannya di localStorage. */
      return json(
        {
          username: author.username,
          display_name: author.display_name,
          author_id: author.id,
          token: "sess_" + randomHex(24),
        },
        200,
        origin,
      );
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
