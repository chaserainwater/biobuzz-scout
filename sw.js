/* BIOBUZZ Scout offline shell: the page, its icons and the Firebase libraries are cached so the
   tool opens without Wi-Fi. The page itself is fetched fresh when online, so updates still arrive.
   Scouting data is kept offline by Firestore's own on-device cache, not here. */
const CACHE='scout-shell-v1';
const SDK='https://www.gstatic.com/firebasejs/12.19.0/';
const CORE=['./','./manifest.webmanifest','./icon-192.png','./icon-512.png',SDK+'firebase-app.js',SDK+'firebase-auth.js',SDK+'firebase-firestore.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const put=(req,res)=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(CACHE).then(c=>c.put(req,cp))}return res};
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.origin===self.location.origin){ /* page and its files: network first, cache when offline */
    e.respondWith(fetch(r).then(res=>put(r,res)).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('./'))));return}
  if(r.url.startsWith(SDK)||u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){ /* libraries and fonts: cache first */
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>put(r,res))))}});
