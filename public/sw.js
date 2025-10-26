const CACHE = 'rm-cache-v2';
const CORE_ASSETS = ['/', '/index.html', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE_ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (url.origin === location.origin) {
    if (url.pathname.startsWith('/assets') || url.pathname.endsWith('.png') || url.pathname.endsWith('.css') || url.pathname.endsWith('.js')) {
      e.respondWith(caches.match(e.request).then((res) => res || fetch(e.request).then((net) => { const clone = net.clone(); caches.open(CACHE).then(c => c.put(e.request, clone)); return net; })));
      return;
    }
  }
  e.respondWith(fetch(e.request).then((net) => { const clone = net.clone(); caches.open(CACHE).then(c => c.put(e.request, clone)); return net; }).catch(() => caches.match(e.request)));
});
