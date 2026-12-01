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

/* v8 (2026-12-01): SHELL JANGAN cache-first lagi. Terbukti di lapangan:
   muat ulang di tab yang sama menyajikan shell basi (halaman lama
   tanpa slot banner kedua / teks yang bisa diubah), sementara tab
   baru tampil benar — jadi perubahan situs tidak bertahan setelah
   reload. Mulai v8: shell + navigasi SELALU network dulu
   (no-store, supaya tidak ada cache HTTP yang ikut basi), cache
   hanya dipakai saat offline. */
const CACHE = 'nara-novel-v8';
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
  // Shell + navigasi: network dulu (no-store — jangan sampai cache
  // HTTP maupun cache SW menyajikan shell basi setelah muat ulang),
  // cache hanya sebagai cadangan saat offline.
  event.respondWith(
    fetch(req, { cache: 'no-store' }).then(function (res) {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) { return hit || caches.match('/'); });
    })
  );
});
