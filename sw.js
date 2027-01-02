// L'app s'ouvre aussi hors connexion : réseau d'abord, copie gardée sinon. Les données GitHub ne passent pas par ici.
const CACHE = 'primer-20', FILES = ['./', 'style.css', 'content.js', 'core.js', 'calc.js', 'know.js', 'people.js', 'news.js', 'daily.js', 'brief.js', 'books.js', 'works.js', 'project.js', 'sync.js', 'app.js', 'manifest.webmanifest', 'icon.png', 'font/newsreader.woff2', 'font/hanken.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('primer-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      const r = await fetch(e.request, { cache: 'no-cache', signal: AbortSignal.timeout(4000) });
      if (r.ok) await c.put(e.request, r.clone());
      return r;
    } catch { return (await c.match(e.request, { ignoreSearch: true })) || Response.error(); }
  })());
});
