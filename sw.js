importScripts("version.js","sw-liste.js");
const KERN="mr-kern-"+self.APP_VERSION+"-"+self.SW_STAND,TON="mr-ton",BILD="mr-bild";
self.addEventListener("install",e=>e.waitUntil(caches.open(KERN).then(c=>c.addAll(self.SW_DATEIEN.map(d=>new Request(d,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("mr-kern-")&&n!==KERN).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin)return;
 if(/\/t\/|\.(m4a|mp3|wav)$/i.test(u.pathname)){e.respondWith(ton(e.request,u));return}
 // Bilder tragen ihren Inhalt im Namen und ändern sich nie
 if(/\/(b|bilder)\//.test(u.pathname)){e.respondWith(caches.open(BILD).then(async c=>{const t=await c.match(u.href);if(t)return t;const r=await fetch(e.request);if(r.status===200)await c.put(u.href,r.clone());return r}));return}
 e.respondWith(caches.open(KERN).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
// Safari verlangt für Ton Teilantworten (Range), auch aus dem Zwischenspeicher
async function ton(req,u){const c=await caches.open(TON),r=await c.match(u.href);if(!r)return fetch(req);const h=req.headers.get("range");if(!h)return r;
 const b=await r.blob(),m=/bytes=(\d*)-(\d*)/.exec(h)||[];let a,z;if(!m[1]&&m[2]){a=Math.max(0,b.size-+m[2]);z=b.size-1}else{a=+(m[1]||0);z=m[2]?Math.min(+m[2],b.size-1):b.size-1}
 if(a>=b.size)return new Response(null,{status:416,headers:{"Content-Range":"bytes */"+b.size}});
 return new Response(b.slice(a,z+1),{status:206,headers:{"Content-Type":r.headers.get("Content-Type")||"audio/mp4","Content-Range":`bytes ${a}-${z}/${b.size}`,"Content-Length":String(z-a+1),"Accept-Ranges":"bytes"}})}
