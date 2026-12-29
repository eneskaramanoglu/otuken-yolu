// Çevrimiçi dönüş kaydında sunucunun yerine geçebilecek bir masa veya komut yok.
let arkaPlan=document.hidden,donusIstegi=0;
const oyunArada=()=>arkaPlan||document.hidden;
function donusOku(){
 try{return JSON.parse(localStorage.getItem(cihazAnahtari('donus')))}catch{return null}
}
function donusYaz(x){
 try{localStorage.setItem(cihazAnahtari('donus'),JSON.stringify(x))}catch{}
}
function donusSil(){
 const x=donusOku();
 if(!x||(net?net.code!==x.kod:!gunluk||x.id!==gunluk.id))return;
 try{localStorage.removeItem(cihazAnahtari('donus'))}catch{}
}
function odaHatirla(){
 if(S.win&&!doc.teklif&&!net.islem)return donusSil();
 donusYaz({kod:doc.code,mac:doc.mac,bas:doc.bas,rev:doc.rev,bekliyor:!!net.islem});
}
function donusYerel(x){
 if(!x||!['yerel','bot'].includes(x.anahtar)&&!/^fikstur-[a-z0-9-]+$/i.test(x.anahtar))return;
 try{
  const r=JSON.parse(localStorage.getItem(cihazAnahtari(x.anahtar)));
  if(r?.gunluk?.id===x.id&&r.names&&okS(r.S)&&!r.S.win)return r;
 }catch{}
}
function donusGoster(){
 const x=donusOku(),b=$('donus');
 b.hidden=true;$('donus-hata').hidden=true;
 if(!x||S)return;
 if(WEB&&/^[A-Z]{5}$/.test(x.kod))$('donus-ad').textContent='Çevrimiçi · '+x.kod;
 else{
  const r=donusYerel(x);
  if(!r)return;
  $('donus-ad').textContent=(r.bot?'Bilgisayara karşı':r.gunluk.eslesme?'Turnuva':'Aynı ekranda')+' · '+r.S.ch+'. bölüm';
 }
 b.hidden=false;
}
$('donus-ac').onclick=async()=>{
 const hata=t=>{$('donus-hata').textContent=t;$('donus-hata').hidden=false;$('donus').scrollIntoView({block:'nearest'})};
 const x=donusOku();
 if(!x||S)return;
 if(x.kod){
  $('donus-ac').disabled=true;
  try{await odaKurtar(x,hata)}finally{$('donus-ac').disabled=false}
 }else{
  const r=donusYerel(x);
  if(r)local(r.names,r.S,r.bot,null,r.gunluk);
  else hata('Kayıt açılamadı. Maç listesini kontrol et.');
 }
};
async function odaKurtar(x,yaz){
 const no=++donusIstegi,kim=tok;
 const gecerli=()=>no===donusIstegi&&!S&&kim===tok;
 await hesapHazir;
 if(!gecerli())return;
 if(!navigator.onLine)return yaz('Odaya dönmek için internete bağlan.');
 yaz('Masa kontrol ediliyor…');
 try{
  // gir boş bir koltuğa oturabilir. masa sadece mevcut oyuncuya yanıt verir.
  const a=await wApi({is:'masa',kod:x.kod,rev:0,mac:0,kontrol:true});
  if(!gecerli())return;
  const d=a.d;
  if(a.yok||a.dolu)return yaz('Oda süresi dolmuş veya bu oyuncuya ait değil.');
  if(!okD(d)||d.code!==x.kod||!d.v3||![d.seats.G,d.seats.T].includes(tok)||d.rev<(x.rev||0))
   return yaz('Güncel masa alınamadı. Tekrar dene.');
  if(x.mac&&(d.mac!==x.mac||x.bas&&x.bas!==d.bas))return yaz('Bu maç sona erdi. Güncel odayı maç listesinden aç.');
  wEnter(d,d.seats.G===tok?'G':'T',false);
  wRooms();
  if(!net.wait)duyuru(x.bekliyor&&d.rev===x.rev?'Son işlem kaydedilmemiş. Hamleni yeniden seç.':'Maç sunucudan geri yüklendi.');
 }catch(e){if(gecerli())yaz(e.durum===401?'Hesabına yeniden giriş yap.':'Bağlantı kurulamadı. Kayıt korundu.')}
}
function odaDurdur(n){
 clearTimeout(wt);sayaciDurdur();
 n.istek?.abort();n.istek=null;n.mes=false;n.tek=false;
}
function odaBaglan(elle=false){
 if(!uzakOda()||net.son||oyunArada())return;
 if(!navigator.onLine){if(elle)duyuru('İnternet bağlantısı bekleniyor.');return}
 if(net.mes&&elle)return;
 odaDurdur(net);
 net.hata=0;net.kontrol=true;
 wLink(false);
 wTick();
}
function araVer(){
 if(arkaPlan)return;
 arkaPlan=true;
 clearTimeout(dusun);
 if(!S)return;
 if(uzakOda()&&!net.son){
  odaDurdur(net);net.kontrol=true;net.link=false;
  // Bekleyen işlemi veya hazır bilgisini arka plan bildirimine ekleme.
  if(navigator.onLine)wApi({is:'masa',kod:net.code,mac:doc.mac,rev:doc.rev,ara:true},{keepalive:true}).catch(()=>{});
 }else if(!net&&!film&&!ders&&!S.win)save();
}
function geriGel(){
 if(document.hidden||!arkaPlan)return;
 arkaPlan=false;
 if(uzakOda()&&!net.son){
  draw();odaBaglan();
 }else if(WEB&&net&&!net.son)wTick();
 else if(bot)bilgisayar();
}
document.addEventListener('visibilitychange',()=>document.hidden?araVer():geriGel());
window.addEventListener('pagehide',araVer);
window.addEventListener('pageshow',geriGel);
window.addEventListener('offline',()=>{
 if(!uzakOda()||net.son)return;
 odaDurdur(net);net.kontrol=true;
 if(oyunArada())net.link=false;else wLink(false);
});
window.addEventListener('online',()=>{
 if(uzakOda())odaBaglan();
 else if(WEB&&net&&!net.son)wTick();
});
