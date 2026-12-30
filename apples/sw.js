const C='apples-v1',TAGS='https://cdnjs.cloudflare.com/ajax/libs/jsmediatags/3.9.5/jsmediatags.min.js';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['./',TAGS])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
// Network first so updates arrive; the saved copy is used when offline
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!(r.url.startsWith(location.origin+'/apples/')||r.url===TAGS))return;
  e.respondWith(fetch(r).then(res=>{const copy=res.clone();caches.open(C).then(c=>c.put(r,copy));return res}).catch(()=>caches.match(r,{ignoreSearch:true})))});
