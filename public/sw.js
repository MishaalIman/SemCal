const C='dayglass-v1'
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.add('/')).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(clients.claim()))
// network first, cached copy when offline
self.addEventListener('fetch',e=>{const r=e.request
 if(r.method!=='GET'||!r.url.startsWith(location.origin))return
 e.respondWith(fetch(r).then(res=>{if(res.ok){const copy=res.clone();caches.open(C).then(c=>c.put(r,copy))}return res})
 .catch(()=>caches.match(r,{ignoreVary:true}).then(m=>m||caches.match('/'))))})
