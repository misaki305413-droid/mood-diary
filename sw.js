const CACHE_NAME = 'mood-diary-v20';
const FONT_CACHE = 'mood-diary-fonts-v1';

const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './styles/base.css',
  './styles/themes.css',
  './src/app.js',
  './src/store.js',
  './src/db.js',
  './src/crypto.js',
  './src/models.js',
  './src/zip.js',
  './src/backup.js',
  './src/charts.js',
  './src/ui.js',
  './src/entryCard.js',
  './src/photoViewer.js',
  './src/demo.js',
  './src/views/lock.js',
  './src/views/today.js',
  './src/views/editor.js',
  './src/views/calendar.js',
  './src/views/stats.js',
  './src/views/settings.js',
  './src/views/search.js',
  './src/views/pixels.js',
  './src/views/keepsake.js',
  './src/views/patterns.js',
  './src/views/review.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => Promise.all(
        ASSETS.map(async (url) => {
          const request = new Request(url, { cache: 'reload' });
          const response = await fetch(request);
          if (!response.ok) throw new Error(`Failed to cache ${url}`);
          await cache.put(request, response);
        })
      ))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(
      caches.open(FONT_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        const response = await fetch(request);
        if (response && (response.ok || response.type === 'opaque')) {
          cache.put(request, response.clone());
        }
        return response;
      }).catch(() => new Response('', { status: 504 }))
    );
    return;
  }

  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match('./index.html'));
    })
  );
});
