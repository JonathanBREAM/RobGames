/* Rob'Games : toujours la dernière version en ligne, et la copie gardée quand il n'y a pas de réseau */
const C="robgames-1",FILES=["./","manifest.webmanifest","icone-192.png","icone-512.png","favicon-32.png","favicon-48.png"];
const ok=r=>r&&r.ok&&!r.redirected;
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:"reload"})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith("robgames-")&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const q=e.request,u=new URL(q.url);if(q.method!=="GET")return;
  if(u.origin===location.origin){
    const page=q.mode==="navigate",key=page?new Request("./"):q;
    if(page&&u.pathname!==new URL("./",location).pathname&&!u.pathname.endsWith("/index.html"))return;
    e.respondWith((async()=>{
      const c=await caches.open(C),old=await c.match(key);
      const net=fetch(page?new Request(q.url,{cache:"no-cache",credentials:"same-origin"}):q).then(async r=>{if(ok(r))await c.put(key,r.clone());return r});
      e.waitUntil(net.catch(()=>{}));
      if(!old)return net;
      /* réseau trop lent : la copie s'affiche au bout de 4 s */
      return Promise.race([net.catch(()=>old),new Promise(f=>setTimeout(()=>f(old),4000))]);
    })());
  }else if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.open(C).then(async c=>{const o=await c.match(q);if(o)return o;const r=await fetch(q);if(r.ok||r.type==="opaque")c.put(q,r.clone());return r}));
  }
});
