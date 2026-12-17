const CACHE_PREFIX="kalender-jawa-";
const CACHE_NAME="kalender-jawa-shell-v5";
const APP_SHELL=[
  "./index.html",
  "./css/style.css",
  "./js/app.js",
  "./js/pwa.js",
  "./manifest.webmanifest",
  "./icons/app-icon.svg",
  "./icons/app-180.png",
  "./icons/app-192.png",
  "./icons/app-512.png"
];

self.addEventListener("install",event=>{
  event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate",event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(CACHE_PREFIX)&&key!==CACHE_NAME).map(key=>caches.delete(key)))));
  self.clients.claim();
});

self.addEventListener("fetch",event=>{
  const request=event.request;
  const url=new URL(request.url);
  if(request.method!=="GET"||url.origin!==self.location.origin)return;
  if(url.pathname.endsWith("/api/hijriah.php"))return;

  if(request.mode==="navigate"){
    event.respondWith(fetch(request).then(response=>{
      if(response.ok){
        const copy=response.clone();
        caches.open(CACHE_NAME).then(cache=>cache.put("./index.html",copy));
      }
      return response;
    }).catch(()=>caches.open(CACHE_NAME).then(cache=>cache.match("./index.html"))));
    return;
  }

  event.respondWith(caches.open(CACHE_NAME).then(async cache=>{
    try{
      const response=await fetch(request);
      if(response.ok)await cache.put(request,response.clone());
      return response;
    }catch(error){
      const cached=await cache.match(request,{ignoreSearch:true});
      if(cached)return cached;
      throw error;
    }
  }));
});
