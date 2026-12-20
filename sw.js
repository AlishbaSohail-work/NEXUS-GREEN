// NEXUS service worker
// - app files: served from the cache at once, refreshed in the background (fast start, works offline)
// - config.js and data: network first
// - Web Push: shows GREEN alerts even when the app is closed
const C='nexus-v4';
const SHELL=['./','index.html','manifest.webmanifest','config.js','css/app.css','assets/fonts/fonts.css',
'assets/fonts/Nunito-latin-798ec6.woff2','assets/fonts/NotoNaskhArabic-arabic-8f575f.woff2','assets/fonts/NotoNaskhArabic-latin-85a64a.woff2',
'js/i18n.js','js/places.js','js/app.js','js/trip.js','js/more.js','assets/vendor/leaflet/leaflet.js','assets/vendor/leaflet/leaflet.css','assets/vendor/supabase/supabase.js',
'assets/img/nexus-mark.webp','assets/img/green-logo.webp','assets/img/green-farmer.webp','assets/img/vamo-van.webp',
'assets/img/wheat.jpg','assets/img/rice.jpg','assets/img/bajra.jpg','assets/img/cotton.jpg','assets/img/moong.jpg','assets/img/sarson.jpg',
'assets/img/mandi.jpg','assets/img/guide.jpg','assets/img/tractor.jpg','assets/img/harv.jpg','assets/img/w1.jpg','assets/img/w2.jpg',
'assets/voice/clips.json','privacy.html','terms.html','legal.css','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png','icons/favicon-48.png'];
// recorded voice clips listed in clips.json are cached too, so the voice guide works offline
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(async c=>{await c.addAll(SHELL);try{const j=await(await fetch('assets/voice/clips.json','privacy.html','terms.html','legal.css',{cache:'no-store'})).json();await c.addAll(Object.entries(j).flatMap(([l,ks])=>ks.map(k=>`assets/voice/${l}/${k}.mp3`)))}catch(e){}}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!=C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const put=(r,res)=>{if(res&&res.ok&&res.type=='basic'){const k=res.clone();caches.open(C).then(c=>c.put(r,k))}return res};
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!='GET'||u.origin!=location.origin)return;
if(/\/config\.js$/.test(u.pathname)||r.mode=='navigate'){e.respondWith(fetch(r).then(res=>put(r,res)).catch(()=>caches.match(r,{ignoreSearch:true}).then(h=>h||caches.match('index.html'))));return}
e.respondWith(caches.match(r,{ignoreSearch:true}).then(hit=>{const net=fetch(r).then(res=>put(r,res)).catch(()=>hit);if(hit){e.waitUntil(net);return hit}return net}))});
// push from the database (a provider accepted, is on the way, arrived, finished...)
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){d={body:e.data&&e.data.text()}}
const title=String(d.title||'GREEN').slice(0,60),body=String(d.body||'').slice(0,160);
e.waitUntil(self.registration.showNotification(title,{body,icon:'icons/icon-192.png',badge:'icons/favicon-48.png',tag:d.tag||'green',renotify:true,data:{url:'./'},lang:d.lang||'ur',dir:'auto'}).then(()=>clients.matchAll({type:'window'})).then(ws=>ws.forEach(w=>w.postMessage({type:'push'}))))});
// tapping a GREEN notification opens the app
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(ws=>{const w=ws[0];if(w){w.postMessage({type:'push'});return w.focus()}return clients.openWindow('./')}))});
