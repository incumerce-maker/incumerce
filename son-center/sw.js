/* JS AI 교육선교센터 — 서비스워커
   · 앱 셸(index.html)과 이미지는 캐시, Supabase API는 절대 캐시하지 않습니다.
   · 캐시 이름을 바꾸면 새 버전이 배포됩니다. */
var CACHE = 'jscenter-v1-2026-12-12';
var SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './assets/hero.jpg',
  './assets/hill.jpg',
  './assets/road.jpg',
  './assets/night.jpg',
  './assets/desk.jpg',
  './assets/boat.jpg',
  './assets/comic01.jpg',
  './assets/comic02.jpg',
  './assets/comic03.jpg',
  './assets/comic04.jpg',
  './assets/comic05.jpg',
  './assets/comic06.jpg',
  './assets/comic07.jpg'
];

self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){
    return Promise.all(SHELL.map(function(u){
      return c.add(new Request(u, { cache: 'reload' })).catch(function(){});
    }));
  }).then(function(){ return self.skipWaiting(); }));
});

self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});

self.addEventListener('fetch', function(e){
  var req = e.request;
  if(req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch(err){ return; }

  /* 인증·데이터 요청은 네트워크만 (개인정보 캐시 금지) */
  if(/supabase\.co$/.test(url.hostname)) return;

  if(req.mode === 'navigate' || /\.html$/.test(url.pathname)){
    e.respondWith(
      fetch(req).then(function(res){
        var copy = res.clone();
        caches.open(CACHE).then(function(c){ c.put('./index.html', copy); });
        return res;
      }).catch(function(){
        return caches.match('./index.html').then(function(r){ return r || caches.match('./'); });
      })
    );
    return;
  }

  if(url.origin === location.origin){
    e.respondWith(
      caches.match(req).then(function(hit){
        if(hit) return hit;
        return fetch(req).then(function(res){
          if(res && res.ok && res.type === 'basic'){
            var copy = res.clone();
            caches.open(CACHE).then(function(c){ c.put(req, copy); });
          }
          return res;
        }).catch(function(){ return hit; });
      })
    );
  }
});
