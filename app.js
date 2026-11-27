/* ============================================================
   SB_Media — Novel: app.js
   Routing hash (#/), data lewat API perantara (Cloudflare
   Worker) dengan fallback Mode Demo, dan semua halaman:
   Beranda, Jelajahi, Detail, Baca, Tulis, Tentang, Masuk,
   Daftar.
   ------------------------------------------------------------
   KEAMANAN — BACA DULU:
   - TIDAK ADA kunci apa pun di file ini. Frontend hanya
     memanggil API Worker (alamatnya di config.js). Kunci
     Supabase dipegang Worker sebagai secrets di server.
   - Login memakai akun sederhana (tabel `authors`): username
     + kata sandi. Kata sandi TIDAK PERNAH disimpan dalam
     bentuk asli — yang disimpan hanya salt + hash SHA-256.
     Di Mode Demo, hash dibuat di browser (lihat registerDemo);
     ini HANYA untuk demo. Di mode API, hash dibuat di Worker.
   - Ini auth SEDERHANA untuk MVP, bukan auth kelas produksi
     seperti Supabase Auth. Token sesi hanyalah string acak
     yang disimpan di localStorage (bukan JWT aman produksi).
   - Form Tulis Novel TIDAK meminta alamat kontak penulis.
   ============================================================ */
'use strict';

/* ---------- Util ---------- */
const $ = (sel, el) => (el || document).querySelector(sel);
const appEl = document.getElementById('app');
const modeBanner = document.getElementById('modeBanner');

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
  bookmark: '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>'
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
   apiBase kosong = Mode Demo. Terisi = panggil Worker. ---------- */
const LS_LOCAL_KEY = 'sbmedia_local_novels';
const LS_REVIEWS_KEY = 'sbmedia_local_reviews';
const LS_READS_KEY = 'sbmedia_local_reads';
const LS_SESSION_KEY = 'sbmedia_auth_session';
const LS_AUTHORS_KEY = 'sbmedia_local_authors';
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
  { img: 'assets/banners/undian.jpg', alt: 'Undian Penulis SB_Media — gadis anime berkostum festival memegang tiket undian emas',
    kicker: 'Undian Penulis', title: 'Menulis Bisa Menang Jutaan Rupiah',
    text: 'Undian Penulis — setiap 3 bulan. Total hadiah jutaan rupiah. Novel yang tayang otomatis ikut undian.',
    cta: 'Tulis Novelmu', href: '#/tulis', countdown: true },
  { img: 'assets/banners/festival-menulis.jpg', alt: 'Festival Menulis SB_Media — gadis anime menulis novel di festival musim panas',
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
  return '<section class="carousel" id="eventCarousel" aria-label="Event SB_Media">' + slides +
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

/* ============================================================
   DATA DEMO — 6 novel contoh (tampil saat Supabase belum
   disambungkan). Setiap novel: 3 bab berisi teks sungguhan
   dan 2-3 ulasan contoh.
   ============================================================ */
const DEMO_NOVELS = [
  {
    id: 'demo-fantasi', title: 'Pedang Cahaya Arunika', author: 'Rania Kirana',
    genre: 'Fantasi', status: 'Berlanjut', hue: 265, reads: 12840,
    synopsis: 'Arunika, gadis desa yang bekerja sebagai pandai besi, menemukan pedang bercahaya di dalam reruntuhan kuno. Pedang itu memilihnya — dan sejak hari itu, kerajaan yang sedang berperang mengincar nyawanya.',
    chapters: [
      { id: 'demo-fantasi-b1', n: 1, title: 'Pedang di Reruntuhan',
        content: 'Arunika menghapus keringat di dahinya dengan punggung tangan yang sudah menghitam oleh abu tungku. Sudah tiga tahun ia bekerja di bengkel pandai besi milik pamannya, dan setiap hari rasanya sama saja: bunyi palu, percikan api, dan bau besi panas yang menempel di baju sampai malam. Namun hari itu berbeda, karena seorang pedagang tua datang membawa peta lusuh dan tawaran yang tidak masuk akal. Ia ingin Arunika menemaninya ke reruntuhan di utara desa, tempat yang selama ini dihindari semua orang karena katanya dihuni roh penjaga.\n\nArunika sebenarnya ingin menolak. Ia bukan petualang, ia hanya pandai besi yang tangannya lebih hafal palu daripada pedang. Tetapi pedagang itu menyebut nama ayahnya, seorang pandai besi yang hilang sepuluh tahun lalu di tempat yang sama, dan seketika kakinya terasa berat untuk melangkah pergi. Malam harinya, ketika desa sudah sepi dan hanya bunyi jangkrik yang terdengar, ia mengemasi perbekalan seadanya dan menyelipkan sebilah belati kecil di balik ikat pinggangnya.\n\nPerjalanan ke reruntuhan memakan waktu hampir seharian. Jalan setapaknya tertutup semak, dan semakin ke utara, udara terasa semakin dingin meski matahari masih tinggi. Pedagang itu berjalan di depan tanpa banyak bicara, hanya sesekali menoleh untuk memastikan Arunika masih mengikutinya. Ketika akhirnya mereka sampai di gerbang batu yang setengah roboh, Arunika merasakan sesuatu yang aneh: jantungnya berdetak lebih cepat, dan telapak tangannya terasa hangat tanpa sebab yang jelas.\n\nDi tengah reruntuhan itu, tertancap sebuah pedang di atas batu bundar. Bilahnya tidak berkarat sedikit pun, dan ketika Arunika mendekat, pedang itu memancarkan cahaya lembut berwarna keemasan. Pedagang tua itu tersenyum pahit dan berkata bahwa pedang itu sudah menunggu pemiliknya selama seratus tahun. Arunika mengulurkan tangan dengan ragu, dan begitu jemarinya menyentuh gagang pedang, cahaya itu menyebar ke seluruh tubuhnya seperti air hangat yang mengalir.\n\nSuara denting terdengar dari kejauhan, lalu tanah di bawah kaki mereka bergetar pelan. Dari balik pilar-pilar yang runtuh, muncul sosok-sosok berbaju zirah hitam yang matanya menyala merah. Pedagang itu menarik Arunika ke belakang dan berbisik agar ia tidak melepaskan pedang itu apa pun yang terjadi. Arunika menggenggam gagang pedang itu erat-erat, dan untuk pertama kalinya dalam hidupnya, ia merasa bahwa nasibnya tidak lagi ditentukan oleh orang lain.' },
      { id: 'demo-fantasi-b2', n: 2, title: 'Pilihan yang Tidak Bisa Ditolak',
        content: 'Prajurit-prajurit berbaju zirah hitam itu bergerak perlahan, seperti bayangan yang tidak terburu-buru karena tahu mangsanya tidak bisa lari. Arunika menahan napas dan menghitung jumlah mereka: enam orang, semuanya membawa pedang panjang yang ujungnya berasap tipis. Pedagang tua di sampingnya sudah gemetar, tetapi ia tetap berdiri di depan Arunika seperti perisai terakhir yang tersisa.\n\nSalah satu prajurit maju selangkah dan menyebut nama Arunika dengan suara yang berat dan dingin. Ia berkata bahwa pedang cahaya itu adalah milik kerajaan, dan siapa pun yang menyentuhnya harus dibawa menghadap raja. Arunika ingin tertawa mendengar itu, karena pedang itu sudah menunggu seratus tahun di tempat yang bahkan tidak ada di peta kerajaan, tetapi tawanya tertahan ketika ia melihat mata pedagang itu yang penuh ketakutan.\n\nKetika prajurit itu mengulurkan tangan untuk merebut pedang, cahaya keemasan dari bilah pedang tiba-tiba menyala lebih terang. Arunika tidak tahu apa yang ia lakukan — tubuhnya bergerak sendiri, mengangkat pedang dan menangkis serangan pertama dengan gerakan yang bahkan tidak pernah ia pelajari. Denting logam memenuhi reruntuhan, dan untuk sesaat, semua orang terdiam karena pedang seorang gadis pandai besi baru saja menahan pedang seorang prajurit kerajaan tanpa retak sedikit pun.\n\nPertarungan itu singkat tetapi terasa seperti seumur hidup. Arunika berhasil membuat para prajurit itu mundur, bukan karena ia lebih kuat, melainkan karena pedang itu seolah menuntun tangannya ke arah yang tepat. Ketika prajurit terakhir melarikan diri ke dalam hutan, pedagang tua itu terjatuh berlutut dan menangis. Ia mengaku bahwa ia adalah penjaga terakhir pedang itu, dan tugasnya selama ini adalah menunggu orang yang dipilih pedang, lalu membawanya pergi sebelum kerajaan menemukannya.\n\nMalam itu, di bawah langit yang dipenuhi bintang, Arunika akhirnya mengerti bahwa hidupnya yang tenang di bengkel sudah berakhir. Ia bisa memilih untuk kembali ke desa dan berpura-pura tidak pernah terjadi apa-apa, tetapi pedang itu tidak akan melepaskannya, dan kerajaan tidak akan berhenti mencarinya. Dengan suara yang masih bergetar, ia bertanya kepada pedagang tua itu ke mana mereka harus pergi, dan jawaban yang ia terima membuatnya terdiam: ke ibu kota, ke hadapan raja yang sama yang menginginkan pedang itu.' },
      { id: 'demo-fantasi-b3', n: 3, title: 'Jalan Menuju Ibu Kota',
        content: 'Pagi harinya, Arunika dan pedagang tua yang kini ia ketahui bernama Eko itu memulai perjalanan ke ibu kota dengan menyamar sebagai pedagang besi keliling. Mereka membawa gerobak berisi peralatan pandai besi, dan pedang cahaya itu disembunyikan di dasar gerobak, dibungkus kain tebal agar cahayanya tidak terlihat. Setiap kali melewati pos penjagaan, jantung Arunika berdegup kencang, takut ada prajurit yang mengenali wajahnya dari pengumuman yang mungkin sudah disebar.\n\nDi tengah perjalanan, mereka berhenti di sebuah desa kecil untuk beristirahat dan membeli perbekalan. Di warung makan, Arunika mendengar percakapan para pedagang tentang perang yang semakin memburuk di perbatasan utara. Raja dikabarkan sakit, dan para jenderal berebut kekuasaan sementara rakyat biasa yang menanggung akibatnya. Mendengar itu, Arunika mulai bertanya-tanya apakah pedang itu memilihnya bukan untuk berperang, melainkan untuk menghentikan perang itu sendiri.\n\nMalam harinya, ketika Eko sudah tertidur, Arunika duduk sendirian di dekat api unggun dan menatap pedang itu. Cahayanya yang lembut terasa menenangkan, berbeda sekali dengan senjata-senjata yang pernah ia tempa di bengkel pamannya. Ia teringat kata-kata ayahnya dulu, bahwa besi yang baik bukan yang paling tajam, melainkan yang paling jujur — besi yang ditempa untuk melindungi, bukan untuk melukai. Untuk pertama kalinya, ia merasa pedang itu bukan beban, melainkan tanggung jawab yang memang ditujukan padanya.\n\nKeesokan harinya, kabar buruk datang: sebuah rombongan prajurit kerajaan memasuki desa dan memeriksa setiap gerobak yang lewat. Arunika dan Eko tidak punya pilihan selain meninggalkan gerobak dan melarikan diri lewat hutan di belakang desa. Mereka berlari sampai napas terasa terbakar di dada, dan ketika akhirnya berhenti di tepi sungai, Arunika menyadari bahwa pedang itu masih ada di tangannya, cahayanya kini menyala lebih terang dari sebelumnya.\n\nDi seberang sungai, terlihat menara-menara ibu kota yang menjulang di kejauhan, diselimuti kabut pagi. Eko menunjuk ke arah menara tertinggi dan berkata bahwa di sanalah raja berada, dan di sanalah jawaban atas semua pertanyaan Arunika menanti. Arunika mengangguk pelan, mengencangkan genggaman pada pedang itu, dan melangkahkan kakinya ke dalam air sungai yang dingin. Perjalanan yang sebenarnya, ia sadari, baru saja dimulai.' }
    ],
    reviews: [
      { name: 'Dewi Lestari', rating: 5, comment: 'Baru tiga bab tapi dunianya sudah terasa hidup. Arunika bukan tokoh yang langsung hebat, dia belajar sambil jalan. Ditunggu bab berikutnya!', date: '20 Nov 2026' },
      { name: 'Fajar Nugroho', rating: 4, comment: 'Adegan pertarungannya enak dibaca, tidak bertele-tele. Semoga konflik kerajaannya digali lebih dalam lagi.', date: '22 Nov 2026' },
      { name: 'Sari Wulandari', rating: 5, comment: 'Pedang yang memilih pemiliknya itu klise, tapi penulis membawakannya dengan cara yang segar. Saya suka hubungan Arunika dan Eko.', date: '25 Nov 2026' }
    ]
  },
  {
    id: 'demo-romansa', title: 'Hujan di Ujung Senja', author: 'Sinta Maharani',
    genre: 'Romansa', status: 'Berlanjut', hue: 350, reads: 9840,
    synopsis: 'Nadia kembali ke kota kecil tempat ia dibesarkan untuk mengurus rumah peninggalan neneknya. Di sana ia bertemu lagi dengan Bima, cinta pertamanya, yang kini menjadi guru musik di sekolah yang dulu mereka datangi bersama.',
    chapters: [
      { id: 'demo-romansa-b1', n: 1, title: 'Rumah di Ujung Jalan',
        content: 'Hujan turun ketika bus yang ditumpangi Nadia memasuki kota kecil itu, dan bau tanah basah langsung menyambutnya begitu pintu bus terbuka. Sudah tujuh tahun ia tidak kembali ke sini, tujuh tahun sejak ia pergi ke ibu kota dengan koper besar dan janji pada dirinya sendiri untuk tidak menoleh ke belakang. Namun surat dari pengacara itu mengubah segalanya: neneknya telah tiada, dan rumah tua di ujung jalan kini menjadi miliknya.\n\nRumah itu berdiri di ujung jalan yang sama seperti dulu, dengan pagar kayu yang catnya sudah mengelupas dan pohon mangga besar di halaman depan. Nadia berdiri di depan pagar itu cukup lama, memandangi jendela-jendela yang gelap dan atap yang sebagian gentingnya sudah bergeser. Di dalam tasnya ada kunci rumah yang dikirim pengacara, dan di dalam dadanya ada perasaan campur aduk antara rindu dan rasa bersalah karena terlalu lama tidak pulang.\n\nBegitu pintu depan terbuka, aroma kayu tua dan buku-buku lama langsung menyergapnya. Semua masih seperti dulu: meja makan kayu jati, lemari piring yang pintunya sedikit miring, dan piano tua di sudut ruang tamu yang dulu sering dimainkan neneknya. Nadia menyentuh tuts piano itu dengan ujung jari, dan satu nada rendah terdengar pelan, seperti rumah itu sendiri yang sedang menyapanya kembali setelah sekian lama ditinggalkan.\n\nSore harinya, ketika Nadia sedang membersihkan debu di ruang tamu, terdengar ketukan di pintu depan. Di ambang pintu berdiri seorang laki-laki dengan payung basah dan senyum yang sangat ia kenal, meski wajahnya kini lebih dewasa dan rambutnya lebih pendek. Bima, cinta pertamanya semasa sekolah, tetangga yang dulu sering memanjat pohon mangga di halaman rumah ini bersamanya. Ia datang membawa sekotak kue dan kabar bahwa ia kini mengajar musik di sekolah lama mereka.\n\nPercakapan mereka malam itu berlangsung canggung sekaligus hangat, seperti dua orang yang saling mengenal tetapi sudah terlalu lama tidak bertemu. Bima bercerita tentang murid-muridnya, tentang piano sekolah yang sudah rusak, dan tentang betapa kota ini tidak banyak berubah. Nadia mendengarkan sambil sesekali melirik piano tua di sudut ruangan, dan tanpa sadar ia membayangkan bagaimana rasanya jika piano itu dimainkan lagi, di rumah ini, oleh dua orang yang dulu pernah bermimpi bersama.' },
      { id: 'demo-romansa-b2', n: 2, title: 'Lagu yang Tertinggal',
        content: 'Keesokan paginya, Nadia menemukan sebuah buku catatan bersampul cokelat di laci meja neneknya. Di dalamnya ada tulisan tangan neneknya yang rapi, berisi resep masakan, catatan keuangan, dan di halaman-halaman terakhir, lirik-lirik lagu yang tidak pernah ia dengar. Salah satu lirik itu ditulis dengan tinta yang berbeda, lebih baru, dan di bawahnya ada catatan kecil: untuk Nadia dan Bima, semoga kalian menemukan lagu ini lagi.\n\nNadia membawa buku itu ke sekolah tempat Bima mengajar, dan mereka membaca lirik itu bersama di ruang musik yang sepi. Bima mengambil gitar tua dari sudut ruangan dan mencoba memainkan melodi yang menurutnya cocok dengan lirik itu. Nada-nada pertama terdengar ragu, tetapi perlahan-lahan melodi itu menemukan bentuknya, dan Nadia merasa tenggorokannya tercekat karena lagu itu terasa seperti surat yang ditulis khusus untuk mereka berdua.\n\nSelama seminggu berikutnya, mereka menghabiskan sore hari di ruang musik itu, menyusun lagu demi lagu dari lirik-lirik nenek Nadia. Bima yang mengajari Nadia membaca not balok lagi, Nadia yang mengingatkan Bima pada melodi-melodi lama yang pernah mereka mainkan semasa sekolah. Di antara tawa dan perdebatan kecil tentang nada yang tepat, ada sesuatu yang pelan-pelan tumbuh kembali, sesuatu yang dulu pernah ada dan tidak pernah benar-benar hilang.\n\nNamun di tengah kehangatan itu, ada kenyataan yang menunggu Nadia di ibu kota: pekerjaannya, apartemennya, dan kehidupan yang sudah ia bangun selama tujuh tahun. Ia datang ke kota ini hanya untuk mengurus rumah dan menjualnya, bukan untuk tinggal. Setiap kali ia mengingat itu, dadanya terasa sesak, karena semakin lama ia di sini, semakin sulit membayangkan dirinya pergi lagi tanpa menoleh ke belakang.\n\nPada suatu sore yang hujan, ketika lagu mereka hampir selesai, Bima akhirnya bertanya dengan suara pelan apakah Nadia akan tetap tinggal. Nadia tidak langsung menjawab. Ia menatap jendela yang berembun dan mendengarkan bunyi hujan di atap sekolah, lalu berkata bahwa ia belum tahu, tetapi untuk pertama kalinya dalam tujuh tahun, ia merasa seperti sedang berada di rumah.' },
      { id: 'demo-romansa-b3', n: 3, title: 'Keputusan di Stasiun',
        content: 'Hari keberangkatan Nadia akhirnya tiba, dan stasiun kecil di kota itu dipenuhi kabut pagi. Ia sudah mengemasi kopernya, sudah berpamitan dengan tetangga, dan sudah menandatangani surat-surat yang diperlukan untuk rumah itu. Namun langkahnya terasa berat setiap kali ia mencoba berjalan menuju peron, seolah-olah kakinya sendiri tidak setuju dengan keputusan yang sudah ia buat semalam.\n\nBima datang tepat sebelum kereta berangkat, tanpa payung, bajunya basah oleh gerimis. Ia tidak membawa kue atau buku catatan kali ini, hanya sebuah kaset kecil berisi rekaman lagu yang mereka susun bersama. Ia menyerahkan kaset itu kepada Nadia dan berkata bahwa lagu itu milik mereka berdua, dan di mana pun Nadia berada, lagu itu akan selalu mengingatkannya bahwa ada tempat yang menunggunya pulang.\n\nDi dalam kereta, Nadia memejamkan mata dan mendengarkan lagu itu melalui earphone, dan untuk pertama kalinya ia membiarkan dirinya menangis tanpa menahan-nahan. Ia menangis bukan karena sedih semata, melainkan karena akhirnya ia mengerti apa yang selama ini ia cari di ibu kota dan tidak pernah ia temukan: perasaan menjadi bagian dari suatu tempat, dan seseorang yang mengenalnya bukan dari apa yang ia capai, melainkan dari siapa dirinya.\n\nKetika kereta berhenti di stasiun berikutnya, Nadia membuat keputusan yang mengejutkan dirinya sendiri. Ia turun dari kereta dengan kopernya, membeli tiket kembali ke kota kecil itu, dan mengirim pesan singkat kepada Bima: aku pulang, dan kali ini aku tidak akan pergi lagi tanpa alasan yang benar. Balasan Bima datang beberapa detik kemudian, hanya tiga kata, tetapi cukup untuk membuat Nadia tersenyum di tengah stasiun yang ramai: aku menunggumu.\n\nSore itu, ketika Nadia kembali berdiri di depan rumah tua di ujung jalan, hujan sudah berhenti dan langit senja berwarna jingga. Bima sudah menunggunya di depan pagar, dan piano tua di ruang tamu seolah sudah siap dimainkan lagi. Nadia tahu bahwa hidup di kota kecil ini tidak akan mudah, dan akan ada banyak hal yang harus ia bangun dari awal, tetapi untuk pertama kalinya dalam waktu yang lama, ia merasa bahwa ia sedang berjalan ke arah yang benar.' }
    ],
    reviews: [
      { name: 'Ayu Puspita', rating: 5, comment: 'Manis sekali. Lagu peninggalan nenek itu ide yang indah, saya sampai ikut terharu di bab kedua.', date: '18 Nov 2026' },
      { name: 'Rizky Ramadhan', rating: 4, comment: 'Ceritanya pelan tapi hangat, cocok dibaca sebelum tidur. Bima itu tokoh yang sabar banget.', date: '21 Nov 2026' }
    ]
  },
  {
    id: 'demo-misteri', title: 'Surat dari Rumah Tua', author: 'Dimas Prasetyo',
    genre: 'Misteri', status: 'Berlanjut', hue: 210, reads: 7620,
    synopsis: 'Raka, seorang jurnalis muda, menerima surat tanpa nama yang berisi kunci dan alamat sebuah rumah tua. Di dalam rumah itu ia menemukan arsip kasus orang hilang yang sudah tiga puluh tahun tidak terpecahkan.',
    chapters: [
      { id: 'demo-misteri-b1', n: 1, title: 'Surat Tanpa Nama',
        content: 'Amplop itu datang tanpa perangko dan tanpa nama pengirim, hanya alamat kantor redaksi yang ditulis dengan huruf tegak yang rapi. Raka menemukannya di atas meja kerjanya pada Senin pagi, di antara tumpukan surat pembaca dan undangan konferensi pers yang belum ia buka. Di dalam amplop itu ada selembar kertas tipis dan sebuah kunci kuningan yang sudah berkarat di ujungnya.\n\nKertas itu hanya berisi satu alamat dan satu kalimat: rumah di ujung Jalan Kenanga nomor tujuh, datanglah sendiri sebelum akhir bulan. Tidak ada penjelasan lain, tidak ada tanda tangan, tidak ada petunjuk tentang siapa pengirimnya. Raka yang sudah lima tahun bekerja sebagai jurnalis investigasi langsung merasakan firasat yang tidak enak, karena surat seperti ini biasanya berarti dua hal: seseorang ingin kebenaran terungkap, atau seseorang sedang menjebaknya.\n\nIa memeriksa arsip redaksi dan menemukan bahwa alamat itu pernah muncul dalam sebuah berita lama, hampir tiga puluh tahun yang lalu, tentang seorang gadis bernama Laras yang hilang dari rumah itu dan tidak pernah ditemukan. Kasus itu ditutup tanpa kesimpulan, dan keluarga Laras pindah dari kota itu tidak lama setelahnya. Raka merinding ketika menyadari bahwa tanggal pada berita itu sama persis dengan tanggal pada surat yang ia terima, hanya berbeda tiga puluh tahun.\n\nDengan perasaan campur aduk antara penasaran dan waspada, Raka memutuskan untuk pergi ke alamat itu pada sore harinya. Rumah di ujung Jalan Kenanga nomor tujuh ternyata masih berdiri, meski pagarnya sudah berkarat dan halamannya dipenuhi rumput liar. Jendela-jendelanya tertutup rapat dengan tirai yang sudah menguning, dan dari luar, rumah itu tampak seperti tidak berpenghuni selama puluhan tahun.\n\nKunci kuningan itu ternyata cocok dengan gembok pintu depan, dan begitu Raka mendorong pintu itu, engselnya berderit panjang seperti seseorang yang terbangun dari tidur yang sangat lama. Di dalam rumah, udara terasa dingin dan berdebu, tetapi semua perabot masih tertata rapi, seolah-olah penghuninya pergi begitu saja dan tidak pernah kembali. Di atas meja ruang tamu, ada setumpuk surat yang belum dibuka, dan surat yang paling atas ditujukan kepada Raka, dengan namanya ditulis dengan huruf yang sama persis seperti surat pertama.' },
      { id: 'demo-misteri-b2', n: 2, title: 'Arsip yang Disembunyikan',
        content: 'Surat kedua itu berisi daftar nama dan tanggal yang ditulis dengan sangat rapi, seperti catatan seorang arsiparis yang teliti. Raka membacanya berulang kali di bawah cahaya senter, karena listrik rumah itu sudah lama tidak menyala, dan setiap nama dalam daftar itu adalah orang yang pernah tinggal di rumah itu selama tiga puluh tahun terakhir. Di samping beberapa nama ada tanda silang kecil, dan di samping nama Laras ada tanda bintang yang dilingkari dua kali.\n\nDi ruang kerja di lantai atas, Raka menemukan lemari arsip yang terkunci, dan kunci kuningan yang sama ternyata juga membuka lemari itu. Di dalamnya ada puluhan map berisi potongan koran, foto-foto lama, dan catatan tangan tentang kasus orang hilang yang tidak pernah dimuat di media. Semakin dalam ia membaca, semakin jelas bahwa kasus Laras bukanlah kasus tunggal, melainkan bagian dari pola yang lebih besar yang melibatkan beberapa orang yang tinggal di rumah itu pada waktu yang berbeda.\n\nSalah satu foto menarik perhatiannya: foto keluarga yang diambil di halaman rumah itu, dan di antara orang-orang dalam foto itu ada seorang laki-laki yang wajahnya sangat mirip dengan wajah Raka sendiri. Raka membalik foto itu dan menemukan tulisan di belakangnya: ayah dan anak, musim panas terakhir. Jantung Raka berdegup kencang, karena ayahnya tidak pernah bercerita tentang rumah ini, dan tidak pernah menyebut nama Laras sama sekali.\n\nKetika malam semakin larut, Raka mendengar bunyi langkah kaki di lantai bawah, padahal ia yakin pintu depan sudah ia kunci dari dalam. Ia mematikan senternya dan bersembunyi di balik lemari, menahan napas sambil mendengarkan langkah itu naik ke tangga satu per satu. Langkah itu berhenti tepat di depan pintu ruang kerja, dan setelah hening yang terasa sangat lama, terdengar ketukan pelan tiga kali, lalu suara seorang perempuan yang memanggil namanya dengan lembut.\n\nRaka tidak berani menjawab. Ia menunggu sampai langkah itu menjauh dan bunyi pintu depan terdengar lagi, lalu ia keluar dari persembunyiannya dengan tangan gemetar. Di atas meja ruang kerja, ada secangkir teh yang masih hangat, padahal ia tidak pernah membuat teh sejak masuk ke rumah itu. Di bawah cangkir itu ada secarik kertas baru, berisi satu kalimat: kau sudah terlalu dekat, berhentilah sebelum kau menjadi nama berikutnya dalam daftar.' },
      { id: 'demo-misteri-b3', n: 3, title: 'Nama Berikutnya',
        content: 'Pagi harinya, Raka kembali ke kantor redaksi dengan map arsip yang ia bawa dari rumah itu, dan langsung memeriksa catatan lama tentang ayahnya. Ia menemukan bahwa ayahnya pernah menulis serangkaian artikel investigasi tentang rumah di Jalan Kenanga, tetapi artikel-artikel itu tidak pernah diterbitkan karena redaksi saat itu menganggap buktinya tidak cukup kuat. Di antara catatan ayahnya ada satu halaman yang digarisbawahi berkali-kali: rumah itu bukan tempat kejadian, rumah itu adalah pesannya.\n\nRaka mulai memahami bahwa daftar nama itu bukanlah daftar korban semata, melainkan daftar orang-orang yang pernah mencoba mengungkap kebenaran tentang rumah itu. Setiap nama yang diberi tanda silang adalah orang yang berhenti di tengah jalan, entah karena takut, karena diancam, atau karena sesuatu yang lebih buruk. Nama Laras yang diberi tanda bintang adalah nama pertama, dan nama Raka sendiri ternyata sudah tertulis di halaman terakhir daftar itu, dengan tinta yang masih segar.\n\nIa menemui seorang pensiunan polisi yang pernah menangani kasus Laras tiga puluh tahun lalu, dan dari percakapan itu ia mendapat petunjuk penting: ada ruang bawah tanah di rumah itu yang tidak ada dalam denah resmi, dan ruang itu hanya bisa dimasuki lewat pintu tersembunyi di balik lemari arsip. Polisi itu memperingatkan Raka untuk tidak pergi sendirian, tetapi Raka tahu bahwa jika ia membawa orang lain, ia mungkin tidak akan pernah mendapat kesempatan kedua.\n\nMalam itu, Raka kembali ke rumah tua itu dengan membawa kamera, senter cadangan, dan perekam suara. Ia menemukan pintu tersembunyi itu persis seperti yang diceritakan, dan di baliknya ada tangga sempit yang menurun ke dalam kegelapan. Udara di bawah tanah terasa jauh lebih dingin, dan dinding-dindingnya dipenuhi coretan nama dan tanggal, seperti orang-orang yang pernah berada di sana ingin memastikan bahwa mereka pernah ada.\n\nDi ujung ruangan bawah tanah itu, ada sebuah meja kecil dengan sebuah kotak kayu di atasnya. Di dalam kotak itu ada surat terakhir, ditulis oleh Laras sendiri, dan begitu Raka membaca kalimat pertama surat itu, semua kepingan teka-teki yang ia kumpulkan selama ini akhirnya mulai menyatu menjadi satu gambaran yang utuh — dan gambaran itu jauh lebih mengerikan daripada yang pernah ia bayangkan.' }
    ],
    reviews: [
      { name: 'Bagas Wicaksono', rating: 5, comment: 'Misterinya dibangun pelan tapi pasti. Daftar nama itu bikin merinding, saya langsung lanjut ke bab berikutnya tanpa jeda.', date: '19 Nov 2026' },
      { name: 'Larasati Putri', rating: 4, comment: 'Suasananya dapat banget, rumah tuanya terasa nyata. Semoga jawabannya tidak mengecewakan di bab-bab akhir.', date: '23 Nov 2026' },
      { name: 'Andi Kurniawan', rating: 5, comment: 'Jurnalis sebagai tokoh utama itu pilihan yang pas, jadi penyelidikannya terasa masuk akal. Ditunggu kelanjutannya!', date: '26 Nov 2026' }
    ]
  }
];

/* Novel demo 4-6 ditambahkan ke array yang sama. */
DEMO_NOVELS.push(
  {
    id: 'demo-horor', title: 'Lorong Gelap Asrama', author: 'Maya Anggraini',
    genre: 'Horor', status: 'Berlanjut', hue: 150, reads: 15400,
    synopsis: 'Sinta pindah ke asrama sekolah baru di pinggir hutan. Kamar 13 yang katanya kosong ternyata berpenghuni — dan penghuninya mulai memanggil namanya setiap tengah malam.',
    chapters: [
      { id: 'demo-horor-b1', n: 1, title: 'Kamar Nomor 13',
        content: 'Asrama itu berdiri di pinggir hutan pinus, jauh dari jalan raya, dan bangunannya tampak lebih tua daripada yang terlihat di brosur sekolah. Sinta turun dari mobil ayahnya dengan koper besar dan perasaan yang sulit dijelaskan: separuh bersemangat karena akhirnya bisa tinggal sendiri, separuh lagi tidak nyaman karena udara di sekitar asrama terasa lebih dingin daripada di tempat lain.\n\nIbu asrama yang menyambutnya adalah seorang perempuan paruh baya bernama Bu Ratna, yang senyumnya ramah tetapi matanya tidak pernah benar-benar tersenyum. Ia menyerahkan kunci kamar dan menjelaskan peraturan asrama dengan suara yang tenang: lampu lorong dimatikan pukul sepuluh malam, tidak boleh keluar kamar setelah itu, dan yang paling penting, jangan pernah mengetuk pintu kamar nomor tiga belas.\n\nSinta mendapat kamar nomor dua belas, tepat di sebelah kamar yang dilarang itu. Ketika ia membuka pintu kamarnya, ia menemukan ruangan yang bersih tetapi terasa sempit, dengan satu jendela kecil yang menghadap ke hutan. Dari jendela itu, ia bisa melihat pepohonan pinus yang bergoyang pelan, dan di antara pepohonan itu, ia merasa seperti ada sesuatu yang sedang memperhatikannya.\n\nMalam pertama di asrama, Sinta terbangun sekitar pukul dua dini hari karena mendengar bunyi ketukan pelan dari dinding kamarnya. Ketukan itu berirama, tiga kali, berhenti, lalu tiga kali lagi, seperti seseorang yang sedang mencoba berkomunikasi. Sinta menahan napas dan mendengarkan, dan ketukan itu berhenti begitu saja ketika ia berani bertanya dengan suara pelan siapa di sana.\n\nKeesokan paginya, ketika Sinta bertanya kepada teman sekamarnya tentang bunyi ketukan itu, wajah teman itu langsung pucat. Ia bercerita bahwa kamar nomor tiga belas sudah kosong selama tiga tahun, sejak seorang siswi bernama Nisa menghilang tanpa jejak, dan sejak saat itu, setiap siswi yang tinggal di kamar dua belas selalu mendengar ketukan yang sama pada malam pertama mereka. Sinta mencoba menganggap cerita itu hanya kebetulan dan sugesti belaka, tetapi sepanjang hari itu ia tidak bisa berhenti memikirkan ketukan tersebut, dan setiap kali ia melewati pintu kamar nomor tiga belas, ia merasa udara di sekitarnya menjadi lebih dingin daripada di bagian lorong yang lain.' },
      { id: 'demo-horor-b2', n: 2, title: 'Suara dari Balik Dinding',
        content: 'Malam kedua, ketukan itu kembali, tetapi kali ini lebih jelas dan lebih dekat, seolah-olah berasal dari dalam dinding kamarnya sendiri. Sinta menyalakan lampu belajarnya dan menempelkan telinganya ke dinding, dan yang ia dengar bukanlah ketukan biasa, melainkan suara yang sangat pelan, seperti seseorang yang sedang berbisik dari balik dinding. Suara itu menyebut namanya, berulang kali, dengan nada yang hampir seperti nyanyian.\n\nDengan tangan gemetar, Sinta mengambil ponselnya dan merekam suara itu, tetapi ketika ia memutar ulang rekaman itu keesokan paginya, yang terdengar hanyalah bunyi statis dan dengung listrik. Teman sekamarnya yang mendengar cerita itu menyarankan agar Sinta melapor kepada Bu Ratna, tetapi Sinta ragu, karena ia takut dianggap mengada-ada dan dicap sebagai siswi baru yang terlalu penakut.\n\nDi perpustakaan sekolah, Sinta mencari arsip tentang Nisa, siswi yang menghilang tiga tahun lalu. Ia menemukan satu artikel lama di majalah sekolah yang menyebutkan bahwa Nisa adalah siswi yang pendiam dan suka menulis puisi, dan puisi terakhirnya ditemukan di meja kamarnya, berisi baris-baris tentang lorong gelap dan pintu yang tidak pernah terbuka. Artikel itu tidak menjelaskan apa yang terjadi pada Nisa, hanya menyebutkan bahwa kasusnya ditutup karena tidak ditemukan bukti apa pun.\n\nMalam ketiga, suara bisikan itu berubah menjadi lebih jelas, dan kali ini Sinta bisa mendengar kata-katanya: tolong bukakan pintunya. Sinta menatap pintu kamar nomor tiga belas dari lorong yang gelap, dan untuk pertama kalinya ia menyadari bahwa pintu itu tidak memiliki lubang kunci, hanya gagang pintu yang sudah berkarat. Ia melangkah mendekat dengan jantung berdegup kencang, dan ketika tangannya hampir menyentuh gagang pintu itu, lampu lorong tiba-tiba menyala sendiri.\n\nBu Ratna berdiri di ujung lorong dengan wajah yang sangat serius, dan dengan suara yang tegas ia menyuruh Sinta kembali ke kamarnya. Namun sebelum Sinta berbalik, ia sempat melihat sesuatu yang membuatnya tidak bisa tidur semalaman: dari bawah pintu kamar nomor tiga belas, ada bayangan kaki yang bergerak pelan, seolah-olah seseorang di dalam kamar itu sedang berjalan mondar-mandir menunggu pintu dibuka.' },
      { id: 'demo-horor-b3', n: 3, title: 'Puisi Terakhir Nisa',
        content: 'Keesokan harinya, Sinta memberanikan diri untuk bertanya langsung kepada Bu Ratna tentang Nisa, dan jawaban yang ia terima jauh dari yang ia harapkan. Bu Ratna bercerita bahwa Nisa bukanlah siswi yang menghilang, melainkan siswi yang memilih untuk tidak pernah keluar dari kamar itu, karena ia merasa lebih aman di dalam daripada di luar. Cerita itu terdengar aneh, tetapi cara Bu Ratna menceritakannya dengan mata yang berkaca-kaca membuat Sinta percaya bahwa ada bagian dari cerita itu yang benar.\n\nDi ruang arsip sekolah, Sinta menemukan buku puisi Nisa yang asli, dan di halaman terakhirnya ada puisi yang belum pernah dimuat di majalah sekolah. Puisi itu bercerita tentang seorang gadis yang terjebak di antara dua dunia, dan hanya bisa bebas jika ada seseorang yang berani membacakan puisinya dengan suara keras di depan pintu kamarnya. Sinta membaca puisi itu berulang kali sampai ia hafal, meski setiap baitnya membuat bulu kuduknya berdiri.\n\nMalam itu, tepat pukul dua belas, Sinta berdiri di depan pintu kamar nomor tiga belas dengan buku puisi itu di tangannya. Lorong asrama gelap dan sepi, dan hanya bunyi detak jam dinding yang terdengar. Dengan suara yang bergetar, ia mulai membacakan puisi Nisa, bait demi bait, dan setiap bait yang ia baca, udara di lorong itu terasa semakin dingin, tetapi ketukan dari dalam kamar itu semakin pelan, seolah-olah seseorang di dalamnya sedang mendengarkan dengan tenang.\n\nKetika Sinta sampai pada bait terakhir, gagang pintu kamar itu bergerak sendiri, pelan sekali, lalu berhenti. Sinta menahan napas dan menunggu, tetapi pintu itu tidak terbuka. Yang terjadi justru sebaliknya: dari dalam kamar terdengar suara seorang perempuan yang mengucapkan terima kasih dengan sangat pelan, lalu keheningan yang panjang menyelimuti lorong itu seperti selimut yang akhirnya menutupi sesuatu yang sudah lama tidak bisa tidur.\n\nPagi harinya, ketika Sinta terbangun, ia merasa kamar asramanya terasa berbeda — lebih hangat, lebih tenang, dan ketukan itu tidak pernah terdengar lagi. Namun di atas meja belajarnya ada secarik kertas yang tidak ia ingat pernah ia letakkan di sana, berisi satu baris tulisan tangan yang sangat ia kenal dari buku puisi Nisa: terima kasih sudah membacakannya, sekarang giliranmu yang menulis.' }
    ],
    reviews: [
      { name: 'Rina Marlina', rating: 5, comment: 'Seramnya pas, tidak berlebihan. Ketukan tiga kali itu bikin saya tidak berani baca sendirian tengah malam!', date: '17 Nov 2026' },
      { name: 'Yoga Pratama', rating: 4, comment: 'Atmosfer asramanya kuat banget. Semoga misteri Nisa benar-benar terjawab, jangan digantung.', date: '24 Nov 2026' }
    ]
  },
  {
    id: 'demo-komedi', title: 'Kantor Ajaib Pak Darto', author: 'Agus Wijaya',
    genre: 'Komedi', status: 'Tamat', hue: 45, reads: 11200,
    synopsis: 'Darto, pegawai biasa yang selalu datang terlambat, tiba-tiba diangkat menjadi kepala kantor cabang yang bangunannya menyimpan rahasia: semua peralatan kantor di sana bisa bicara dan punya pendapat sendiri.',
    chapters: [
      { id: 'demo-komedi-b1', n: 1, title: 'Promosi yang Salah Alamat',
        content: 'Darto yakin ada yang salah ketika surat promosi itu sampai di mejanya, karena selama sepuluh tahun bekerja di perusahaan itu, prestasi terbesarnya hanyalah tidak pernah ketahuan tidur siang di gudang arsip. Namun surat itu jelas-jelas menyebut namanya, lengkap dengan gelar barunya: Kepala Kantor Cabang Cempaka, efektif mulai Senin depan. Darto membaca surat itu tiga kali, lalu menelepon bagian personalia untuk memastikan bahwa mereka tidak salah kirim.\n\nBagian personalia menjawab dengan suara yang sangat yakin bahwa tidak ada kesalahan, dan bahkan menambahkan bahwa kantor cabang Cempaka sudah lama menunggu pemimpin baru. Darto tidak berani bertanya lebih jauh, karena ia takut kalau ia bertanya terlalu banyak, mereka akan sadar bahwa mereka memang salah orang dan promosi itu akan dibatalkan. Maka pada Senin pagi, dengan kemeja terbaiknya yang sudah tiga tahun tidak ia pakai, Darto berangkat ke kantor cabang Cempaka.\n\nKantor cabang itu ternyata berada di ujung kota, di sebuah bangunan tua yang catnya sudah mengelupas dan papan namanya miring ke kiri. Di dalam, hanya ada lima pegawai yang menyambutnya dengan tatapan campur aduk antara harapan dan keputusasaan. Seorang pegawai bernama Sari menjelaskan bahwa kantor itu sudah tiga bulan tidak punya kepala, dan selama itu pula semua pekerjaan menumpuk karena tidak ada yang berani mengambil keputusan.\n\nKetika Darto duduk di kursi kepala kantor untuk pertama kalinya, ia mendengar suara pelan yang berkata selamat datang, Pak. Darto menoleh ke kanan dan ke kiri, tetapi tidak ada siapa-siapa di ruangan itu selain dirinya. Ia mengira ia berhalusinasi karena kurang tidur, sampai suara itu terdengar lagi, kali ini dari arah meja, dan dengan sangat sopan memperkenalkan diri sebagai Budi, mesin fotokopi yang sudah bekerja di kantor itu selama dua puluh tahun.\n\nDarto terdiam cukup lama sebelum akhirnya menjawab, dan percakapan pertamanya dengan sebuah mesin fotokopi itu berlangsung lebih masuk akal daripada kebanyakan rapat yang pernah ia ikuti. Budi menjelaskan bahwa semua peralatan kantor di cabang Cempaka bisa bicara, dan mereka sudah lama menunggu seorang kepala kantor yang mau mendengarkan. Darto mengangguk pelan, lalu bertanya satu hal yang paling penting: apakah mesin fotokopi itu juga bisa membuatkan kopi, karena ia sangat membutuhkan kopi saat itu juga.' },
      { id: 'demo-komedi-b2', n: 2, title: 'Rapat dengan Mesin Fotokopi',
        content: 'Rapat pertama Darto sebagai kepala kantor berlangsung di ruang rapat yang kursinya sudah berderit dan papan tulisnya sudah tidak bisa dihapus dengan bersih. Yang membuat rapat itu berbeda dari rapat-rapat sebelumnya adalah pesertanya: selain lima pegawai manusia, ada Budi si mesin fotokopi, Lilis si printer yang suka mengeluh, dan Pak Komputer yang hanya mau bicara lewat pesan error yang muncul di layarnya.\n\nMasalah pertama yang dibahas adalah tumpukan laporan yang belum selesai selama tiga bulan. Sari menjelaskan bahwa laporan itu tidak bisa selesai karena printer selalu macet setiap kali ada yang mencetak lebih dari sepuluh halaman. Lilis si printer langsung membela diri dengan suara yang melengking, mengatakan bahwa ia macet karena tidak ada yang pernah membersihkan rolnya, dan ia sudah meminta tolong selama berbulan-bulan tetapi tidak ada yang mendengarkan.\n\nDarto yang selama ini selalu menghindari konflik di kantor, tiba-tiba menemukan dirinya menjadi penengah antara manusia dan mesin. Ia memutuskan bahwa mulai hari itu, setiap Jumat sore akan ada waktu perawatan peralatan, dan sebagai gantinya, peralatan kantor berjanji untuk tidak mogok di tengah pekerjaan penting. Kesepakatan itu disambut dengan tepuk tangan dari para pegawai dan bunyi bip gembira dari Budi.\n\nNamun masalah kedua jauh lebih rumit: kantor pusat mengirim surat yang meminta laporan keuangan cabang Cempaka dalam waktu dua hari, padahal data keuangan itu tersimpan di dalam Pak Komputer yang sudah tiga hari tidak mau menyala. Darto mendekati Pak Komputer dengan hati-hati dan bertanya apa yang sebenarnya terjadi, dan di layar muncul pesan: saya lelah, saya butuh istirahat, dan saya tidak mau bekerja dengan orang yang tidak pernah mengucapkan terima kasih.\n\nDarto menatap pesan itu cukup lama, lalu melakukan sesuatu yang tidak pernah dilakukan kepala kantor sebelumnya: ia mengucapkan terima kasih kepada Pak Komputer, kepada Budi, kepada Lilis, dan kepada semua pegawai yang hadir. Keesokan paginya, Pak Komputer menyala dengan sendirinya, dan laporan keuangan itu tercetak dengan rapi sebelum tenggat waktu. Darto mulai berpikir bahwa mungkin, hanya mungkin, ia memang orang yang tepat untuk kantor ini.' },
      { id: 'demo-komedi-b3', n: 3, title: 'Kantor Terbaik Se-Kota',
        content: 'Enam bulan setelah Darto menjadi kepala kantor, cabang Cempaka berubah total dan menjadi bahan pembicaraan di seluruh perusahaan. Laporan selalu selesai tepat waktu, pegawai datang dengan semangat, dan bahkan peralatan kantor bekerja lebih baik dari sebelumnya. Kantor pusat yang awalnya tidak pernah memperhatikan cabang itu, tiba-tiba mengirim tim penilai untuk mencari tahu rahasia di balik perubahan tersebut.\n\nTim penilai itu datang dengan kuesioner dan kamera, dan mereka mewawancarai semua pegawai tentang apa yang membuat kantor itu berbeda. Para pegawai menjawab dengan jujur bahwa yang berubah bukanlah gedungnya atau gajinya, melainkan cara kepala kantor mereka mendengarkan semua orang, termasuk peralatan kantor yang selama ini dianggap tidak punya perasaan. Tim penilai itu mencatat jawaban itu dengan wajah bingung, karena mereka tidak pernah mendengar jawaban seperti itu sebelumnya.\n\nPada hari pengumuman, kantor cabang Cempaka dinyatakan sebagai kantor terbaik se-kota, dan Darto diminta naik ke panggung untuk memberikan pidato. Dengan gugup, ia naik ke panggung dan mengucapkan terima kasih kepada semua pegawai, kepada Budi, Lilis, dan Pak Komputer, yang namanya membuat seluruh hadirin tertawa karena mengira Darto sedang bercanda. Darto hanya tersenyum, karena ia tahu bahwa yang ia katakan adalah kebenaran.\n\nSetelah acara itu, Darto kembali ke kantornya dan menemukan sebuah catatan kecil di mejanya, ditulis dengan huruf yang tercetak rapi seperti hasil printer: terima kasih sudah mendengarkan kami, Pak. Sekarang kami akan bekerja lebih keras lagi, karena kami akhirnya merasa menjadi bagian dari kantor ini. Darto menyimpan catatan itu di laci mejanya, di samping surat promosi yang dulu ia kira salah alamat.\n\nMalam itu, ketika semua pegawai sudah pulang dan kantor sudah sepi, Darto duduk di kursinya dan menatap ruangan yang dulu terasa asing baginya. Ia menyadari bahwa promosi itu bukanlah kesalahan, melainkan kesempatan yang datang kepada orang yang tepat pada waktu yang tepat. Dan untuk pertama kalinya dalam sepuluh tahun bekerja, Darto merasa bahwa ia benar-benar berada di tempat yang seharusnya.' }
    ],
    reviews: [
      { name: 'Tono Sudrajat', rating: 5, comment: 'Ngakak dari bab pertama. Mesin fotokopi yang bisa ngomong itu ide paling lucu yang pernah saya baca tahun ini.', date: '15 Nov 2026' },
      { name: 'Fitri Handayani', rating: 5, comment: 'Ringan, lucu, tapi ada pesannya soal mendengarkan orang lain. Saya baca sampai tamat dalam sekali duduk.', date: '20 Nov 2026' },
      { name: 'Eko Saputra', rating: 4, comment: 'Komedinya konsisten sampai akhir. Cocok buat yang lagi penat kerja dan butuh bacaan yang bikin senyum.', date: '27 Nov 2026' }
    ]
  },
  {
    id: 'demo-aksi', title: 'Pelari Malam Jakarta', author: 'Raka Firmansyah',
    genre: 'Aksi', status: 'Berlanjut', hue: 0, reads: 18900,
    synopsis: 'Arif, kurir malam di Jakarta, tanpa sengaja membawa paket yang berisi bukti kejahatan besar. Sejak malam itu, ia diburu di jalanan kota yang tidak pernah tidur.',
    chapters: [
      { id: 'demo-aksi-b1', n: 1, title: 'Paket Terakhir Malam Itu',
        content: 'Jakarta pada pukul dua dini hari tidak pernah benar-benar sepi, dan Arif sudah hafal betul irama kota itu dari atas motornya. Lampu-lampu jalan, klakson yang sesekali terdengar, dan aroma hujan yang baru saja reda menjadi latar dari pekerjaannya sebagai kurir malam. Sudah tiga tahun ia mengantar paket ke seluruh penjuru kota, dan ia bangga karena tidak pernah sekalipun terlambat, tidak peduli seberapa jauh alamatnya atau seberapa buruk cuacanya.\n\nMalam itu, pesanan terakhirnya datang dari sebuah nomor yang tidak dikenal, dengan alamat penjemputan di sebuah gang sempit di daerah kota tua. Pengirimnya adalah seorang laki-laki tua yang terburu-buru, dan ia menyerahkan sebuah tas kecil berwarna hitam dengan pesan yang sangat jelas: antar tas ini ke alamat yang tertera, jangan dibuka, jangan berhenti di tengah jalan, dan jangan bicara dengan siapa pun tentang tas ini. Arif mengangguk tanpa banyak bertanya, karena dalam pekerjaannya, pertanyaan yang terlalu banyak hanya akan memperlambat pengiriman.\n\nNamun di tengah perjalanan, Arif merasakan ada yang tidak beres. Sebuah mobil hitam mengikutinya sejak ia keluar dari gang itu, menjaga jarak tetapi tidak pernah hilang dari kaca spionnya. Arif mencoba mengubah rute, masuk ke jalan-jalan kecil yang hanya ia hafal karena sudah bertahun-tahun mengantar paket di kota ini, tetapi mobil itu tetap mengikutinya dengan sabar, seperti pemburu yang tahu bahwa mangsanya tidak bisa lari selamanya.\n\nKetika Arif berhenti di lampu merah, dua orang laki-laki berbadan besar turun dari mobil itu dan berjalan ke arahnya. Arif tidak menunggu mereka sampai di dekatnya; ia langsung memutar gas motornya dan melaju menembus lampu merah, dengan jantung yang berdegup kencang dan tas hitam itu yang terasa semakin berat di punggungnya. Ia tidak tahu apa isi tas itu, tetapi ia tahu satu hal dengan pasti: apa pun isinya, ada orang yang sangat menginginkannya kembali.\n\nArif melarikan diri ke arah jembatan layang yang sedang sepi, dan di sana ia berhenti sejenak untuk mengatur napas dan memeriksa tas itu dari luar. Tas itu terkunci dengan gembok kecil, dan di sudutnya ada label yang hampir terlepas, bertuliskan satu kata yang membuat darahnya terasa dingin: bukti. Saat itulah Arif menyadari bahwa malam ini bukan malam biasa, dan pekerjaannya sebagai kurir mungkin baru saja berubah menjadi sesuatu yang jauh lebih berbahaya.' },
      { id: 'demo-aksi-b2', n: 2, title: 'Jalanan yang Tidak Pernah Tidur',
        content: 'Arif memutuskan untuk tidak langsung mengantar tas itu ke alamat tujuan, karena ia tidak tahu apakah alamat itu aman atau justru jebakan. Sebagai gantinya, ia pergi ke tempat satu-satunya yang ia percaya: sebuah warung kopi kecil di bawah jembatan yang buka dua puluh empat jam, tempat para pengemudi ojek dan kurir malam biasa berkumpul. Di sana, ia bertemu dengan teman lamanya, Dedi, yang sudah sepuluh tahun bekerja sebagai kurir dan mengenal seluk-beluk jalanan Jakarta lebih baik daripada siapa pun.\n\nDedi mendengarkan cerita Arif dengan wajah yang semakin serius, lalu ia membuka ponselnya dan menunjukkan sebuah berita yang baru saja terbit: seorang pejabat tinggi dikabarkan sedang dicari oleh penyidik karena kasus penggelapan dana yang sangat besar, dan barang bukti utama dalam kasus itu hilang dari gudang penyimpanan pada malam yang sama. Dedi menatap tas hitam itu dan berkata dengan suara pelan bahwa Arif mungkin sedang membawa barang bukti yang dicari oleh banyak orang, baik yang baik maupun yang jahat.\n\nTidak lama setelah itu, dua mobil hitam lainnya berhenti di depan warung kopi itu, dan Arif tahu bahwa ia harus pergi sekarang juga. Dedi memberinya kunci motor cadangannya dan menunjukkan jalan tikus yang bisa membawanya ke arah timur kota tanpa melewati jalan utama. Arif mengucapkan terima kasih dengan singkat, lalu melaju ke dalam kegelapan dengan tas itu yang masih terikat erat di punggungnya.\n\nPengejaran itu berlangsung hampir satu jam, melewati gang-gang sempit, pasar malam yang baru saja tutup, dan jembatan-jembatan kecil yang hanya cukup untuk satu motor. Arif mengandalkan hafalannya tentang jalanan kota, berbelok di tempat-tempat yang tidak terpeta, dan beberapa kali hampir tertangkap ketika mobil-mobil itu mencoba memotong jalannya. Namun setiap kali ia merasa terjebak, ia selalu menemukan jalan keluar, karena kota ini adalah rumahnya, dan ia mengenal setiap sudutnya.\n\nKetika akhirnya Arif berhasil melepaskan diri, ia berhenti di sebuah taman kecil yang sepi dan memeriksa ponselnya. Ada satu pesan baru dari nomor yang tidak dikenal, berisi alamat baru dan perintah untuk mengantar tas itu ke sana sebelum matahari terbit. Arif menatap pesan itu cukup lama, lalu ia menyadari bahwa ia tidak bisa lagi mempercayai siapa pun, bahkan pengirim pesan itu. Mulai malam ini, ia harus memutuskan sendiri ke mana tas itu harus pergi.' },
      { id: 'demo-aksi-b3', n: 3, title: 'Keputusan di Jembatan',
        content: 'Menjelang subuh, Arif berdiri di atas jembatan layang yang sama dengan tempat ia berhenti pertama kali, dan menatap kota Jakarta yang mulai terbangun. Lampu-lampu jalan satu per satu padam, kendaraan mulai ramai, dan di kejauhan, matahari mulai muncul di balik gedung-gedung tinggi. Di tangannya ada tas hitam itu, dan di kepalanya ada dua pilihan yang sama-sama berbahaya: mengantar tas itu kepada orang yang memerintahkannya, atau menyerahkannya kepada pihak yang benar-benar berhak menerimanya.\n\nArif teringat pada ayahnya yang dulu juga bekerja sebagai kurir, dan pesan yang selalu diulang ayahnya: paket yang kita antar bukan sekadar barang, melainkan kepercayaan seseorang. Jika kepercayaan itu disalahgunakan, maka kita ikut bertanggung jawab atas akibatnya. Kata-kata itu terngiang di kepalanya, dan untuk pertama kalinya, Arif merasa bahwa pekerjaannya bukan sekadar mengantar barang dari satu tempat ke tempat lain, melainkan menjaga kepercayaan itu tetap utuh.\n\nIa mengambil keputusan: ia akan mengantar tas itu ke kantor penyidik yang alamatnya ia ketahui dari berita yang ditunjukkan Dedi, bukan ke alamat yang dikirim oleh nomor tak dikenal itu. Keputusan itu berarti ia harus melewati jalanan yang dijaga oleh orang-orang yang memburunya, tetapi ia sudah tidak peduli lagi, karena ia tahu bahwa jika ia menyerahkan tas itu kepada orang yang salah, maka kebenaran akan hilang selamanya.\n\nPerjalanan terakhir itu adalah yang paling menegangkan. Arif melaju dengan kecepatan penuh, melewati lampu merah, berbelok tajam di tikungan, dan sesekali melihat mobil-mobil hitam itu muncul kembali di kaca spionnya. Namun kali ini ia tidak lari tanpa tujuan; ia lari menuju satu tempat yang jelas, dan tujuan itu memberinya keberanian yang tidak ia miliki sebelumnya. Ketika gedung kantor penyidik akhirnya terlihat di ujung jalan, Arif menghela napas panjang dan memacu motornya lebih kencang.\n\nIa tiba di gerbang kantor itu tepat ketika matahari terbit sepenuhnya, dengan tas hitam itu masih utuh di punggungnya dan napas yang tersengal-sengal. Petugas keamanan yang berjaga menatapnya dengan curiga, tetapi ketika Arif menyebutkan isi tas itu dan menunjukkan label bukti yang ada di sudutnya, wajah petugas itu langsung berubah serius. Arif menyerahkan tas itu dengan tangan yang masih gemetar, dan ketika tas itu akhirnya berpindah tangan, ia merasa beban yang selama ini ia pikul semalaman akhirnya terangkat, meski ia tahu bahwa ceritanya belum berakhir di sini.' }
    ],
    reviews: [
      { name: 'Joko Susilo', rating: 5, comment: 'Deg-degan dari awal sampai akhir. Adegan kejar-kejaran di gang Jakarta itu terasa nyata banget, seperti nonton film.', date: '16 Nov 2026' },
      { name: 'Nadia Safitri', rating: 4, comment: 'Arif itu tokoh yang gampang disukai, kurir biasa yang tiba-tiba harus berani. Semoga bab berikutnya lebih dalam soal siapa pengirim tasnya.', date: '22 Nov 2026' },
      { name: 'Hendra Gunawan', rating: 5, comment: 'Aksi yang cepat tapi tetap masuk akal, tidak berlebihan. Jakarta sebagai latarnya juga terasa hidup.', date: '25 Nov 2026' }
    ]
  }
);


/* ---------- Penyimpanan lokal (mode demo) ---------- */
function loadLocal(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key) || 'null') || fallback; }
  catch (e) { return fallback; }
}
function saveLocal(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* penuh / privat */ }
}
function allNovelsLocal() {
  const extra = loadLocal(LS_LOCAL_KEY, []);
  const reviewsExtra = loadLocal(LS_REVIEWS_KEY, {});
  const readsExtra = loadLocal(LS_READS_KEY, {});
  const merged = DEMO_NOVELS.map(n => {
    const copy = JSON.parse(JSON.stringify(n));
    copy.reviews = (copy.reviews || []).concat(reviewsExtra[n.id] || []);
    copy.reads = (copy.reads || 0) + (readsExtra[n.id] || 0);
    return copy;
  });
  return merged.concat(extra.map(n => {
    const copy = JSON.parse(JSON.stringify(n));
    copy.reviews = (copy.reviews || []).concat(reviewsExtra[n.id] || []);
    copy.reads = (copy.reads || 0) + (readsExtra[n.id] || 0);
    return copy;
  }));
}
function findNovelLocal(id) { return allNovelsLocal().find(n => n.id === id) || null; }

/* ============================================================
   AUTH — akun penulis (username + kata sandi)
   Mode API: akun tersimpan di Supabase tabel `authors`
   lewat Worker. Mode Demo: akun tersimpan di localStorage
   dengan aturan validasi yang sama. Kata sandi tidak pernah
   disimpan dalam bentuk asli: hanya salt + hash SHA-256.
   ============================================================ */
function isValidUsername(u) { return /^[a-zA-Z0-9_]{3,}$/.test(u || ''); }
function isValidPassword(p) { return typeof p === 'string' && p.length >= 6; }

async function sha256Hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
function randomHex(bytes) {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return [...arr].map(b => b.toString(16).padStart(2, '0')).join('');
}
function getSession() {
  try { return JSON.parse(localStorage.getItem(LS_SESSION_KEY) || 'null'); }
  catch (e) { return null; }
}
function saveSession(s) { saveLocal(LS_SESSION_KEY, s); }
function clearSession() { try { localStorage.removeItem(LS_SESSION_KEY); } catch (e) { /* abaikan */ } }

async function registerDemo(username, displayName, password) {
  const authors = loadLocal(LS_AUTHORS_KEY, []);
  if (authors.some(a => a.username === username.toLowerCase())) {
    throw new Error('Username sudah dipakai. Pilih username lain.');
  }
  /* CATATAN DEMO: hash dibuat di browser dengan crypto.subtle.
     Ini HANYA untuk Mode Demo (data tersimpan di localStorage
     perangkat sendiri). Di mode API, hash dibuat di Worker. */
  const salt = randomHex(16);
  const passwordHash = await sha256Hex(salt + password);
  authors.push({ username: username.toLowerCase(), display_name: displayName, salt, password_hash: passwordHash });
  saveLocal(LS_AUTHORS_KEY, authors);
  return { username: username.toLowerCase(), display_name: displayName, author_id: null, token: 'sess_' + randomHex(24) };
}
async function loginDemo(username, password) {
  const authors = loadLocal(LS_AUTHORS_KEY, []);
  const author = authors.find(a => a.username === String(username).toLowerCase());
  if (!author) throw new Error('Username atau kata sandi salah.');
  const hash = await sha256Hex(author.salt + password);
  if (hash !== author.password_hash) throw new Error('Username atau kata sandi salah.');
  return { username: author.username, display_name: author.display_name, author_id: null, token: 'sess_' + randomHex(24) };
}

async function registerAccount(form) {
  if (!isValidUsername(form.username)) throw new Error('Username hanya boleh huruf, angka, dan underscore, minimal 3 karakter.');
  if (!form.displayName.trim()) throw new Error('Nama tampilan wajib diisi.');
  if (!isValidPassword(form.password)) throw new Error('Kata sandi minimal 6 karakter.');
  if (form.password !== form.passwordConfirm) throw new Error('Konfirmasi kata sandi tidak cocok.');
  if (isApiMode()) {
    return apiRequest('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username: form.username, display_name: form.displayName, password: form.password, password_confirm: form.passwordConfirm }),
    });
  }
  return registerDemo(form.username, form.displayName, form.password);
}
async function loginAccount(username, password) {
  if (!username || !password) throw new Error('Username dan kata sandi wajib diisi.');
  if (isApiMode()) {
    return apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  }
  return loginDemo(username, password);
}
function logout() {
  clearSession();
  renderAuthArea();
  location.hash = '#/';
}

/* ---------- Lapisan data: API Worker dulu, demo sebagai cadangan ---------- */
async function fetchNovels() {
  if (isApiMode()) {
    try {
      apiError = '';
      return await apiRequest('/api/novels');
    } catch (e) {
      /* API terisi tapi gagal: tampilkan error yang jelas dan
         JANGAN diam-diam jatuh ke Mode Demo. */
      apiError = e.message || 'Tidak bisa menghubungi server API.';
      updateModeBanner();
      return [];
    }
  }
  return allNovelsLocal();
}

async function fetchChapterContent(novelId, chapterId) {
  if (isApiMode()) {
    try {
      const chapters = await apiRequest('/api/chapters?novel_id=' + encodeURIComponent(novelId));
      const ch = (chapters || []).find(c => String(c.id) === String(chapterId));
      return ch ? ch.content : '';
    } catch (e) { console.warn('Gagal memuat isi bab dari API:', e); return ''; }
  }
  const novel = findNovelLocal(novelId);
  const ch = novel ? novel.chapters.find(c => c.id === chapterId) : null;
  return ch ? ch.content : '';
}

async function incrementReads(novelId) {
  if (isApiMode()) {
    try { await apiRequest('/api/reads/' + encodeURIComponent(novelId), { method: 'POST', body: JSON.stringify({}) }); return; }
    catch (e) { /* lanjut ke hitungan lokal */ }
  }
  const reads = loadLocal(LS_READS_KEY, {});
  reads[novelId] = (reads[novelId] || 0) + 1;
  saveLocal(LS_READS_KEY, reads);
}

async function submitReview(novelId, review) {
  if (isApiMode()) {
    await apiRequest('/api/reviews', {
      method: 'POST',
      body: JSON.stringify({ novel_id: novelId, reviewer_name: review.name, rating: review.rating, comment: review.comment }),
    });
    return;
  }
  const all = loadLocal(LS_REVIEWS_KEY, {});
  (all[novelId] = all[novelId] || []).push(review);
  saveLocal(LS_REVIEWS_KEY, all);
}

async function submitNovel(form) {
  if (isApiMode()) {
    const created = await apiRequest('/api/novels', {
      method: 'POST',
      body: JSON.stringify({
        title: form.title, author_name: form.author, author_id: form.authorId || null,
        genre: form.genre, synopsis: form.synopsis,
      }),
    });
    if (!created || !created.id) throw new Error('Server tidak mengembalikan id novel.');
    await apiRequest('/api/chapters', {
      method: 'POST',
      body: JSON.stringify({ novel_id: created.id, chapter_number: 1, title: form.chapterTitle, content: form.chapterContent }),
    });
    return;
  }
  const extra = loadLocal(LS_LOCAL_KEY, []);
  extra.push({
    id: 'local-' + Date.now(), title: form.title, author: form.author,
    genre: form.genre, synopsis: form.synopsis, status: 'Menunggu Kurasi',
    hue: Math.floor(Math.random() * 360), reads: 0,
    chapters: [{ id: 'local-ch-' + Date.now(), n: 1, title: form.chapterTitle, content: form.chapterContent }],
    reviews: []
  });
  saveLocal(LS_LOCAL_KEY, extra);
}

/* ---------- Rendering: kartu & daftar ---------- */
let NOVELS_CACHE = [];
let browseState = { q: '', genre: 'Semua', status: 'Semua' };
const GENRES = ['Semua', 'Fantasi', 'Romansa', 'Misteri', 'Horor', 'Komedi', 'Aksi'];

/* ---------- Kartu novel — 3 varian pola web novel ----------
   trendCard: Wattpad "Sedang Tren" — sampul, judul, tag genre saja.
   browseCard: NovelToon "You May Like" — sampul, judul, sinopsis
     maksimal 2 baris, tanpa penulis di kartu.
   recCard: WebNovel "Anda Mungkin Juga Menyukai" — sampul, judul,
     penulis, rating. ---------- */
function trendCard(n) {
  return '<article class="trend-card">' +
    '<a href="#/novel/' + esc(n.id) + '" aria-label="Buka ' + esc(n.title) + '">' +
    '<div class="cover" style="' + coverStyle(n.hue) + '">' +
    '<span class="cover-genre">' + esc(n.genre) + '</span>' +
    '<span class="cover-title">' + esc(n.title) + '</span></div>' +
    '<div class="trend-title">' + esc(n.title) + '</div>' +
    '<div class="trend-tag">' + esc(n.genre) + (n.status === 'Tamat' ? ' &middot; Tamat' : '') + '</div></a></article>';
}

function browseCard(n) {
  return '<article class="novel-card">' +
    '<a href="#/novel/' + esc(n.id) + '" aria-label="Buka ' + esc(n.title) + '">' +
    '<div class="cover" style="' + coverStyle(n.hue) + '">' +
    '<span class="cover-genre">' + esc(n.genre) + '</span>' +
    '<span class="cover-title">' + esc(n.title) + '</span></div></a>' +
    '<div class="card-body"><h3><a href="#/novel/' + esc(n.id) + '">' + esc(n.title) + '</a></h3>' +
    '<p class="card-synopsis">' + esc(n.synopsis) + '</p>' +
    '<div class="card-meta">' +
    '<span class="badge ' + (n.status === 'Tamat' ? 'badge-done' : n.status === 'Menunggu Kurasi' ? 'badge-pending' : 'badge-ongoing') + '">' + esc(n.status) + '</span>' +
    '<span class="badge badge-genre ' + genreClass(n.genre) + '">' + esc(n.genre) + '</span>' +
    '</div></div></article>';
}

function recCard(n) {
  const rating = avgRating(n);
  return '<article class="novel-card">' +
    '<a href="#/novel/' + esc(n.id) + '" aria-label="Buka ' + esc(n.title) + '">' +
    '<div class="cover" style="' + coverStyle(n.hue) + '">' +
    '<span class="cover-genre">' + esc(n.genre) + '</span>' +
    '<span class="cover-title">' + esc(n.title) + '</span></div></a>' +
    '<div class="card-body"><h3><a href="#/novel/' + esc(n.id) + '">' + esc(n.title) + '</a></h3>' +
    '<p class="card-author">oleh ' + esc(n.author) + '</p>' +
    '<div class="card-meta"><span>' + stars(rating) + ' ' + (rating ? rating.toFixed(1) : '-') + '</span></div>' +
    '</div></article>';
}

function setActiveNav(route) {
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
    area.innerHTML = '<span class="nav-user" title="' + esc(session.display_name || session.username) + '">Halo, ' + esc(session.display_name || session.username) + '</span>' +
      '<button class="btn-logout" type="button" id="logoutBtn">Keluar</button>';
    const btn = document.getElementById('logoutBtn');
    if (btn) btn.addEventListener('click', logout);
  } else {
    area.innerHTML = '<a class="btn-login" href="#/masuk">Masuk</a>';
  }
}

function updateModeBanner() {
  if (isApiMode() && apiError) {
    modeBanner.className = 'mode-banner error';
    modeBanner.innerHTML = icon('alert', 16) + ' Gagal terhubung ke server API: ' + esc(apiError) + ' Periksa alamat API di config.js dan status Worker, lalu muat ulang halaman.';
  } else if (isApiMode()) {
    modeBanner.className = 'mode-banner live';
    modeBanner.innerHTML = icon('check', 16) + ' Terhubung ke API SB_Media — menampilkan data sungguhan.';
  } else {
    modeBanner.className = 'mode-banner';
    modeBanner.innerHTML = 'Mode Demo — menampilkan novel contoh. Sambungkan API Worker untuk data sungguhan (lihat README).';
  }
}

function apiErrorBox() {
  if (!apiError) return '';
  return '<div class="error-box"><strong>Gagal memuat data dari server API.</strong><br>' + esc(apiError) +
    '<br>Periksa alamat API di config.js dan pastikan Worker sudah di-deploy dan secrets-nya sudah diatur. Data contoh tidak ditampilkan selama API aktif.</div>';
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
  novels.forEach(n => { genreCounts[n.genre] = (genreCounts[n.genre] || 0) + 1; });
  const genreList = GENRES.filter(g => g !== 'Semua');
  appEl.innerHTML =
    carouselHtml() +
    apiErrorBox() +
    '<div class="section-head"><h2>Sedang Tren</h2>' +
    '<div class="trend-nav"><button type="button" id="trendPrev" aria-label="Geser ke kiri">' + icon('chevL', 20) + '</button>' +
    '<button type="button" id="trendNext" aria-label="Geser ke kanan">' + icon('chevR', 20) + '</button></div></div>' +
    (trending.length ? '<div class="trend-row" id="trendRow">' + trending.map(trendCard).join('') + '</div>' : '<p class="empty">Belum ada novel yang tampil.</p>') +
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
  const map = { 'Fantasi': 265, 'Romansa': 350, 'Misteri': 210, 'Horor': 150, 'Komedi': 45, 'Aksi': 0, 'Lainnya': 280 };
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
      const okQ = !browseState.q || n.title.toLowerCase().includes(browseState.q) || n.author.toLowerCase().includes(browseState.q);
      const okG = browseState.genre === 'Semua' || n.genre === browseState.genre;
      const okS = browseState.status === 'Semua' || n.status === browseState.status;
      return okQ && okG && okS;
    });
    $('#browseCount').textContent = 'Menampilkan ' + list.length + ' novel.';
    $('#browseResults').innerHTML = list.length
      ? '<div class="novel-grid">' + list.map(browseCard).join('') + '</div>'
      : '<p class="empty">Tidak ada novel yang cocok dengan pencarianmu. Coba kata kunci atau genre lain.</p>';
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
  const rating = avgRating(novel);
  const first = novel.chapters && novel.chapters[0];
  const inLib = isInLibrary(novel.id);
  const recs = novels.filter(n => String(n.id) !== String(novel.id) && n.genre === novel.genre)
    .concat(novels.filter(n => String(n.id) !== String(novel.id) && n.genre !== novel.genre))
    .slice(0, 6);
  appEl.innerHTML =
    '<nav class="breadcrumb" aria-label="Breadcrumb"><a href="#/">Beranda</a> / <a href="#/jelajahi?genre=' + encodeURIComponent(novel.genre) + '">' + esc(novel.genre) + '</a> / <b>' + esc(novel.title) + '</b></nav>' +
    '<div class="detail-hero"><div class="cover detail-cover" style="' + coverStyle(novel.hue) + '">' +
    '<span class="cover-genre">' + esc(novel.genre) + '</span><span class="cover-title">' + esc(novel.title) + '</span></div>' +
    '<div class="detail-info"><h1>' + esc(novel.title) + '</h1>' +
    '<p class="detail-author">oleh <b>' + esc(novel.author) + '</b></p>' +
    '<div class="detail-meta-row">' +
    '<span>' + esc(novel.genre) + '</span>' +
    '<span>' + esc(novel.status) + '</span>' +
    '<span>' + icon('book', 16) + ' ' + (novel.chapters ? novel.chapters.length : 0) + ' bab</span>' +
    '<span>' + icon('eye', 16) + ' ' + fmtNum(novel.reads) + ' dibaca</span>' +
    '</div>' +
    '<div class="detail-rating">' + stars(rating) + ' <strong>' + (rating ? rating.toFixed(1) : '-') + '</strong><span style="color:var(--muted)">dari ' + (novel.reviews || []).length + ' ulasan</span></div>' +
    '<div class="detail-actions">' +
    (first ? '<a class="btn btn-primary" href="#/baca/' + esc(novel.id) + '/' + esc(first.id) + '">Mulai Membaca</a>' : '') +
    '<button class="btn btn-outline" type="button" id="libBtn">' + icon('bookmark', 16) + ' ' + (inLib ? 'Tersimpan di Pustaka' : 'Tambah ke Pustaka') + '</button>' +
    '</div></div></div>' +
    '<div class="detail-tabs" role="tablist">' +
    '<button type="button" class="active" id="tabSynopsis" role="tab" aria-selected="true">Sinopsis</button>' +
    '<button type="button" id="tabChapters" role="tab" aria-selected="false">Bab (' + (novel.chapters ? novel.chapters.length : 0) + ')</button>' +
    '</div>' +
    '<div class="detail-panel active" id="panelSynopsis">' +
    '<p class="synopsis-clamped" id="synText">' + esc(novel.synopsis) + '</p>' +
    '<button class="synopsis-more" type="button" id="synMore">Selengkapnya ' + icon('chevD', 16) + '</button></div>' +
    '<div class="detail-panel" id="panelChapters">' +
    '<ul class="chapter-list">' + (novel.chapters || []).map(c =>
      '<li><a href="#/baca/' + esc(novel.id) + '/' + esc(c.id) + '"><span><span class="ch-num">' + c.n + '.</span> ' + esc(c.title) + '</span><span>&rarr;</span></a></li>'
    ).join('') + '</ul></div>' +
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
    '<h2>' + esc(novel.title) + '</h2><span class="reader-top-spacer"></span></div>' +
    '<article class="reader-body">' +
    '<div class="reader-cover"><div class="cover" style="' + coverStyle(novel.hue) + '">' +
    '<span class="cover-genre">' + esc(novel.genre) + '</span><span class="cover-title">' + esc(novel.title) + '</span></div></div>' +
    '<p class="reader-novel-title">' + esc(novel.title) + '</p>' +
    '<h1 class="reader-chapter-title">Bab ' + ch.n + ': ' + esc(ch.title) + '</h1>' +
    '<div class="reader-text">' + (content ? para(content) : '<p>Isi bab belum tersedia.</p>') + '</div></article>' +
    '<div class="reader-nav">' +
    (prev ? '<a class="btn btn-outline" href="#/baca/' + esc(novel.id) + '/' + esc(prev.id) + '">&larr; Bab Sebelumnya</a>' : '<span></span>') +
    (next ? '<a class="btn btn-primary" href="#/baca/' + esc(novel.id) + '/' + esc(next.id) + '">Bab Berikutnya &rarr;</a>' : '<a class="btn btn-outline" href="#/novel/' + esc(novel.id) + '">Kembali ke Detail</a>') +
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
      '<div class="page-head"><h1>Tulis Novel</h1><p>Kirim naskah novelmu ke SB_Media. Naskah diperiksa dulu sebelum tampil di website.</p></div>' +
      '<div class="login-required"><h2>Masuk dulu untuk menulis</h2>' +
      '<p>Untuk mengirim naskah, kamu perlu punya akun penulis. Daftar gratis — cukup username, nama tampilan, dan kata sandi. Nama penulis di naskahmu akan mengikuti nama akunmu.</p>' +
      '<p><a class="btn btn-primary" href="#/masuk">Masuk</a> &nbsp; <a class="btn btn-outline" href="#/daftar">Daftar Akun Penulis</a></p></div>';
    return;
  }
  appEl.innerHTML =
    '<div class="page-head"><h1>Tulis Novel</h1><p>Kirim naskah novelmu ke SB_Media. Naskah diperiksa dulu sebelum tampil di website.</p></div>' +
    '<div class="lucky-box"><b>Jika beruntung, novel Anda akan diadaptasi.</b>' +
    '<p>Novel terpilih akan diadaptasi oleh SB_Media. Penulis terpilih dihubungi lewat pengumuman resmi SB_Media.</p></div>' +
    '<form class="form-card" id="writeForm" novalidate>' +
    '<div id="writeMsg"></div>' +
    '<div class="form-row"><label for="wTitle">Judul Novel <span class="req">*</span></label><input id="wTitle" required maxlength="120" placeholder="Contoh: Pedang Cahaya Arunika"></div>' +
    '<div class="form-row"><label for="wAuthor">Nama Penulis</label><input id="wAuthor" readonly value="' + esc(session.display_name || session.username) + '"><p class="hint">Nama penulis mengikuti akunmu (' + esc(session.username) + ') dan tidak bisa diubah di sini.</p></div>' +
    '<div class="form-row"><label for="wGenre">Genre <span class="req">*</span></label><select id="wGenre"><option>Fantasi</option><option>Romansa</option><option>Misteri</option><option>Horor</option><option>Komedi</option><option>Aksi</option><option>Lainnya</option></select></div>' +
    '<div class="form-row"><label for="wSynopsis">Sinopsis <span class="req">*</span></label><textarea id="wSynopsis" required maxlength="1000" placeholder="Ceritakan novelmu dalam beberapa kalimat: tokohnya siapa, konfliknya apa, dan kenapa pembaca harus membacanya."></textarea></div>' +
    '<div class="form-row"><label for="wChapterTitle">Judul Bab Pertama <span class="req">*</span></label><input id="wChapterTitle" required maxlength="120" placeholder="Contoh: Pedang di Reruntuhan"></div>' +
    '<div class="form-row"><label for="wChapter">Isi Bab Pertama <span class="req">*</span></label><textarea id="wChapter" required style="min-height:220px" placeholder="Tulis isi bab pertamamu di sini. Pisahkan paragraf dengan baris kosong."></textarea><p class="hint">Kirim bab pertama dulu — cukup untuk penilaian awal. Bab berikutnya bisa dikirim setelah naskahmu terpilih.</p></div>' +
    '<button class="btn btn-primary" type="submit">Kirim Naskah</button>' +
    '<div class="anti-fraud"><b>' + icon('alert', 16) + ' Waspada penipuan.</b> Kontak resmi SB_Media hanya melalui <strong>sakurabeatmedia@gmail.com</strong>. SB_Media tidak pernah meminta biaya apa pun dan tidak pernah menghubungi penulis dari alamat lain.</div>' +
    '</form>';

  $('#writeForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = $('#writeMsg');
    const form = {
      title: $('#wTitle').value.trim(),
      author: session.display_name || session.username,
      authorId: session.author_id || null,
      genre: $('#wGenre').value,
      synopsis: $('#wSynopsis').value.trim(),
      chapterTitle: $('#wChapterTitle').value.trim(),
      chapterContent: $('#wChapter').value.trim()
    };
    if (!form.title || !form.synopsis || !form.chapterTitle || !form.chapterContent) {
      msg.innerHTML = '<div class="form-error">Semua kolom bertanda * wajib diisi.</div>'; return;
    }
    try {
      await submitNovel(form);
      NOVELS_CACHE = [];
      msg.innerHTML = '<div class="form-ok"><strong>Naskahmu sudah terkirim.</strong> Tim SB_Media akan memeriksanya. Jika beruntung, novelmu akan diadaptasi dan namamu diumumkan lewat pengumuman resmi SB_Media.</div>';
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
    '<div class="page-head"><h1>Masuk</h1><p>Masuk dengan akun penulis SB_Media untuk mengirim naskah.</p></div>' +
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
    '<div class="page-head"><h1>Tentang SB_Media Novel</h1><p>Tempat membaca novel pilihan dan mengirim naskah untuk penulis baru.</p></div>' +
    lotterySectionHtml() +
    '<div class="about-grid" style="margin-top:20px">' +
    '<div class="about-card"><h2>Apa itu SB_Media Novel?</h2><p>SB_Media adalah penerbit dan rumah kreatif dari Batam yang membuka pintu bagi penulis novel baru melalui website ini.</p><p>Semua novel di sini bisa dibaca gratis. Penulis bisa mengirim naskahnya, pembaca bisa memberi ulasan, dan naskah yang bagus mendapat kesempatan diadaptasi.</p></div>' +
    '<div class="about-card"><h2>Cara Kerja</h2><ol class="steps">' +
    '<li><strong>Daftar.</strong> Buat akun penulis: username, nama tampilan, dan kata sandi.</li>' +
    '<li><strong>Tulis.</strong> Isi formulir Tulis Novel: judul, genre, sinopsis, dan bab pertama. Nama penulis terisi otomatis dari akunmu.</li>' +
    '<li><strong>Kurasi.</strong> Tim SB_Media memeriksa naskah yang masuk. Naskah yang lolos tampil di website.</li>' +
    '<li><strong>Dibaca &amp; diulas.</strong> Pengunjung membaca naskahmu dan memberi rating serta ulasan. Jumlah pembaca dan ulasan menjadi sinyal naskah mana yang bagus.</li>' +
    '<li><strong>Jika beruntung, novel Anda akan diadaptasi.</strong> Penulis terpilih diumumkan lewat pengumuman resmi SB_Media.</li>' +
    '</ol></div>' +
    '<div class="about-card"><h2>Untuk Penulis</h2><p>Kirim bab pertama dan sinopsis yang kuat — kamu tidak perlu menunggu novelmu selesai untuk mengirim. Pastikan naskahmu karya orisinalmu sendiri. Novel yang tayang otomatis ikut Undian Penulis setiap 3 bulan.</p></div>' +
    '<div class="about-card"><h2>Festival Menulis</h2><p>Festival Menulis adalah lomba menulis novel bertema festival yang diadakan SB_Media. Kirim novel bertema festival musim panas — karya terbaik tampil di Beranda dan dibaca ribuan pembaca.</p><p><a href="#/tulis">Ikut Festival Menulis</a></p></div>' +
    '<div class="about-card"><h2>Novel Terpopuler Bulan Ini</h2><p>Setiap bulan, SB_Media menyusun peringkat novel paling banyak dibaca dan diulas di website ini. Peringkat dihitung dari jumlah pembaca dan ulasan selama bulan berjalan.</p><p><a href="#/jelajahi">Lihat novel terpopuler</a></p></div>' +
    '<div class="about-card"><h2>Untuk Pembaca</h2><p>Baca novel gratis, beri rating bintang 1–5 dan ulasan jujurmu. Ulasanmu membantu penulis berkembang dan membantu SB_Media memilih naskah yang layak diadaptasi.</p></div>' +
    '</div>' +
    '<div class="anti-fraud" style="margin-top:20px"><b>' + icon('alert', 16) + ' Waspada penipuan.</b> Kontak resmi SB_Media hanya melalui email <strong>sakurabeatmedia@gmail.com</strong>. Jika ada yang menghubungi dan mengatasnamakan SB_Media dari alamat lain, itu bukan dari kami.</div>';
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
  if (page === 'tentang') return renderAbout();
  if (page === 'masuk') return renderLogin();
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
renderAuthArea();
updateModeBanner();
route();
