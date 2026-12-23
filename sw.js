// Can counter offline support: the app opens and works with no signal.
const V='cc-v1';
const CORE=['./','index.html','app.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!=='cc-fonts').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET')return;                                   // Drive uploads go straight to the network
  if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){
    e.respondWith(caches.open('cc-fonts').then(c=>c.match(r).then(hit=>hit||fetch(r).then(res=>{c.put(r,res.clone());return res}).catch(()=>hit))));return}
  if(u.origin!==location.origin)return;
  // app files: use the network when it's quick, else the saved copy
  e.respondWith(new Promise(resolve=>{
    let done=false;const fromCache=()=>caches.match(r,{ignoreSearch:true}).then(c=>c||caches.match('index.html'));
    const t=setTimeout(()=>{if(!done){done=true;resolve(fromCache())}},2500);
    fetch(r).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}
      if(!done){done=true;clearTimeout(t);resolve(res)}})
    .catch(()=>{if(!done){done=true;clearTimeout(t);resolve(fromCache())}});
  }));
});
