/* MENTIQ offline support. Change VERSION whenever the site files change. */
const VERSION = 'mentiq-2026-12-29k';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'privacy.html',
  'fonts/outfit-400.woff2', 'fonts/outfit-500.woff2', 'fonts/outfit-600.woff2', 'fonts/outfit-800.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png',
  'lexiq-words-v1.txt', 'supabase-2.121.0.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (req.mode === 'navigate') {
    // Network first and never from the browser's short-term copy, so every open with internet gets the latest upload.
    // The saved copy keeps the game working offline.
    e.respondWith(fetch(req.url, { cache: 'no-store', credentials: 'same-origin' }).then(res => {
      if (res.ok && !url.search) { const a = res.clone(), b = res.clone(); caches.open(VERSION).then(c => { c.put(req.url, a); c.put(new URL('index.html', self.registration.scope).href, b); }); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
    return res;
  })));
});
