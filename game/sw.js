// Offline copy. Always asks the network first so an update shows at once; the copy is only for when there is no answer.
const BOX = 'cat-office-1', FILES = ['/', '/style.css', '/icon.svg', '/icon-180.png', '/icon-192.png', '/manifest.webmanifest',
  ...'account art audio build custom en gen items lang levels main office-art offices people people-art physics save secrets sim targets view'.split(' ').map(f => `/js/${f}.js`)];
addEventListener('install', e => e.waitUntil(caches.open(BOX).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== BOX).map(n => caches.delete(n)))).then(() => self.clients.claim())));
addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  const key = e.request.mode === 'navigate' ? '/' : u.pathname;
  e.respondWith((async () => {
    const box = await caches.open(BOX), copy = () => box.match(key);
    const net = fetch(e.request).then(async r => { if (r.ok && r.type === 'basic') await box.put(key, r.clone()); return r; });
    const late = new Promise(ok => setTimeout(ok, 4000)).then(copy);
    try { return await Promise.race([net, late.then(r => r || net)]); } catch { return await copy() || Response.error(); }
  })());
});
