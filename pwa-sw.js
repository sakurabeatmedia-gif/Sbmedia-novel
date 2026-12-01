/* Nara Novel — PWA service worker (pwa-sw.js)
   Dipakai BERSAMA sw.js Monetag, bukan menggantikannya:
   bagian Monetag di bawah ini sama persis dengan sw.js
   (domain 5gvci.com, zoneId 12369618), supaya iklan tetap jalan.
   Hanya satu service worker yang boleh menguasai scope "/",
   jadi Monetag + PWA digabung di file ini.
   Yang di-cache HANYA shell statis (ikon, manifest, halaman utama).
   API Supabase / data novel TIDAK PERNAH di-cache — selalu network. */

self.options = {
  "domain": "5gvci.com",
  "zoneId": 12369618
};
self.lary = "";
try {
  importScripts('https://5gvci.com/act/files/service-worker.min.js?r=sw');
} catch (e) { /* Monetag gagal dimuat (mis. offline): PWA tetap jalan */ }

/* v6 (2026-12-01): naikkan versi cache setiap kali shell berubah
   (app.js/index.html) supaya semua browser — termasuk yang sudah
   memasang SW lama — mengambil shell terbaru, bukan app.js basi
   dari cache. Tanpa ini, perbaikan situs (mis. latar + teks +
   banner kedua) tidak pernah sampai ke pengunjung lama. */
const CACHE = 'nara-novel-v6';
const SHELL = [
  '/',
 '/style.css',
 '/app.js',
 '/manifest.json',
 '/icon-192.png',
 '/icon-512.png',
 '/icon-maskable-512.png',
 '/apple-touch-icon.png',
 '/syarat.html',
 '/privasi.html'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) { return cache.addAll(SHELL); })
      .then(function () { return self.skipWaiting(); })
      .catch(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Jangan sentuh API / Supabase / pihak ketiga: langsung network.
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf('/functions/') === 0 || url.pathname.indexOf('/rest/') === 0) return;
  if (req.mode === 'navigate') {
    // Navigasi: network dulu, kalau offline baru pakai cache halaman utama.
    event.respondWith(
      fetch(req).catch(function () { return caches.match('/'); })
    );
    return;
  }
  if (SHELL.indexOf(url.pathname) !== -1) {
    event.respondWith(
      caches.match(req).then(function (hit) {
        return hit || fetch(req).then(function (res) {
          const copy = res.clone();
          caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
          return res;
        });
      })
    );
  }
});
