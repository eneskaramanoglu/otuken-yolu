const cihaz=(()=>{
 const el=id=>document.getElementById(id),mesaj=el('cevrim');
 let acik=false,kilit=null,istek=null;
 const yerel=window.Capacitor?.Plugins?.OtukenCihaz;
 const yon=el('yon'),bilgi=el('yon-bilgi'),ekran=window.screen.orientation;
 const yonler={dikey:'portrait',yatay:'landscape'};
 let secili='oto';
 function yonGoster(){
  yon.value=secili;
  if(secili==='oto'){
   bilgi.textContent=yerel?'Android’in döndürme ayarını kullanır.':'Yön kilidi için tam ekran açılır.';
  }else if(!matchMedia('(orientation: '+yonler[secili]+')').matches){
   bilgi.textContent='Bu pencere seçilen yöne dönmedi. Bölünmüş ekranı kapatmayı deneyebilirsin.';
  }else{
   bilgi.textContent=yerel?'Bu tercih cihazında saklanır.':'Tam ekrandan çıkınca kilit kaldırılır.';
  }
 }
 function yonHazir(mod){
  secili=mod;
  el('yon-ayar').hidden=false;
  yonGoster();
  matchMedia('(orientation: portrait)').addEventListener('change',yonGoster);
 }
 if(yerel?.yon){
  yerel.yon().then(({mod})=>yonHazir(mod)).catch(()=>{});
 }else if(ekran?.lock&&ekran.unlock&&document.fullscreenEnabled&&matchMedia('(pointer: coarse)').matches){
  yonHazir('oto');
  document.addEventListener('fullscreenchange',()=>{
   if(!document.fullscreenElement&&secili!=='oto'){
    ekran.unlock();secili='oto';yonGoster();
   }
  });
 }
 yon.onchange=async()=>{
  const mod=yon.value;
  let acildi=false;
  yon.disabled=true;
  try{
   if(yerel)secili=(await yerel.yon({mod})).mod;
   else if(mod==='oto'){ekran.unlock();secili=mod}
   else{
    if(!document.fullscreenElement){await document.documentElement.requestFullscreen();acildi=true}
    await ekran.lock(yonler[mod]);
    secili=document.fullscreenElement?mod:'oto';
   }
   yonGoster();
  }catch{
   if(acildi&&document.fullscreenElement)await document.exitFullscreen().catch(()=>{});
   yon.value=secili;
   bilgi.textContent='Bu cihazda yön kilidi uygulanamadı.';
  }finally{yon.disabled=false}
 };
 const ad={dusuk:'Pil tasarrufu',orta:'Dengeli',yuksek:'Yüksek'};
 let koruma='',ayar={kalite:'oto',uyan:true,titresim:false,'secim-titresim':false};
 try{Object.assign(ayar,JSON.parse(localStorage.getItem('otuken-cihaz')))}catch{}
 const kaydet=()=>{try{localStorage.setItem('otuken-cihaz',JSON.stringify(ayar))}catch{}};
 function kalite(){
  if(koruma)return 'dusuk';
  if(Object.hasOwn(ad,ayar.kalite))return ayar.kalite;
  if((navigator.deviceMemory||8)<=2||(navigator.hardwareConcurrency||8)<=3)return 'dusuk';
  return yerel||matchMedia('(pointer:coarse)').matches?'orta':'yuksek';
 }
 async function uyan(){
  const gerekli=()=>acik&&ayar.uyan&&!koruma&&!document.hidden;
  if(!gerekli()){if(kilit?.release)kilit.release().catch(()=>{});return}
  if(!navigator.wakeLock||kilit)return;
  kilit=true;
  try{
   const w=await navigator.wakeLock.request('screen');
   kilit=w;w.addEventListener('release',()=>{if(kilit===w)kilit=null});
   if(!gerekli())await w.release();
  }catch{kilit=null}
 }
 document.addEventListener('visibilitychange',uyan);
 function grafik(){
  const mod=kalite();
  el('grafik-mod').textContent=(koruma?koruma+' · ':ayar.kalite==='oto'?'Otomatik · ':'')+ad[mod];
  el('grafik-aciklama').textContent=koruma?'Görüntü yükü geçici olarak azaltıldı. Sistem normale dönünce seçimin geri gelir.':{
   dusuk:'En fazla 30 kare/sn. Gölgeler kapalı. Masa durduğunda arka plan hareketleri durur.',
   orta:'En fazla 60 kare/sn. Orta çözünürlükte gölgeler ve beklerken daha seyrek çizim.',
   yuksek:'En fazla 60 kare/sn. Daha yüksek çözünürlük ve ayrıntılı gölgeler daha fazla pil kullanabilir.'
  }[mod];
 }
 function koru({sicak,tasarruf}){
  const once=kalite();
  koruma=sicak?'Isı koruması':tasarruf?'Android güç tasarrufu':'';
  grafik();uyan();
  if(once!==kalite())window.oyun3b?.kalite();
 }
 if(yerel){
  // Doğrudan Capacitor köprüsü dinleyici tanıtıcısı da döndürebilir.
  Promise.resolve(yerel.addListener('guc',koru)).catch(()=>{});
  yerel.durum().then(koru).catch(()=>{});
 }
 el('cihaz').onclick=()=>{grafik();el('cihaz-pano').showModal()};
 el('kalite').value=ayar.kalite;
 el('kalite').onchange=e=>{
  const once=kalite();ayar.kalite=e.target.value;kaydet();grafik();
  if(once!==kalite())window.oyun3b?.kalite();
 };
 async function dokun(tur){
  if(document.hidden)return false;
  try{
   if(yerel)return (await yerel.dokun({tur})).uygulandi;
   return !!navigator.vibrate?.(tur==='savas'?[22,32,32]:tur==='secim'?8:16);
  }catch{return false}
 }
 el('dokun-dene').onclick=async()=>{
  el('dokun-bilgi').textContent=await dokun('hamle')?'Deneme gönderildi.':'Bu cihazda titreşim kapalı veya desteklenmiyor.';
 };
 if(!yerel&&!navigator.vibrate){
  el('dokunsal').disabled=true;el('dokun-bilgi').textContent='Bu tarayıcı titreşimi desteklemiyor.';
 }
 for(const id of ['uyan','titresim','secim-titresim']){
  const b=el(id);b.checked=ayar[id];
  if(id==='uyan'&&!navigator.wakeLock){b.disabled=true;b.checked=false;b.parentElement.append(' · Desteklenmiyor')}
  b.onchange=()=>{ayar[id]=b.checked;kaydet();if(id==='uyan')uyan()};
 }
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();istek=e;el('yukle').hidden=false});
 el('yukle').onclick=async()=>{if(istek){await istek.prompt();istek=null;el('yukle').hidden=true}};
 mesaj.textContent='Aynı ekran ve bilgisayar maçları için internet gerekmez. İki cihazda oynamak için bağlantı gerekir.';
 if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol)){
  mesaj.textContent='Çevrimdışı oyun dosyaları hazırlanıyor…';
  navigator.serviceWorker.register('/oyun-sw.js').then(r=>{
   if(r.installing)r.installing.addEventListener('statechange',e=>{
    if(e.target.state==='redundant'&&!r.active)mesaj.textContent='Çevrimdışı dosyalar eksik. İnternet bağlantını ve boş alanı kontrol et.';
   });
   return navigator.serviceWorker.ready;
  }).then(()=>{
   mesaj.textContent='Çevrimdışı hazır. Aynı ekranda ve bilgisayara karşı oynayabilirsin. Yüklemek için tarayıcı menüsünden Ana Ekrana Ekle seçeneğini de kullanabilirsin.';
  }).catch(()=>{mesaj.textContent='Bu tarayıcıda çevrimdışı kurulum tamamlanamadı.'});
 }
 return {kalite,durum(on,e){
  if(acik!==on){acik=on;uyan()}
  if(!on||!e)return;
  if(ayar.titresim&&(e.savas||e.sira||e.kart))dokun(e.savas?'savas':'hamle');
  else if(ayar['secim-titresim']&&e.sec)dokun('secim');
 }};
})();
