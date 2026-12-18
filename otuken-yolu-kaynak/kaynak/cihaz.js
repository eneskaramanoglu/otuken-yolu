const cihaz=(()=>{
 const el=id=>document.getElementById(id),mesaj=el('cevrim');
 let acik=false,kilit=null,istek=null;
 let ayar={kalite:'oto',uyan:true,titresim:false};
 try{Object.assign(ayar,JSON.parse(localStorage.getItem('otuken-cihaz')))}catch{}
 const kaydet=()=>{try{localStorage.setItem('otuken-cihaz',JSON.stringify(ayar))}catch{}};
 function kalite(){
  if(ayar.kalite!=='oto')return ayar.kalite;
  if((navigator.deviceMemory||8)<=2||(navigator.hardwareConcurrency||8)<=3)return 'dusuk';
  return matchMedia('(pointer:coarse)').matches?'orta':'yuksek';
 }
 async function uyan(){
  const gerekli=()=>acik&&ayar.uyan&&!document.hidden;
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
 el('cihaz').onclick=()=>el('cihaz-pano').showModal();
 el('kalite').value=ayar.kalite;
 el('kalite').onchange=e=>{ayar.kalite=e.target.value;kaydet();window.oyun3b?.kalite()};
 for(const id of ['uyan','titresim']){
  const b=el(id);b.checked=ayar[id];b.disabled=id==='uyan'?!navigator.wakeLock:!navigator.vibrate;
  if(b.disabled){b.checked=false;b.parentElement.append(' · Desteklenmiyor')}
  b.onchange=()=>{ayar[id]=b.checked;kaydet();uyan()};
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
  if(ayar.titresim&&on&&navigator.vibrate&&!document.hidden&&(e?.savas||e?.sira))navigator.vibrate(e.savas?[35,30,50]:16);
 }};
})();
