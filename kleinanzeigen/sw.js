// The page and the capture files come from the network whenever it answers, so
// a deploy or a new capture shows up on the next open. Icons and the manifest
// stay cache-first. Offline, everything falls back to the cache.
// Only this app's caches are cleaned up: togethr shares the origin.
const CACHE = 'ka-tracker-v10';
const SHELL = ['.', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('ka-tracker-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const save = (key, res) => {
  const copy = res.clone();
  caches.open(CACHE).then(c => c.put(key, copy));
  return res;
};

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;

  // Cache key without the query, so the cache-busting ?t= does not pile up
  const key = url.origin + url.pathname;
  const fresh = e.request.mode === 'navigate'
    || url.pathname.endsWith('/')
    || url.pathname.endsWith('/index.html')
    || url.pathname.includes('/erfasst/');

  if (fresh) {
    e.respondWith(
      fetch(e.request)
        .then(res => res.ok ? save(key, res) : res)
        .catch(() => caches.match(key).then(hit => hit || caches.match('index.html')))
    );
    return;
  }

  e.respondWith(
    caches.match(key).then(hit => {
      const live = fetch(e.request)
        .then(res => res.ok ? save(key, res) : res)
        .catch(() => hit);
      return hit || live;
    })
  );
});
