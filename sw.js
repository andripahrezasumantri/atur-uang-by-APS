// ==========================================
// SERVICE WORKER: sw.js (PWA Netlify Edition)
// APS System Design - aturuang
// ==========================================

const CACHE_NAME = 'aturuang-netlify-v1';

// Daftar aset statis dan CDN yang wajib disimpan dalam cache
const urlsToCache = [
  './',
  './index.html',
  './manifest.json',
  'https://cdn.tailwindcss.com',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css',
  'https://cdn.jsdelivr.net/npm/chart.js',
  'https://lh3.googleusercontent.com/d/1JO3SW7p1749mAkSeg5g6UST5tT9j51U9',
  'https://lh3.googleusercontent.com/d/12ncv2-j7nSD-4uzvHdsMrZuD7HGbhXmh'
];

// 1. Tahap Install: Simpan semua aset inti ke dalam Cache Browser
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      console.log('[Service Worker] Caching App Shell & External Assets...');
      return cache.addAll(urlsToCache);
    })
  );
  self.skipWaiting();
});

// 2. Tahap Activate: Bersihkan versi cache lama jika ada pembaruan versi
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cache => {
          if (cache !== CACHE_NAME) {
            console.log('[Service Worker] Deleting Old Cache:', cache);
            return caches.delete(cache);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// 3. Tahap Fetch: Strategi Cache First, kemudian Network Fallback
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(response => {
      // Jika aset ditemukan di cache, gunakan cache
      if (response) {
        return response;
      }
      // Jika tidak ada di cache, ambil langsung dari jaringan (network)
      return fetch(event.request).catch(() => {
        // Penanganan jika pengguna benar-benar offline saat membuka resource baru
        if (event.request.mode === 'navigate') {
          return caches.match('./index.html');
        }
      });
    })
  );
});