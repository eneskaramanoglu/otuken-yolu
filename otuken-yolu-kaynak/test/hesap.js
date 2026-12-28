// Hesap API'sini gerçek oyun motoruyla, ağ ve kalıcı kullanıcı verisi olmadan çalıştır.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {randomBytes}=require('node:crypto');
const db=new Map(),on=new Map();
const depo={aktif:true,liste:async p=>[...db.keys()].filter(k=>k.startsWith(p)),
 sil:async(k,t)=>{assert.equal(db.get(k).tag,t);db.delete(k)},al:async k=>structuredClone(db.get(k)),yaz:async(k,v,t)=>{
 if(db.get(k)?.tag!==t)return false;
 const tag=randomBytes(12).toString('hex');db.set(k,{veri:structuredClone(v),tag});return tag;
}};
const cache={get:async k=>structuredClone(on.get(k)),set:async(k,v)=>on.set(k,structuredClone(v))};
const gun=['kaynak/engine','kaynak/rakip','kaynak/gunluk','sunucu/bildirim','sunucu/hesap','sunucu/gizlilik','sunucu/arkadas','sunucu/oda'].map(k=>fs.readFileSync(path.join(__dirname,'../'+k+'.js'),'utf8')).join('\n');
const [oda,hamleler,coz]=new Function('module','require',gun+'\nreturn [module.exports,yasalHamleler,macCoz]')({},k=>k==='./depo.js'?depo:k==='@vercel/functions'?{getCache:()=>cache}:k==='./ses.js'?{}:require(k));
function cihaz(id){
 const x={id,cookie:''};
 x.post=async(b,durum=200)=>{
  let r;
  const s={setHeader(k,v){if(k==='Set-Cookie')x.cookie=v.split(';')[0]},end(v){r=JSON.parse(v)}};
  await oda({method:'POST',body:b,headers:{'content-type':'application/json','x-otuken':'1',cookie:x.cookie}},s);
  assert.equal(s.statusCode,durum,JSON.stringify(r).slice(0,150));return r;
 };
 x.api=(a,v={},d)=>x.post({is:'hesap',a,sahip:id,...v},d);
 return x;
}
async function test(){
 const a=cihaz('koray'),b=cihaz('aysu'),c=cihaz('koray'),d=cihaz('konuk'),parola=randomBytes(20).toString('hex');
 for(const x of [a,b,d])await x.api('kayit',{kosul:'1',id:x.id,parola});
 await c.api('kayit',{kosul:'1',id:c.id,parola},409);
 await c.api('giris',{id:c.id,parola:parola+'x'},403);
 await c.api('giris',{id:c.id,parola});
 await a.api('profil',{profil:{ad:'Bilge',tema:4},surum:1});
 await c.api('profil',{profil:{ad:'Eski'},surum:1},409);
 const hesap=await c.api('durum');assert.equal(hesap.profil.ad,'Bilge');assert.equal(hesap.profil.tema,4);assert(!JSON.stringify(hesap).includes(parola));
 const {kod}=await a.api('ligKur',{ad:'Sonbahar'});
 await b.api('katil',{kod});await b.api('basla',{kod},403);
 await c.api('basla',{kod});await d.api('katil',{kod},400);
 await d.api('oyna',{kod,i:0},403);
 const masa=async x=>(await x.api('oyna',{kod,i:0})).d;
 const ilk=await masa(a);assert.equal((await masa(b)).code,ilk.code);
 const oda=ilk.code,oyna=(x,v,d)=>x.post({is:'masa',kod:oda,tok:'@'+x.id,mac:1,...v},d);
 await d.post({is:'gir',kod:oda,tok:'@koray'},401);
 assert((await d.post({is:'gir',kod:oda,tok:'@konuk'})).dolu);
 const s=db.get('odalar/'+oda).veri;
 assert.equal(s.seats.T,'@aysu');
 await oyna(b,{rev:s.rev,hazir:true});await oyna(c,{rev:s.rev,hazir:true});
 db.get('odalar/'+oda).veri.bas=Date.now()-20;
 let e;
 for(let i=0;i<210;i++){
  const v=db.get('odalar/'+oda).veri;
  if(v.S.win)break;
  const h=hamleler(v.S),x=v.S.turn==='G'?a:b;
  const req={komut:'hamle',rev:v.rev,a:h.find(x=>x.t==='sell')||h[0]};
  e=(await oyna(x,req)).d;
  assert(e.S.win||!e.kayit);assert(!JSON.stringify(e).includes(v.seats[v.S.turn==='G'?'T':'G']));
  if(!i){await oyna(x,req);assert.equal(db.get('odalar/'+oda).veri.kayit.adim.length,1);on.clear()}
 }
 assert(e.S.win);
 await oyna(a,{komut:'teklif',rev:e.rev,degis:true});
 const x=await c.api('durum'),y=await b.api('durum');
 assert.equal(x.maclar.length,1);assert.equal(y.maclar.length,1);assert.equal(x.maclar[0].insan,'G');assert.equal(y.maclar[0].insan,'T');
 assert.deepEqual(x.puan,y.puan);assert.equal(x.puan.length,2);assert(x.puan.every(x=>x.mac===1));
 assert.equal(x.ligler[0].f.length,2);assert.deepEqual(x.ligler[0].f[0].win,e.S.win);
 const id=x.maclar[0].id;await d.api('tekrar',{id},404);
 const {kayit}=await c.api('tekrar',{id});assert.deepEqual(coz(kayit).son.win,e.S.win);
 const m={...x.maclar[0],kayit};
 await a.api('aktar',{m});await a.api('aktar',{m});
 const akt=await a.api('durum');assert.deepEqual(akt.puan,x.puan);assert.equal(akt.maclar.length,2);
 await a.api('geri',{id},400);
 const eski=a.cookie;await a.api('cikis');a.cookie=eski;
 assert.equal((await a.api('durum')).id,null);assert.equal((await c.api('durum')).id,'koray');
 console.log('İki cihaz, giriş, oturum kapatma, profil çakışması, yetkiler, lig, tekrar ve genel puan geçti.');
}
if(require.main===module)test().catch(e=>{console.error(e);process.exitCode=1});
module.exports={oda,db,on,cihaz,hamleler,depo};
