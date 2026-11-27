/* ============================================================
   SB_Media — Novel: worker.js (Cloudflare Worker)
   ------------------------------------------------------------
   API perantara antara website novel dan Supabase. Website
   (app.js) TIDAK PERNAH bicara langsung ke Supabase dan TIDAK
   PERNAH memegang kunci apa pun. Semua kunci tinggal di sini,
   sebagai secrets Worker (env), bukan hardcode di kode.

   Secrets yang dibutuhkan (diatur lewat wrangler, BUKAN di file):
     wrangler secret put SUPABASE_URL
     wrangler secret put SUPABASE_ANON_KEY

   PERINGATAN: JANGAN PERNAH memasukkan service_role key ke
   secrets Worker sekalipun. Worker ini sengaja memakai anon key
   + Row Level Security (RLS) di Supabase: anon hanya boleh
   membaca data berstatus 'approved' dan mengirim data baru
   dengan status 'pending'. Mengganti ke service_role akan
   menonaktifkan semua perlindungan itu.

   Endpoint:
     GET  /api/novels                 daftar novel (approved)
     GET  /api/novels/:id             detail novel + bab + ulasan
     GET  /api/chapters?novel_id=...  isi bab sebuah novel
     POST /api/novels                 kirim novel baru (pending)
     POST /api/chapters               kirim bab baru (pending)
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
       tidak diverifikasi server saat mengirim naskah — Worker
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
  'https://novel.sbmedia.my.id',
  'https://sakurabeatmedia-gif.github.io',
];

function corsHeaders(origin) {
  const allowed = ALLOWED_ORIGINS.includes(origin) ? origin : '';
  return {
    'Access-Control-Allow-Origin': allowed,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Vary': 'Origin',
  };
}

function json(body, status, origin) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...corsHeaders(origin) },
  });
}

function badRequest(origin, message) {
  return json({ error: message }, 400, origin);
}

/* ---------- Panggil Supabase REST API dengan anon key dari env ---------- */
function sbFetch(env, path, options) {
  const url = env.SUPABASE_URL.replace(/\/$/, '') + '/rest/v1/' + path;
  return fetch(url, {
    ...(options || {}),
    headers: {
      apikey: env.SUPABASE_ANON_KEY,
      Authorization: 'Bearer ' + env.SUPABASE_ANON_KEY,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
      ...((options && options.headers) || {}),
    },
  });
}

async function sbJson(env, path, options) {
  const res = await sbFetch(env, path, options);
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
  if (!res.ok) {
    const msg = (data && data.message) || ('Supabase error ' + res.status);
    throw new Error(msg);
  }
  return data;
}

/* ---------- Validasi ---------- */
function isValidUsername(u) {
  return typeof u === 'string' && /^[a-zA-Z0-9_]{3,}$/.test(u);
}
function isValidPassword(p) {
  return typeof p === 'string' && p.length >= 6;
}
function randomHex(bytes) {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return [...arr].map((b) => b.toString(16).padStart(2, '0')).join('');
}
async function sha256Hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
/* Bandingkan dua string dengan cara yang tidak bocor lewat waktu
   (constant-time sebisanya di Worker): bandingkan semua karakter. */
function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function readJsonBody(request) {
  try {
    return await request.json();
  } catch (e) {
    return null;
  }
}

/* ---------- Handler ---------- */
export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) {
      return json({ error: 'Worker belum dikonfigurasi: secrets SUPABASE_URL / SUPABASE_ANON_KEY belum diatur.' }, 500, origin);
    }

    try {
      const parts = url.pathname.split('/').filter(Boolean);

      /* ---- GET /api/novels ---- */
      if (request.method === 'GET' && parts.length === 2 && parts[0] === 'api' && parts[1] === 'novels') {
        const novels = await sbJson(env, 'novels?select=*,chapters(id,chapter_number,title),reviews(id,reviewer_name,rating,comment,created_at)&status=eq.approved&order=created_at.desc');
        return json(novels.map((n) => ({
          id: n.id, title: n.title, author: n.author_name, genre: n.genre,
          synopsis: n.synopsis, status: n.novel_status || 'Berlanjut',
          hue: n.cover_hue || 210, reads: n.read_count || 0,
          cover_url: n.cover_url || null,
          chapters: (n.chapters || []).sort((a, b) => a.chapter_number - b.chapter_number)
            .map((c) => ({ id: c.id, n: c.chapter_number, title: c.title, content: '' })),
          reviews: (n.reviews || []).map((r) => ({ name: r.reviewer_name, rating: r.rating, comment: r.comment, date: (r.created_at || '').slice(0, 10) })),
        })), 200, origin);
      }

      /* ---- GET /api/novels/:id ---- */
      if (request.method === 'GET' && parts.length === 3 && parts[0] === 'api' && parts[1] === 'novels') {
        const id = decodeURIComponent(parts[2]);
        const rows = await sbJson(env, 'novels?select=*,chapters(id,chapter_number,title,content),reviews(id,reviewer_name,rating,comment,created_at)&id=eq.' + encodeURIComponent(id) + '&status=eq.approved');
        if (!rows || !rows.length) return json({ error: 'Novel tidak ditemukan.' }, 404, origin);
        const n = rows[0];
        return json({
          id: n.id, title: n.title, author: n.author_name, genre: n.genre,
          synopsis: n.synopsis, status: n.novel_status || 'Berlanjut',
          hue: n.cover_hue || 210, reads: n.read_count || 0,
          cover_url: n.cover_url || null,
          chapters: (n.chapters || []).sort((a, b) => a.chapter_number - b.chapter_number)
            .map((c) => ({ id: c.id, n: c.chapter_number, title: c.title, content: c.content || '' })),
          reviews: (n.reviews || []).map((r) => ({ name: r.reviewer_name, rating: r.rating, comment: r.comment, date: (r.created_at || '').slice(0, 10) })),
        }, 200, origin);
      }

      /* ---- GET /api/chapters?novel_id=... ---- */
      if (request.method === 'GET' && parts.length === 2 && parts[0] === 'api' && parts[1] === 'chapters') {
        const novelId = url.searchParams.get('novel_id');
        if (!novelId) return badRequest(origin, 'Parameter novel_id wajib diisi.');
        const chapters = await sbJson(env, 'chapters?select=id,chapter_number,title,content&novel_id=eq.' + encodeURIComponent(novelId) + '&status=eq.approved&order=chapter_number.asc');
        return json(chapters.map((c) => ({ id: c.id, n: c.chapter_number, title: c.title, content: c.content || '' })), 200, origin);
      }

      /* ---- POST /api/novels ---- */
      if (request.method === 'POST' && parts.length === 2 && parts[0] === 'api' && parts[1] === 'novels') {
        const body = await readJsonBody(request);
        if (!body || !body.title || !body.author_name || !body.genre || !body.synopsis) {
          return badRequest(origin, 'Judul, nama penulis, genre, dan sinopsis wajib diisi.');
        }
        const rows = await sbJson(env, 'novels', {
          method: 'POST',
          body: JSON.stringify({
            title: String(body.title).slice(0, 120),
            author_name: String(body.author_name).slice(0, 80),
            author_id: body.author_id || null,
            genre: String(body.genre).slice(0, 40),
            synopsis: String(body.synopsis).slice(0, 1000),
            cover_url: body.cover_url ? String(body.cover_url).slice(0, 500) : null,
            status: 'pending',
            novel_status: 'Berlanjut',
            cover_hue: Math.floor(Math.random() * 360),
          }),
        });
        return json({ id: rows && rows[0] ? rows[0].id : null }, 201, origin);
      }

      /* ---- POST /api/chapters ---- */
      if (request.method === 'POST' && parts.length === 2 && parts[0] === 'api' && parts[1] === 'chapters') {
        const body = await readJsonBody(request);
        if (!body || !body.novel_id || !body.title || !body.content) {
          return badRequest(origin, 'novel_id, judul bab, dan isi bab wajib diisi.');
        }
        const rows = await sbJson(env, 'chapters', {
          method: 'POST',
          body: JSON.stringify({
            novel_id: body.novel_id,
            chapter_number: body.chapter_number || 1,
            title: String(body.title).slice(0, 120),
            content: String(body.content),
            status: 'pending',
          }),
        });
        return json({ id: rows && rows[0] ? rows[0].id : null }, 201, origin);
      }

      /* ---- POST /api/upload-cover ----
         Unggah sampul novel ke Supabase Storage (bucket "covers").
         Body: multipart/form-data, field "file". Validasi di sini:
         hanya image/jpeg, image/png, image/webp; maksimal 2 MB.
         Nama file unik: covers/<uuid>.<ext>. Kunci Supabase
         dipakai dari env secrets (anon key + RLS); TIDAK PERNAH
         service_role. Mengembalikan { "url": "<public URL>" }. */
      if (request.method === 'POST' && parts.length === 2 && parts[0] === 'api' && parts[1] === 'upload-cover') {
        let form;
        try { form = await request.formData(); } catch (e) {
          return badRequest(origin, 'Body harus multipart/form-data dengan field "file".');
        }
        const file = form.get('file');
        if (!file || typeof file !== 'object' || !file.type) {
          return badRequest(origin, 'File sampul wajib diunggah (field "file").');
        }
        const okTypes = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
        const ext = okTypes[file.type];
        if (!ext) return badRequest(origin, 'Format sampul harus JPG, PNG, atau WebP.');
        if (file.size > 2 * 1024 * 1024) return badRequest(origin, 'Ukuran sampul maksimal 2 MB.');
        const key = 'covers/' + crypto.randomUUID() + '.' + ext;
        const upRes = await fetch(env.SUPABASE_URL.replace(/\/$/, '') + '/storage/v1/object/' + key, {
          method: 'POST',
          headers: {
            apikey: env.SUPABASE_ANON_KEY,
            Authorization: 'Bearer ' + env.SUPABASE_ANON_KEY,
            'Content-Type': file.type,
            'x-upsert': 'false',
          },
          body: file,
        });
        if (!upRes.ok) {
          let msg = 'Gagal mengunggah sampul ke penyimpanan.';
          try { const j = JSON.parse(await upRes.text()); if (j && j.message) msg = j.message; } catch (e) { /* pakai pesan default */ }
          return json({ error: msg }, 500, origin);
        }
        const publicUrl = env.SUPABASE_URL.replace(/\/$/, '') + '/storage/v1/object/public/' + key;
        return json({ url: publicUrl }, 201, origin);
      }

      /* ---- POST /api/reviews ---- */
      if (request.method === 'POST' && parts.length === 2 && parts[0] === 'api' && parts[1] === 'reviews') {
        const body = await readJsonBody(request);
        if (!body || !body.novel_id || !body.reviewer_name || !body.comment) {
          return badRequest(origin, 'Nama, ulasan, dan novel wajib diisi.');
        }
        const rating = parseInt(body.rating, 10);
        if (!(rating >= 1 && rating <= 5)) return badRequest(origin, 'Rating harus 1 sampai 5.');
        const rows = await sbJson(env, 'reviews', {
          method: 'POST',
          body: JSON.stringify({
            novel_id: body.novel_id,
            reviewer_name: String(body.reviewer_name).slice(0, 60),
            rating,
            comment: String(body.comment).slice(0, 1000),
            status: 'approved',
          }),
        });
        return json({ id: rows && rows[0] ? rows[0].id : null }, 201, origin);
      }

      /* ---- POST /api/auth/register ---- */
      if (request.method === 'POST' && parts.length === 3 && parts[0] === 'api' && parts[1] === 'auth' && parts[2] === 'register') {
        const body = await readJsonBody(request);
        if (!body || !isValidUsername(body.username)) {
          return badRequest(origin, 'Username hanya boleh huruf, angka, dan underscore, minimal 3 karakter.');
        }
        if (!body.display_name || !String(body.display_name).trim()) {
          return badRequest(origin, 'Nama tampilan wajib diisi.');
        }
        if (!isValidPassword(body.password)) {
          return badRequest(origin, 'Kata sandi minimal 6 karakter.');
        }
        if (body.password !== body.password_confirm) {
          return badRequest(origin, 'Konfirmasi kata sandi tidak cocok.');
        }
        const username = body.username.toLowerCase();
        const existing = await sbJson(env, 'authors?select=id&username=eq.' + encodeURIComponent(username));
        if (existing && existing.length) {
          return json({ error: 'Username sudah dipakai. Pilih username lain.' }, 409, origin);
        }
        const salt = randomHex(16);
        const passwordHash = await sha256Hex(salt + body.password);
        const rows = await sbJson(env, 'authors', {
          method: 'POST',
          body: JSON.stringify({
            username,
            display_name: String(body.display_name).trim().slice(0, 80),
            password_hash: passwordHash,
            salt,
          }),
        });
        const author = rows && rows[0];
        return json({
          username: author ? author.username : username,
          display_name: author ? author.display_name : String(body.display_name).trim(),
          token: 'sess_' + randomHex(24),
        }, 201, origin);
      }

      /* ---- POST /api/auth/login ---- */
      if (request.method === 'POST' && parts.length === 3 && parts[0] === 'api' && parts[1] === 'auth' && parts[2] === 'login') {
        const body = await readJsonBody(request);
        if (!body || !body.username || !body.password) {
          return badRequest(origin, 'Username dan kata sandi wajib diisi.');
        }
        const username = String(body.username).toLowerCase();
        const rows = await sbJson(env, 'authors?select=id,username,display_name,password_hash,salt&username=eq.' + encodeURIComponent(username));
        if (!rows || !rows.length) {
          return json({ error: 'Username atau kata sandi salah.' }, 401, origin);
        }
        const author = rows[0];
        const hash = await sha256Hex(author.salt + body.password);
        if (!safeEqual(hash, author.password_hash)) {
          return json({ error: 'Username atau kata sandi salah.' }, 401, origin);
        }
        /* Token sesi sederhana (BUKAN JWT aman produksi — lihat
           komentar di kepala file). Token tidak disimpan di
           server; frontend menyimpannya di localStorage. */
        return json({
          username: author.username,
          display_name: author.display_name,
          author_id: author.id,
          token: 'sess_' + randomHex(24),
        }, 200, origin);
      }

      /* ---- POST /api/reads/:id ---- */
      if (request.method === 'POST' && parts.length === 3 && parts[0] === 'api' && parts[1] === 'reads') {
        const novelId = decodeURIComponent(parts[2]);
        await sbFetch(env, 'rpc/increment_novel_reads', {
          method: 'POST',
          body: JSON.stringify({ p_novel_id: novelId }),
        });
        return json({ ok: true }, 200, origin);
      }

      return json({ error: 'Endpoint tidak ditemukan.' }, 404, origin);
    } catch (e) {
      return json({ error: 'Gagal memproses permintaan: ' + (e && e.message ? e.message : 'kesalahan server') }, 500, origin);
    }
  },
};
