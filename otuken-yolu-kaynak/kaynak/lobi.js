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
let dokun=0,engelle=0;
$('oyun').addEventListener('pointerdown',e=>{
 const b=e.target.closest('[data-r],[data-k]');if(!uzakOda()||!b)return;
 clearTimeout(dokun);dokun=setTimeout(()=>{if(isaretle(b.dataset.r,+b.dataset.k))engelle=Date.now()+550},620);
});
for(const t of ['pointerup','pointercancel','scroll'])addEventListener(t,()=>clearTimeout(dokun),true);
$('oyun').addEventListener('click',e=>{if(engelle>Date.now()&&e.target.closest('[data-k],[data-r]'))e.stopPropagation()},true);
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
 $('hazirim').disabled=!!doc.bas||!!net.son;
 $('oda-mesaj').textContent=net.son?'Oda artık kullanılamıyor.':!net.link?'Yeniden bağlanılıyor…':doc.bas?'İki oyuncu da hazır.':!doc.seats[opp(me)]?'Oda kodunu veya bağlantıyı arkadaşına gönder.':'İkiniz de hazır olduğunuzda oyun başlayacak.';
}
function odaGorunumu(){
 const varMi=uzakOda(),bekle=varMi&&net.wait;
 $('oyun').classList.toggle('lobide',!!bekle);$('bag').hidden=!varMi||bekle;
 if(!varMi)return;
 const durum=!net.link?'Bağlantı yok':net.r?.ara?'Ayrıldı':net.r&&Date.now()+net.fark-net.r.t<15000?'Çevrimiçi':'Bekleniyor';
 $('bag').textContent=durum;$('bag').classList.toggle('var',durum==='Çevrimiçi');
 if(bekle)odaHazir();
}
function odaSifirla(){
 clearInterval(sayac);clearTimeout(wt);$('oyun').classList.remove('lobide');
 $('bag').hidden=true;$('duyuru').hidden=true;
 for(const id of ['ifadeler','rovans'])$(id).close();
}
function odaBaslat(){
 $('cub').querySelector('.hazirlik')?.remove();
 const n=net;
 n.fark=0;n.hazir=false;n.r=null;
 n.wait=!doc.bas||doc.bas>Date.now();n.off=odaSifirla;
 clearInterval(sayac);
 sayac=setInterval(()=>{
  if(n!==net)return;
  if(n.wait&&doc.bas&&Date.now()+n.fark>=doc.bas){n.wait=false;draw()}
  else if(n.wait&&doc.bas)odaHazir();
 },220);
}
function odaKomut(komut,ek={}){
 if(!uzakOda()||net.islem||net.son)return;
 net.islem={komut,...ek,rev:doc.rev};net.sending=true;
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
async function odaYokla(N){
 if(N.mes){N.tek=true;return}
 N.mes=true;N.tek=false;
 const islem=N.islem,hazir=N.hazir,soz=N.soz;
 N.soz=null;N.degisti=false;
 let a=null;
 try{a=await wApi({is:'masa',kod:N.code,mac:doc.mac,rev:doc.rev,ara:document.hidden,soz,hazir,...islem})}catch{}
 if(net!==N)return;
 N.mes=false;
 if(a?.dolu&&++N.dl<6)a={eski:1};
 if(!a||a.eski||a.yok){
  if(soz&&!N.soz)N.soz=soz;
  if(++N.hata>(a?.eski?6:1))wLink(false);
  if(N.hata>=6&&a?.yok){N.err='Oda süresi doldu.';N.son=true;draw();return}
 }else if(a.dolu){N.son=true;N.err='Bu oda başka bir oyuncuya ait.';draw();return}
 else{
  N.hata=0;N.dl=0;const kesildi=!N.link;
  N.fark=a.simdi-Date.now();N.r=a.r;
  if(islem===N.islem&&islem){N.sending=false;N.islem=null}
  if(a.d&&okD(a.d)&&a.d.rev>doc.rev){
   const yeni=a.d.mac!==doc.mac;
   if(yeni){biten=null;defter.close();$('son').close();$('rovans').close();shown=false;izle(null);N.r=null;N.hazir=false}
   doc=a.d;S=doc.S;me=doc.seats.G===tok?'G':'T';names={...doc.names};sel=from=null;hist=[];
   N.wait=!doc.bas||doc.bas>a.simdi;
   wSave();draw();if(!N.wait&&myTurn())see();
   if(S.win&&doc.teklif){$('son').close();teklifAc()}
   if(!doc.teklif)$('rovans').close();
  }else if(islem){draw();if(a.red)duyuru('Hamle uygulanamadı. Masayı tekrar kontrol et.')}
  wLink(true);odaGorunumu();isaretAl(a.r);
  if(kesildi||N.ozet){N.ozet=false;duyuru('Yeniden bağlandın · '+S.log.slice(-2).map(x=>x[1]).join(' · '))};
 }
 wt=setTimeout(wTick,N.tek?0:!a?2400:a.eski?420:document.hidden?12000:N.wait||S.win?940:myTurn()?2450:1100);
}
