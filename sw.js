// Offline support: keeps the app shell on the device. Your data lives in the browser, not here.
const CACHE = 'planner-2026-12-20_1958';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // weather etc. go straight to the network
  const cached = () => caches.match(e.request).then(r => r || caches.match('./index.html'));
  e.respondWith(fetch(e.request).then(r => { if (!r.ok) return cached().then(c => c || r); const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; }).catch(cached));
});
