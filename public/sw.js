const CACHE_NAME="sip-bpd-shell-v13";
const SHELL=["/","/index.html","/profil.html","/tugas-fungsi.html","/kegiatan.html","/informasi.html","/app.html","/aspirasi.html","/manifest.webmanifest"];
self.addEventListener("install",event=>{event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE_NAME).map(key=>caches.delete(key)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=="GET"||url.origin!==self.location.origin||url.pathname==="/api"||url.pathname.startsWith("/api/"))return;
 if(request.mode==="navigate"){
  event.respondWith(fetch(request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE_NAME).then(cache=>cache.put(request,copy));}return response;}).catch(async()=>{const cache=await caches.open(CACHE_NAME);return await cache.match(request)||await cache.match(url.pathname==="/app.html"?"/app.html":url.pathname==="/aspirasi.html"?"/aspirasi.html":url.pathname==="/profil.html"?"/profil.html":url.pathname==="/tugas-fungsi.html"?"/tugas-fungsi.html":url.pathname==="/kegiatan.html"?"/kegiatan.html":url.pathname==="/informasi.html"?"/informasi.html":"/index.html")||Response.error();}));
  return;
 }
 event.respondWith(caches.match(request).then(cached=>cached||fetch(request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE_NAME).then(cache=>cache.put(request,copy));}return response;})));
});
