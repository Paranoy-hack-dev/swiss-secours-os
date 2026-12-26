/* Secours OS CH : met toute l'appli en mémoire pour qu'elle marche sans Internet.
   À chaque mise en ligne d'une nouvelle version, changer VERSION pour que les téléphones la récupèrent. */
const VERSION='2026-12-26-1';
const CACHE='swiss-secours-os-'+VERSION;
const FILES=['./','index.html','manifest.webmanifest',
  'js/icons.js','js/data.js','js/app.js',
  'lang/fr.js','lang/de.js','lang/it.js','lang/en.js','lang/rm.js',
  'icons/icon-192.png','icons/icon-512.png','icons/maskable-192.png','icons/maskable-512.png','icons/apple-touch-icon.png','icons/favicon-32.png',
  'fonts/barlow-400.woff2','fonts/barlow-500.woff2','fonts/barlow-600.woff2','fonts/barlow-700.woff2',
  'fonts/barlow-semi-condensed-300.woff2','fonts/barlow-semi-condensed-600.woff2','fonts/barlow-semi-condensed-700.woff2','fonts/barlow-semi-condensed-800.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('swiss-secours-os-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
/* D'abord la copie sur le téléphone (toujours la même version, même hors ligne), sinon le réseau */
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);if(u.origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    const hit=await c.match(r,{ignoreSearch:true})||(r.mode==='navigate'?await c.match('index.html'):undefined);
    if(hit)return hit;
    try{const res=await fetch(r);if(res.ok&&res.type==='basic')c.put(r,res.clone());return res}
    catch(err){return r.mode==='navigate'&&(await c.match('index.html'))||Response.error()}
  })());
});
