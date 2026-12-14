/* ZivQ shell cache — 네트워크 우선, 실패 시 캐시(오프라인 셸). 데이터는 localStorage와 Supabase 읽기 전용. */
const CACHE = 'zivq-v2-baton-c269a6a';
const ASSETS = ['./', './index.html', './styles.css?v=10', './app.js?v=10', './config.js?v=10', './manifest.webmanifest?v=baton1', './icons/zivq-wordmark-dark.svg', './icons/baton-maskable-512.png', './icons/baton-192.png', './icons/baton-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()).catch(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('zivq-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // Supabase 등 외부는 캐시하지 않음
  e.respondWith(
    fetch(req).then((res) => {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      }
      return res;
    }).catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
  );
});
