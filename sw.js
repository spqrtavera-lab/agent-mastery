// Wealth Bible + Agent Bible service worker: offline cache, stale-while-revalidate
const V="wb-ab-2026.12.12-2";
const FILES=["./", "index.html", "app.js","study.js","safety.js","scenes.js", "manifest.json", "icon-180.png", "icon-192.png", "icon-512.png", "content/extras.js", "content/fl.js", "content/m01.js", "content/m02.js", "content/m03.js", "content/m04.js", "content/m05.js", "content/m06.js", "content/m07.js", "content/m08.js", "content/m09.js", "content/m10.js", "content/m11.js", "content/m12.js", "content/m13.js", "content/m14.js", "content/m15.js", "content/m16.js", "content/m17.js", "content/daily.js", "content/oh.js", "agent.html", "agent.css", "agent-core.js", "agent-calcs.js", "agent-track.js", "agent-boot.js", "calc.js", "agent-manifest.json", "icon-agent-180.png", "icon-agent-192.png", "icon-agent-512.png", "content/ab-roadmap.js", "content/ab-buyers.js", "content/ab-sellers.js", "content/ab-renting.js", "content/ab-leasing.js", "content/ab-commercial.js", "content/ab-forms.js", "content/ab-process.js", "content/ab-marketing.js", "content/ab-social.js", "content/ab-scripts.js", "content/ab-license.js", "content/ab-pitfalls.js", "content/ab-numbers.js"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)));});
self.addEventListener("message",e=>{if(e.data==="skip")self.skipWaiting();});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET")return;
  if(u.origin!==location.origin){ // fonts: cache-first
    e.respondWith(caches.open(V).then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(n=>{if(n.ok)c.put(e.request,n.clone());return n;}).catch(()=>r))));return;}
  e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true}).then(r=>{
    const net=fetch(e.request).then(n=>{if(n.ok)c.put(e.request,n.clone());return n;}).catch(()=>r);
    return r||net;})));
});
