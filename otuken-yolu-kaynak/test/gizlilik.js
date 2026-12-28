// Üretim bağlantısı kurmadan gerçek hesap API'si ve iki cihaz.
const assert=require('node:assert/strict');
const {randomBytes}=require('node:crypto');
const {cihaz,db,on,depo}=require('./hesap');
(async()=>{
 const a=cihaz('oktay'),b=cihaz('beril'),c=cihaz('oktay'),parola=randomBytes(16).toString('hex');
 const kayit={id:a.id,parola,kosul:'1'},sil={id:a.id,parola,onay:'SİL'};
 await a.api('kayit',{...kayit,kosul:undefined},400);
 await a.api('kayit',kayit);
 await b.api('kayit',{...kayit,id:b.id});
 await c.api('giris',kayit);
 const eski=a.cookie;
 await a.api('talep',{eposta:'x',metin:'1234567890'},400);
 const {no}=await a.api('talep',{eposta:'test@example.org',metin:'Haklarım hakkında bilgi istiyorum.'});
 assert(db.has('gizlilik/'+no));
 await a.api('sil',{...sil,onay:''},400);
 await a.api('sil',{...sil,parola:parola+'z'},403);
 await b.api('sil',sil,403);
 assert.equal((await a.api('durum')).id,a.id);
 const {kod}=await a.api('ligKur',{ad:'oktay'});
 await b.api('katil',{kod});await a.api('basla',{kod});
 const oda=(await a.api('oyna',{kod,i:0})).d.code;
 const mac=await a.post({is:'kur',kod:'ABCDZ',p:'G',tok:'@oktay'});
 await b.post({is:'gir',kod:mac.d.code,tok:'@beril'});
 db.get('uyeler/oktay').veri.odalar=[];
 db.get('uyeler/oktay').veri.ligler=[];
 for(const [k,v] of Object.entries({
  'arsiv/oktay':{maclar:[]},'tekrar/oktay/m1':{adim:[]},'tekrar/oktay/m2':{adim:[]},
  'arsiv/beril':{maclar:[{dogrulandi:true,insan:'T',ad:{G:'oktay',T:'beril'},win:{p:'T'}}]},
  'tekrar/beril/m1':{adim:[]},'derece':{liste:[{ad:'oktay'},{ad:'beril',puan:3}]},
  'sosyal/baglar':[{a:'oktay',b:'beril',no:1},{a:'beril',b:'kenan',no:2}]
 }))await depo.yaz(k,v);
 await c.api('sosyal',{islem:'yokla',sayfa:randomBytes(12).toString('hex'),hal:'menu'});
 const liste=depo.liste;depo.liste=async()=>{throw Error('test kesintisi')};
 await a.api('sil',sil,503);
 assert.equal((await c.api('durum')).id,null);
 await c.api('giris',kayit,403);
 await c.api('sosyal',{islem:'yokla'},401);
 depo.liste=liste;
 const web=cihaz('');
 assert((await web.post({is:'hesap',a:'sil',...sil})).silindi);
 a.cookie=eski;assert.equal((await a.api('durum')).id,null);
 await a.api('kayit',kayit,409);
 await b.api('oyna',{kod,i:0},403);
 assert(!on.get('o:'+oda)&&!on.get('r:ABCDZ'));
 assert(![...db.keys()].some(k=>k.includes('oktay')));
 assert(!JSON.stringify([...db]).includes('oktay'));
 assert(db.has('tekrar/beril/m1')&&db.has('gizlilik/'+no));
 const x=await b.api('durum');
 assert.equal(x.puan[0].puan,3);
 assert.equal(x.maclar[0].ad.G,'Ayrılan oyuncu');
 assert.equal(x.ligler[0].kurucu,b.id);
 assert(x.ligler[0].f.every(f=>f.iptal&&!f.win&&!f.oda));
 assert.deepEqual(db.get('sosyal/baglar').veri,[{a:'beril',b:'kenan',no:2}]);
 console.log('Silme onayı, parola, kesinti, çoklu oturum, eski kayıtlar ve rakibin sonucu doğrulandı.');
})().catch(e=>{console.error(e);process.exitCode=1});
