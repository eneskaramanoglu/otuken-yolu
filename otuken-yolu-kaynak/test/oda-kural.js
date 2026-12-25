// Derlemeden sonra sunucu denetimleri. Ağ veya canlı oda kullanılmaz.
const assert=require('node:assert/strict'),oda=require('../site/api/oda.js');
const h=new Map(),cache={get:async k=>structuredClone(h.get(k)),set:async(k,v)=>h.set(k,structuredClone(v))};
globalThis[Symbol.for('@vercel/request-context')]={get:()=>({cache})};
const kod='ABCDZ',G='oyuncug',T='oyuncut';
async function api(tok,b){
 let cevap;
 await oda({method:'POST',headers:{},body:{tok,kod,is:'masa',...b}},{setHeader(){},end(r){cevap=JSON.parse(r)}});
 return cevap;
}
(async()=>{
 const x=await api(G,{is:'kur',ad:'Alp',p:'G'});
 assert(x.d.v3);
 const anahtar=[...h.keys()].find(k=>h.get(k)?.code===kod),ilk=h.get(anahtar);
 assert((await api(T,{rev:0,mac:0,kontrol:true})).dolu);
 assert.equal(h.get(anahtar).seats.T,null);
 const {d}=await api(T,{is:'gir',ad:'Tuğ'});
 const katildi=h.get(anahtar);
 h.set(anahtar,ilk);
 assert.deepEqual(await api(T,{rev:d.rev}),{eski:1});
 h.set(anahtar,katildi);
 assert(!JSON.stringify(d).includes(G));assert(d.S.lay.every(c=>c.up||c.id==='1-01'));
 const hamle={komut:'hamle',rev:d.rev,a:{t:'sell',i:16}};
 assert((await api(T,hamle)).red);
 await api(T,{hazir:true,mac:1,rev:d.rev});const basla=await api(G,{hazir:true,mac:1,rev:d.rev});
 assert(basla.d.bas>0);hamle.rev=basla.d.rev;
 assert(!('kayit' in basla.d));
 assert((await api(T,hamle)).red);
 const kayit=()=>[...h.values()].find(x=>x.code===kod);
 kayit().bas=Date.now()-1;
 assert((await api(G,hamle)).red);
 assert((await api(T,{...hamle,a:{t:'play',i:9}})).red);
 const sonuc=await Promise.all([api(T,hamle),api(T,hamle)]);
 for(const a of sonuc){
  assert(!('kayit' in a.d));
  assert.equal(a.d.rev,hamle.rev+1);assert.equal(a.d.S.p.T.coins,d.S.p.T.coins+1);
 }
 const v=kayit();
 v.S.win={p:'G',by:'fetih'};
 const teklif=await api(G,{komut:'teklif',degis:true,rev:v.rev});
 assert(teklif.d.teklif.degis);
 assert.deepEqual(teklif.d.kayit.adim,[hamle.a]);
 assert(!JSON.stringify(teklif.d.kayit).includes(G));
 assert(!(await api(G,{komut:'kabul',rev:teklif.d.rev})).d);
 const mac=await api(T,{komut:'kabul',rev:teklif.d.rev});
 assert.equal(mac.d.seats.G,T);assert.equal(mac.d.mac,2);assert(!mac.d.S.win);
 assert(!('kayit' in mac.d));assert.deepEqual(kayit().kayit.adim,[]);
 console.log('Hazırlık, sıra, kapalı kart, yinelenen hamle ve karşılıklı rövanş onayı geçti.');
})().catch(e=>{console.error(e);process.exitCode=1});
