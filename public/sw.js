/* OwaWink service worker: keeps the app opening offline.
 * Lives at the same URL as the old Catat Cepat worker (/catat-cepat/sw.js), so phones that
 * installed Catat Cepat pick this one up on their next visit and the old caches are cleared.
 * - Pages: network first, cached copy when offline (new deploys show up on the next open).
 * - Same-origin files (hashed JS/CSS, images): cache first, filled as they are used.
 * - Other origins (Apps Script API, Google Fonts) are left to the browser. */
const CACHE = 'owawink-shell-v1';
const SHELL = ['./', './manifest.webmanifest', './icons/icon-192.png'];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  // cache: 'reload' skips the browser's HTTP cache, which may still hold the old Catat Cepat page.
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    // Drops every other cache, including the old 'catat-cepat-shell-*' ones.
    for (const key of await caches.keys()) if (key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      // 'no-cache' asks the server every time (GitHub Pages otherwise lets the browser reuse a page for 10 min).
      fetch(req, { cache: 'no-cache' })
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put('./', copy));
          return res;
        })
        .catch(() => caches.match('./')),
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((cache) => cache.put(req, copy));
      }
      return res;
    })),
  );
});
