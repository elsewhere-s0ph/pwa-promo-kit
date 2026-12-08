/* PWA Promo Kit · service worker — H3 (fine ciclo) */
const VERSION = 'ig-1';
const CACHE = 'pwapk-' + VERSION;

const CORE = [
  '/', '/index.html',
  '/styles/base.css', '/styles/themes.css', '/styles/stage.css', '/styles/responsive.css',
  '/js/core/color.js', '/js/core/qr.js', '/js/core/zip.js', '/js/core/pipeline.js', '/js/core/boot.js',
  '/js/data/i18n.js', '/js/data/brands.js',
  '/js/features/palette.js', '/js/features/content.js', '/js/features/shots.js', '/js/features/viewport.js',
  '/js/features/export.js', '/js/features/history.js', '/js/features/qa.js', '/js/features/typography.js',
  '/js/features/batch.js', '/js/features/devices.js', '/js/features/statusbar.js', '/js/features/stickers.js',
  '/js/features/freelayout.js', '/js/features/highlight.js', '/js/features/composition.js',
  '/js/features/brandfont.js',   '/js/features/safearea.js', '/js/features/formats-extra.js',
  '/js/main.js', '/js/responsive.js',
  '/manifest.webmanifest', '/favicon.svg',
  '/fonts/fonts.css'
];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(CORE.map(u => c.add(u).catch(() => {})));
    try {
      const list = await (await fetch('/asset-manifest.json', { cache: 'no-store' })).json();
      await Promise.all(list.map(u => c.add(u).catch(() => {})));
    } catch (_) {}
    self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== self.location.origin) return;

  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      const fresh = await fetch(req);
      if (fresh && fresh.ok) c.put(req, fresh.clone()).catch(() => {});
      return fresh;
    } catch (_) {
      const hit = await c.match(req, { ignoreSearch: true });
      if (hit) return hit;
      if (req.mode === 'navigate') {
        const shell = await c.match('/index.html');
        if (shell) return shell;
      }
      return new Response('Offline', { status: 503, statusText: 'Offline' });
    }
  })());
});

self.addEventListener('message', e => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});
