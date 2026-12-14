'use strict';
const name='hanmadi-offline-v6';
const paths=['./','./style.css','./words.js','./sentences.js','./topics.js','./pictures.js','./situations.js','./account.js','./app.js','./practice.js','./workbook.js','./hsk-words.js','./mnemonics.js','./hsk-study.js','./translate.js','./course.js','./course.css','./speech-index.js','./speech-player.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll(paths)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('hanmadi-offline-')&&k!==name).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const req=e.request,u=new URL(req.url), scope=new URL(self.registration.scope);
 if(req.method!=='GET'||req.headers.has('range')||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;
 const rel=u.pathname.slice(scope.pathname.length);
 if(req.mode!=='navigate'&&!paths.includes('./'+rel)&&!/(?:^|\/)[\w-]+\.mp3$/.test(rel))return;
 if(rel.startsWith('api/')||['signin-with-chatgpt','signout-with-chatgpt','callback'].includes(rel))return;
 e.respondWith(fetch(req).then(res=>{if(res.ok){const c=res.clone();e.waitUntil(caches.open(name).then(a=>a.put(req,c)).catch(()=>{}));}return res;}).catch(async()=>{const saved=await caches.match(req);if(saved)return saved;if(req.mode==='navigate'){const home=await caches.match(new URL('./',scope));if(home)return home;}return new Response('Offline',{status:503});}));
});
