// Her ikili için tek kayıt. İstek, kabul ve oyun daveti aynı koşullu yazımla güncellenir.
const bagDosyasi='sosyal/baglar',davetOmru=120000,canliOmru=40000;
const karsi=(x,id)=>x.a===id?x.b:x.b===id?x.a:null;
const etkinDavet=x=>x?.davet?.son>Date.now()?x.davet:null;
const canliAnahtar=id=>'oyuncu:'+id;
async function varlik(kim,b,kapandi=false){
 const {id,h}=kim,k=canliAnahtar(id),sayfa=b.sayfa;
 if(!kapandi)gerekli(typeof sayfa==='string'&&/^[a-f0-9]{24}$/.test(sayfa)&&['menu','oyun','ayrildi'].includes(b.hal));
 await sira(k,async()=>{
  const t=Date.now(),kayit=await c().get(k)||[];
  const diger=kayit.filter(a=>t-a.t<canliOmru&&!(a.h===h&&(kapandi||a.sayfa===sayfa)));
  if(!kapandi&&b.hal!=='ayrildi')diger.push({h,sayfa,t,hal:b.hal});
  await c().set(k,diger.slice(-12),{ttl:60,name:'oyuncu'});
 });
}
async function durumAl(id){
 const kayit=await c().get(canliAnahtar(id))||[];
 const etkin=kayit.filter(x=>Date.now()-x.t<canliOmru);
 return etkin.some(x=>x.hal==='oyun')?'oyun':etkin.length?'menu':'yok';
}
async function baglariAl(taze){
 if(!taze){
  const on=await c().get('arkadaslar');
  if(on)return on;
 }
 const liste=await getir(bagDosyasi)||[];
 await c().set('arkadaslar',liste,{ttl:10,name:'arkadaslar'});
 return liste;
}
async function cevre(id,liste){
 const satirlar=await Promise.all(liste.filter(x=>karsi(x,id)).map(async x=>{
  const ad=karsi(x,id),no=x.no;
  if(x.istek)return {ad,no,tur:x.istek===id?'giden':'gelen'};
  const davet=etkinDavet(x);
  const satir={ad,no,tur:'dost',hal:await durumAl(ad)};
  if(satir.hal==='yok'&&await bildirimAlir(ad).catch(()=>false))satir.cagri=true;
  if(x.ligler?.length)satir.ligler=x.ligler.map(d=>({
   no:d.no,ad:d.ad,benden:d.kim===id,...(d.kim===id?{kod:d.kod}:{})
  }));
  if(davet){
   satir.davet={no:davet.no,benden:davet.kim===id,p:davet.kim===id?davet.p:opp(davet.p),
    son:davet.son,hazir:!!davet.hazir,...(davet.lig?{lig:davet.lig}:{})};
  }
  return satir;
 }));
 return {satirlar,simdi:Date.now()};
}
async function bagDegistir(fn){
 const liste=await guncelle(bagDosyasi,(l=[])=>{
  const simdi=Date.now();
  for(const x of l)if(x.davet&&x.davet.son<=simdi)delete x.davet;
  if(fn(l)!==false)return l;
 });
 await c().set('arkadaslar',liste||[],{ttl:10,name:'arkadaslar'});
 return liste||[];
}
function davetBul(l,id,ad,no){
 const x=l.find(y=>karsi(y,id)===ad),d=etkinDavet(x);
 gerekli(d&&d.no===no,'Davetin süresi doldu veya davet geri çekildi.',409);
 return d;
}
async function davetOdasi(d,alan){
 const kod=d.kod,g=d.p==='G'?d.kim:alan,t=d.p==='T'?d.kim:alan;
 return sira(kod,async()=>{
  let oda=await oku(kod,true);
  if(!oda){
   oda={v3:true,code:kod,t:Date.now(),rev:1,seats:{G:'@'+g,T:'@'+t},names:{G:g,T:t},
    S:newGame(),kuran:d.p,bas:0,mac:1,davetNo:d.no};
   await yaz(oda);
  }
  gerekli(oda.davetNo===d.no&&oda.seats.G==='@'+g&&oda.seats.T==='@'+t,'Masa açılamadı. Yeni bir davet gönder.',409);
  await Promise.all([odaEkle(g,kod),odaEkle(t,kod)]);
  return oda;
 });
}
async function davetMasasi(d,id,ad){
 if(d.lig){
  // Normal fikstür düğmesiyle aynı oda. İstemciden kod, sıra veya taraf alınmaz.
  const {kod,i}=d.lig;
  try{
   const {d:masa}=await turnuva({a:'oyna',kod,i},{id},ad);
   return {d:masa,ligKodu:kod};
  }catch(e){
   if(e.durum===403)await bagDegistir(l=>{
    const x=l.find(y=>karsi(y,id)===ad);
    if(x?.davet?.no!==d.no)return false;
    delete x.davet;
   });
   throw e;
  }
 }
 const oda=d.hazir?await oku(d.kod,true):await davetOdasi(d,id);
 gerekli(oda&&oda.davetNo===d.no&&koltuk(oda,'@'+id),'Bu masa kullanılamıyor.',403);
 return {d:gor(oda,'@'+id)};
}
async function davetKabul(b,id,ad){
 // İki cihazın aynı daveti açması durumunda aynı oda numarasını kullan.
 const liste=await bagDegistir(l=>{
  const d=davetBul(l,id,ad,b.no);
  gerekli(d.kim===ad,'Yalnızca daveti alan oyuncu kabul edebilir.',403);
  if(!d.kod&&!d.kabul){
   if(d.lig)d.kabul=true;
   else d.kod=Array.from({length:5},()=>'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[randomInt(26)]).join('');
   d.son=Date.now()+davetOmru;
  }
 });
 const d=davetBul(liste,id,ad,b.no);
 const masa=await davetMasasi(d,id,ad);
 const guncel=await bagDegistir(l=>{davetBul(l,id,ad,b.no).hazir=true});
 return {...await cevre(id,guncel),...masa};
}
async function masaAc(b,id,ad){
 const liste=await getir(bagDosyasi)||[],d=davetBul(liste,id,ad,b.no);
 gerekli(d.hazir,'Rakibin henüz daveti kabul etmedi.',409);
 const masa=await davetMasasi(d,id,ad);
 const son=d.kim!==id?liste:await bagDegistir(l=>{
  davetBul(l,id,ad,b.no);
  delete l.find(x=>karsi(x,id)===ad).davet;
 });
 return {...await cevre(id,son),...masa};
}
// Davet bir koltuk ayırmaz. Üyelik ve son kontenjan kontrolü kodla katılımla ortaktır.
async function ligDavetleriniTemizle(lig){
 const kapali=lig.f.length||lig.adlar.length>=8;
 return bagDegistir(l=>{
  let degisti=false;
  for(const x of l){
   if(!x.ligler?.some(d=>d.kod===lig.kod))continue;
   const alan=karsi(x,lig.kurucu);
   if(!kapali&&!lig.adlar.includes(alan))continue;
   x.ligler=x.ligler.filter(d=>d.kod!==lig.kod);
   if(!x.ligler.length)delete x.ligler;
   degisti=true;
  }
  return degisti;
 });
}
function ligDavetKontrol(lig,id,ad){
 gerekli(lig?.kurucu===id,'Yalnızca turnuvanın kurucusu davet gönderebilir.',403);
 gerekli(!lig.f.length&&lig.adlar.length<8,'Turnuva başladı veya kontenjan doldu.',409);
 gerekli(!lig.adlar.includes(ad),'Arkadaşın zaten bu turnuvada.',409);
}
async function ligCagrisi(b,kim,ad){
 const {id}=kim;
 if(b.islem==='ligDavet'){
  const kod=yazi(b.kod,15).toUpperCase();
  gerekli(/^[A-Z2-9]{10}$/.test(kod));
  const lig=await getir('lig/'+kod);
  ligDavetKontrol(lig,id,ad);
  const liste=await bagDegistir(l=>{
   const x=l.find(y=>karsi(y,id)===ad);
   gerekli(x&&!x.istek&&x.no===b.no,'Yalnızca arkadaşlarını davet edebilirsin.',403);
   x.ligler??=[];
   gerekli(!x.ligler.some(d=>d.kod===kod),'Bu turnuva için zaten davet gönderdin.',409);
   x.ligler.push({no:rastgele(16),kim:id,kod,ad:lig.ad});
  });
  // Gönderimle aynı anda kodla katılım veya turnuvanın başlaması.
  const son=await getir('lig/'+kod);
  if(son.f.length||son.adlar.length>=8||son.adlar.includes(ad)){
   await ligDavetleriniTemizle(son);
   ligDavetKontrol(son,id,ad);
  }
  await haberVer(ad,'lig',liste.find(x=>karsi(x,id)===ad).ligler.find(d=>d.kod===kod).no,'Turnuva daveti','@'+id+' seni '+lig.ad+' turnuvasına davet etti.');
  return cevre(id,liste);
 }
 const kabul=b.islem==='ligKabul';
 let kod;
 const liste=await bagDegistir(l=>{
  const x=l.find(y=>karsi(y,id)===ad),d=x?.ligler?.find(v=>v.no===b.no);
  gerekli(d&&!x.istek,'Bu turnuva daveti artık geçerli değil.',409);
  gerekli(d.kim===(b.islem==='ligGeri'?id:ad),'Bu davet işlemini yapamazsın.',403);
  if(kabul){
   // Aynı hesap yeniden deneyebilir. Katılım sürerken diğer taraf geri çekemez.
   kod=d.kod;d.isleniyor=Date.now()+60000;
  }else{
   gerekli(!(d.isleniyor>Date.now()),'Katılım işlemi sürüyor.',409);
   x.ligler.splice(x.ligler.indexOf(d),1);
   if(!x.ligler.length)delete x.ligler;
  }
 });
 if(!kabul)return cevre(id,liste);
 try{await turnuva({a:'katil',kod},kim.u)}
 catch(e){
  // Önceki bir temizlik yarıda kaldıysa kapanmış ligin davetlerini yeniden kaldır.
  if(e.durum===400){
   const lig=await getir('lig/'+kod);
   if(lig)await ligDavetleriniTemizle(lig);
  }
  throw e;
 }
 return {...await cevre(id,await baglariAl(true)),kod};
}
async function sosyal(b,q,kim){
 const {id}=kim,a=b.islem;
 if(b.sahip!==id)girisGerek();
 if(a==='yokla'){
  await varlik(kim,b);
  if(b.hal==='ayrildi'||b.hal==='oyun')return {ok:true};
  return cevre(id,await baglariAl(!!b.yenile));
 }
 const ad=yazi(b.hedef,64).replace(/^@/,'').toLowerCase();
 gerekli(adGecerli(ad),'Kullanıcı adını kontrol et.');
 gerekli(ad!==id,'Kendini arkadaş olarak ekleyemezsin.');
 await sinir(q,'arkadas',90);
 if(['ligDavet','ligKabul','ligGeri','ligReddet'].includes(a))return ligCagrisi(b,kim,ad);
 if(a==='katil')return davetKabul(b,id,ad);
 if(a==='masa')return masaAc(b,id,ad);
 if(a==='istek'){
  await sinir(q,'istek',24);
  const aday=await getir(anahtar(ad));
  gerekli(aday&&!aday.siliniyor,'Bu kullanıcı adıyla bir hesap bulunamadı.',404);
 }
 const oyunDaveti=a==='davet'||a==='macDavet';
 let p=b.p,lig;
 if(oyunDaveti){
  await sinir(q,'davet',30);
  const bag=(await getir(bagDosyasi)||[]).find(x=>karsi(x,id)===ad);
  gerekli(bag&&!bag.istek,'Yalnızca arkadaşlarını davet edebilirsin.',403);
  if(a==='macDavet'){
   const kod=yazi(b.kod,15).toUpperCase(),i=b.i;
   gerekli(/^[A-Z2-9]{10}$/.test(kod)&&Number.isSafeInteger(i)&&i>=0);
   const turn=await getir('lig/'+kod);
   p=fiksturTarafi(turn?.f[i],id,ad);
   lig={kod,i,ad:turn.ad};
  }else gerekli(['G','T'].includes(p));
  const hal=await durumAl(ad);
  gerekli(hal==='menu'||hal==='yok'&&await bildirimAlir(ad),'Arkadaşın şu anda müsait değil.',409);
 }
 const liste=await bagDegistir(l=>{
  const x=l.find(y=>karsi(y,id)===ad);
  if(a==='istek'){
   gerekli(!x,x?.istek?'Zaten bekleyen bir istek var.':'Zaten arkadaşsınız.',409);
   l.push({a:id,b:ad,no:rastgele(12),istek:id});return;
  }
  gerekli(x,'Arkadaşlık kaydı bulunamadı.',404);
  if(a==='davetSil'){
   const d=davetBul(l,id,ad,b.no);
   gerekli(!d.kod&&!d.kabul,'Davet zaten kabul edildi.',409);
   delete x.davet;return;
  }
  gerekli(x.no===b.no,'Arkadaş listesi değişti. Yenileyip tekrar dene.',409);
  if(a==='kabul'){
   gerekli(x.istek===ad,'Bu isteği kabul edemezsin.',403);
   delete x.istek;
  }else if(a==='istekSil'||a==='cikar'){
   gerekli(a==='istekSil'?!!x.istek:!x.istek,'İstek durumu değişti.',409);
   l.splice(l.indexOf(x),1);
  }else if(oyunDaveti){
   gerekli(!x.istek,'Önce arkadaşlık isteği kabul edilmeli.',403);
   gerekli(!etkinDavet(x),'Bu oyuncuyla bekleyen bir davetin var.',409);
   gerekli(!l.some(y=>karsi(y,id)&&etkinDavet(y)?.kim===id),'Önce gönderdiğin daveti iptal et.',409);
   x.davet={no:rastgele(16),kim:id,p,son:Date.now()+davetOmru,...(lig?{lig}:{})};
  }else hesapHata('Geçersiz arkadaşlık işlemi.');
 });
 if(a==='istek'||oyunDaveti){
  const x=liste.find(y=>karsi(y,id)===ad);
  if(a==='istek')await haberVer(ad,'istek',x.no,'Arkadaşlık isteği','@'+id+' sana arkadaşlık isteği gönderdi.');
  else await haberVer(ad,'davet',x.davet.no,lig?'Turnuva maçı daveti':'Maç daveti',
   '@'+id+(lig?' seni '+lig.ad+' fikstüründeki maça':' seni maça')+' davet etti.',lig?.kod,x.davet.son);
 }
 return cevre(id,liste);
}
