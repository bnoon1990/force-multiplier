/* ---------- offline play: a service worker that keeps a copy of the game's own files ----------
   Network first: every load still fetches the latest files, so a new version is never held back, and each copy is kept.
   With no connection the kept copies are used, so the game opens and plays offline (only the high scores need the internet).
   The first visit loads before this is running, so installing it fetches the lot: whatever index.html and the style sheet ask for, and the lo-fi look.
   Fonts never change, so they come from the copy straight away. The high scores (/api/) and anything from other sites,
   such as Cloudflare's bot check, are never touched. Change VERSION to throw every kept copy away. */
const VERSION = 'v1', CACHE = 'game-' + VERSION;

const asked = (text, re) => [...text.matchAll(re)].map(m => m[1]).filter(u => !/^(https?:|data:|#)/.test(u));
async function keepAll() {
  const cache = await caches.open(CACHE), text = async u => { const r = await fetch(u); if (!r.ok) throw r.status; await cache.put(u, r.clone()); return r.text() };
  const page = await text('/'), files = asked(page, /<(?:script|link)[^>]*?(?:src|href)="([^"]+)"/g), sheets = files.filter(u => u.endsWith('.css')), rest = files.filter(u => !u.endsWith('.css')).concat('js/lofi.js');
  for (const u of sheets) { const at = new URL(u, location.origin); rest.push(...asked(await text(at), /url\(["']?([^"')]+)/g).map(x => new URL(x, at).href)) }
  await Promise.allSettled([...new Set(rest.map(u => new URL(u, location.origin).href))].map(u => cache.add(u)));
}
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(keepAll().catch(() => { })) }); // if some can't be had, each is kept as it is next used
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
