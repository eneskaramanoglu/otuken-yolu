// Web odalarında ortak sayaç sunucunun saatine göre başlar.
const uzakOda=()=>!!(WEB&&net&&doc?.v3);
let sayac=0,bildirim=0;
function duyuru(yazi){
 const b=$('duyuru');b.textContent=yazi;b.hidden=false;
 clearTimeout(bildirim);bildirim=setTimeout(()=>b.hidden=true,4100);
}
const sozler={selam:'Selam!',iyi:'İyi hamle!',bekle:'Bir dakika…',tebrik:'Tebrikler!'};
function isaretAl(x){
 if(!x?.soz||x.z<=(net.sonSoz||0)||Date.now()+net.fark-x.z>6500)return;
 net.sonSoz=x.z;
 const a=x.soz,i=a.startsWith('kart-')?Number(a.slice(5)):null;
 const ad=sozler[a]||RN[a]||(S.lay[i]?.up&&!S.lay[i].gone?CARDS[S.lay[i].id].name:null);
 if(!ad)return;
 duyuru(names[opp(me)]+' · '+ad);
 if(sozler[a])return;
 const nokta=document.createElement('i');nokta.className='ping';
 if(d3()){
  const z=i==null?V.where.reg(a):V.where.card(i);
  if(!z)return;
  const [x,y]=V.screen(z);nokta.style.left=x+'px';nokta.style.top=y+'px';
  document.body.append(nokta);setTimeout(()=>nokta.remove(),2900);
 }else document.querySelector(i==null?'[data-r="'+a+'"]':'[data-k="'+i+'"]')?.animate([{opacity:.35},{opacity:1}],{duration:425,iterations:5});
}
function isaretle(r,i){
 if(!uzakOda()||net.wait||S.win||(!r&&(!S.lay[i]?.up||S.lay[i].gone)))return false;
 net.soz=r||'kart-'+i;wTick();duyuru((r?RN[r]:CARDS[S.lay[i].id].name)+' işaretlendi');return true;
}
$('bag').onclick=()=>$('ifadeler').showModal();
$('ifadeler').onclick=e=>{
 if(!e.target.dataset.soz||!uzakOda())return;
 net.soz=e.target.dataset.soz;wTick();$('ifadeler').close();
};
function odaHazir(){
 if(!uzakOda())return;
 const b=$('cub');
 if(!b.querySelector('.hazirlik')){
  b.innerHTML='<section class="hazirlik"><small>ÖTÜKEN YOLU · HAZIRLIK</small><h2>Oda kodu: '+esc(doc.code)+'</h2>'+
   '<div class="koltuklar"><div id="kol-G"></div><div id="kol-T"></div></div>'+
   '<div class="paylas"><button class="line" data-a="davet">Davet gönder</button><button class="line" id="qr">QR kod</button></div>'+
   '<p id="dvt"></p><div id="karekod" hidden></div><p id="oda-mesaj"></p><button class="gold" id="hazirim">Hazırım</button></section>';
  if(doc.turnuva){
   b.querySelector('.hazirlik>small').textContent='ÖTÜKEN YOLU · ODA '+doc.code;
   b.querySelector('h2').textContent='Turnuva maçı';
  }else if(doc.ozel){
   b.querySelector('h2').textContent='Arkadaş maçı';
   b.querySelector('.paylas').hidden=true;
  }
  $('hazirim').onclick=()=>{
   net.hazir=!net.hazir;net.degisti=true;odaHazir();wTick()
  };
  $('qr').onclick=()=>{
   const el=$('karekod');el.hidden=!el.hidden;
   if(el.hidden)return;
   const ciz=()=>{const qr=qrcode(0,'M');qr.addData(location.origin+location.pathname+'?oda='+doc.code);qr.make();el.innerHTML=qr.createSvgTag(4,16)};
   if(window.qrcode)return ciz();
   const js=document.createElement('script');js.src='masa/qr.js';js.onload=ciz;js.onerror=()=>el.textContent='QR kod yüklenemedi. Davet bağlantısını kullan.';document.head.append(js);
  };
 }
 for(const p of 'GT'){
  const ad=doc.seats[p]?esc(doc.names[p]):'Oyuncu bekleniyor';
  const oldu=doc.bas||(p===me?net.hazir:net.r?.hazir);
  $('kol-'+p).innerHTML='<i></i><strong>'+SIDE[p]+'</strong><span>'+ad+(p===me?' · Sen':'')+'</span><small>'+(oldu?'✓ Hazır':'Bekliyor')+'</small>';
 }
 const kalan=Math.max(0,Math.ceil((doc.bas-Date.now()-(net.fark||0))/1000));
 $('hazirim').textContent=doc.bas?'Başlıyor · '+kalan:net.hazir?'Hazırım ✓ · Vazgeç':'Hazırım';
 $('hazirim').disabled=!!doc.bas||!!net.son||!net.link;
 $('oda-mesaj').textContent=net.son?'Oda artık kullanılamıyor.':!net.link?'Yeniden bağlanılıyor…':doc.bas?'İki oyuncu da hazır.':!doc.seats[opp(me)]?'Oda kodunu veya bağlantıyı arkadaşına gönder.':'İkiniz de hazır olduğunuzda oyun başlayacak.';
}
function odaGorunumu(){
 const varMi=uzakOda(),bekle=varMi&&net.wait;
 $('oyun').classList.toggle('lobide',!!bekle);$('bag').hidden=!varMi||bekle;
 if(!varMi)return;
 const durum=!net.link?'Bağlantı yok':net.r?.ara?'Arka planda':net.r&&Date.now()+net.fark-net.r.t<15000?'Çevrimiçi':'Bağlantı bekleniyor';
 $('bag').textContent=durum;$('bag').classList.toggle('var',durum==='Çevrimiçi');
 if(bekle)odaHazir();
 // Saniye sayacı yalnızca iki oyuncu da hazır olduğunda gerekir.
 if(!bekle||!doc.bas||oyunArada()||!net.link||net.son){sayaciDurdur();return}
 if(sayac)return;
 const n=net;
 sayac=setInterval(()=>{
  if(n!==net||oyunArada()||!n.link||n.son||!n.wait)return sayaciDurdur();
  if(Date.now()+n.fark>=doc.bas){sayaciDurdur();n.wait=false;draw()}
  else odaHazir();
 },220);
}
function sayaciDurdur(){clearInterval(sayac);sayac=0}
function odaSifirla(){
 odaDurdur(net);
 $('oyun').classList.remove('lobide');
 $('bag').hidden=true;$('duyuru').hidden=true;
 for(const id of ['ifadeler','rovans'])$(id).close();
}
function odaBaslat(){
 $('cub').querySelector('.hazirlik')?.remove();
 const n=net;
 n.fark=0;n.hazir=false;n.r=null;n.yok=0;
 n.wait=!doc.bas||doc.bas>Date.now();n.off=odaSifirla;
 sayaciDurdur();
}
function odaKomut(komut,ek={}){
 if(!uzakOda()||net.islem||net.son||!net.link||oyunArada())return;
 net.islem={komut,...ek,rev:doc.rev,mac:doc.mac};net.sending=true;odaHatirla();
 if(komut==='hamle')$('cub').innerHTML='<h2>Hamle gönderiliyor…</h2>';
 wTick();
}
function teklifAc(){
 const b=$('rovans'),t=doc.teklif,bende=t?.p===me;
 b.innerHTML='<section><h2>Rövanş</h2><p>'+(t?(bende?'Karşı oyuncunun onayı bekleniyor.':esc(names[opp(me)])+' rövanş istiyor.')+' '+(t.degis?'Taraflar değişecek.':'Taraflar aynı kalacak.'):'Yeni maç için tarafları seç.')+'</p><div class="dg">'+
 (!t?'<button class="gold" data-rov="ayni">Aynı taraflarla</button><button class="line" data-rov="degis">Taraf değiştir</button>':(bende?'':'<button class="gold" data-rov="kabul">Kabul et</button>')+'<button class="line" data-rov="vaz">'+(bende?'İptal et':'Reddet')+'</button>')+
 '<button class="line" data-kapat>Kapat</button></div></section>';
 if(!b.open)b.showModal();
}
$('rovans').onclick=e=>{
 const k=e.target.dataset.rov;if(!k||!uzakOda())return;
 if(k==='ayni'||k==='degis')odaKomut('teklif',{degis:k==='degis'});
 else odaKomut(k);
};
function odaBitti(N,mesaj){
 N.son=true;N.err=mesaj;N.link=false;N.islem=null;N.sending=false;
 sayaciDurdur();$('rovans').close();
 if(mesaj==='Oda süresi doldu.')donusSil();
 draw();
}
async function odaYokla(N){
 if(N.son||oyunArada())return;
 if(!navigator.onLine){N.kontrol=true;wLink(false);return}
 if(N.mes){N.tek=true;return}
 N.mes=true;N.tek=false;
 const kontrol=N.kontrol,islem=kontrol?null:N.islem,hazir=N.hazir,soz=kontrol?null:N.soz;
 if(!kontrol){N.soz=null;N.degisti=false}
 const istek=N.istek=new AbortController();
 const zaman=setTimeout(()=>istek.abort(),9000);
 let a=null,durum;
 try{
  a=await wApi({is:'masa',kod:N.code,mac:doc.mac,rev:doc.rev,ara:false,
   ...(kontrol?{kontrol:true}:{soz,hazir,...islem})},{signal:istek.signal});
 }catch(e){durum=e.durum}finally{clearTimeout(zaman)}
 if(net!==N||N.istek!==istek)return;
 N.istek=null;N.mes=false;
 if(durum===401||durum===403)return odaBitti(N,'Oturumunu yenilemek için hesabına tekrar giriş yap.');
 if(!a?.dolu)N.dl=0;
 if(a?.dolu&&++N.dl>=5)return odaBitti(N,'Bu oda başka bir oyuncuya ait.');
 if(a?.yok&&++N.yok>=5)return odaBitti(N,'Oda süresi doldu.');
 if(!a?.yok)N.yok=0;
 if(!a||a.eski||a.yok||a.dolu||!Number.isFinite(a.simdi)||a.d&&(!okD(a.d)||a.d.code!==N.code||a.d.rev<doc.rev)){
  N.kontrol=true;N.hata++;sohbet.birak();wLink(false);
  const ms=Math.min(15000,1000*2**Math.min(4,N.hata-1));
  wt=setTimeout(wTick,ms);return;
 }
 const kesildi=!N.link;
 N.link=true;N.kontrol=false;N.hata=N.dl=0;
 N.fark=a.simdi-Date.now();N.r=a.r;
 const degisti=a.d&&a.d.rev>doc.rev;
 // Yanıt kaybolduysa önce sadece oku. Aynı sürüm duruyorsa bekleyen
 // komutu kendi sürümüyle tekrar gönder. Yeni sürüme asla taşıma.
 if(N.islem&&(islem===N.islem||degisti)){
  N.sending=false;N.islem=null;
 }
 if(degisti){
  const yeni=a.d.mac!==doc.mac;
  if(yeni){biten=null;defter.close();$('son').close();$('rovans').close();shown=false;izle(null);N.r=null;N.hazir=false}
  doc=a.d;S=doc.S;me=doc.seats.G===tok?'G':'T';names={...doc.names};sel=from=null;hist=[];
  N.wait=!doc.bas||doc.bas>a.simdi;
  wSave();draw();if(!N.wait&&myTurn())see();
  if(S.win&&doc.teklif){$('son').close();teklifAc()}
  if(!doc.teklif)$('rovans').close();
 }else if(islem||kesildi){
  if(islem)odaHatirla();
  draw();if(a.red)duyuru('Hamle uygulanamadı. Masayı tekrar kontrol et.');
 }
 odaGorunumu();isaretAl(a.r);
 if(kesildi||N.ozet){
  N.ozet=false;duyuru(N.islem?'Bağlantı kuruldu. İşlem tamamlanıyor…':'Yeniden bağlandın · '+S.log.slice(-2).map(x=>x[1]).join(' · '));
 }
 wt=setTimeout(wTick,N.tek||N.islem||kontrol&&N.wait?0:N.wait||S.win?940:myTurn()?2450:1100);
}
