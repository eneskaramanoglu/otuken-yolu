// Bu dosya derlemede oda işleyicisi ve ortak istatistik koduyla aynı kapsamdadır.
const depo=require('./depo.js');
const {randomBytes,randomInt,createHash,timingSafeEqual,scrypt}=require('node:crypto');
const rastgele=n=>randomBytes(n).toString('hex');
const ozetle=v=>createHash('sha256').update(v).digest('hex');
const parola=(s,tuz)=>require('node:util').promisify(scrypt)(s,tuz,32,{N:131072,r:8,p:1,maxmem:160*1024*1024});
const hesapHata=(mesaj,durum=400)=>{throw Object.assign(new Error(mesaj),{durum})};
const gerekli=(kosul,mesaj='Geçersiz istek.',durum=400)=>{if(!kosul)hesapHata(mesaj,durum)};
const anahtar=(ad)=>'uyeler/'+ad;
const adGecerli=x=>typeof x==='string'&&/^[a-z][a-z0-9_]{2,15}$/.test(x);
const uyeMi=t=>typeof t==='string'&&t.startsWith('@')&&adGecerli(t.slice(1));
const hesapli=d=>d?.v3&&(uyeMi(d.seats.G)||uyeMi(d.seats.T));
const yazi=(x,n)=>typeof x==='string'?x.trim().slice(0,n):'';
const profilAl=x=>({
 ad:yazi(x?.ad,16),arma:x?.arma==='T'?'T':'G',unvan:yazi(x?.unvan,40)||'Bozkır Yolcusu',
 ...Object.fromEntries(Object.entries({tema:5,sirt:3,cerceve:3,sancak:4}).map(([k,n])=>[k,Number.isInteger(x?.[k])&&x[k]>=0&&x[k]<n?x[k]:0]))
});
async function getir(id){return (await depo.al(id))?.veri}
async function guncelle(id,degistir){
 for(let i=0;i<6;i++){
  const x=await depo.al(id);
  if(id.startsWith('uyeler/')&&(!x||x.veri.siliniyor))girisGerek();
  const v=degistir(x?.veri);
  if(v===undefined)return x?.veri;
  if(await depo.yaz(id,v,x?.tag))return v;
 }
 hesapHata('Aynı kayıt değişti. Yenileyip tekrar dene.',409);
}
const sureSn=30*86400;
function cerez(s,v){
 s.setHeader('Set-Cookie','__Host-otuken='+v+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age='+(v?sureSn:0));
}
function guvenli(q){
 gerekli(q.headers['x-otuken']==='1'&&/^application\/json\b/i.test(q.headers['content-type']||''),'Bu istek kabul edilmedi.',403);
 const origin=q.headers.origin;
 gerekli(!origin||origin==='https://'+q.headers.host||(!process.env.VERCEL&&origin==='http://'+q.headers.host),'Adres doğrulanamadı.',403);
}
async function oturum(q,hafif=false){
 const parca=(q.headers.cookie||'').match(/(?:^|;\s*)__Host-otuken=([a-z][a-z0-9_]{2,15})\.([0-9a-f]{64})(?:;|$)/);
 if(!parca)return null;
 const [,id,bilet]=parca,h=ozetle(bilet);
 if(hafif&&await c().get('oturum:'+h)===id)return {id,h};
 const u=await getir(anahtar(id));
 if(u?.siliniyor||!u?.izin.some(x=>x.h===h&&x.son>Date.now()))return null;
 if(hafif)await c().set('oturum:'+h,id,{ttl:30,name:'oturum'});
 return {id,h,u};
}
const girisGerek=()=>hesapHata('Oturumun sona erdi. Tekrar giriş yap.',401);
async function sinir(q,tur,n){
 const kaynak=String(q.headers['x-vercel-forwarded-for']||q.headers['x-real-ip']||q.socket?.remoteAddress||'yerel').split(',')[0];
 const k='sinir:'+tur+':'+ozetle(kaynak)+':'+Math.floor(Date.now()/600000);
 await sira(k,async()=>{
  const say=Number(await c().get(k)||0);
  gerekli(say<n,'Çok fazla deneme yaptın. Birkaç dakika sonra tekrar dene.',429);
  await c().set(k,say+1,{ttl:600,name:'sinir'});
 });
}
async function giris(b,q,s){
 const yeni=b.a==='kayit',id=yazi(b.id,40).toLowerCase();
 gerekli(adGecerli(id),'Kullanıcı adı 3–16 karakter olmalı. Latin harfiyle başla, a-z, 0-9 ve alt çizgi kullan.');
 gerekli(typeof b.parola==='string'&&b.parola.length>=12&&b.parola.length<=128,'Parola 12–128 karakter olmalı.');
 await sinir(q,yeni?'kayit':'giris',yeni?6:25);
 const mevcut=yeni?null:await getir(anahtar(id)),tuz=mevcut?.tuz||rastgele(16);
 const hash=await parola(b.parola,tuz),v=rastgele(32),izin={h:ozetle(v),son:Date.now()+sureSn*1000};
 if(yeni){
  gerekli(b.kosul==='1','Kayıt için güncel kullanım koşullarını kabul et. Eski bir sürüm kullanıyorsan oyunu güncelle.');
  gerekli(!await getir('ayrilan/'+ozetle(id)),'Bu kullanıcı adı kullanılamıyor.',409);
  const profil=profilAl(b.profil);if(!profil.ad)profil.ad=id;
  const u={id,tuz,kosul:{surum:b.kosul,t:Date.now()},ozet:hash.toString('hex'),izin:[izin],profil,surum:1,ligler:[],odalar:[]};
  gerekli(await depo.yaz(anahtar(id),u),'Bu kullanıcı adı alınmış. Başka bir ad seç.',409);
 }else{
  gerekli(mevcut&&!mevcut.siliniyor&&timingSafeEqual(hash,Buffer.from(mevcut.ozet,'hex')),'Kullanıcı adı veya parola hatalı.',403);
  await guncelle(anahtar(id),u=>{
   gerekli(u.ozet===mevcut.ozet,'Tekrar giriş yap.',403);
   u.izin=[izin,...u.izin.filter(x=>x.son>Date.now())].slice(0,12);return u;
  });
 }
 cerez(s,id+'.'+v);
 return {id};
}
function macBasladi(d,kod,i,f){
 return d?.lig?.kod===kod&&d.lig.i===i&&d.seats.G==='@'+f.G&&d.seats.T==='@'+f.T&&d.bas>0&&d.bas<=Date.now();
}
// Yalnızca seçili fikstürdeki diğer oyuncuların açık masalarını sorgula.
async function ligGorunumu(lig,id,secili){
 const f=await Promise.all(lig.f.map(async (mac,i)=>{
  if(!mac.oda||mac.G===id||mac.T===id)return mac;
  const satir={...mac,oda:true};
  if(!mac.win&&secili===lig.kod){
   const d=await oku(mac.oda);
   satir.canli=macBasladi(d,lig.kod,i,mac)&&!d.S.win;
  }
  return satir;
 }));
 return {...lig,f};
}
async function seyir(b,id){
 const {kod,i,rev=0}=b;
 gerekli(typeof kod==='string'&&/^[A-Z2-9]{10}$/.test(kod)&&Number.isSafeInteger(i)&&i>=0&&Number.isSafeInteger(rev)&&rev>=0);
 // Başlamış ligde eşleşmeler sabit. Kısa süreli izin hesap ve maça özeldir.
 const k='seyir:'+id+':'+kod+':'+i;
 const izin=rev&&await c().get(k);
 let f=izin;
 if(!izin){
  const lig=await getir('lig/'+kod);
  gerekli(lig?.adlar.includes(id),'Yalnızca turnuva katılımcıları izleyebilir.',403);
  f=lig.f[i];
  gerekli(f&&f.G!==id&&f.T!==id,'Bu karşılaşmayı izleyemezsin.',403);
  if(f.win&&rev)return {son:f.win};
  gerekli(f.oda&&!f.win,'Bu maç şu anda canlı değil.',409);
 }
 const d=await oku(f.oda);
 gerekli(macBasladi(d,kod,i,f),'Maç henüz başlamadı.',409);
 gerekli(!d.S.win||rev>0,'Bu maç tamamlandı.',409);
 if(!d.S.win&&(!izin||Date.now()-izin.t>14000))await c().set(k,{G:f.G,T:f.T,oda:f.oda,t:Date.now()},{ttl:30,name:'seyir'});
 if(rev>=d.rev)return {rev:d.rev};
 // Koltuklar, kayıt, özel seçimler ve oda bağlantıları izleyiciye gönderilmez.
 const S=acikMasa(d);
 S.q=[];S.disc=[];
 return {rev:d.rev,ad:{G:f.G,T:f.T},S};
}
// Her hesap yalnızca kendi WebRTC sinyallerini yazar. Oyuncu koltuğu kullanılmaz.
async function ligSesi(b,id){
 const {kod,i,no}=b;
 const bilet=x=>typeof x==='string'&&/^[a-f0-9]{32}$/.test(x);
 gerekli(typeof kod==='string'&&/^[A-Z2-9]{10}$/.test(kod)&&Number.isSafeInteger(i)&&i>=0&&i<56&&bilet(no));
 const alan='ligses:'+kod+':'+i+':',ben=alan+id;
 return sira(ben,async()=>{
  const eski=await c().get(ben);
  if(b.ayril){
   if(eski?.no===no)await c().set(ben,{no,ayrildi:true},{ttl:25,name:'ligses'});
   return {ok:true};
  }
  let mac=await c().get(alan+'-mac');
  if(!mac){
   const lig=await getir('lig/'+kod),f=lig?.f[i];
   gerekli(lig?.adlar.includes(id),'Bu turnuvaya katılmadın.',403);
   gerekli(f?.oda&&!f.win,'Maçın sesli sohbeti kapalı.',409);
   mac={G:f.G,T:f.T,oda:f.oda,adlar:lig.adlar};
   await c().set(alan+'-mac',mac,{ttl:45,name:'ligses'});
  }
  gerekli(mac.adlar.includes(id),'Bu turnuvaya katılmadın.',403);
  const seyirci=ad=>ad!==mac.G&&ad!==mac.T;
  const d=await oku(mac.oda);
  gerekli(d?.lig?.kod===kod&&d.lig.i===i&&!d.S.win,'Maçın sesli sohbeti kapalı.',409);
  if(seyirci(id)){
   const izin=await c().get('seyir:'+id+':'+kod+':'+i);
   gerekli(izin?.oda===mac.oda&&Date.now()-izin.t<30000&&macBasladi(d,kod,i,mac),'Önce bu maçı canlı izlemeye başla.',403);
  }else gerekli(koltuk(d,'@'+id),'Bu maçın oyuncusu değilsin.',403);
  const aktif=x=>x&&!x.ayrildi&&Date.now()-x.t<18000;
  gerekli(!(eski?.ayrildi&&eski.no===no),'Sohbetten ayrıldın.',409);
  gerekli(!aktif(eski)||eski.no===no,'Başka bir sekmede bu sohbete bağlısın.',409);
  const paketler=eski?.no===no?eski.paketler||[]:[];
  const gelen=b.paketler??[];
  gerekli(Array.isArray(gelen)&&gelen.length<8);
  for(const p of gelen){
   gerekli(p&&p.ad!==id&&mac.adlar.includes(p.ad)&&bilet(p.hedef)&&typeof p.sdp==='string'&&
    p.sdp.length<=24000&&p.sdp.startsWith('v=0')&&/^m=audio /m.test(p.sdp)&&!/^m=(?!audio |application )/m.test(p.sdp));
   const n=paketler.findIndex(x=>x.ad===p.ad);
   paketler[n<0?paketler.length:n]={ad:p.ad,hedef:p.hedef,sdp:p.sdp};
  }
  gerekli(Buffer.byteLength(JSON.stringify(paketler))<60000);
  await c().set(ben,{no,t:Date.now(),paketler},{ttl:20,name:'ligses'});
  const liste=await Promise.all(mac.adlar.filter(ad=>ad!==id).map(async ad=>{
   const x=await c().get(alan+ad);
   if(!aktif(x))return null;
   const paket=x.paketler.find(p=>p.ad===id&&p.hedef===no);
   return {ad,no:x.no,izleyici:seyirci(ad),sdp:paket?.sdp};
  }));
  return {kisiler:liste.filter(Boolean)};
 });
}
async function gorunum(u,secili){
 const [gecmis,puan,...ligler]=await Promise.all([getir('arsiv/'+u.id),getir('derece'),...u.ligler.map(id=>getir('lig/'+id))]);
 return {id:u.id,profil:u.profil,surum:u.surum,odalar:u.odalar,maclar:gecmis?.maclar||[],puan:puan?.liste||[],
  ligler:await Promise.all(ligler.filter(x=>x?.adlar.includes(u.id)).map(x=>ligGorunumu(x,u.id,secili)))};
}
async function odaEkle(id,kod){
 await guncelle(anahtar(id),u=>{
  if(u.odalar[0]===kod)return;
  u.odalar=[kod,...u.odalar.filter(k=>k!==kod)].slice(0,12);return u;
 });
}
async function macEkle(id,m,kayit){
 const yol='tekrar/'+id+'/'+m.id;
 // Aynı maçın özetini ve tekrarını farklı çağrılar yeniden yazamaz.
 await guncelle(yol,eski=>eski?undefined:kayit);
 await guncelle('arsiv/'+id,x=>{
  x??={maclar:[]};
  if(x.maclar.some(a=>a.id===m.id))return;
  x.maclar.unshift({...m,adim:kayit.adim.length,kismi:!!kayit.kismi});return x;
 });
}
async function sonucDagit(d){
 const {kayit,seats,lig,S}=d;
 if(!S.win||!kayit||!hesapli(d))return;
 const {say,anlar,son}=macCoz(kayit);
 gerekli(son.win?.p===S.win.p&&son.win.by===S.win.by);
 const id=kayit.id,win=S.win,taraflar=['G','T'].filter(p=>uyeMi(seats[p]));
 const m={id,bas:kayit.bas,son:kayit.son,ad:d.names,tur:lig?'kupa':'oda',say,anlar,win,dogrulandi:true};
 await Promise.all(taraflar.map(p=>macEkle(seats[p].slice(1),{...m,insan:p},kayit)));
 if(taraflar.length<2)return;
 const ad={G:seats.G.slice(1),T:seats.T.slice(1)};
 gerekli(ad.G!==ad.T);
 await guncelle('derece',x=>{
  x??={liste:[],sayilan:{}};
  if(x.sayilan[id])return;
  x.sayilan[id]=1;
  for(const p of 'GT'){
   let r=x.liste.find(r=>r.ad===ad[p]);
   if(!r){r={ad:ad[p],mac:0,g:0,b:0,m:0,puan:0};x.liste.push(r)}
   r.mac++;
   if(!win.p){r.b++;r.puan++}else if(win.p===p){r.g++;r.puan+=3}else r.m++;
  }
  x.liste.sort((a,b)=>b.puan-a.puan||b.g-a.g||a.ad.localeCompare(b.ad,'tr'));return x;
 });
 if(lig)await guncelle('lig/'+lig.kod,x=>{
  const f=x.f[lig.i];
  gerekli(f.oda===d.code&&f.G===ad.G&&f.T===ad.T);
  if(f.win)return;
  f.win=win;f.id=id;return x;
 });
}
// Cihazdan gelen kayıtlar yalnızca kişisel arşive girer. Puan veya fikstür güncellemez.
async function aktar(id,b){
 const m=b.m,k=m?.kayit;
 gerekli(k&&typeof k.id==='string'&&/^[a-zA-Z0-9-]{8,70}$/.test(k.id)&&Array.isArray(k.adim)&&k.adim.length<=220&&k.adim.length>0);
 gerekli(Number.isSafeInteger(k.bas)&&Number.isSafeInteger(m.son)&&m.son>0&&m.son<=Date.now()+86400000);
 gerekli(['G','T'].includes(m.insan)&&['bot','oda','masa','kupa'].includes(m.tur));
 const kayit={id:k.id,ilk:k.ilk,adim:k.adim,bas:k.bas,kismi:!!k.kismi};
 gerekli(JSON.stringify(kayit).length<=44000);
 let analiz;
 try{analiz=macCoz(kayit)}catch{hesapHata('Bu eski maç kaydı okunamadı.')}
 gerekli(analiz.son.win&&['G','T',null].includes(analiz.son.win.p)&&Object.hasOwn(zaferAdi,analiz.son.win.by));
 const ad={G:yazi(m.ad?.G,32),T:yazi(m.ad?.T,32)};
 const mid='yerel-'+k.id;
 await macEkle(id,{id:mid,bas:k.bas,son:m.son,ad,tur:m.tur,insan:m.insan,zorluk:[1,2,3].includes(m.zorluk)?m.zorluk:null,
  win:analiz.son.win,say:analiz.say,anlar:analiz.anlar},kayit);
 return {ok:true};
}
const ligKodu=()=>Array.from({length:10},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[randomInt(32)]).join('');
function fiksturTarafi(f,id,rakip){
 gerekli(f&&!f.iptal&&!f.win&&(f.G===id||f.T===id),'Bu karşılaşma sana ait değil veya tamamlandı.',403);
 const p=f.G===id?'G':'T';
 if(rakip)gerekli(f[opp(p)]===rakip,'Bu oyuncu seçilen maçtaki rakibin değil.',403);
 return p;
}
async function turnuva(b,u,rakip){
 const id=u.id,kod=b.a==='ligKur'?ligKodu():yazi(b.kod,15).toUpperCase();
 gerekli(/^[A-Z2-9]{10}$/.test(kod),'10 karakterli davet kodunu kontrol et.');
 const key='lig/'+kod;
 let lig;
 if(b.a==='ligKur'){
  const ad=yazi(b.ad,36);gerekli(ad,'Turnuvaya ad ver.');
  gerekli(await depo.yaz(key,{kod,ad,kurucu:id,adlar:[id],f:[]}),'Yeniden dene.',409);
 }else if(b.a==='katil'){
  lig=await guncelle(key,x=>{
   gerekli(x,'Turnuva bulunamadı.');
   if(x.adlar.includes(id))return;
   gerekli(!x.f.length&&x.adlar.length<8,'Turnuva başladı veya kontenjan doldu.');
   x.adlar.push(id);return x;
  });
 }else if(b.a==='basla'){
  lig=await guncelle(key,x=>{
   gerekli(x?.kurucu===id,'Yalnızca kurucu başlatabilir.',403);
   gerekli(!x.f.length&&x.adlar.length>=2,'En az iki oyuncu gerekli. Başlayan lig değiştirilemez.');
   x.f=fikstur(x.adlar);return x;
  });
  await fiksturBildir(lig);
 }else if(b.a==='oyna'){
  const i=b.i;
  gerekli(Number.isInteger(i)&&i>=0);
  const x=await guncelle(key,x=>{
   const f=x?.f[i];
   fiksturTarafi(f,id,rakip);
   if(f.oda)return;
   f.oda=Array.from({length:5},()=>'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[randomInt(26)]).join('');return x;
  });
  const f=x.f[i];
  return sira(f.oda,async()=>{
   let d=await oku(f.oda,true);
   if(!d){
    d={v3:true,code:f.oda,t:Date.now(),rev:1,seats:{G:'@'+f.G,T:'@'+f.T},names:{G:f.G,T:f.T},S:newGame(),kuran:'G',bas:0,mac:1,lig:{kod,i}};
    await yaz(d);
   }
   gerekli(d.lig?.kod===kod&&d.lig.i===i&&d.seats.G==='@'+f.G&&d.seats.T==='@'+f.T,'Oda açılamadı. Yeniden dene.',409);
   if(rakip)gerekli(!d.S.win,'Bu maç tamamlandı.',403);
   return {d:gor(d,'@'+id)};
  });
 }else hesapHata('Geçersiz turnuva işlemi.');
 await guncelle(anahtar(id),v=>{v.ligler=[kod,...v.ligler.filter(k=>k!==kod)].slice(0,30);return v});
 if(lig)await ligDavetleriniTemizle(lig).catch(()=>console.warn('Turnuva davetleri güncellenemedi.'));
 return {ok:true,kod};
}
async function hesap(b,q,s){
 guvenli(q);
 if(b.a==='bildirimHazir')return fcmKontrol(q);
 if(b.a==='durum'&&!q.headers.cookie)return {id:null};
 gerekli(depo.aktif,'Çevrimiçi depolama hazır değil.',503);
 if(b.a==='sil')return hesapSil(b,q,s);
 if(b.a==='talep')return gizlilikTalebi(b,q);
 if(b.a==='kayit'||b.a==='giris')return giris(b,q,s);
 const kim=await oturum(q,b.a==='ligSes'||b.a==='seyir'||b.a==='sosyal'&&b.islem==='yokla');
 if(b.a==='sosyal'){
  if(!kim)girisGerek();
  return sosyal(b,q,kim);
 }
 if(b.a==='cikis'){
  if(kim){
   const kalan=await guncelle(anahtar(kim.id),u=>{u.izin=u.izin.filter(x=>x.h!==kim.h);return u});
   await c().set('cagri:'+kim.id,fcmHedefleri(kalan,'davet').length>0,{ttl:90,name:'cagri'});
   await c().set('oturum:'+kim.h,'',{ttl:30,name:'oturum'});
   await varlik(kim,{},true).catch(()=>{});
  }
  cerez(s,'');return {ok:true};
 }
 if(!kim){if(b.a==='durum')return {id:null};girisGerek()}
 const {id,u}=kim;
 if(b.a==='durum')return gorunum(u,b.seciliLig);
 if(b.sahip!==id)girisGerek();
 if(b.a==='bildirim')return bildirimAyari(b,kim,q);
 if(b.a==='seyir')return seyir(b,id);
 if(b.a==='ligSes')return ligSesi(b,id);
 if(b.a==='profil'){
  const profil=profilAl(b.profil);
  gerekli(profil.ad,'Adını yaz.');
  const x=await guncelle(anahtar(id),v=>{
   gerekli(v.surum===b.surum,'Profil başka cihazda değişmiş. Yenileyip tekrar dene.',409);
   v.profil=profil;v.surum++;return v;
  });
  return {profil:x.profil,surum:x.surum};
 }
 if(b.a==='tekrar'){
  gerekli(typeof b.id==='string'&&/^[a-zA-Z0-9-]{8,80}$/.test(b.id));
  gerekli((await getir('arsiv/'+id))?.maclar.some(x=>x.id===b.id),'Maç bulunamadı.',404);
  return {kayit:await getir('tekrar/'+id+'/'+b.id)};
 }
 if(b.a==='aktar'){await sinir(q,'aktar',150);return aktar(id,b)}
 if(b.a==='geri'){
  gerekli(typeof b.id==='string'&&/^yerel-[a-f0-9]{32}$/.test(b.id));
  await guncelle('arsiv/'+id,x=>{if(x)x.maclar=x.maclar.filter(a=>a.id!==b.id||a.dogrulandi);return x});
  return {ok:true};
 }
 await sinir(q,'lig',100);return turnuva(b,u);
}
