const CACHE_NAME = 'towermanager-pwa-v1';
const CORE_ASSETS = [
  './',
  './index.html',
  './app.js',
  './database.js',
  './minigame.js',
  './manifest.webmanifest',
  './game-database.json',
  './js/remote-db.js',
  './js/consent-sync.js',
  './pages/slot-0.js',
  './pages/slot-1.js',
  './pages/slot-2.js',
  './pages/slot-3.js',
  './pages/slot-4.js',
  './pages/slot-5.js',
  './pages/slot-6.js',
  './pages/slot-7.js',
  './pages/slot-8.js',
  './pages/slot-9.js',
  './pages/slot-10.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.pathname.endsWith('game-database.json') || url.hostname.includes('supabase.co') || url.hostname.includes('raw.githubusercontent.com')) {
    event.respondWith(
      fetch(event.request).catch(() => caches.match(event.request))
    );
    return;
  }
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request).then((res) => {
        if (res && res.status === 200 && url.origin === self.location.origin) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return res;
      }).catch(() => cached);
      return cached || networkFetch;
    })
  );
});
