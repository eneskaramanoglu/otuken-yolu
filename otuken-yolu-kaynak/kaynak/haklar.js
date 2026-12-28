function haklariBagla(pano,uygulama){
 const basliklar={'gizlilik':'Gizlilik politikası','kullanim-kosullari':'Kullanım koşulları','hesap-silme':'Hesap silme',talep:'Gizlilik talebi'};
 const baslik=pano.querySelector('h1');
 let mesgul=false;
 function goster(sayfa){
  if(mesgul||!Object.hasOwn(basliklar,sayfa))return;
  if(sayfa!=='hesap-silme')pano.querySelector('[data-islem=sil]').reset();
  baslik.textContent=basliklar[sayfa];
  for(const b of pano.querySelectorAll('article'))b.hidden=b.dataset.sayfa!==sayfa;
  for(const a of pano.querySelectorAll('nav a')){
   if(a.dataset.hak===sayfa)a.setAttribute('aria-current','page');
   else a.removeAttribute('aria-current');
  }
  if(uygulama){
   const alan=pano.querySelector('[name=id]'),kim=uygulama.id();
   alan.readOnly=!!kim;
   if(kim)alan.value=kim;
   if(!pano.open)pano.showModal();
   pano.scrollTop=0;baslik.focus({preventScroll:true});
  }
 }
 if(uygulama){
  document.addEventListener('click',e=>{
   const a=e.target.closest('[data-hak]');
   if(a){e.preventDefault();goster(a.dataset.hak)}
  });
  pano.addEventListener('click',e=>{if(mesgul&&e.target===pano)e.stopPropagation()});
  pano.addEventListener('cancel',e=>{if(mesgul)e.preventDefault()});
  pano.addEventListener('close',()=>{
   for(const f of pano.querySelectorAll('form')){f.reset();f.hidden=false}
   for(const msg of pano.querySelectorAll('[role=status]'))msg.textContent='';
  });
 }else{
  const ac=()=>goster(location.hash==='#talep'?'talep':pano.dataset.ilk);
  ac();addEventListener('hashchange',ac);
 }
 pano.addEventListener('submit',async e=>{
  e.preventDefault();
  if(mesgul)return;
  const f=e.target,a=f.dataset.islem,veri=Object.fromEntries(new FormData(f));
  const msg=f.nextElementSibling,tus=f.querySelector('button'),kapat=pano.querySelector('.hak-kapat');
  if(location.protocol==='file:'){msg.textContent='Bu işlem için çevrimiçi sürümü aç.';return}
  if(a==='sil'){
   veri.parola=veri.silmeParolasi;delete veri.silmeParolasi;
   f.elements.silmeParolasi.value='';
  }
  if(a==='sil'&&!confirm('@'+veri.id+' hesabı kalıcı olarak silinsin mi? Bu işlem geri alınamaz.'))return;
  mesgul=true;tus.disabled=true;if(kapat)kapat.disabled=true;
  msg.textContent=a==='sil'?'Hesap doğrulanıyor ve kayıtlar kaldırılıyor…':'Talep kaydediliyor…';
  try{
   const r=await fetch('/api/oda',{method:'POST',headers:{'Content-Type':'application/json','X-Otuken':'1'},
    body:JSON.stringify({is:'hesap',a,...veri,sahip:a==='sil'?uygulama?.id():undefined}),signal:AbortSignal.timeout(100000)});
   const sonuc=await r.json();
   if(!r.ok)throw new Error(sonuc.hata||'İşlem tamamlanamadı.');
   if(a==='sil'?!sonuc.silindi:!sonuc.no)throw new Error('İşlem doğrulanamadı.');
   f.reset();f.hidden=true;
   if(a==='sil'){
    msg.textContent='Hesabın silindi. Tüm oturumların kapatıldı.';
    const id=veri.id.trim().toLowerCase();
    try{
     for(const key of Object.keys(localStorage))if(key.startsWith('otuken-'+id+':'))localStorage.removeItem(key);
     if(uygulama)await uygulama.silindi(id);
     else{
      const sira=macArsivi('otuken-bekleyen');
      await sira.hazir;
      for(const k of sira.liste())if(k.sahip===id)await sira.degistir(k.id,null);
     }
    }catch{msg.textContent+=' Bu cihazdaki yerel kopyaları uygulama ayarlarından temizleyebilirsin.'}
   }else msg.textContent='Talebin kaydedildi. Başvuru numaranı sakla.\n'+sonuc.no;
  }catch(err){
   msg.textContent=err.name==='Error'?err.message:'Bağlantı kesildi. Sonucu doğrulamak için bağlantını kontrol edip yeniden dene.';
  }finally{
   mesgul=false;tus.disabled=false;if(kapat)kapat.disabled=false;
   msg.focus();
  }
 });
}
