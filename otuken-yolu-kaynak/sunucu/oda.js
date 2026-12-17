// Ötüken Yolu oda sunucusu: odanın son hâlini Vercel Runtime Cache'te tutar.
const {ses}=require('./ses.js');
const {getCache}=require('@vercel/functions');
const TTL=14*86400,c=()=>getCache({namespace:'otuken'});
const damga=d=>d.rev+'.'+d.t,tam=Number.isSafeInteger,dam=s=>typeof s==='string'&&/^\d{1,9}\.\d{1,16}$/.test(s);
const oku=async k=>await c().get('o:'+k)||null;
async function yaz(d){await c().set('o:'+d.code,d,{ttl:TTL,name:'oda'});await c().set('r:'+d.code,[damga(d),d.seats.G,d.seats.T],{ttl:TTL,name:'surum'});return d}
const kim=x=>x===null||(typeof x==='string'&&/^[a-z0-9]{4,40}$/.test(x)),ad=x=>String(x||'Oyuncu').slice(0,16);
const gecerli=d=>d&&/^[A-Z]{5}$/.test(d.code)&&tam(d.rev)&&d.rev>0&&d.rev<1e6&&tam(d.t)&&d.t>0&&d.seats&&kim(d.seats.G)&&kim(d.seats.T)&&d.names&&d.S&&typeof d.S==='object';
async function is(b){
 if(!b||typeof b!=='object'||!b.tok||!kim(b.tok))return{hata:'istek'};
 if(b.is==='koy'){const d=b.d;if(!gecerli(d)||(d.seats.G!==b.tok&&d.seats.T!==b.tok))return{hata:'istek'};
  const v=await oku(d.code);if(v){if(!['G','T'].every(p=>v.seats[p]===null||v.seats[p]===d.seats[p]))return{dolu:1};if(damga(v)===damga(d))return{ok:1};if(v.rev>=d.rev)return{d:v}}
  await yaz({code:d.code,t:d.t,rev:d.rev,seats:{G:d.seats.G,T:d.seats.T},names:{G:ad(d.names.G),T:ad(d.names.T)},S:d.S});return{ok:1}}
 if(!/^[A-Z]{5}$/.test(b.kod))return{hata:'istek'};
 if(b.is==='ses')return ses(b,await c().get('r:'+b.kod),k=>c().get(k),(k,v,ttl)=>c().set(k,v,{ttl,name:'ses'}));
 if(b.is==='bak'){if(!dam(b.dm))return{hata:'istek'};const r=await c().get('r:'+b.kod);if(!Array.isArray(r))return{yok:1};if(r[1]!==b.tok&&r[2]!==b.tok)return{dolu:1};if(r[0]===b.dm)return{ok:1};if(parseInt(r[0])<parseInt(b.dm))return{eski:1};const d=await oku(b.kod);return d?{d}:{yok:1}}
 if(b.is==='gir'){const d=await oku(b.kod);if(!d)return{yok:1};if(d.seats.G===b.tok||d.seats.T===b.tok)return{d};const p=!d.seats.G?'G':!d.seats.T?'T':null;if(!p)return{dolu:1};d.seats[p]=b.tok;d.names[p]=ad(b.ad);d.rev++;d.t=Date.now();return{d:await yaz(d)}}
 return{hata:'istek'}}
module.exports=async(q,s)=>{s.setHeader('Cache-Control','no-store');if(q.method!=='POST'){s.statusCode=405;return s.end()}
 let r,k=200;try{if(+q.headers['content-length']>2e5)r={hata:'istek'};else{let b=q.body;if(typeof b==='string')b=JSON.parse(b);r=await is(b)}if(r.hata)k=400}catch(e){console.error(e);r={hata:'sunucu'};k=500}
 s.statusCode=k;s.setHeader('Content-Type','application/json; charset=utf-8');s.end(JSON.stringify(r))};
