const V='xisi-practice-2026-12-19-v5',paths=['./','./index.html','./ui.css','./mark.svg','./bank.js','./app.js','./manifest.webmanifest','./192.png','./512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(paths.map(p=>new Request(p,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ls=>Promise.all(ls.filter(k=>k.startsWith('xisi-practice-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!='GET'||!e.request.url.startsWith(self.registration.scope))return;
 e.respondWith(caches.open(V).then(async c=>{
 const saved=await c.match(e.request,{ignoreSearch:true});
 const fresh=fetch(e.request).then(r=>{if(r.ok&&paths.some(p=>new URL(p,self.registration.scope).href==e.request.url))c.put(e.request,r.clone());return r}).catch(()=>saved||c.match('./'));
 return saved||fresh;
 }));
});
