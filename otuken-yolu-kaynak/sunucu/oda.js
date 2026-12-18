// Ötüken Yolu oda sunucusu: odanın son hâlini Vercel Runtime Cache'te tutar.
const {ses}=require('./ses.js');
const {getCache}=require('@vercel/functions');
const TTL=14*86400,c=()=>getCache({namespace:'otuken'});
const damga=d=>d.rev+'.'+d.t,tam=Number.isSafeInteger,dam=s=>typeof s==='string'&&/^\d{1,9}\.\d{1,16}$/.test(s);
const oku=async k=>await c().get('o:'+k)||null;
async function yaz(d){await c().set('o:'+d.code,d,{ttl:TTL,name:'oda'});await c().set('r:'+d.code,[damga(d),d.seats.G,d.seats.T],{ttl:TTL,name:'surum'});return d}
const kim=x=>x===null||(typeof x==='string'&&/^[a-z0-9]{4,40}$/.test(x)),ad=x=>String(x||'Oyuncu').slice(0,16);
const gecerli=d=>d&&/^[A-Z]{5}$/.test(d.code)&&tam(d.rev)&&d.rev>0&&d.rev<1e6&&tam(d.t)&&d.t>0&&d.seats&&kim(d.seats.G)&&kim(d.seats.T)&&d.names&&d.S&&typeof d.S==='object';
// Yeni odalarda istemci yalnızca seçim gönderir. Tek süreçte aynı oda isteklerini sıraya al.
const siralar=new Map();
async function sira(k,fn){
 const eski=siralar.get(k)||Promise.resolve(),yeni=eski.catch(()=>{}).then(fn);
 siralar.set(k,yeni);
 try{return await yeni}finally{if(siralar.get(k)===yeni)siralar.delete(k)}
}
const koltuk=(d,t)=>d.seats.G===t?'G':d.seats.T===t?'T':null;
function gor(d,t){
 const p=koltuk(d,t),o=opp(p),S=structuredClone(d.S);
 // Kapalı kartlarda bölüm numarası arka yüzün çizimi için yeterlidir.
 for(const l of S.lay)if(!l.up)l.id=S.ch+'-01';
 for(const i of [1,2,3])S.decks[i].fill(i+'-01');
 S.lmDeck=[];
 for(const a in S.stacks)S.stacks[a].fill(a+'1');
 // Canlı maçta kayıt, deste sıraları ve rakip anahtarı istemciye gönderilmez.
 const {kayit,...gorunum}=d;
 if(S.win&&kayit)gorunum.kayit=kayit;
 return {...gorunum,S,seats:{[p]:t,[o]:d.seats[o]?'rakip':null}};
}
async function masa(b,d){
 const simdi=Date.now(),t=b.tok;
 if(b.is==='kur'){
  if(d)return {dolu:1};
  if(!['G','T'].includes(b.p))return {hata:'istek'};
  d={v3:true,code:b.kod,t:simdi,rev:1,seats:{G:null,T:null},names:{G:'Göktürk',T:'Tabgaç'},S:newGame(),kuran:b.p,bas:0,mac:1};
  d.seats[b.p]=t;d.names[b.p]=ad(b.ad);
  await yaz(d);return {d:gor(d,t),simdi};
 }
 if(!d||!d.v3)return {yok:1};
 // Katılımın yazıldığı sürüm diğer bir önbellek okumasına henüz yansımamış olabilir.
 if(b.is==='masa'&&b.rev>d.rev)return {eski:1};
 let p=koltuk(d,t);
 if(b.is==='gir'&&!p){
  p=opp(d.kuran);if(d.seats[p])return {dolu:1};
  d.seats[p]=t;d.names[p]=ad(b.ad);d.t=simdi;d.rev++;await yaz(d);
 }
 if(!p)return {dolu:1};
 if(b.is==='gir')return {d:gor(d,t),simdi};
 const o=opp(p),anahtar=x=>'durum:'+d.code+':'+d.mac+':'+x+':'+d.seats[x];
 const [kendi,r]=await Promise.all([c().get(anahtar(p)),d.seats[o]?c().get(anahtar(o)):null]);
 const ben={...kendi,t:simdi,ara:!!b.ara};
 if(!d.bas&&b.mac===d.mac&&typeof b.hazir==='boolean')ben.hazir=b.hazir;
 if(b.soz&&typeof b.soz==='string'&&/^(selam|iyi|bekle|tebrik|YED|ALT|KOG|BES|ORK|KAN|TAB|kart-(?:[0-9]|1[0-9]))$/.test(b.soz)){
  ben.soz=b.soz;ben.z=simdi;
 }
 if(!kendi||simdi-kendi.t>3800||ben.hazir!==kendi.hazir||ben.ara!==kendi.ara||b.soz)
  await c().set(anahtar(p),ben,{ttl:90,name:'durum'});
 const cevap={simdi,r:r||null,ben:!!ben.hazir};
 if(b.rev===d.rev){
  let yazilacak=false;
  if(!d.bas&&p===d.kuran&&ben.hazir&&r?.hazir&&!ben.ara&&!r.ara&&simdi-r.t<15000){
   d.bas=simdi+3200;yazilacak=true;
  }else if(b.komut==='hamle'){
   const a=b.a;
   if(!d.bas||simdi<d.bas||d.S.turn!==p||!a)return {...cevap,red:1};
   const h=yasalHamleler(d.S).find(h=>h.t===a.t&&h.i===a.i&&h.k===a.k);
   if(!h)return {...cevap,red:1};
   if(d.kayit){d.kayit.adim.push(h);d.kayit.son=simdi}
   hamleUygula(d.S,h);yazilacak=true;
  }else if(d.S.win&&b.komut==='teklif'&&!d.teklif){
   d.teklif={p,degis:!!b.degis};yazilacak=true;
  }else if(d.S.win&&d.teklif&&b.komut==='vaz'){
   d.teklif=null;yazilacak=true;
  }else if(d.S.win&&d.teklif?.p===o&&b.komut==='kabul'){
   if(d.teklif.degis){
    for(const x of [d.names,d.seats])[x.G,x.T]=[x.T,x.G];
    d.kuran=opp(d.kuran);
   }
   d.mac++;d.teklif=null;d.bas=simdi+3200;d.kayit=null;d.S=newGame();yazilacak=true;
  }
  if(yazilacak&&d.bas>simdi&&!d.S.win){
   d.kayit={id:d.code+'-'+d.bas+'-'+d.mac,bas:d.bas,ilk:structuredClone(d.S),adim:[]};
  }
  if(yazilacak){d.rev++;d.t=simdi;await yaz(d)}
 }
 if(b.rev!==d.rev)cevap.d=gor(d,t);
 return cevap;
}
async function is(b){
 if(!b||typeof b!=='object'||!b.tok||!kim(b.tok))return{hata:'istek'};
 if(['kur','masa','gir'].includes(b.is)&&typeof b.kod==='string'&&/^[A-Z]{5}$/.test(b.kod)){
  return sira(b.kod,async()=>{
   const d=await oku(b.kod);
   if(b.is==='gir'&&d&&!d.v3)return eskiGir(b,d);
   return masa(b,d);
  });
 }
 if(b.is==='koy'){const d=b.d;if(!gecerli(d)||(d.seats.G!==b.tok&&d.seats.T!==b.tok))return{hata:'istek'};
  const v=await oku(d.code);if(v){if(v.v3)return {dolu:1};if(!['G','T'].every(p=>v.seats[p]===null||v.seats[p]===d.seats[p]))return{dolu:1};if(damga(v)===damga(d))return{ok:1};if(v.rev>=d.rev)return{d:v}}
  await yaz({code:d.code,t:d.t,rev:d.rev,seats:{G:d.seats.G,T:d.seats.T},names:{G:ad(d.names.G),T:ad(d.names.T)},S:d.S});return{ok:1}}
 if(!/^[A-Z]{5}$/.test(b.kod))return{hata:'istek'};
 if(b.is==='ses')return ses(b,await c().get('r:'+b.kod),k=>c().get(k),(k,v,ttl)=>c().set(k,v,{ttl,name:'ses'}));
 if(b.is==='bak'){if(!dam(b.dm))return{hata:'istek'};const r=await c().get('r:'+b.kod);if(!Array.isArray(r))return{yok:1};if(r[1]!==b.tok&&r[2]!==b.tok)return{dolu:1};if(r[0]===b.dm)return{ok:1};if(parseInt(r[0])<parseInt(b.dm))return{eski:1};const d=await oku(b.kod);return d?.v3?{d:gor(d,b.tok)}:d?{d}:{yok:1}}
 return{hata:'istek'}}
async function eskiGir(b,d){if(d.seats.G===b.tok||d.seats.T===b.tok)return{d};const p=!d.seats.G?'G':!d.seats.T?'T':null;if(!p)return{dolu:1};d.seats[p]=b.tok;d.names[p]=ad(b.ad);d.rev++;d.t=Date.now();return{d:await yaz(d)}}
module.exports=async(q,s)=>{s.setHeader('Cache-Control','no-store');if(q.method!=='POST'){s.statusCode=405;return s.end()}
 let r,k=200;try{if(+q.headers['content-length']>2e5)r={hata:'istek'};else{let b=q.body;if(typeof b==='string')b=JSON.parse(b);r=await is(b)}if(r.hata)k=400}catch(e){console.error(e);r={hata:'sunucu'};k=500}
 s.statusCode=k;s.setHeader('Content-Type','application/json; charset=utf-8');s.end(JSON.stringify(r))};
