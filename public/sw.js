/* ---------- offline play: a service worker that keeps a copy of the game's own files ----------
   Network first: every load still fetches the latest files, so a new version is never held back, and each copy is kept.
   With no connection the kept copies are used, so the game opens and plays offline (only the high scores need the internet).
   Fonts never change, so they come from the copy straight away. The high scores (/api/) and anything from other sites,
   such as Cloudflare's bot check, are never touched. Change VERSION to throw every kept copy away. */
const VERSION = 'v1', CACHE = 'game-' + VERSION;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (url.pathname.startsWith('/fonts/')) {
      const kept = await cache.match(req);
      if (kept) return kept;
    }
    try {
      const res = await fetch(req);
      if (res.ok && res.type === 'basic') cache.put(req, res.clone());
      return res;
    } catch (err) {
      const kept = await cache.match(req, { ignoreSearch: true }) || (req.mode === 'navigate' && await cache.match('/'));
      if (kept) return kept;
      throw err;
    }
  })());
});
