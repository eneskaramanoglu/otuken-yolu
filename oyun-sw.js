// API, oda katılımı ve mikrofon verileri çevrimdışı önbelleğe girmez.
const ad='otuken-masa-82985d7dcb2ac0c3',dosyalar=["/","/oyun.webmanifest","/favicon.svg","/three.min.js","/masa/armalar.webp","/masa/bolum-1.js","/masa/bolum-2.js","/masa/bolum-3.js","/masa/harita.js","/masa/qr.js","/masa/sonuc.webp","/masa/susleme.js","/masa/tug-192.png","/masa/tug-512.png","/masa/tugun-pesinde.mp3","/masa/ulak.webp","/masa/yol.js","/masa/yol.webp"];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const depo=await caches.open(ad);
 await depo.addAll(dosyalar.map(f=>new Request(f,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const n of await caches.keys())if(n!==ad&&n.startsWith('otuken-masa-'))await caches.delete(n);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/api/'))return;
 const ana=u.pathname==='/'||u.pathname==='/index.html',yol=ana?'/':u.pathname;
 if(!dosyalar.includes(yol))return;
 e.respondWith((async()=>{
  const depo=await caches.open(ad);
  if(ana)try{const t=await fetch(r);if(t.ok)return t}catch{}
  const yanit=await depo.match(yol);
  if(!yanit)return fetch(r);
  if(!r.headers.has('range'))return yanit;
  const aralik=/^bytes=(\d+)-(\d*)$/.exec(r.headers.get('range'));
  if(!aralik)return fetch(r);
  const tum=await yanit.arrayBuffer(),a=+aralik[1],b=aralik[2]?Math.min(+aralik[2]+1,tum.byteLength):tum.byteLength;
  if(a>=b)return new Response(null,{status:416});
  return new Response(tum.slice(a,b),{status:206,headers:{'Content-Type':yanit.headers.get('Content-Type'),'Content-Length':String(b-a),'Content-Range':'bytes '+a+'-'+(b-1)+'/'+tum.byteLength,'Accept-Ranges':'bytes'}});
 })());
});
