/* gnz-zap: service worker. Guarda o app no aparelho para abrir sem internet. */
const VERSION = 'gnz-zap-v6';
const CORE = [
  './',
  './index.html',
  './css/style.css',
  './js/app.js',
  './manifest.webmanifest',
  './icons/logo-gnz-zap-off-white.svg',
  './icons/logo-gnz-zap-carbon-black.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-64.png',
  './fonts/barlow-400-latin.woff2',
  './fonts/barlow-500-latin.woff2',
  './fonts/barlow-600-latin.woff2',
  './fonts/barlow-condensed-600-latin.woff2',
  './fonts/barlow-condensed-700-latin.woff2',
  './fonts/barlow-condensed-800-latin.woff2',
  './fonts/fredoka-700-latin.woff2',
  './fonts/playfair-display-800-latin.woff2'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* Abre rápido do cache e atualiza em segundo plano (a nova versão aparece na próxima abertura). */
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === self.location.origin;
  if (!sameOrigin) return;

  e.respondWith(
    caches.open(VERSION).then(async (cache) => {
      const cached = await cache.match(req, { ignoreSearch: true });
      const network = fetch(req)
        .then((res) => {
          if (res && res.ok) cache.put(req, res.clone());
          return res;
        })
        .catch(() => null);
      if (cached) return cached;
      const res = await network;
      if (res) return res;
      if (req.mode === 'navigate') return (await cache.match('./index.html')) || Response.error();
      return Response.error();
    })
  );
});
