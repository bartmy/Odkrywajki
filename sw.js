// Offline support: the game is cached on first visit; new versions are fetched in the background
// and used on the next start. Bump VERSION when publishing a new build.
const VERSION='odkrywajki-v13';
const CORE=['./','./index.html','./mapa.js','./potwory.js','./lochy.js','./stwory.js','./mapy/mapa-tlo.jpg','./druk/karta-bohatera.html','./druk/karty-potworow.html','./druk/karty-lochow.html','./manifest.json','./icon-192.png','./icon-512.png','./icon-maskable.png',
  ...'troll smoczyca osmiornica psotki pajak olbrzym kaktusy skorpion robak barany kocur literozerca kosciogryz koldrowy laskotek tygrys chrapacz rekin'.split(' ').map(k=>`./potwory/${k}.jpg`)];  // monster cards
self.addEventListener('install',e=>{ e.waitUntil(caches.open(VERSION).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET') return;
  e.respondWith(caches.open(VERSION).then(async c=>{
    const hit=await c.match(e.request);
    const net=fetch(e.request).then(r=>{ if(r&&(r.ok||r.type==='opaque')) c.put(e.request,r.clone()); return r; }).catch(()=>hit);
    return hit||net;                        // cache first (instant, offline), refresh in background
  }));
});
CORE.push('./trucki.js');                    // monster trucks
