const C='jam-market-v4',CORE=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const html=e.request.mode==='navigate'||e.request.destination==='document'||e.request.url.includes('po.json');
 const save=n=>{if(n.ok||n.type==='opaque'){const cp=n.clone();caches.open(C).then(c=>c.put(e.request,cp))}return n};
 if(html){e.respondWith(fetch(e.request,{cache:'no-store'}).then(save).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))));return}
 e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(save)));
});
