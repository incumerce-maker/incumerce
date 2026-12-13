/* ISLET service worker — 셸은 네트워크 우선(오프라인 시 캐시), 이미지는 캐시 우선 */
const VER = 'islet-v1.1.0';
const SHELL = [
  './', './index.html', './styles.css', './app.js', './config.js', './manifest.webmanifest',
  './privacy.html', './icons/icon-192.png', './icons/icon-512.png',
  './assets/cards/card-1.png', './assets/cards/card-2.png', './assets/cards/card-3.png', './assets/cards/card-4.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VER).then(c => c.addAll(SHELL).catch(() => {})).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VER).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

async function networkFirst(req) {
  const cache = await caches.open(VER);
  try {
    const res = await fetch(req);
    if (res && res.status === 200) cache.put(req, res.clone()).catch(() => {});
    return res;
  } catch (err) {
    const hit = await caches.match(req, { ignoreSearch: true });
    if (hit) return hit;
    if (req.mode === 'navigate') {
      const shell = await caches.match('./index.html');
      if (shell) return shell;
    }
    throw err;
  }
}

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;      // Supabase API 등은 항상 네트워크
  if (e.request.method !== 'GET') return;
  const dest = e.request.destination;
  if (dest === 'image' || dest === 'font') {
    e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(res => {
      caches.open(VER).then(c => c.put(e.request, res.clone())).catch(() => {});
      return res;
    }).catch(() => hit)));
    return;
  }
  e.respondWith(networkFirst(e.request));
});
