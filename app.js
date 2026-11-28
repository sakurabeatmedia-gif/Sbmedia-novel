/* ============================================================
   Nara Novel (terbitan SB_Media): app.js
   Routing hash (#/), data lewat API perantara (Supabase Edge Function), dan semua halaman: Beranda, Jelajahi, Detail,
   Baca, Tulis, Tentang, Masuk, Daftar.
   ------------------------------------------------------------
   KEAMANAN — BACA DULU:
   - TIDAK ADA kunci apa pun di file ini. Frontend hanya
     memanggil API Edge Function (alamatnya di config.js). Kunci
     Supabase dipegang Edge Function sebagai secrets di server.
   - Login memakai akun sederhana (tabel `authors`): username
     + kata sandi. Kata sandi TIDAK PERNAH disimpan dalam
     bentuk asli — yang disimpan hanya salt + hash SHA-256.
     Hash dibuat di Edge Function saat daftar.
   - Ini auth SEDERHANA untuk MVP, bukan auth kelas produksi
     seperti Supabase Auth. Token sesi hanyalah string acak
     yang disimpan di localStorage (bukan JWT aman produksi).
   - Form Tulis Novel TIDAK meminta alamat kontak penulis.
   - TIDAK ADA data palsu di file ini. Bila API belum
     tersambung, situs menampilkan state kosong yang jujur
     dan pesan error yang jelas — bukan data palsu.
   ============================================================ */
'use strict';

/* ---------- Util ---------- */
const $ = (sel, el) => (el || document).querySelector(sel);
const appEl = document.getElementById('app');

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
/* ---------- Ikon SVG (garis tipis, modern) ----------
   Semua ikon UI memakai SVG inline — tidak ada emoji dan
   tidak ada karakter simbol unicode di navigasi/UI. ---------- */
const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9 21v-6h6v6"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5v14z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
  pen: '<path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  star: '<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>',
  eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
  trophy: '<path d="M8 21h8"/><path d="M12 17v4"/><path d="M7 4h10v6a5 5 0 0 1-10 0V4z"/><path d="M7 6H4a1 1 0 0 0-1 1c0 2.5 2 4 4 4"/><path d="M17 6h3a1 1 0 0 1 1 1c0 2.5-2 4-4 4"/>',
  alert: '<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  spark: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z"/>',
  chevL: '<path d="m15 18-6-6 6-6"/>',
  chevR: '<path d="m9 18 6-6-6-6"/>',
  chevD: '<path d="m6 9 6 6 6-6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  bookmark: '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
  moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>'
};
function icon(name, size) {
  const sz = size || 20;
  const isStar = name === 'star';
  return '<svg class="ic ic-' + name + '" width="' + sz + '" height="' + sz + '" viewBox="0 0 24 24" fill="' + (isStar ? 'currentColor' : 'none') + '" stroke="' + (isStar ? 'none' : 'currentColor') + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
}
function stars(rating) {
  let out = '';
  for (let i = 1; i <= 5; i++) {
    out += i <= Math.round(rating)
      ? '<span class="star-on">' + icon('star', 14) + '</span>'
      : '<span class="star-off">' + icon('star', 14) + '</span>';
  }
  return '<span class="stars" role="img" aria-label="Rating ' + rating + ' dari 5">' + out + '</span>';
}
function fmtNum(n) { return Number(n || 0).toLocaleString('id-ID'); }

/* ---------- Label bab: penulis yang menentukan ----------
   Jenis bab dipilih penulis (Bab / Prolog / Epilog / Interlude).
   Hanya Bab yang menampilkan nomor; Prolog/Epilog/Interlude
   tampil dengan namanya saja — sistem tidak pernah memaksa
   sebuah postingan menjadi "Bab 1". ---------- */
const CHAPTER_TYPES = ['Bab', 'Prolog', 'Epilog', 'Interlude'];
function chapterTypeOf(c) { return (c && c.type) || 'Bab'; }
function chapterLabel(c) { return chapterTypeOf(c) === 'Bab' ? 'Bab ' + (c ? c.n : '') : chapterTypeOf(c); }
function chapterListLabel(c) { return chapterTypeOf(c) === 'Bab' ? (c ? c.n + '.' : '') : chapterTypeOf(c); }
function chapterTypeOpts(selected) { return CHAPTER_TYPES.map(x => '<option' + (x === selected ? ' selected' : '') + '>' + x + '</option>').join(''); }

/* ---------- Genre: 1-4 genre, boleh tulis sendiri ----------
   Novel menyimpan array genres; genre pertama = genre utama
   (kolom genre lama, untuk kompatibilitas). "Lainnya" tidak
   dipakai lagi karena ambigu — penulis menulis sendiri. ---------- */
const MAX_GENRES = 4;
function novelGenres(n) {
  if (n && Array.isArray(n.genres) && n.genres.length) return n.genres;
  return n && n.genre ? [n.genre] : [];
}
function genreListText(n) { return novelGenres(n).join(', '); }
function genreCheckboxesHTML(idPrefix, selected) {
  const opts = GENRES.filter(g => g !== 'Semua');
  const sel = selected || [];
  const custom = sel.filter(g => !opts.includes(g));
  return '<div class="genre-pick" id="' + idPrefix + 'Pick">' +
    opts.map(g => '<label class="genre-pick-item"><input type="checkbox" value="' + esc(g) + '"' + (sel.includes(g) ? ' checked' : '') + '> ' + esc(g) + '</label>').join('') +
    '</div>' +
    '<div class="form-row" style="margin-top:10px"><label for="' + idPrefix + 'Custom">Genre lain — tulis sendiri</label>' +
    '<input id="' + idPrefix + 'Custom" maxlength="120" placeholder="Contoh: Sejarah, Militer (pisahkan dengan koma)" value="' + esc(custom.join(', ')) + '">' +
    '<p class="hint">Pilih dari daftar, tulis sendiri, atau gabungkan — total maksimal 4 genre.</p></div>' +
    '<p class="hint" id="' + idPrefix + 'Count"></p>';
}
function collectGenres(idPrefix) {
  const checked = Array.from(document.querySelectorAll('#' + idPrefix + 'Pick input[type="checkbox"]:checked')).map(el => el.value);
  const customEl = document.getElementById(idPrefix + 'Custom');
  const custom = customEl ? customEl.value.split(',').map(s => s.trim()).filter(Boolean) : [];
  const all = [];
  const seen = new Set();
  [...checked, ...custom].forEach(g => {
    const k = g.toLowerCase();
    if (!seen.has(k) && g.length <= 30) { seen.add(k); all.push(g); }
  });
  return all;
}
function syncGenrePick(idPrefix) {
  const count = collectGenres(idPrefix).length;
  const el = document.getElementById(idPrefix + 'Count');
  if (el) el.textContent = count + ' dari maksimal 4 genre dipilih' + (count >= MAX_GENRES ? ' — sudah maksimal.' : '.');
  document.querySelectorAll('#' + idPrefix + 'Pick input[type="checkbox"]:not(:checked)').forEach(b => { b.disabled = count >= MAX_GENRES; });
}
function avgRating(novel) {
  const r = novel.reviews || [];
  if (!r.length) return 0;
  return r.reduce((a, b) => a + (b.rating || 0), 0) / r.length;
}
function coverStyle(hue) {
  return 'background:linear-gradient(150deg,hsl(' + hue + ',65%,42%),hsl(' + ((hue + 45) % 360) + ',70%,22%))';
}
function para(text) {
  return text.split(/\n\s*\n/).map(p => '<p>' + esc(p.trim()) + '</p>').join('');
}
function genreClass(genre) {
  return 'g-' + String(genre || 'lainnya').toLowerCase().replace(/[^a-z]/g, '');
}

/* ---------- Konfigurasi API (HANYA dari config.js) ----------
   apiBase kosong = API belum tersambung (state kosong yang
   jujur, bukan data palsu). Terisi = panggil Edge Function. ---------- */
const LS_SESSION_KEY = 'sbmedia_auth_session';
const LS_LIBRARY_KEY = 'sbmedia_library';

/* ---------- Pustaka (disimpan di localStorage perangkat) ---------- */
function getLibraryIds() { return loadLocal(LS_LIBRARY_KEY, []); }
function isInLibrary(id) { return getLibraryIds().some(x => String(x) === String(id)); }
function toggleLibrary(id) {
  const ids = getLibraryIds();
  const i = ids.findIndex(x => String(x) === String(id));
  if (i >= 0) ids.splice(i, 1); else ids.push(String(id));
  saveLocal(LS_LIBRARY_KEY, ids);
  return i < 0;
}

function getApiBase() {
  const base = window.SB_NOVEL_CONFIG || { apiBase: '' };
  return (base.apiBase || '').trim().replace(/\/$/, '');
}
function isApiMode() { return getApiBase() !== ''; }
let apiError = '';

async function apiRequest(path, options) {
  const res = await fetch(getApiBase() + path, {
    ...(options || {}),
    headers: { 'Content-Type': 'application/json', ...((options && options.headers) || {}) },
  });
  let data = null;
  try { data = await res.json(); } catch (e) { data = null; }
  if (!res.ok) {
    throw new Error((data && data.error) || ('Server API mengembalikan status ' + res.status));
  }
  return data;
}

/* ============================================================
   HITUNG MUNDUR UNDIAN — akhir kuartal berjalan, dihitung
   dari tanggal hari ini (tidak ada tanggal yang di-hardcode).
   Kuartal berakhir 31 Mar / 30 Jun / 30 Sep / 31 Des.
   ============================================================ */
function currentQuarterEnd() {
  const now = new Date();
  const endMonth = Math.floor(now.getMonth() / 3) * 3 + 2;
  return new Date(now.getFullYear(), endMonth + 1, 0, 23, 59, 59);
}
function countdownParts() {
  const end = currentQuarterEnd();
  let diff = Math.max(0, end.getTime() - Date.now());
  const d = Math.floor(diff / 86400000); diff -= d * 86400000;
  const h = Math.floor(diff / 3600000); diff -= h * 3600000;
  const m = Math.floor(diff / 60000); diff -= m * 60000;
  const s = Math.floor(diff / 1000);
  return { d, h, m, s, endLabel: end.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) };
}
function countdownHtml() {
  const c = countdownParts();
  return '<div class="countdown" role="timer" aria-label="Hitung mundur ke akhir kuartal">' +
    '<span class="count-label">Undian berakhir ' + esc(c.endLabel) + ':</span>' +
    '<span class="count-box"><b data-cd="d">' + c.d + '</b><span>hari</span></span>' +
    '<span class="count-box"><b data-cd="h">' + c.h + '</b><span>jam</span></span>' +
    '<span class="count-box"><b data-cd="m">' + c.m + '</b><span>menit</span></span>' +
    '<span class="count-box"><b data-cd="s">' + c.s + '</b><span>detik</span></span></div>';
}
function tickCountdowns() {
  const c = countdownParts();
  document.querySelectorAll('[data-cd="d"]').forEach(el => { el.textContent = c.d; });
  document.querySelectorAll('[data-cd="h"]').forEach(el => { el.textContent = c.h; });
  document.querySelectorAll('[data-cd="m"]').forEach(el => { el.textContent = c.m; });
  document.querySelectorAll('[data-cd="s"]').forEach(el => { el.textContent = c.s; });
}
setInterval(tickCountdowns, 1000);

/* ---------- Undian: teks singkat dan profesional ----------
   Satu versi pendek, dipakai di semua tempat. ---------- */
function lotteryTermsHtml() {
  return '<ul class="lottery-terms">' +
    '<li>Novel tayang di website.</li>' +
    '<li>Makin banyak dibaca dan diulas, makin besar peluang.</li>' +
    '<li>Pemenang diumumkan di website ini.</li>' +
    '</ul>';
}
function lotterySectionHtml() {
  return '<section class="lottery-section"><div class="lottery-text">' +
    '<h2>Undian Penulis</h2>' +
    '<p>Undian Penulis — Setiap 3 bulan. Total hadiah jutaan rupiah. Novel yang tayang otomatis ikut undian. Pemenang diumumkan di website ini.</p>' +
    lotteryTermsHtml() + '</div>' +
    '<div class="lottery-side">' + countdownHtml() +
    '<a class="btn btn-primary" href="#/tulis">Ikut Undian — Tulis Novelmu</a></div></section>';
}
/* ---------- Carousel banner event (gambar JPG asli) ----------
   3 slide BERTUMPUK (absolute), bergeser sendiri setiap
   5 detik (fade + geser), dots + panah + swipe sentuh. ---------- */
const CAROUSEL_SLIDES = [
  { img: 'assets/banners/undian.jpg', alt: 'Undian Penulis Nara Novel — gadis anime berkostum festival memegang tiket undian emas',
    kicker: 'Undian Penulis', title: 'Menulis Bisa Menang Jutaan Rupiah',
    text: 'Undian Penulis — setiap 3 bulan. Total hadiah jutaan rupiah. Novel yang tayang otomatis ikut undian.',
    cta: 'Tulis Novelmu', href: '#/tulis', countdown: true },
  { img: 'assets/banners/festival-menulis.jpg', alt: 'Festival Menulis Nara Novel — gadis anime menulis novel di festival musim panas',
    kicker: 'Festival Menulis', title: 'Lomba Menulis Novel Bertema Festival',
    text: 'Tulis novel bertema festival musim panas. Karya terbaik tampil di Beranda dan dibaca ribuan pembaca.',
    cta: 'Ikut Festival Menulis', href: '#/tulis' },
  { img: 'assets/banners/novel-populer.jpg', alt: 'Novel Terpopuler Bulan Ini — gadis anime membaca buku di festival malam',
    kicker: 'Novel Terpopuler', title: 'Cerita yang Paling Banyak Dibaca Bulan Ini',
    text: 'Peringkat novel paling banyak dibaca dan diulas pembaca. Temukan bacaan favoritmu berikutnya.',
    cta: 'Lihat Novel Terpopuler', href: '#/jelajahi' }
];
let carouselTimer = null;
function carouselHtml() {
  const slides = CAROUSEL_SLIDES.map((sl, i) =>
    '<div class="carousel-slide' + (i === 0 ? ' active' : '') + '" data-slide="' + i + '" aria-hidden="' + (i !== 0) + '">' +
    '<img src="' + sl.img + '" alt="' + esc(sl.alt) + '" loading="' + (i === 0 ? 'eager' : 'lazy') + '">' +
    '<div class="carousel-overlay"></div>' +
    '<div class="carousel-caption"><span class="carousel-kicker">' + esc(sl.kicker) + '</span>' +
    '<h2>' + esc(sl.title) + '</h2><p>' + esc(sl.text) + '</p>' +
    (sl.countdown ? '<div class="carousel-countdown">' + countdownHtml() + '</div>' : '') +
    '<a class="btn btn-primary" href="' + sl.href + '">' + esc(sl.cta) + '</a></div></div>'
  ).join('');
  const dots = CAROUSEL_SLIDES.map((sl, i) =>
    '<button type="button" class="carousel-dot' + (i === 0 ? ' active' : '') + '" data-dot="' + i + '" aria-label="Banner ' + (i + 1) + ': ' + esc(sl.kicker) + '"></button>'
  ).join('');
  return '<section class="carousel" id="eventCarousel" aria-label="Event Nara Novel">' + slides +
    '<button type="button" class="carousel-arrow carousel-prev" id="carouselPrev" aria-label="Banner sebelumnya">' + icon('chevL', 26) + '</button>' +
    '<button type="button" class="carousel-arrow carousel-next" id="carouselNext" aria-label="Banner berikutnya">' + icon('chevR', 26) + '</button>' +
    '<div class="carousel-dots">' + dots + '</div></section>';
}
function initCarousel() {
  const car = document.getElementById('eventCarousel');
  if (!car) return;
  if (carouselTimer) { clearInterval(carouselTimer); carouselTimer = null; }
  const slides = Array.from(car.querySelectorAll('.carousel-slide'));
  const dots = Array.from(car.querySelectorAll('.carousel-dot'));
  let current = 0;
  /* Pola NovelToon: slide aktif besar di tengah, tetangganya
     mengintip lebih kecil dan pudar di kiri/kanan. */
  function goTo(i) {
    current = (i + slides.length) % slides.length;
    const prev = (current - 1 + slides.length) % slides.length;
    const next = (current + 1) % slides.length;
    slides.forEach((sl, k) => {
      sl.classList.toggle('active', k === current);
      sl.classList.toggle('peek-left', k === prev);
      sl.classList.toggle('peek-right', k === next);
      sl.setAttribute('aria-hidden', k !== current);
    });
    dots.forEach((d, k) => d.classList.toggle('active', k === current));
  }
  function restart() {
    if (carouselTimer) clearInterval(carouselTimer);
    carouselTimer = setInterval(() => goTo(current + 1), 5000);
  }
  const prev = document.getElementById('carouselPrev');
  const next = document.getElementById('carouselNext');
  if (prev) prev.addEventListener('click', () => { goTo(current - 1); restart(); });
  if (next) next.addEventListener('click', () => { goTo(current + 1); restart(); });
  dots.forEach(d => d.addEventListener('click', () => { goTo(parseInt(d.getAttribute('data-dot'), 10)); restart(); }));
  car.addEventListener('mouseenter', () => { if (carouselTimer) clearInterval(carouselTimer); carouselTimer = null; });
  car.addEventListener('mouseleave', restart);
  let touchX = null;
  car.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  car.addEventListener('touchend', (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 40) { goTo(current + (dx < 0 ? 1 : -1)); restart(); }
    touchX = null;
  }, { passive: true });
  restart();
}

/* ---------- Penyimpanan lokal (sesi & pustaka) ---------- */
function loadLocal(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key) || 'null') || fallback; }
  catch (e) { return fallback; }
}
function saveLocal(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* penuh / privat */ }
}

/* ============================================================
   AUTH — akun penulis (username + kata sandi)
   Akun tersimpan di Supabase tabel `authors` lewat Edge Function.
   Kata sandi tidak pernah disimpan dalam bentuk asli: hanya
   salt + hash SHA-256 yang dibuat di Edge Function.
   ============================================================ */
function isValidUsername(u) { return /^[a-zA-Z0-9_]{3,}$/.test(u || ''); }
function isValidPassword(p) { return typeof p === 'string' && p.length >= 6; }

/* ---------- Mode malam / terang (disimpan di perangkat) ---------- */
function getTheme() {
  try { return localStorage.getItem('sbmedia_theme') === 'dark' ? 'dark' : 'light'; }
  catch (e) { return 'light'; }
}
function updateThemeButtons() {
  const dark = getTheme() === 'dark';
  document.querySelectorAll('[data-theme-toggle]').forEach(b => {
    b.innerHTML = icon(dark ? 'sun' : 'moon', 16) + ' ' + (dark ? 'Terang' : 'Malam');
    b.setAttribute('aria-label', dark ? 'Ganti ke mode terang' : 'Ganti ke mode malam');
  });
}
function applyTheme() {
  document.documentElement.setAttribute('data-theme', getTheme());
  updateThemeButtons();
}
function toggleTheme() {
  const next = getTheme() === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('sbmedia_theme', next); } catch (e) { /* abaikan */ }
  applyTheme();
}
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-theme-toggle]');
  if (btn) { e.preventDefault(); toggleTheme(); }
});

function getSession() {
  try {
    const s = JSON.parse(localStorage.getItem(LS_SESSION_KEY) || 'null');
    /* Sesi lama yang tersimpan tanpa author_id (dari pendaftaran
       sebelum register mengembalikan author_id) dianggap belum
       masuk — pemiliknya harus masuk lagi sekali supaya akunnya
       terhubung ke novelnya. */
    if (s && !s.author_id) return null;
    return s;
  } catch (e) { return null; }
}
function saveSession(s) { saveLocal(LS_SESSION_KEY, s); }
function clearSession() { try { localStorage.removeItem(LS_SESSION_KEY); } catch (e) { /* abaikan */ } }

async function registerAccount(form) {
  if (!isValidUsername(form.username)) throw new Error('Username hanya boleh huruf, angka, dan underscore, minimal 3 karakter.');
  if (!form.displayName.trim()) throw new Error('Nama tampilan wajib diisi.');
  if (!isValidPassword(form.password)) throw new Error('Kata sandi minimal 6 karakter.');
  if (form.password !== form.passwordConfirm) throw new Error('Konfirmasi kata sandi tidak cocok.');
  if (!isApiMode()) {
    throw new Error('Pendaftaran akun membutuhkan koneksi API. Sambungkan API Edge Function dulu (lihat README).');
  }
  return apiRequest('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ username: form.username, display_name: form.displayName, password: form.password, password_confirm: form.passwordConfirm }),
  });
}
async function loginAccount(username, password) {
  if (!username || !password) throw new Error('Username dan kata sandi wajib diisi.');
  if (!isApiMode()) {
    throw new Error('Masuk membutuhkan koneksi API. Sambungkan API Edge Function dulu (lihat README).');
  }
  return apiRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
}
function logout() {
  clearSession();
  renderAuthArea();
  location.hash = '#/';
}

/* ---------- Lapisan data: HANYA lewat API Edge Function ----------
   Tidak ada cadangan lokal dan tidak ada data palsu. Bila
   API belum tersambung atau gagal, fungsi-fungsi di bawah
   mengembalikan daftar kosong / melempar error yang jelas. ---------- */
async function fetchNovels() {
  if (!isApiMode()) {
    apiError = 'API belum tersambung. Isi apiBase di config.js dengan URL Edge Function (lihat README).';
    return [];
  }
  try {
    apiError = '';
    return await apiRequest('/api/novels');
  } catch (e) {
    apiError = e.message || 'Tidak bisa menghubungi server API.';
    return [];
  }
}

async function fetchChapterContent(novelId, chapterId) {
  if (!isApiMode()) return '';
  try {
    const chapters = await apiRequest('/api/chapters?novel_id=' + encodeURIComponent(novelId));
    const ch = (chapters || []).find(c => String(c.id) === String(chapterId));
    return ch ? ch.content : '';
  } catch (e) { console.warn('Gagal memuat isi bab dari API:', e); return ''; }
}

async function incrementReads(novelId) {
  if (!isApiMode()) return;
  try { await apiRequest('/api/reads/' + encodeURIComponent(novelId), { method: 'POST', body: JSON.stringify({}) }); }
  catch (e) { /* hitungan baca gagal — bukan hal fatal */ }
}

async function submitReview(novelId, review) {
  if (!isApiMode()) {
    throw new Error('Ulasan membutuhkan koneksi API. Sambungkan API Edge Function dulu (lihat README).');
  }
  await apiRequest('/api/reviews', {
    method: 'POST',
    body: JSON.stringify({ novel_id: novelId, reviewer_name: review.name, rating: review.rating, comment: review.comment }),
  });
}

async function submitNovel(form) {
  if (!isApiMode()) {
    throw new Error('Pengiriman naskah membutuhkan koneksi API. Sambungkan API Edge Function dulu (lihat README).');
  }
  const created = await apiRequest('/api/novels', {
    method: 'POST',
    body: JSON.stringify({
      title: form.title, author_name: form.author, author_id: form.authorId || null,
      genres: form.genres, synopsis: form.synopsis,
      cover_url: form.coverUrl || null,
    }),
  });
  if (!created || !created.id) throw new Error('Server tidak mengembalikan id novel.');
  await apiRequest('/api/chapters', {
    method: 'POST',
    body: JSON.stringify({ novel_id: created.id, chapter_number: 1, chapter_type: form.chapterType || 'Bab', title: form.chapterTitle, content: form.chapterContent }),
  });
}

/* ---------- Unggah sampul novel ke Edge Function ----------
   Validasi di browser (tipe + ukuran) hanyalah lapisan
   pertama; Edge Function memvalidasi ulang sebelum menyimpan ke
   Supabase Storage. Mengembalikan URL publik sampul. ---------- */
async function uploadCover(file) {
  const okTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!okTypes.includes(file.type)) throw new Error('Format sampul harus JPG, PNG, atau WebP.');
  if (file.size > 2 * 1024 * 1024) throw new Error('Ukuran sampul maksimal 2 MB.');
  if (!isApiMode()) throw new Error('Pengiriman naskah membutuhkan koneksi API. Sambungkan API Edge Function dulu (lihat README).');
  const fd = new FormData();
  fd.append('file', file);
  const res = await fetch(getApiBase() + '/api/upload-cover', { method: 'POST', body: fd });
  let data = null;
  try { data = await res.json(); } catch (e) { data = null; }
  if (!res.ok) throw new Error((data && data.error) || ('Gagal mengunggah sampul (status ' + res.status + ').'));
  if (!data || !data.url) throw new Error('Server tidak mengembalikan URL sampul.');
  return data.url;
}

/* ---------- Rendering: kartu & daftar ---------- */
let NOVELS_CACHE = [];
let browseState = { q: '', genre: 'Semua', status: 'Semua' };
const GENRES = ['Semua', 'Fantasi', 'Romansa', 'Misteri', 'Horor', 'Komedi', 'Aksi', 'Isekai'];

/* ---------- Kartu novel — 3 varian pola web novel ----------
   trendCard: Wattpad "Sedang Tren" — sampul, judul, tag genre saja.
   browseCard: NovelToon "You May Like" — sampul, judul, sinopsis
     maksimal 2 baris, tanpa penulis di kartu.
   recCard: WebNovel "Anda Mungkin Juga Menyukai" — sampul, judul,
     penulis, rating. ---------- */
/* ---------- Sampul novel ----------
   Bila novel punya cover_url (sampul yang diunggah penulis),
   tampilkan gambarnya. Bila tidak ada, pakai placeholder
   netral CSS (gradasi + genre + judul) — bukan sampul palsu. ---------- */
function coverHtml(n, extraClass) {
  const cls = 'cover' + (extraClass ? ' ' + extraClass : '');
  if (n.cover_url) {
    return '<div class="' + cls + ' has-img"><img class="cover-img" src="' + esc(n.cover_url) + '" alt="Sampul ' + esc(n.title) + '" loading="lazy">' +
      '<span class="cover-genre">' + esc(novelGenres(n)[0] || '') + '</span>' +
      '<span class="cover-title">' + esc(n.title) + '</span></div>';
  }
  return '<div class="' + cls + '" style="' + coverStyle(n.hue) + '">' +
    '<span class="cover-genre">' + esc(novelGenres(n)[0] || '') + '</span>' +
    '<span class="cover-title">' + esc(n.title) + '</span></div>';
}

function trendCard(n) {
  return '<article class="trend-card">' +
    '<a href="#/novel/' + esc(n.id) + '" aria-label="Buka ' + esc(n.title) + '">' +
    coverHtml(n) +
    '<div class="trend-title">' + esc(n.title) + '</div>' +
    '<div class="trend-tag">' + esc(genreListText(n)) + (n.status === 'Tamat' ? ' &middot; Tamat' : '') + '</div></a></article>';
}

function browseCard(n) {
  return '<article class="novel-card">' +
    '<a href="#/novel/' + esc(n.id) + '" aria-label="Buka ' + esc(n.title) + '">' +
    coverHtml(n) + '</a>' +
    '<div class="card-body"><h3><a href="#/novel/' + esc(n.id) + '">' + esc(n.title) + '</a></h3>' +
    '<p class="card-synopsis">' + esc(n.synopsis) + '</p>' +
    '<div class="card-meta">' +
    '<span class="badge ' + (n.status === 'Tamat' ? 'badge-done' : n.status === 'Menunggu Kurasi' ? 'badge-pending' : 'badge-ongoing') + '">' + esc(n.status) + '</span>' +
    '<span class="badge badge-genre ' + genreClass(novelGenres(n)[0]) + '">' + esc(genreListText(n)) + '</span>' +
    '</div></div></article>';
}

function recCard(n) {
  const rating = avgRating(n);
  return '<article class="novel-card">' +
    '<a href="#/novel/' + esc(n.id) + '" aria-label="Buka ' + esc(n.title) + '">' +
    coverHtml(n) + '</a>' +
    '<div class="card-body"><h3><a href="#/novel/' + esc(n.id) + '">' + esc(n.title) + '</a></h3>' +
    '<p class="card-author">oleh ' + esc(n.author) + '</p>' +
    '<div class="card-meta"><span>' + stars(rating) + ' ' + (rating ? rating.toFixed(1) : '-') + '</span></div>' +
    '</div></article>';
}

function setActiveNav(route) {
  updateThemeButtons();
  document.querySelectorAll('[data-route]').forEach(a => {
    a.classList.toggle('active', a.getAttribute('data-route') === route);
  });
  const nav = document.getElementById('mainNav');
  if (nav) nav.classList.remove('open');
  const ham = document.getElementById('hamburger');
  if (ham) ham.setAttribute('aria-expanded', 'false');
  window.scrollTo(0, 0);
}

function renderAuthArea() {
  const area = document.getElementById('authArea');
  const session = getSession();
  if (!area) return;
  if (session) {
    area.innerHTML = '<a class="nav-user" href="#/akun" title="' + esc(session.display_name || session.username) + '">Halo, ' + esc(session.display_name || session.username) + '</a>' +
      '<button class="btn-logout" type="button" id="logoutBtn">Keluar</button>';
    updateBottomAuthLink();
    const btn = document.getElementById('logoutBtn');
    if (btn) btn.addEventListener('click', logout);
  } else {
    area.innerHTML = '<a class="btn-login" href="#/masuk">Masuk</a>';
  }
  updateBottomAuthLink();
}

/* Tautan Akun/Masuk di navigasi bawah ponsel mengikuti status masuk. */
function updateBottomAuthLink() {
  const link = document.getElementById('bottomAuthLink');
  if (!link) return;
  const session = getSession();
  const label = link.querySelector('span');
  if (session) {
    link.setAttribute('href', '#/akun');
    link.setAttribute('data-route', 'account');
    if (label) label.textContent = 'Akun';
  } else {
    link.setAttribute('href', '#/masuk');
    link.setAttribute('data-route', 'auth');
    if (label) label.textContent = 'Masuk';
  }
}

function apiErrorBox() {
  if (!apiError) return '';
  return '<div class="error-box"><strong>Gagal memuat data.</strong><br>Periksa koneksi internetmu, lalu muat ulang halaman.</div>';
}

function afterLoginTarget() {
  try { return sessionStorage.getItem('sbmedia_after_login') || '#/'; }
  catch (e) { return '#/'; }
}
function goAfterLogin() {
  let target = '#/';
  try { target = sessionStorage.getItem('sbmedia_after_login') || '#/'; sessionStorage.removeItem('sbmedia_after_login'); } catch (e) { /* abaikan */ }
  location.hash = target;
}

/* ---------- Halaman: Beranda (pola Wattpad/NovelToon) ----------
   Carousel banner, lalu "Sedang Tren" (baris geser horizontal
   dengan chevron), "Terbaru" (grid 5 kolom), "Jelajahi Genre".
   Tanpa statistik, tanpa section penjelasan panjang. Info undian
   HANYA di slide carousel dan di halaman Tentang. ---------- */
async function renderHome() {
  setActiveNav('home');
  const novels = await fetchNovels();
  NOVELS_CACHE = novels;
  const sorted = [...novels].sort((a, b) => (b.reads || 0) - (a.reads || 0));
  const trending = sorted.slice(0, 10);
  const newest = [...novels].sort((a, b) => (b.id || '').localeCompare(a.id || '')).slice(0, 10);
  const genreCounts = {};
  novels.forEach(n => { novelGenres(n).forEach(g => { genreCounts[g] = (genreCounts[g] || 0) + 1; }); });
  const genreList = GENRES.filter(g => g !== 'Semua');
  appEl.innerHTML =
    carouselHtml() +
    apiErrorBox() +
    '<div class="section-head"><h2>Sedang Tren</h2>' +
    '<div class="trend-nav"><button type="button" id="trendPrev" aria-label="Geser ke kiri">' + icon('chevL', 20) + '</button>' +
    '<button type="button" id="trendNext" aria-label="Geser ke kanan">' + icon('chevR', 20) + '</button></div></div>' +
    (trending.length ? '<div class="trend-row" id="trendRow">' + trending.map(trendCard).join('') + '</div>' : '<p class="empty">Belum ada novel.' + (isApiMode() ? '' : ' Sambungkan API untuk mulai menulis.') + '</p>') +
    '<div class="section-head"><h2>Terbaru</h2><a class="section-link" href="#/jelajahi">Lihat Semua &rarr;</a></div>' +
    (newest.length ? '<div class="novel-grid">' + newest.map(trendCard).join('') + '</div>' : '') +
    '<div class="section-head"><h2>Jelajahi Genre</h2></div>' +
    '<div class="genre-grid">' + genreList.map(g =>
      '<a class="genre-card" href="#/jelajahi?genre=' + encodeURIComponent(g) + '">' +
      '<span class="genre-dot" style="' + coverStyle(genreHue(g)) + '">' + esc(g.charAt(0)) + '</span>' +
      '<span><b>' + esc(g) + '</b><span>' + (genreCounts[g] || 0) + ' novel</span></span></a>'
    ).join('') + '</div>';
  initCarousel();
  const row = document.getElementById('trendRow');
  const prevBtn = document.getElementById('trendPrev');
  const nextBtn = document.getElementById('trendNext');
  if (row) {
    const step = () => Math.max(200, row.clientWidth * 0.8);
    if (prevBtn) prevBtn.addEventListener('click', () => row.scrollBy({ left: -step(), behavior: 'smooth' }));
    if (nextBtn) nextBtn.addEventListener('click', () => row.scrollBy({ left: step(), behavior: 'smooth' }));
  }
}
function genreHue(genre) {
  const map = { 'Fantasi': 265, 'Romansa': 350, 'Misteri': 210, 'Horor': 150, 'Komedi': 45, 'Aksi': 0, 'Isekai': 190 };
  return map[genre] == null ? 280 : map[genre];
}

/* ---------- Halaman: Jelajahi (pola NovelToon/WebNovel) ----------
   Pil genre di atas grid, kotak cari, kartu vertikal: sampul,
   judul, sinopsis maksimal 2 baris — tanpa penulis di kartu. ---------- */
async function renderBrowse() {
  setActiveNav('browse');
  const novels = NOVELS_CACHE.length ? NOVELS_CACHE : await fetchNovels();
  NOVELS_CACHE = novels;
  appEl.innerHTML =
    '<div class="page-head"><h1>Jelajahi Novel</h1><p>Cari berdasarkan judul, penulis, atau genre.</p></div>' +
    apiErrorBox() +
    '<div class="browse-tools">' +
    '<div class="genre-chips" id="genreChips">' +
    GENRES.map(g => '<button class="chip' + (browseState.genre === g ? ' active' : '') + '" data-genre="' + esc(g) + '">' + esc(g) + '</button>').join('') +
    '</div>' +
    '<div class="browse-row"><div class="search-bar"><input id="fSearch" type="search" placeholder="Cari judul atau penulis…" value="' + esc(browseState.q) + '" aria-label="Cari novel"></div>' +
    '<select class="status-select" id="fStatus" aria-label="Filter status"><option>Semua</option><option>Berlanjut</option><option>Tamat</option></select></div>' +
    '</div>' +
    '<p class="browse-count" id="browseCount"></p>' +
    '<div id="browseResults"></div>';

  const statusSel = $('#fStatus');
  statusSel.value = browseState.status;
  function applyFilters() {
    browseState.q = ($('#fSearch').value || '').trim().toLowerCase();
    browseState.status = statusSel.value;
    const list = novels.filter(n => {
      const okQ = !browseState.q || n.title.toLowerCase().includes(browseState.q) || n.author.toLowerCase().includes(browseState.q) || novelGenres(n).join(' ').toLowerCase().includes(browseState.q);
      const okG = browseState.genre === 'Semua' || novelGenres(n).includes(browseState.genre);
      const okS = browseState.status === 'Semua' || n.status === browseState.status;
      return okQ && okG && okS;
    });
    $('#browseCount').textContent = 'Menampilkan ' + list.length + ' novel.';
    $('#browseResults').innerHTML = list.length
      ? '<div class="novel-grid">' + list.map(browseCard).join('') + '</div>'
      : '<p class="empty">' + (!novels.length && !isApiMode() ? 'Belum ada novel. Sambungkan API untuk mulai menulis.' : 'Tidak ada novel yang cocok dengan pencarianmu. Coba kata kunci atau genre lain.') + '</p>';
  }
  $('#fSearch').addEventListener('input', applyFilters);
  statusSel.addEventListener('change', applyFilters);
  document.querySelectorAll('#genreChips .chip').forEach(ch => {
    ch.addEventListener('click', () => {
      browseState.genre = ch.getAttribute('data-genre');
      document.querySelectorAll('#genreChips .chip').forEach(c => c.classList.toggle('active', c === ch));
      applyFilters();
    });
  });
  applyFilters();
}

/* ---------- Halaman: Pustaka (novel yang disimpan) ---------- */
async function renderLibrary() {
  setActiveNav('library');
  const novels = NOVELS_CACHE.length ? NOVELS_CACHE : await fetchNovels();
  NOVELS_CACHE = novels;
  const saved = novels.filter(n => isInLibrary(n.id));
  appEl.innerHTML =
    '<div class="page-head"><h1>Pustaka</h1><p>Novel yang kamu simpan dari halaman detail. Tersimpan di perangkat ini.</p></div>' +
    apiErrorBox() +
    (saved.length
      ? '<p class="browse-count">' + saved.length + ' novel tersimpan.</p><div class="novel-grid">' + saved.map(browseCard).join('') + '</div>'
      : '<p class="empty">Pustakamu masih kosong. Buka halaman detail novel lalu tekan "Tambah ke Pustaka".</p>');
}

/* ---------- Halaman: Detail Novel (pola WebNovel/NovelToon) ----------
   Breadcrumb, sampul besar di kiri, info kanan (penulis, metadata
   berikon, rating, tombol pil), tab Sinopsis/Bab, sinopsis
   terpotong + perluas, daftar bab BERNOMOR, "Anda Mungkin Juga
   Menyukai" (6 kartu: sampul, judul, penulis, rating), ulasan. ---------- */
async function renderDetail(id) {
  setActiveNav('browse');
  const novels = NOVELS_CACHE.length ? NOVELS_CACHE : await fetchNovels();
  NOVELS_CACHE = novels;
  const novel = novels.find(n => String(n.id) === String(id));
  if (!novel) {
    appEl.innerHTML = apiErrorBox() + '<p class="empty">Novel tidak ditemukan. <a href="#/jelajahi">Kembali ke Jelajahi</a></p>';
    return;
  }
  const session = getSession();
  const isOwner = !!(session && novel.author_id && String(session.author_id) === String(novel.author_id));
  const nextBabNum = (novel.chapters || []).filter(c => chapterTypeOf(c) === 'Bab').reduce((m, c) => Math.max(m, c.n || 0), 0) + 1;
  const rating = avgRating(novel);
  const first = novel.chapters && novel.chapters[0];
  const inLib = isInLibrary(novel.id);
  const sameGenre = (a, b) => novelGenres(a).some(g => novelGenres(b).includes(g));
  const recs = novels.filter(n => String(n.id) !== String(novel.id) && sameGenre(n, novel))
    .concat(novels.filter(n => String(n.id) !== String(novel.id) && !sameGenre(n, novel)))
    .slice(0, 6);
  appEl.innerHTML =
    '<nav class="breadcrumb" aria-label="Breadcrumb"><a href="#/">Beranda</a> / <a href="#/jelajahi?genre=' + encodeURIComponent(novelGenres(novel)[0] || '') + '">' + esc(novelGenres(novel)[0] || '') + '</a> / <b>' + esc(novel.title) + '</b></nav>' +
    '<div class="detail-hero">' + coverHtml(novel, 'detail-cover') +
    '<div class="detail-info"><h1>' + esc(novel.title) + '</h1>' +
    '<p class="detail-author">oleh <b>' + esc(novel.author) + '</b></p>' +
    '<div class="detail-meta-row">' +
    '<span>' + esc(genreListText(novel)) + '</span>' +
    '<span>' + esc(novel.status) + '</span>' +
    '<span>' + icon('book', 16) + ' ' + (novel.chapters ? novel.chapters.length : 0) + ' bab</span>' +
    '<span>' + icon('eye', 16) + ' ' + fmtNum(novel.reads) + ' dibaca</span>' +
    '</div>' +
    '<div class="detail-rating">' + stars(rating) + ' <strong>' + (rating ? rating.toFixed(1) : '-') + '</strong><span style="color:var(--muted)">dari ' + (novel.reviews || []).length + ' ulasan</span></div>' +
    '<div class="detail-actions">' +
    (first ? '<a class="btn btn-primary" href="#/baca/' + esc(novel.id) + '/' + esc(first.id) + '">Mulai Membaca</a>' : '') +
    '<button class="btn btn-outline" type="button" id="libBtn">' + icon('bookmark', 16) + ' ' + (inLib ? 'Tersimpan di Pustaka' : 'Tambah ke Pustaka') + '</button>' +
    (isOwner ? '<a class="btn btn-outline" href="#/edit-novel/' + esc(novel.id) + '">' + icon('pen', 16) + ' Edit Novel</a>' : '') +
    '</div></div></div>' +
    '<div class="detail-tabs" role="tablist">' +
    '<button type="button" class="active" id="tabSynopsis" role="tab" aria-selected="true">Sinopsis</button>' +
    '<button type="button" id="tabChapters" role="tab" aria-selected="false">Daftar Bab (' + (novel.chapters ? novel.chapters.length : 0) + ')</button>' +
    '</div>' +
    '<div class="detail-panel active" id="panelSynopsis">' +
    '<p class="synopsis-clamped" id="synText">' + esc(novel.synopsis) + '</p>' +
    '<button class="synopsis-more" type="button" id="synMore">Selengkapnya ' + icon('chevD', 16) + '</button></div>' +
    '<div class="detail-panel" id="panelChapters">' +
    '<ul class="chapter-list">' + (novel.chapters || []).map(c =>
      '<li><a href="#/baca/' + esc(novel.id) + '/' + esc(c.id) + '"><span><span class="ch-num">' + esc(chapterListLabel(c)) + '</span> ' + esc(c.title) + '</span><span>&rarr;</span></a>' +
      (isOwner ? '<a class="chapter-edit" href="#/edit-bab/' + esc(novel.id) + '/' + esc(c.id) + '">' + icon('pen', 14) + ' Edit</a>' : '') + '</li>'
    ).join('') + '</ul>' +
    (isOwner ?
      '<form class="form-card" id="addChapterForm" novalidate style="margin-top:20px"><h3>Tambah Bab</h3>' +
      '<div id="addChapterMsg"></div>' +
      '<div class="form-row two"><div><label for="acType">Jenis <span class="req">*</span></label><select id="acType">' + chapterTypeOpts('Bab') + '</select><p class="hint">Kamu yang menentukan: Prolog, Epilog, atau Bab.</p></div>' +
      '<div id="acNumberWrap"><label for="acNumber">Nomor Bab <span class="req">*</span></label><input id="acNumber" type="number" min="1" step="1" required value="' + nextBabNum + '"><p class="hint">Kamu yang menentukan nomor babnya. Hanya untuk jenis Bab.</p></div></div>' +
      '<div class="form-row"><label for="acTitle">Judul Bab <span class="req">*</span></label><input id="acTitle" required maxlength="120" placeholder="Judul bab"></div>' +
      '<div class="form-row"><label for="acContent">Isi Bab <span class="req">*</span></label><textarea id="acContent" required style="min-height:220px" placeholder="Tulis isi bab di sini. Pisahkan paragraf dengan baris kosong."></textarea><p class="hint"><span id="acCount">0 kata</span> — minimal 1500 kata per bab.</p></div>' +
      '<button class="btn btn-primary" type="submit">Terbitkan Bab</button></form>'
      : '') + '</div>' +
    (recs.length ? '<h2 class="section-title">Anda Mungkin Juga Menyukai</h2><div class="novel-grid">' + recs.map(recCard).join('') + '</div>' : '') +
    '<h2 class="section-title">Ulasan Pembaca</h2>' +
    '<div id="reviewList">' + ((novel.reviews || []).length ? (novel.reviews || []).map(r =>
      '<div class="review"><div class="review-head"><b>' + esc(r.name) + '</b><span>' + stars(r.rating) + '</span><time>' + esc(r.date || '') + '</time></div><p>' + esc(r.comment) + '</p></div>'
    ).join('') : '<p class="empty">Belum ada ulasan. Jadilah yang pertama memberi ulasan.</p>') + '</div>' +
    '<form class="review-form" id="reviewForm"><h3>Tulis Ulasanmu</h3>' +
    '<div class="form-row"><label for="rvName">Nama <span class="req">*</span></label><input id="rvName" required maxlength="60" placeholder="Namamu"></div>' +
    '<div class="form-row"><label for="rvRating">Rating <span class="req">*</span></label><select id="rvRating"><option value="5">5 — Sangat bagus</option><option value="4">4 — Bagus</option><option value="3">3 — Cukup</option><option value="2">2 — Kurang</option><option value="1">1 — Tidak suka</option></select></div>' +
    '<div class="form-row"><label for="rvComment">Ulasan <span class="req">*</span></label><textarea id="rvComment" required maxlength="1000" placeholder="Apa yang kamu suka dari novel ini?"></textarea></div>' +
    '<p id="rvMsg"></p><button class="btn btn-primary" type="submit">Kirim Ulasan</button></form>';

  const libBtn = document.getElementById('libBtn');
  if (libBtn) libBtn.addEventListener('click', () => {
    const added = toggleLibrary(novel.id);
    libBtn.innerHTML = icon('bookmark', 16) + ' ' + (added ? 'Tersimpan di Pustaka' : 'Tambah ke Pustaka');
  });
  const tabS = document.getElementById('tabSynopsis');
  const tabC = document.getElementById('tabChapters');
  const panelS = document.getElementById('panelSynopsis');
  const panelC = document.getElementById('panelChapters');
  function showTab(which) {
    const syn = which === 'synopsis';
    tabS.classList.toggle('active', syn);
    tabC.classList.toggle('active', !syn);
    tabS.setAttribute('aria-selected', syn);
    tabC.setAttribute('aria-selected', !syn);
    panelS.classList.toggle('active', syn);
    panelC.classList.toggle('active', !syn);
  }
  tabS.addEventListener('click', () => showTab('synopsis'));
  tabC.addEventListener('click', () => showTab('chapters'));
  const synMore = document.getElementById('synMore');
  const synText = document.getElementById('synText');
  synMore.addEventListener('click', () => {
    const clamped = synText.classList.toggle('synopsis-clamped');
    synMore.innerHTML = (clamped ? 'Selengkapnya ' : 'Tutup ') + icon('chevD', 16);
  });

  $('#reviewForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = $('#rvName').value.trim();
    const comment = $('#rvComment').value.trim();
    const ratingVal = parseInt($('#rvRating').value, 10);
    const msg = $('#rvMsg');
    if (!name || !comment) { msg.textContent = 'Nama dan ulasan wajib diisi.'; msg.style.color = '#8c1d1d'; return; }
    try {
      await submitReview(novel.id, { name, rating: ratingVal, comment, date: new Date().toISOString().slice(0, 10) });
      msg.textContent = 'Terima kasih! Ulasanmu sudah terkirim.';
      msg.style.color = '#14532d';
      e.target.reset();
      setTimeout(() => renderDetail(id), 800);
    } catch (err) {
      msg.textContent = 'Gagal mengirim ulasan: ' + (err.message || 'coba lagi sebentar lagi.');
      msg.style.color = '#8c1d1d';
    }
  });

  /* --- Tambah Bab (hanya pemilik novel) --- */
  const addChapterForm = document.getElementById('addChapterForm');
  if (addChapterForm) {
    const acContent = document.getElementById('acContent');
    const acCount = document.getElementById('acCount');
    if (acContent && acCount) {
      acContent.addEventListener('input', () => {
        acCount.textContent = acContent.value.trim().split(/\s+/).filter(Boolean).length + ' kata';
      });
    }
    /* Jenis bukan Bab (Prolog/Epilog/Interlude) tidak memakai nomor bab. */
    const acType = document.getElementById('acType');
    const acNumberWrap = document.getElementById('acNumberWrap');
    function syncChapterType() {
      const isBab = acType.value === 'Bab';
      acNumberWrap.style.display = isBab ? '' : 'none';
      document.getElementById('acNumber').required = isBab;
    }
    if (acType) { acType.addEventListener('change', syncChapterType); syncChapterType(); }
    addChapterForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const msg = document.getElementById('addChapterMsg');
      const typeVal = document.getElementById('acType').value;
      const numVal = typeVal === 'Bab' ? parseInt(document.getElementById('acNumber').value, 10) : null;
      const title = document.getElementById('acTitle').value.trim();
      const content = acContent.value.trim();
      const words = content.split(/\s+/).filter(Boolean).length;
      if (!title || !content) { msg.innerHTML = '<div class="form-error">Judul dan isi bab wajib diisi.</div>'; return; }
      if (typeVal === 'Bab') {
        if (!numVal || numVal < 1) { msg.innerHTML = '<div class="form-error">Nomor bab harus angka 1 atau lebih.</div>'; return; }
        if ((novel.chapters || []).some(c => chapterTypeOf(c) === 'Bab' && c.n === numVal)) { msg.innerHTML = '<div class="form-error">Nomor bab ' + numVal + ' sudah dipakai. Pilih nomor lain.</div>'; return; }
      }
      if (words < 1500) { msg.innerHTML = '<div class="form-error">Isi bab minimal 1500 kata. Saat ini baru ' + words + ' kata.</div>'; return; }
      try {
        const chapBody = { novel_id: novel.id, chapter_type: typeVal, title: title, content: content };
        if (typeVal === 'Bab') chapBody.chapter_number = numVal;
        await apiRequest('/api/chapters', { method: 'POST', body: JSON.stringify(chapBody) });
        NOVELS_CACHE = [];
        msg.innerHTML = '<div class="form-ok">' + esc(typeVal === 'Bab' ? 'Bab ' + numVal : typeVal) + ' sudah tayang!</div>';
        setTimeout(() => renderDetail(id), 800);
      } catch (err) {
        msg.innerHTML = '<div class="form-error">Gagal mengirim bab: ' + esc(err.message || 'coba lagi sebentar lagi.') + '</div>';
      }
    });
  }
}

/* ---------- Halaman: Baca Bab (pola Wattpad/WebNovel) ----------
   Header minimal (panah kembali + judul di tengah), kolom putih
   sempit, sampul kecil di tengah atas, judul novel tebal di
   tengah, judul bab, paragraf rata kiri, tombol Bab Sebelumnya /
   Bab Berikutnya, lalu komentar/ulasan. ---------- */
async function renderReader(novelId, chapterId) {
  setActiveNav('browse');
  const novels = NOVELS_CACHE.length ? NOVELS_CACHE : await fetchNovels();
  NOVELS_CACHE = novels;
  const novel = novels.find(n => String(n.id) === String(novelId));
  if (!novel) { appEl.innerHTML = '<p class="empty">Novel tidak ditemukan.</p>'; return; }
  const idx = (novel.chapters || []).findIndex(c => String(c.id) === String(chapterId));
  const ch = idx >= 0 ? novel.chapters[idx] : null;
  if (!ch) { appEl.innerHTML = '<p class="empty">Bab tidak ditemukan.</p>'; return; }
  incrementReads(novel.id);
  const content = await fetchChapterContent(novel.id, ch.id);
  const prev = idx > 0 ? novel.chapters[idx - 1] : null;
  const next = idx < novel.chapters.length - 1 ? novel.chapters[idx + 1] : null;
  appEl.innerHTML =
    '<div class="reader-top"><a href="#/novel/' + esc(novel.id) + '">' + icon('chevL', 20) + ' Kembali</a>' +
    '<h2>' + esc(novel.title) + '</h2><button class="btn btn-outline btn-small reader-theme-btn" type="button" data-theme-toggle></button></div>' +
    '<article class="reader-body">' +
    '<h1 class="reader-chapter-title">' + esc(chapterLabel(ch)) + ': ' + esc(ch.title) + '</h1>' +
    '<div class="reader-text">' + (content ? para(content) : '<p>Isi bab belum tersedia.</p>') + '</div></article>' +
    '<div class="reader-nav">' +
    (prev ? '<a class="btn btn-outline" href="#/baca/' + esc(novel.id) + '/' + esc(prev.id) + '">&larr; ' + esc(chapterLabel(prev)) + '</a>' : '<span></span>') +
    (next ? '<a class="btn btn-primary" href="#/baca/' + esc(novel.id) + '/' + esc(next.id) + '">' + esc(chapterLabel(next)) + ' &rarr;</a>' : '<a class="btn btn-outline" href="#/novel/' + esc(novel.id) + '">Kembali ke Detail</a>') +
    '</div>' +
    '<div class="reader-comments"><h2 class="section-title">Komentar Pembaca</h2>' +
    ((novel.reviews || []).length ? (novel.reviews || []).map(r =>
      '<div class="review"><div class="review-head"><b>' + esc(r.name) + '</b><span>' + stars(r.rating) + '</span><time>' + esc(r.date || '') + '</time></div><p>' + esc(r.comment) + '</p></div>'
    ).join('') : '<p class="empty">Belum ada komentar untuk novel ini.</p>') +
    '<p style="text-align:center"><a class="btn btn-outline" href="#/novel/' + esc(novel.id) + '">Tulis Ulasan di Halaman Detail</a></p></div>';
}

/* ---------- Halaman: Tulis Novel ----------
   TIDAK meminta alamat kontak penulis. Penulis masuk dulu dengan akun,
   nama penulis terisi otomatis dari akun dan tidak bisa diubah. */
function renderWrite() {
  setActiveNav('write');
  const session = getSession();
  if (!session) {
    try { sessionStorage.setItem('sbmedia_after_login', '#/tulis'); } catch (e) { /* abaikan */ }
    appEl.innerHTML =
      '<div class="page-head"><h1>Tulis Novel</h1><p>Kirim naskah novelmu ke Nara Novel. Naskahmu langsung tayang di website setelah dikirim.</p></div>' +
      '<div class="login-required"><h2>Masuk dulu untuk menulis</h2>' +
      '<p>Untuk mengirim naskah, kamu perlu punya akun penulis. Daftar gratis — cukup username, nama tampilan, dan kata sandi. Nama penulis di naskahmu akan mengikuti nama akunmu.</p>' +
      '<p><a class="btn btn-primary" href="#/masuk">Masuk</a> &nbsp; <a class="btn btn-outline" href="#/daftar">Daftar Akun Penulis</a></p></div>';
    return;
  }
  appEl.innerHTML =
    '<div class="page-head"><h1>Tulis Novel</h1><p>Kirim naskah novelmu ke Nara Novel. Naskahmu langsung tayang di website setelah dikirim.</p></div>' +
    '<div class="lucky-box"><b>Jika beruntung, novel Anda akan diadaptasi.</b>' +
    '<p>Novel yang sudah tayang otomatis ikut Undian Penulis setiap 3 bulan. Jika novelmu terpilih, SB_Media akan mengadaptasinya dan menghubungimu lewat pengumuman resmi.</p></div>' +
    '<form class="form-card" id="writeForm" novalidate>' +
    '<div id="writeMsg"></div>' +
    (!isApiMode() ? '<div class="form-error">Pengiriman naskah membutuhkan koneksi API. Sambungkan API Edge Function dulu (lihat README) — naskah tidak disimpan di perangkat ini.</div>' : '') +
    '<div class="form-row"><label for="wTitle">Judul Novel <span class="req">*</span></label><input id="wTitle" required maxlength="120" placeholder="Contoh: Pedang Cahaya Arunika"></div>' +
    '<div class="form-row"><label for="wAuthor">Nama Penulis</label><input id="wAuthor" readonly value="' + esc(session.display_name || session.username) + '"><p class="hint">Nama penulis mengikuti akunmu (' + esc(session.username) + ') dan tidak bisa diubah di sini.</p></div>' +
    '<div class="form-row"><label>Genre <span class="req">*</span></label>' + genreCheckboxesHTML('wGenre', []) + '</div>' +
    '<div class="form-row"><label for="wCover">Sampul Novel (opsional)</label><input id="wCover" type="file" accept="image/jpeg,image/png,image/webp"><p class="hint">JPG, PNG, atau WebP, maksimal 2 MB. Bila tidak diunggah, sampul memakai placeholder warna.</p><div class="cover-preview" id="coverPreview" hidden><img id="coverPreviewImg" alt="Pratinjau sampul novel"><button class="btn btn-outline btn-small" type="button" id="coverRemoveBtn">Hapus sampul</button></div><p class="cover-error" id="coverError" hidden></p></div>' +
    '<div class="form-row"><label for="wSynopsis">Sinopsis <span class="req">*</span></label><textarea id="wSynopsis" required maxlength="1000" placeholder="Ceritakan novelmu dalam beberapa kalimat: tokohnya siapa, konfliknya apa, dan kenapa pembaca harus membacanya."></textarea></div>' +
    '<div class="form-row"><label for="wChapterType">Jenis Bab Pertama <span class="req">*</span></label><select id="wChapterType">' + chapterTypeOpts('Bab') + '</select><p class="hint">Kamu yang menentukan: postingan pertama boleh Prolog, Epilog, atau langsung Bab 1.</p></div>' +
    '<div class="form-row"><label for="wChapterTitle">Judul Bab Pertama <span class="req">*</span></label><input id="wChapterTitle" required maxlength="120" placeholder="Contoh: Pedang di Reruntuhan"></div>' +
    '<div class="form-row"><label for="wChapter">Isi Bab Pertama <span class="req">*</span></label><textarea id="wChapter" required style="min-height:220px" placeholder="Tulis isi bab pertamamu di sini. Pisahkan paragraf dengan baris kosong."></textarea><p class="hint"><span id="wChapterCount">0 kata</span> — minimal 1500 kata per bab. Bab berikutnya bisa langsung ditambahkan dari halaman novelmu.</p></div>' +
    '<button class="btn btn-primary" type="submit">Kirim Naskah</button>' +
    '<div class="anti-fraud"><b>' + icon('alert', 16) + ' Waspada penipuan.</b> Kontak resmi SB_Media hanya melalui <strong>sakurabeatmedia@gmail.com</strong>. SB_Media tidak pernah meminta biaya apa pun dan tidak pernah menghubungi penulis dari alamat lain.</div>' +
    '</form>';

  /* --- Sampul novel: pilih, pratinjau, hapus/ganti --- */
  let coverFile = null;
  const coverInput = document.getElementById('wCover');
  const coverPreview = document.getElementById('coverPreview');
  const coverPreviewImg = document.getElementById('coverPreviewImg');
  const coverError = document.getElementById('coverError');
  function validateCoverFile(file) {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return 'Format sampul harus JPG, PNG, atau WebP.';
    if (file.size > 2 * 1024 * 1024) return 'Ukuran sampul maksimal 2 MB.';
    return '';
  }
  coverInput.addEventListener('change', () => {
    const file = coverInput.files && coverInput.files[0];
    coverError.hidden = true;
    if (!file) { coverFile = null; coverPreview.hidden = true; return; }
    const err = validateCoverFile(file);
    if (err) {
      coverFile = null; coverInput.value = '';
      coverError.textContent = err; coverError.hidden = false;
      coverPreview.hidden = true; return;
    }
    coverFile = file;
    const reader = new FileReader();
    reader.onload = () => { coverPreviewImg.src = reader.result; coverPreview.hidden = false; };
    reader.readAsDataURL(file);
  });
  document.getElementById('coverRemoveBtn').addEventListener('click', () => {
    coverFile = null; coverInput.value = '';
    coverPreview.hidden = true; coverError.hidden = true;
  });

  /* --- Pilih genre (maks 4, boleh tulis sendiri) --- */
  const wPick = document.getElementById('wGenrePick');
  if (wPick) {
    wPick.addEventListener('change', () => syncGenrePick('wGenre'));
    document.getElementById('wGenreCustom').addEventListener('input', () => syncGenrePick('wGenre'));
    syncGenrePick('wGenre');
  }

  /* --- Penghitung kata bab (minimal 1500 kata) --- */
  const chapterInput = document.getElementById('wChapter');
  const chapterCount = document.getElementById('wChapterCount');
  if (chapterInput && chapterCount) {
    chapterInput.addEventListener('input', () => {
      chapterCount.textContent = chapterInput.value.trim().split(/\s+/).filter(Boolean).length + ' kata';
    });
  }

  $('#writeForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = $('#writeMsg');
    const form = {
      title: $('#wTitle').value.trim(),
      author: session.display_name || session.username,
      authorId: session.author_id || null,
      genres: collectGenres('wGenre'),
      synopsis: $('#wSynopsis').value.trim(),
      chapterTitle: $('#wChapterTitle').value.trim(),
      chapterType: $('#wChapterType').value,
      chapterContent: $('#wChapter').value.trim()
    };
    if (!form.title || !form.synopsis || !form.chapterTitle || !form.chapterContent) {
      msg.innerHTML = '<div class="form-error">Semua kolom bertanda * wajib diisi.</div>'; return;
    }
    if (!form.genres.length || form.genres.length > MAX_GENRES) {
      msg.innerHTML = '<div class="form-error">Pilih 1 sampai 4 genre (boleh menulis genre sendiri).</div>'; return;
    }
    const chapterWords = form.chapterContent.split(/\s+/).filter(Boolean).length;
    if (chapterWords < 1500) {
      msg.innerHTML = '<div class="form-error">Isi bab minimal 1500 kata. Saat ini baru ' + chapterWords + ' kata.</div>'; return;
    }
    try {
      if (coverFile) {
        msg.innerHTML = '<div class="form-ok">Mengunggah sampul…</div>';
        form.coverUrl = await uploadCover(coverFile);
      }
      await submitNovel(form);
      NOVELS_CACHE = [];
      msg.innerHTML = '<div class="form-ok"><strong>Novelmu sudah tayang!</strong> Novelmu bisa langsung dibaca di Beranda dan Jelajahi. Bab berikutnya bisa ditambahkan dari halaman novelmu.</div>';
      e.target.reset();
      window.scrollTo(0, 0);
    } catch (err) {
      msg.innerHTML = '<div class="form-error">Gagal mengirim naskah: ' + esc(err.message || 'coba lagi sebentar lagi.') + '</div>';
    }
  });
}

/* ---------- Halaman: Masuk ---------- */
function renderLogin() {
  setActiveNav('auth');
  const session = getSession();
  if (session) {
    appEl.innerHTML =
      '<div class="page-head"><h1>Masuk</h1></div>' +
      '<div class="login-required"><h2>Kamu sudah masuk</h2>' +
      '<p>Kamu masuk sebagai <strong>' + esc(session.display_name || session.username) + '</strong> (@' + esc(session.username) + ').</p>' +
      '<p><a class="btn btn-primary" href="#/tulis">Tulis Novel</a> &nbsp; <button class="btn btn-outline" type="button" id="logoutBtn2">Keluar</button></p></div>';
    $('#logoutBtn2').addEventListener('click', logout);
    return;
  }
  appEl.innerHTML =
    '<div class="page-head"><h1>Masuk</h1><p>Masuk dengan akun penulis Nara Novel untuk mengirim naskah.</p></div>' +
    '<form class="form-card" id="loginForm" novalidate>' +
    '<div id="loginMsg"></div>' +
    '<div class="form-row"><label for="lUser">Username <span class="req">*</span></label><input id="lUser" required maxlength="40" autocomplete="username" placeholder="Username kamu"></div>' +
    '<div class="form-row"><label for="lPass">Kata Sandi <span class="req">*</span></label><input id="lPass" type="password" required autocomplete="current-password" placeholder="Kata sandimu"></div>' +
    '<button class="btn btn-primary" type="submit">Masuk</button>' +
    '<p class="auth-switch">Belum punya akun? <a href="#/daftar">Daftar akun penulis</a></p>' +
    '</form>';
  $('#loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = $('#loginMsg');
    try {
      const account = await loginAccount($('#lUser').value.trim(), $('#lPass').value);
      saveSession({ username: account.username, display_name: account.display_name, author_id: account.author_id || null, token: account.token });
      renderAuthArea();
      msg.innerHTML = '<div class="form-ok">Berhasil masuk. Selamat datang, <strong>' + esc(account.display_name || account.username) + '</strong>!</div>';
      setTimeout(goAfterLogin, 600);
    } catch (err) {
      msg.innerHTML = '<div class="form-error">' + esc(err.message || 'Gagal masuk. Coba lagi.') + '</div>';
    }
  });
}

/* ---------- Halaman: Daftar ---------- */
function renderRegister() {
  setActiveNav('auth');
  const session = getSession();
  if (session) {
    appEl.innerHTML =
      '<div class="page-head"><h1>Daftar</h1></div>' +
      '<div class="login-required"><h2>Kamu sudah punya akun dan sudah masuk</h2>' +
      '<p>Kamu masuk sebagai <strong>' + esc(session.display_name || session.username) + '</strong>.</p>' +
      '<p><a class="btn btn-primary" href="#/tulis">Tulis Novel</a></p></div>';
    return;
  }
  appEl.innerHTML =
    '<div class="page-head"><h1>Daftar Akun Penulis</h1><p>Akun gratis untuk mengirim naskah novel. Cukup username, nama tampilan, dan kata sandi.</p></div>' +
    '<form class="form-card" id="regForm" novalidate>' +
    '<div id="regMsg"></div>' +
    '<div class="form-row"><label for="rUser">Username <span class="req">*</span></label><input id="rUser" required maxlength="40" autocomplete="username" placeholder="Contoh: rania_kirana"><p class="hint">Huruf, angka, dan underscore saja, minimal 3 karakter. Username bersifat unik dan tidak bisa diubah.</p></div>' +
    '<div class="form-row"><label for="rName">Nama Tampilan <span class="req">*</span></label><input id="rName" required maxlength="80" placeholder="Nama yang tampil sebagai penulis, contoh: Rania Kirana"></div>' +
    '<div class="form-row two"><div><label for="rPass">Kata Sandi <span class="req">*</span></label><input id="rPass" type="password" required autocomplete="new-password" placeholder="Minimal 6 karakter"></div>' +
    '<div><label for="rPass2">Konfirmasi Kata Sandi <span class="req">*</span></label><input id="rPass2" type="password" required autocomplete="new-password" placeholder="Ulangi kata sandi"></div></div>' +
    '<button class="btn btn-primary" type="submit">Buat Akun</button>' +
    '<p class="auth-switch">Sudah punya akun? <a href="#/masuk">Masuk di sini</a></p>' +
    '<div class="anti-fraud"><b>Keamanan akun.</b> Kata sandimu tidak pernah disimpan dalam bentuk asli — yang disimpan hanya hash terenkripsi. Jangan memakai kata sandi yang sama dengan akun pentingmu yang lain.</div>' +
    '</form>';
  $('#regForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = $('#regMsg');
    try {
      const account = await registerAccount({
        username: $('#rUser').value.trim(),
        displayName: $('#rName').value.trim(),
        password: $('#rPass').value,
        passwordConfirm: $('#rPass2').value
      });
      saveSession({ username: account.username, display_name: account.display_name, author_id: account.author_id || null, token: account.token });
      renderAuthArea();
      msg.innerHTML = '<div class="form-ok">Akun berhasil dibuat. Selamat datang, <strong>' + esc(account.display_name || account.username) + '</strong>! Kamu bisa langsung menulis novel.</div>';
      setTimeout(goAfterLogin, 800);
    } catch (err) {
      msg.innerHTML = '<div class="form-error">' + esc(err.message || 'Gagal membuat akun. Coba lagi.') + '</div>';
    }
  });
}

/* ---------- Halaman: Tentang / Cara Kerja ---------- */
function renderAbout() {
  setActiveNav('about');
  appEl.innerHTML =
    '<div class="page-head"><h1>Tentang Nara Novel</h1><p>Tempat membaca novel pilihan dan mengirim naskah untuk penulis baru.</p></div>' +
    lotterySectionHtml() +
    '<div class="about-grid" style="margin-top:20px">' +
    '<div class="about-card"><h2>Apa itu Nara Novel?</h2><p>Nara Novel adalah platform baca dan tulis novel terbitan SB_Media, penerbit dan rumah kreatif dari Batam yang membuka pintu bagi penulis novel baru.</p><p>Semua novel di sini bisa dibaca gratis. Penulis bisa mengirim naskahnya, pembaca bisa memberi ulasan, dan naskah yang bagus mendapat kesempatan diadaptasi.</p></div>' +
    '<div class="about-card"><h2>Cara Kerja</h2><ol class="steps">' +
    '<li><strong>Daftar.</strong> Buat akun penulis: username, nama tampilan, dan kata sandi.</li>' +
    '<li><strong>Tulis.</strong> Isi formulir Tulis Novel: judul, genre, sinopsis, dan bab pertama. Nama penulis terisi otomatis dari akunmu.</li>' +
    '<li><strong>Langsung tayang.</strong> Naskahmu langsung tampil di website setelah dikirim — tidak ada antrean kurasi.</li>' +
    '<li><strong>Dibaca &amp; diulas.</strong> Pengunjung membaca naskahmu dan memberi rating serta ulasan. Jumlah pembaca dan ulasan menjadi sinyal naskah mana yang bagus.</li>' +
    '<li><strong>Jika beruntung, novel Anda akan diadaptasi.</strong> Penulis terpilih diumumkan lewat pengumuman resmi SB_Media.</li>' +
    '</ol></div>' +
    '<div class="about-card"><h2>Untuk Penulis</h2><p>Kirim bab pertama dan sinopsis yang kuat — kamu tidak perlu menunggu novelmu selesai untuk mengirim. Pastikan naskahmu karya orisinalmu sendiri. Novel yang tayang otomatis ikut Undian Penulis setiap 3 bulan.</p></div>' +
    '<div class="about-card"><h2>Festival Menulis</h2><p>Festival Menulis adalah lomba menulis novel bertema festival yang diadakan Nara Novel. Kirim novel bertema festival musim panas — karya terbaik tampil di Beranda dan dibaca ribuan pembaca.</p><p><a href="#/tulis">Ikut Festival Menulis</a></p></div>' +
    '<div class="about-card"><h2>Novel Terpopuler Bulan Ini</h2><p>Setiap bulan, Nara Novel menyusun peringkat novel paling banyak dibaca dan diulas di website ini. Peringkat dihitung dari jumlah pembaca dan ulasan selama bulan berjalan.</p><p><a href="#/jelajahi">Lihat novel terpopuler</a></p></div>' +
    '<div class="about-card"><h2>Untuk Pembaca</h2><p>Baca novel gratis, beri rating bintang 1–5 dan ulasan jujurmu. Ulasanmu membantu penulis berkembang dan membantu SB_Media memilih naskah yang layak diadaptasi.</p></div>' +
    '</div>' +
    '<div class="anti-fraud" style="margin-top:20px"><b>' + icon('alert', 16) + ' Waspada penipuan.</b> Kontak resmi SB_Media hanya melalui email <strong>sakurabeatmedia@gmail.com</strong>. Jika ada yang menghubungi dan mengatasnamakan SB_Media dari alamat lain, itu bukan dari kami.</div>';
}

/* ---------- Halaman: Tambah Bab (dari Akun / Novel Saya) ----------
   Tanpa sinopsis dan tanpa sampul — keduanya sudah ada dari tahap
   awal. Nomor bab ditentukan penulis sendiri. ---------- */
async function renderAddChapter(novelId) {
  setActiveNav('write');
  const session = getSession();
  if (!session) {
    try { sessionStorage.setItem('sbmedia_after_login', '#/tambah-bab/' + novelId); } catch (e) { /* abaikan */ }
    location.hash = '#/masuk';
    return;
  }
  const novels = NOVELS_CACHE.length ? NOVELS_CACHE : await fetchNovels();
  NOVELS_CACHE = novels;
  const novel = novels.find(n => String(n.id) === String(novelId));
  if (!novel) { appEl.innerHTML = '<p class="empty">Novel tidak ditemukan. <a href="#/akun">Kembali ke Akun Saya</a></p>'; return; }
  if (!novel.author_id || String(session.author_id) !== String(novel.author_id)) {
    appEl.innerHTML = '<p class="empty">Hanya pemilik novel yang bisa menambah bab.</p>';
    return;
  }
  const nextBabNum = (novel.chapters || []).filter(c => chapterTypeOf(c) === 'Bab').reduce((m, c) => Math.max(m, c.n || 0), 0) + 1;
  appEl.innerHTML =
    '<nav class="breadcrumb" aria-label="Breadcrumb"><a href="#/akun">Akun Saya</a> / <a href="#/novel/' + esc(novel.id) + '">' + esc(novel.title) + '</a> / <b>Tambah Bab</b></nav>' +
    '<div class="page-head"><h1>Tambah Bab — ' + esc(novel.title) + '</h1><p>Sinopsis dan sampul sudah ada dari tahap awal, jadi di sini cukup tulis bab barunya.</p></div>' +
    '<form class="form-card" id="addChapterForm" novalidate>' +
    '<div id="addChapterMsg"></div>' +
    '<div class="form-row two"><div><label for="acNumber">Nomor Bab <span class="req">*</span></label><input id="acNumber" type="number" min="1" step="1" required value="' + nextNum + '"><p class="hint">Kamu yang menentukan nomor babnya.</p></div>' +
    '<div><label for="acTitle">Judul Bab <span class="req">*</span></label><input id="acTitle" required maxlength="120" placeholder="Judul bab"></div></div>' +
    '<div class="form-row"><label for="acContent">Isi Bab <span class="req">*</span></label><textarea id="acContent" required style="min-height:260px" placeholder="Tulis isi bab di sini. Pisahkan paragraf dengan baris kosong."></textarea><p class="hint"><span id="acCount">0 kata</span> — minimal 1500 kata per bab.</p></div>' +
    '<button class="btn btn-primary" type="submit">Terbitkan Bab</button></form>';
  const acContent = document.getElementById('acContent');
  const acCount = document.getElementById('acCount');
  if (acContent && acCount) {
    acContent.addEventListener('input', () => {
      acCount.textContent = acContent.value.trim().split(/\s+/).filter(Boolean).length + ' kata';
    });
  }
  /* Jenis bukan Bab (Prolog/Epilog/Interlude) tidak memakai nomor bab. */
  const acType = document.getElementById('acType');
  const acNumberWrap = document.getElementById('acNumberWrap');
  function syncChapterType() {
    const isBab = acType.value === 'Bab';
    acNumberWrap.style.display = isBab ? '' : 'none';
    document.getElementById('acNumber').required = isBab;
  }
  if (acType) { acType.addEventListener('change', syncChapterType); syncChapterType(); }
  document.getElementById('addChapterForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = document.getElementById('addChapterMsg');
    const numVal = parseInt(document.getElementById('acNumber').value, 10);
    const title = document.getElementById('acTitle').value.trim();
    const content = acContent.value.trim();
    const words = content.split(/\s+/).filter(Boolean).length;
    if (!title || !content) { msg.innerHTML = '<div class="form-error">Judul dan isi bab wajib diisi.</div>'; return; }
    if (!numVal || numVal < 1) { msg.innerHTML = '<div class="form-error">Nomor bab harus angka 1 atau lebih.</div>'; return; }
    if ((novel.chapters || []).some(c => c.n === numVal)) { msg.innerHTML = '<div class="form-error">Nomor bab ' + numVal + ' sudah dipakai. Pilih nomor lain.</div>'; return; }
    if (words < 1500) { msg.innerHTML = '<div class="form-error">Isi bab minimal 1500 kata. Saat ini baru ' + words + ' kata.</div>'; return; }
    try {
      await apiRequest('/api/chapters', { method: 'POST', body: JSON.stringify({ novel_id: novel.id, chapter_number: numVal, title: title, content: content }) });
      NOVELS_CACHE = [];
      msg.innerHTML = '<div class="form-ok">Bab ' + numVal + ' sudah tayang!</div>';
      setTimeout(() => { location.hash = '#/novel/' + novel.id; }, 800);
    } catch (err) {
      msg.innerHTML = '<div class="form-error">Gagal mengirim bab: ' + esc(err.message || 'coba lagi sebentar lagi.') + '</div>';
    }
  });
}

/* ---------- Halaman: Edit Novel (naskah yang sudah terbit) ----------
   Pusat edit lengkap untuk pemilik novel: judul, genre, status,
   sinopsis, sampul, DAN isi tiap bab (lewat daftar Bab-bab Novel
   di bawah formulir). ---------- */
async function renderEditNovel(novelId) {
  setActiveNav('write');
  const session = getSession();
  if (!session) {
    try { sessionStorage.setItem('sbmedia_after_login', '#/edit-novel/' + novelId); } catch (e) { /* abaikan */ }
    location.hash = '#/masuk';
    return;
  }
  const novels = NOVELS_CACHE.length ? NOVELS_CACHE : await fetchNovels();
  NOVELS_CACHE = novels;
  const novel = novels.find(n => String(n.id) === String(novelId));
  if (!novel) { appEl.innerHTML = '<p class="empty">Novel tidak ditemukan.</p>'; return; }
  if (!novel.author_id || String(session.author_id) !== String(novel.author_id)) {
    appEl.innerHTML = '<p class="empty">Hanya pemilik novel yang bisa mengeditnya.</p>';
    return;
  }
  let coverUrl = novel.cover_url || null;
  let coverFile = null;
  appEl.innerHTML =
    '<nav class="breadcrumb" aria-label="Breadcrumb"><a href="#/akun">Akun Saya</a> / <a href="#/novel/' + esc(novel.id) + '">' + esc(novel.title) + '</a> / <b>Edit Novel</b></nav>' +
    '<div class="page-head"><h1>Edit Novel — ' + esc(novel.title) + '</h1><p>Ubah detail novel dan isi babnya — semua perubahan langsung tayang setelah disimpan.</p></div>' +
    '<form class="form-card" id="editNovelForm" novalidate>' +
    '<div id="editNovelMsg"></div>' +
    '<h3>Detail Novel</h3>' +
    '<div class="form-row"><label for="enTitle">Judul Novel <span class="req">*</span></label><input id="enTitle" required maxlength="120" value="' + esc(novel.title) + '"></div>' +
    '<div class="form-row"><label>Genre <span class="req">*</span></label>' + genreCheckboxesHTML('enGenre', novelGenres(novel)) + '</div>' +
    '<div class="form-row"><label for="enStatus">Status <span class="req">*</span></label><select id="enStatus">' +
      ['Berlanjut', 'Tamat'].map(s => '<option' + (s === novel.status ? ' selected' : '') + '>' + s + '</option>').join('') + '</select></div>' +
    '<div class="form-row"><label for="enSynopsis">Sinopsis <span class="req">*</span></label><textarea id="enSynopsis" required maxlength="1000" style="min-height:140px">' + esc(novel.synopsis) + '</textarea></div>' +
    '<div class="form-row"><label for="enCover">Sampul Novel</label>' +
    (novel.cover_url ? '<div class="cover-preview" id="coverCurrent"><img src="' + esc(novel.cover_url) + '" alt="Sampul saat ini" style="max-width:160px;border-radius:10px"><p class="hint">Sampul saat ini. Unggah sampul baru untuk menggantinya, atau tekan Hapus sampul.</p><button class="btn btn-outline btn-small" type="button" id="coverRemoveBtn">Hapus sampul</button></div>' : '<p class="hint">Belum ada sampul. Unggah sampul baru di bawah ini.</p>') +
    '<input id="enCover" type="file" accept="image/jpeg,image/png,image/webp" style="margin-top:10px"><p class="hint">JPG, PNG, atau WebP, maksimal 2 MB. Kosongkan bila tidak ingin mengubah sampul.</p><div class="cover-preview" id="coverPreview" hidden><img id="coverPreviewImg" alt="Pratinjau sampul baru"><p class="hint">Pratinjau sampul baru.</p></div><p class="cover-error" id="coverError" hidden></p></div>' +
    '<button class="btn btn-primary" type="submit">Simpan Perubahan</button></form>' +
    '<section class="account-section" style="margin-top:20px"><h2 class="section-title">Bab-bab Novel</h2>' +
    '<p class="hint">Edit isi tiap bab di sini — judul dan isi bab, bukan hanya judul novelnya.</p>' +
    ((novel.chapters && novel.chapters.length) ? '<ul class="chapter-list">' + novel.chapters.map(c =>
      '<li><a href="#/baca/' + esc(novel.id) + '/' + esc(c.id) + '"><span><span class="ch-num">' + esc(chapterListLabel(c)) + '</span> ' + esc(c.title) + '</span><span>&rarr;</span></a>' +
      '<a class="chapter-edit" href="#/edit-bab/' + esc(novel.id) + '/' + esc(c.id) + '">' + icon('pen', 14) + ' Edit Bab</a></li>'
    ).join('') + '</ul>' : '<p class="empty">Belum ada bab.</p>') +
    '<p style="margin-top:14px"><a class="btn btn-primary" href="#/tambah-bab/' + esc(novel.id) + '">' + icon('pen', 16) + ' Tambah Bab</a></p></section>';
  /* --- Pilih genre (maks 4, boleh tulis sendiri) --- */
  const enPick = document.getElementById('enGenrePick');
  if (enPick) {
    enPick.addEventListener('change', () => syncGenrePick('enGenre'));
    document.getElementById('enGenreCustom').addEventListener('input', () => syncGenrePick('enGenre'));
    syncGenrePick('enGenre');
  }
  const coverInput = document.getElementById('enCover');
  const coverPreview = document.getElementById('coverPreview');
  const coverPreviewImg = document.getElementById('coverPreviewImg');
  const coverError = document.getElementById('coverError');
  if (coverInput) coverInput.addEventListener('change', () => {
    const file = coverInput.files && coverInput.files[0];
    coverError.hidden = true;
    if (!file) { coverFile = null; coverPreview.hidden = true; return; }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 2 * 1024 * 1024) {
      coverError.textContent = 'Format sampul harus JPG, PNG, atau WebP dan maksimal 2 MB.';
      coverError.hidden = false;
      coverFile = null; coverInput.value = ''; coverPreview.hidden = true; return;
    }
    coverFile = file;
    const reader = new FileReader();
    reader.onload = () => { coverPreviewImg.src = reader.result; coverPreview.hidden = false; };
    reader.readAsDataURL(file);
  });
  const removeBtn = document.getElementById('coverRemoveBtn');
  if (removeBtn) removeBtn.addEventListener('click', () => {
    coverUrl = null;
    const cur = document.getElementById('coverCurrent');
    if (cur) cur.remove();
  });
  document.getElementById('editNovelForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = document.getElementById('editNovelMsg');
    const title = document.getElementById('enTitle').value.trim();
    const genres = collectGenres('enGenre');
    const novelStatus = document.getElementById('enStatus').value;
    const synopsis = document.getElementById('enSynopsis').value.trim();
    if (!title || !synopsis) { msg.innerHTML = '<div class="form-error">Judul dan sinopsis wajib diisi.</div>'; return; }
    if (!genres.length || genres.length > MAX_GENRES) { msg.innerHTML = '<div class="form-error">Pilih 1 sampai 4 genre (boleh menulis genre sendiri).</div>'; return; }
    try {
      let finalCover = coverUrl;
      if (coverFile) finalCover = await uploadCover(coverFile);
      await apiRequest('/api/novels/' + encodeURIComponent(novel.id), {
        method: 'PATCH',
        body: JSON.stringify({ author_id: session.author_id, title: title, genres: genres, novel_status: novelStatus, synopsis: synopsis, cover_url: finalCover }),
      });
      NOVELS_CACHE = [];
      msg.innerHTML = '<div class="form-ok">Perubahan sudah disimpan dan langsung tayang!</div>';
      setTimeout(() => { location.hash = '#/novel/' + novel.id; }, 800);
    } catch (err) {
      msg.innerHTML = '<div class="form-error">Gagal menyimpan: ' + esc(err.message || 'coba lagi sebentar lagi.') + '</div>';
    }
  });
}

/* ---------- Halaman: Edit Bab (bab yang sudah terbit) ----------
   Hanya pemilik novel. Judul dan isi bab bisa diubah; nomor bab
   tidak bisa diubah. Isi bab tetap minimal 1500 kata. ---------- */
async function renderEditChapter(novelId, chapterId) {
  setActiveNav('write');
  const session = getSession();
  if (!session) {
    try { sessionStorage.setItem('sbmedia_after_login', '#/edit-bab/' + novelId + '/' + chapterId); } catch (e) { /* abaikan */ }
    location.hash = '#/masuk';
    return;
  }
  const novels = NOVELS_CACHE.length ? NOVELS_CACHE : await fetchNovels();
  NOVELS_CACHE = novels;
  const novel = novels.find(n => String(n.id) === String(novelId));
  if (!novel) { appEl.innerHTML = '<p class="empty">Novel tidak ditemukan.</p>'; return; }
  const ch = (novel.chapters || []).find(c => String(c.id) === String(chapterId));
  if (!ch) { appEl.innerHTML = '<p class="empty">Bab tidak ditemukan.</p>'; return; }
  if (!novel.author_id || String(session.author_id) !== String(novel.author_id)) {
    appEl.innerHTML = '<p class="empty">Hanya pemilik novel yang bisa mengedit bab ini.</p>';
    return;
  }
  const content = await fetchChapterContent(novel.id, ch.id);
  const words = (content || '').trim().split(/\s+/).filter(Boolean).length;
  appEl.innerHTML =
    '<nav class="breadcrumb" aria-label="Breadcrumb"><a href="#/akun">Akun Saya</a> / <a href="#/novel/' + esc(novel.id) + '">' + esc(novel.title) + '</a> / <b>Edit ' + esc(chapterLabel(ch)) + '</b></nav>' +
    '<div class="page-head"><h1>Edit ' + esc(chapterLabel(ch)) + ' — ' + esc(novel.title) + '</h1><p>Ubah jenis, judul, dan isi bab. Nomor bab tidak bisa diubah. Perubahan langsung tayang setelah disimpan.</p></div>' +
    '<form class="form-card" id="editChapterForm" novalidate>' +
    '<div id="editChapterMsg"></div>' +
    '<div class="form-row"><label for="ecType">Jenis <span class="req">*</span></label><select id="ecType">' + chapterTypeOpts(chapterTypeOf(ch)) + '</select><p class="hint">Ubah Prolog jadi Bab, atau sebaliknya. Nomor bab tidak bisa diubah.</p></div>' +
    '<div class="form-row"><label for="ecTitle">Judul Bab <span class="req">*</span></label><input id="ecTitle" required maxlength="120" value="' + esc(ch.title) + '"></div>' +
    '<div class="form-row"><label for="ecContent">Isi Bab <span class="req">*</span></label><textarea id="ecContent" required style="min-height:260px">' + esc(content || '') + '</textarea><p class="hint"><span id="ecCount">' + words + ' kata</span> — minimal 1500 kata per bab.</p></div>' +
    '<button class="btn btn-primary" type="submit">Simpan Perubahan</button></form>' +
    '<section class="account-section" style="margin-top:20px"><h2 class="section-title">Bab-bab Novel</h2>' +
    '<p class="hint">Edit isi tiap bab di sini — judul dan isi bab, bukan hanya judul novelnya.</p>' +
    ((novel.chapters && novel.chapters.length) ? '<ul class="chapter-list">' + novel.chapters.map(c =>
      '<li><a href="#/baca/' + esc(novel.id) + '/' + esc(c.id) + '"><span><span class="ch-num">' + esc(chapterListLabel(c)) + '</span> ' + esc(c.title) + '</span><span>&rarr;</span></a>' +
      '<a class="chapter-edit" href="#/edit-bab/' + esc(novel.id) + '/' + esc(c.id) + '">' + icon('pen', 14) + ' Edit Bab</a></li>'
    ).join('') + '</ul>' : '<p class="empty">Belum ada bab.</p>') +
    '<p style="margin-top:14px"><a class="btn btn-primary" href="#/tambah-bab/' + esc(novel.id) + '">' + icon('pen', 16) + ' Tambah Bab</a></p></section>';
  const ecContent = document.getElementById('ecContent');
  const ecCount = document.getElementById('ecCount');
  if (ecContent && ecCount) {
    ecContent.addEventListener('input', () => {
      ecCount.textContent = ecContent.value.trim().split(/\s+/).filter(Boolean).length + ' kata';
    });
  }
  document.getElementById('editChapterForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = document.getElementById('editChapterMsg');
    const typeVal = document.getElementById('ecType').value;
    const title = document.getElementById('ecTitle').value.trim();
    const newContent = ecContent.value.trim();
    const w = newContent.split(/\s+/).filter(Boolean).length;
    if (!title || !newContent) { msg.innerHTML = '<div class="form-error">Judul dan isi bab wajib diisi.</div>'; return; }
    if (w < 1500) { msg.innerHTML = '<div class="form-error">Isi bab minimal 1500 kata. Saat ini baru ' + w + ' kata.</div>'; return; }
    try {
      await apiRequest('/api/chapters/' + encodeURIComponent(ch.id), {
        method: 'PATCH',
        body: JSON.stringify({ author_id: session.author_id, chapter_type: typeVal, title: title, content: newContent }),
      });
      NOVELS_CACHE = [];
      msg.innerHTML = '<div class="form-ok">' + esc(typeVal === 'Bab' ? 'Bab ' + ch.n : typeVal) + ' sudah diperbarui dan langsung tayang!</div>';
      setTimeout(() => { location.hash = '#/novel/' + novel.id; }, 800);
    } catch (err) {
      msg.innerHTML = '<div class="form-error">Gagal menyimpan: ' + esc(err.message || 'coba lagi sebentar lagi.') + '</div>';
    }
  });
}

/* ---------- Halaman: Akun Saya ----------
   Pola yang terlihat di Wattpad/Webnovel/NovelToon/Fizzo: menu
   akun lengkap hanya ada setelah masuk. Isinya di sini:
   Profil + statistik penulis, Novel Saya (dengan Tambah Bab
   dan Edit per novel), Pustaka, Pengaturan (mode malam/terang),
   dan Keluar. ---------- */
async function renderAccount() {
  setActiveNav('account');
  const session = getSession();
  if (!session) {
    try { sessionStorage.setItem('sbmedia_after_login', '#/akun'); } catch (e) { /* abaikan */ }
    location.hash = '#/masuk';
    return;
  }
  const novels = NOVELS_CACHE.length ? NOVELS_CACHE : await fetchNovels();
  NOVELS_CACHE = novels;
  const mine = novels.filter(n => n.author_id && String(n.author_id) === String(session.author_id));
  const totalBab = mine.reduce((s, n) => s + ((n.chapters || []).length), 0);
  const totalBaca = mine.reduce((s, n) => s + (n.reads || 0), 0);
  const totalUlasan = mine.reduce((s, n) => s + ((n.reviews || []).length), 0);
  const libCount = getLibraryIds().length;
  const initial = (session.display_name || session.username || 'N').trim().charAt(0).toUpperCase();
  appEl.innerHTML =
    '<div class="page-head"><h1>Akun Saya</h1><p>Kelola profil, novel, dan pengaturanmu.</p></div>' +
    '<div class="account-head">' +
    '<div class="account-avatar" aria-hidden="true">' + esc(initial) + '</div>' +
    '<div><h2>' + esc(session.display_name || session.username) + '</h2>' +
    '<p class="account-username">@' + esc(session.username) + ' · Penulis Nara Novel</p></div></div>' +
    '<div class="account-stats">' +
    '<div><b>' + mine.length + '</b><span>Novel</span></div>' +
    '<div><b>' + totalBab + '</b><span>Bab</span></div>' +
    '<div><b>' + fmtNum(totalBaca) + '</b><span>Dibaca</span></div>' +
    '<div><b>' + totalUlasan + '</b><span>Ulasan</span></div>' +
    '</div>' +
    '<section class="account-section"><h2 class="section-title">Novel Saya</h2>' +
    (mine.length ? mine.map(n =>
      '<div class="account-novel">' + coverHtml(n) +
      '<div class="account-novel-info"><b>' + esc(n.title) + '</b>' +
      '<span>' + esc(genreListText(n)) + ' · ' + esc(n.status) + '</span>' +
      '<span>' + (n.chapters ? n.chapters.length : 0) + ' bab · ' + fmtNum(n.reads) + ' dibaca</span></div>' +
      '<div class="account-novel-actions">' +
      '<a class="btn btn-outline btn-small" href="#/novel/' + esc(n.id) + '">Lihat</a>' +
      '<a class="btn btn-outline btn-small" href="#/tambah-bab/' + esc(n.id) + '">' + icon('pen', 14) + ' Tambah Bab</a>' +
      '<a class="btn btn-outline btn-small" href="#/edit-novel/' + esc(n.id) + '">Edit</a>' +
      '</div></div>'
    ).join('') : '<p class="empty">Kamu belum menulis novel. <a href="#/tulis">Tulis novel pertamamu</a>.</p>') +
    '<p style="margin-top:14px"><a class="btn btn-primary" href="#/tulis">' + icon('pen', 16) + ' Tulis Novel Baru</a></p></section>' +
    '<section class="account-section"><h2 class="section-title">Pustaka</h2>' +
    '<p>' + libCount + ' novel tersimpan di Pustakamu.</p>' +
    '<p><a class="btn btn-outline" href="#/pustaka">' + icon('bookmark', 16) + ' Buka Pustaka</a></p></section>' +
    '<section class="account-section"><h2 class="section-title">Pengaturan</h2>' +
    '<div class="setting-row"><div><b>Tampilan</b><p class="hint">Mode malam membuat latar situs gelap, enak dibaca di malam hari. Pilihanmu tersimpan di perangkat ini.</p></div>' +
    '<button class="btn btn-outline" type="button" data-theme-toggle></button></div>' +
    '<div class="setting-row"><div><b>Tentang Nara Novel</b><p class="hint">Platform baca dan tulis novel terbitan SB_Media. Novel yang tayang otomatis ikut Undian Penulis setiap 3 bulan.</p></div>' +
    '<a class="btn btn-outline" href="#/tentang">Buka</a></div></section>' +
    '<section class="account-section"><button class="btn btn-outline" type="button" id="accountLogout">Keluar</button></section>';
  const lb = document.getElementById('accountLogout');
  if (lb) lb.addEventListener('click', logout);
}

/* ---------- Router ---------- */
function route() {
  const rawHash = location.hash || '#/';
  const hash = rawHash.replace(/^#\//, '');
  const qIndex = hash.indexOf('?');
  const pathPart = qIndex >= 0 ? hash.slice(0, qIndex) : hash;
  const query = qIndex >= 0 ? new URLSearchParams(hash.slice(qIndex + 1)) : new URLSearchParams();
  const parts = pathPart.split('/').filter(Boolean);
  const page = parts[0] || '';
  if (page === '') return renderHome();
  if (page === 'jelajahi') {
    if (query.get('q') != null) browseState.q = query.get('q') || '';
    if (query.get('genre')) browseState.genre = query.get('genre');
    return renderBrowse();
  }
  if (page === 'pustaka') return renderLibrary();
  if (page === 'novel' && parts[1]) return renderDetail(decodeURIComponent(parts[1]));
  if (page === 'baca' && parts[1] && parts[2]) return renderReader(decodeURIComponent(parts[1]), decodeURIComponent(parts[2]));
  if (page === 'tulis') return renderWrite();
  if (page === 'tambah-bab' && parts[1]) return renderAddChapter(decodeURIComponent(parts[1]));
  if (page === 'edit-novel' && parts[1]) return renderEditNovel(decodeURIComponent(parts[1]));
  if (page === 'edit-bab' && parts[1] && parts[2]) return renderEditChapter(decodeURIComponent(parts[1]), decodeURIComponent(parts[2]));
  if (page === 'tentang') return renderAbout();
  if (page === 'masuk') return renderLogin();
  if (page === 'akun') return renderAccount();
  if (page === 'daftar') return renderRegister();
  appEl.innerHTML = '<p class="empty">Halaman tidak ditemukan. <a href="#/">Kembali ke Beranda</a></p>';
}

/* ---------- Inisialisasi ---------- */
document.getElementById('hamburger').addEventListener('click', () => {
  const nav = document.getElementById('mainNav');
  const open = nav.classList.toggle('open');
  document.getElementById('hamburger').setAttribute('aria-expanded', open ? 'true' : 'false');
});
/* Kotak cari di header: kirim ke #/jelajahi?q=... */
const headerSearchForm = document.getElementById('headerSearchForm');
if (headerSearchForm) headerSearchForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const q = document.getElementById('headerSearchInput').value.trim();
  browseState.q = q;
  browseState.genre = 'Semua';
  location.hash = '#/jelajahi?q=' + encodeURIComponent(q);
  document.getElementById('headerSearchForm').classList.remove('open');
});
/* Tombol ikon cari di ponsel: buka/tutup kotak cari */
const searchToggle = document.getElementById('searchToggle');
if (searchToggle) searchToggle.addEventListener('click', () => {
  const form = document.getElementById('headerSearchForm');
  const open = form.classList.toggle('open');
  searchToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  if (open) document.getElementById('headerSearchInput').focus();
});
window.addEventListener('hashchange', route);
applyTheme();
renderAuthArea();
route();
