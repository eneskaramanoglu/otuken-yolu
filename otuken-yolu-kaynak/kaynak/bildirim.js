// Android izni yalnızca kullanıcı telefonda bildirimleri açmayı seçerse istenir.
const telefon=(()=>{
 const api=window.Capacitor?.Plugins?.OtukenBildirim;
 if(!api)return null;
 const kutu=$('telefon-bildirim'),not=$('bildirim-bilgi'),kaydet=$('bildirim-kaydet'),izin=$('bildirim-izin');
 const alanlar=[...kutu.querySelectorAll('input[data-push]')];
 let mesgul=false,son=0,bekleyen=null;
 kutu.hidden=false;
 async function goster(){
  const a=await api.durum(),ben=uye?.id;
  for(const el of alanlar){
   el.disabled=!ben;
   el.checked=!!ben&&a.hesap===ben&&a[el.dataset.push];
  }
  izin.hidden=a.izin||!ben;
  kaydet.disabled=!ben||mesgul;
  not.textContent=!ben?'Bildirim almak için hesabına giriş yap.':a.hesap===ben&&!a.izin?
   'Android bildirim izni kapalı.':('Bu cihazda @'+ben+' için almak istediğin bildirimleri seç. Tümünü kapatmak için seçimleri kaldırıp kaydet.');
 }
 $('cihaz').addEventListener('click',goster);
 document.addEventListener('click',e=>{
  if(!e.target.closest('[data-telefon]'))return;
  $('cihaz').click();kutu.scrollIntoView({block:'center'});
 });
 izin.onclick=()=>api.ayarlar();
 async function uygula(ben,sec,elle){
  if(!ben||mesgul)return;
  mesgul=true;kaydet.disabled=true;
  const acik=Object.values(sec).some(Boolean);
  if(elle)not.textContent='Tercihler kaydediliyor…';
  try{
   const adres=acik?(await api.etkinlestir()).adres:undefined;
   if(ben!==uye?.id)return;
   await istek('bildirim',{adres,...sec,sahip:ben});
   if(ben!==uye?.id)return;
   await api.kaydet({hesap:acik?ben:'',...sec});
   son=Date.now();
   if(elle){
    not.textContent=acik?'Seçtiğin bildirimler bu telefonda açık.':'Telefon bildirimleri kapatıldı.';
    izin.hidden=!acik;
   }
  }catch(e){
   if(elle){
    izin.hidden=e.code!=='IZIN';
    not.textContent=e.code==='IZIN'?'Android ayarlarından bildirim izni verip tekrar kaydet.':e.message||'Bağlantını kontrol edip tekrar dene.';
   }
  }finally{mesgul=false;kaydet.disabled=!uye}
 }
 kaydet.onclick=()=>uygula(uye?.id,Object.fromEntries(alanlar.map(el=>[el.dataset.push,el.checked])),true);
 async function yenile(){
  if(!uye||mesgul||document.hidden||!navigator.onLine||Date.now()-son<300000)return;
  const a=await api.durum();
  if(!uye||a.hesap!==uye.id)return;
  const sec=Object.fromEntries(alanlar.map(el=>[el.dataset.push,!!a[el.dataset.push]]));
  if(!a.izin){
   await istek('bildirim').catch(()=>{});return;
  }
  await uygula(uye.id,sec,false);
 }
 async function oturum(){
  son=0;
  const a=await api.durum();
  if(a.hesap&&a.hesap!==uye?.id)await api.kaydet({hesap:''});
  else await yenile();
  if(bekleyen&&uye)ac(bekleyen);
 }
 async function ac(x){
  bekleyen=x;
  await hesapHazir;
  if(!uye){if(!S)sayfa('profil');return}
  if(x.hedef!==uye.id){bekleyen=null;return}
  if(S){duyuru('Bildirimini masadan çıktıktan sonra görebilirsin.');return}
  bekleyen=null;
  if($('cihaz-pano').open)$('cihaz-pano').close();
  if(x.tur==='lig'){
   seciliLig=/^[A-Z2-9]{10}$/.test(x.lig)?x.lig:'';
   sayfa('lig');
   if(seciliLig)defterYenile();
  }else sayfa('dost');
 }
 api.addListener('ac',ac);
 api.addListener('adresDegisti',()=>{son=0;yenile().catch(()=>{})});
 $('cik').addEventListener('click',()=>{if(bekleyen&&!S)ac(bekleyen)});
 document.addEventListener('visibilitychange',()=>{
  if(!document.hidden){yenile();if($('cihaz-pano').open)goster()}
 });
 addEventListener('online',yenile);
 return {oturum};
})();
