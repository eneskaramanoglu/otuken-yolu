// Arkadaş ekranı yalnızca hesap ve oda API'siyle konuşur. Oyunun sıra ve hamleleri değişmez.
const sosyalSekme=kimlikUret().slice(0,24);
let dostlar=[],dostSaat,dostSira=0,dostFark=0,dostHal='',dostBilgi='',dostBilgiSaat,dostBagli=false,davetim='',cikarilacak='',dostTaraf='G';
const dostPaneli=()=>defter.open&&sekme==='dost'&&!seciliMac&&!S;
const dostTus=(islem,x,yazi,renk='line')=>'<button type="button" class="'+renk+'" data-dost="'+islem+'" data-kime="'+esc(x.ad)+'" data-sira="'+(x.davet&&['katil','masa','davetSil'].includes(islem)?x.davet.no:x.no)+'">'+yazi+'</button>';
const konum={menu:'Çevrimiçi',oyun:'Oyunda',yok:'Çevrimdışı'};
function gelenLigler(){
 return dostlar.flatMap(x=>(x.ligler||[]).filter(d=>!d.benden).map(d=>({...d,kurucu:x.ad})));
}
function ligBildirimleri(){
 const liste=gelenLigler();
 if(!liste.length)return '';
 return '<h4>Turnuva davetleri · '+liste.length+'</h4>'+liste.map(d=>{
  const kisi={ad:d.kurucu,no:d.no};
  return '<article class="dost-kisi cagri"><div><b>'+esc(d.ad)+'</b><small>@'+esc(d.kurucu)+' seni davet etti</small></div><div class="dost-tus">'+
   dostTus('ligKabul',kisi,'Katıl','gold')+dostTus('ligReddet',kisi,'Reddet')+'</div></article>';
 }).join('');
}
function ligArkadaslari(lig){
 if(!dostBagli)return '<p class="soluk">Arkadaş listesi bekleniyor…</p>';
 const aday=dostlar.filter(x=>x.tur==='dost'&&!lig.adlar.includes(x.ad));
 const satirlar=aday.map(x=>{
  const d=x.ligler?.find(v=>v.kod===lig.kod);
  return '<article class="dost-kisi'+(d?' cagri':'')+'"><div><b><i class="nokta '+x.hal+'"></i>@'+esc(x.ad)+'</b><small>'+
   (d?'Davet gönderildi':konum[x.hal])+'</small></div><div class="dost-tus">'+
   (d?dostTus('ligGeri',{ad:x.ad,no:d.no},'Geri çek'):dostTus('ligDavet',x,'Davet et','gold'))+'</div></article>';
 }).join('');
 return '<h4>Arkadaşlarını davet et</h4>'+(satirlar?
  '<p class="soluk">Çevrimdışı arkadaşların da daveti görebilir. Davet yer ayırmaz.</p>'+satirlar:
  '<p class="soluk">Davet edebileceğin başka arkadaşın yok.</p><button type="button" class="line" data-def="dost">Arkadaş ekle</button>');
}
let macDavetNotu='',macNotSaat;
function macNotu(m){
 clearTimeout(macNotSaat);macDavetNotu=m;
 if(m)macNotSaat=setTimeout(()=>{macDavetNotu='';ligDavetleriniCiz()},5500);
}
function fiksturIslemleri(lig,i){
 const f=lig.f[i],ad=f.G===uye.id?f.T:f.G;
 const x=dostlar.find(y=>y.tur==='dost'&&y.ad===ad);
 const oyna=agTus('oyna-'+i,f.oda?'Masaya gir':'Oyna','gold');
 if(!x)return oyna;
 const d=x.davet;
 if(d?.lig?.kod===lig.kod&&d.lig.i===i){
  if(d.hazir)return dostTus('masa',x,'Masaya gir','gold');
  const sure='<small>'+(d.benden?'Davet gönderildi':'Maç daveti')+' · <time data-kalan="'+d.son+'">'+kalanSure(d.son)+'</time></small>';
  return sure+(d.benden?dostTus('davetSil',x,'Geri çek'):
   dostTus('katil',x,'Katıl','gold')+dostTus('davetSil',x,'Reddet'));
 }
 const musait=dostBagli&&(x.hal==='menu'||x.cagri)&&!d&&!dostlar.some(y=>y.davet?.benden);
 const bilgi=d?'Başka davet var':dostBagli?konum[x.hal]:'Bağlantı yok';
 return (musait?dostTus('macDavet',x,'Maça davet et'):'<small>'+bilgi+'</small>')+oyna;
}
function ligDavetleriniCiz(){
 const secili=uye?.ligler.find(x=>x.kod===seciliLig);
 if($('mac-davet-not'))$('mac-davet-not').textContent=macDavetNotu;
 if(secili)for(const el of defter.querySelectorAll('[data-fikstur]')){
  const i=Number(el.dataset.fikstur);
  if(!secili.f[i]||secili.f[i].win)continue;
  const html=fiksturIslemleri(secili,i);
  if(el.innerHTML!==html)el.innerHTML=html;
 }
 const gelen=$('lig-gelen'),aday=$('lig-aday');
 if(gelen){
  const html=ligBildirimleri();
  if(gelen.innerHTML!==html)gelen.innerHTML=html;
 }
 if(aday){
  const html=secili?ligArkadaslari(secili):'';
  if(aday.innerHTML!==html)aday.innerHTML=html;
 }
}
function dostRozeti(){
 const gelen=dostlar.filter(x=>x.tur==='gelen'),davet=dostlar.filter(x=>x.davet&&(!x.davet.benden||x.davet.hazir));
 const ligler=gelenLigler();
 const n=gelen.length+davet.length+ligler.length,aktif=dostlar.filter(x=>x.hal&&x.hal!=='yok').length;
 const b=$('dost-sayi'),u=$('dost-bildirim'),t=$('defter-nav').querySelector('[data-def=dost]');
 b.hidden=!uye||(!n&&!aktif);b.textContent=n||aktif;b.className=n?'bekliyor':'';
 b.setAttribute('aria-label',n?n+' bildirim':aktif+' çevrimiçi');
 if(t)t.textContent='Arkadaşlar'+(n?' ('+n+')':'');
 u.hidden=!uye||!n;
 if(!u.hidden){
  if(!davet.length&&ligler.length){
   u.textContent='@'+ligler[0].kurucu+' seni turnuvaya davet etti ›';return;
  }
  const x=davet[0]||gelen[0];
  u.textContent='@'+x.ad+(x.davet?.hazir?' · Masan hazır':x.davet?.lig?' seni turnuva maçına davet etti':x.davet?' seni oyuna davet etti':' arkadaşlık isteği gönderdi')+' ›';
 }
}
function dostSatiri(x){
 const {ad,hal,davet:d}=x;
 let bilgi=konum[hal],eylem='';
 if(x.tur==='gelen'){
  bilgi='Arkadaşlık isteği';eylem=dostTus('kabul',x,'Kabul et','gold')+dostTus('istekSil',x,'Reddet');
 }else if(x.tur==='giden'){
  bilgi='Onay bekleniyor';eylem=dostTus('istekSil',x,'Geri çek');
 }else if(d){
  const kalan='<span data-kalan="'+d.son+'">'+kalanSure(d.son)+'</span>';
  const mac=d.lig?esc(d.lig.ad)+' · '+(d.lig.i+1)+'. maç<br>':'';
  bilgi=mac+(d.hazir?'Masa hazır':d.benden?'Davet gönderildi':'Oyun daveti')+' · Sen '+SIDE[d.p]+(d.hazir?'':' · '+kalan);
  eylem=d.hazir?dostTus('masa',x,'Masaya gir','gold'):
   d.benden?dostTus('davetSil',x,'İptal et'):dostTus('katil',x,'Katıl','gold')+dostTus('davetSil',x,'Reddet');
 }else if(cikarilacak===ad){
  bilgi='Arkadaşlıktan çıkarılsın mı?';eylem=dostTus('vaz',x,'Vazgeç')+dostTus('cikar',x,'Çıkar','line risk');
 }else{
  if((hal==='menu'||x.cagri)&&dostBagli&&!dostlar.some(y=>y.davet?.benden))eylem=dostTus('davet',x,x.cagri?'Telefona davet gönder':'Davet et','gold');
  eylem+=dostTus('sor',x,'<span aria-hidden="true">×</span><span class="okuyucu">@'+esc(ad)+' arkadaşlıktan çıkar</span>','line kucuk');
 }
 return '<article class="dost-kisi'+(d?' cagri':'')+'"><div><b><i class="nokta '+(hal||'')+'"></i>@'+esc(ad)+'</b><small>'+bilgi+'</small></div><div class="dost-tus">'+eylem+'</div></article>';
}
function kalanSure(son){
 const sn=Math.max(0,Math.ceil((son-Date.now()-dostFark)/1000));
 return Math.floor(sn/60)+':'+String(sn%60).padStart(2,'0');
}
setInterval(()=>{
 if(document.hidden||!defter.open||!['dost','lig'].includes(sekme))return;
 for(const e of defter.querySelectorAll('[data-kalan]')){
  e.textContent=kalanSure(Number(e.dataset.kalan));
  if(e.textContent==='0:00')for(const b of e.closest('article,[data-fikstur]').querySelectorAll('[data-dost]'))b.disabled=true;
 }
},1000);
function dostListesi(){
 const grup=(ad,a)=>a.length?'<h4>'+ad+' · '+a.length+'</h4>'+a.map(dostSatiri).join(''):'';
 const dost=dostlar.filter(x=>x.tur==='dost'&&!x.davet);
 const hazir=dost.filter(x=>x.hal==='menu'),oyun=dost.filter(x=>x.hal==='oyun');
 const gelen=dostlar.filter(x=>x.tur==='gelen'),giden=dostlar.filter(x=>x.tur==='giden');
 return ligBildirimleri()+grup('Oyun davetleri',dostlar.filter(x=>x.davet))+
  grup('Gelen istekler',gelen)+grup('Çevrimiçi',hazir)+grup('Oyunda',oyun)+
  grup('Çevrimdışı',dost.filter(x=>x.hal==='yok'))+grup('Gönderilen istekler',giden)+
  (dostlar.length?'':'<div class="bos-kayit">'+(dostBagli?'Henüz arkadaşın yok. Bir arkadaşına kullanıcı adını ilet veya yukarıdan istek gönder.':'Arkadaş listesi bekleniyor…')+'</div>');
}
function arkadasSayfasi(){
 if(!uye)return baslik('Arkadaşlar','Arkadaş eklemek, çevrimiçi olanları görmek ve maça davet etmek için hesabına giriş yap.')+
  '<div class="dost-tus">'+agTus('giris','Giriş yap','gold')+agTus('kayit','Kayıt ol')+'</div>';
 return '<div class="ag-satir"><div><small>Kullanıcı adın</small><strong>@'+esc(uye.id)+'</strong></div><button type="button" class="line" data-dost="yenile">Yenile</button></div>'+
  '<form id="dost-form"><label for="dost-ad">Arkadaş ekle</label><div class="dost-alan"><input id="dost-ad" required autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="@kullanıcı_adı" maxlength="17"><button class="gold">İstek gönder</button></div></form>'+
  '<div class="dost-sec"><label for="dost-taraf">Davet ederken tarafım</label><select id="dost-taraf"><option value="G">Göktürk</option><option value="T" '+(dostTaraf==='T'?'selected':'')+'>Tabgaç</option></select></div>'+
  '<div id="dost-not" role="status">'+esc(dostBilgi)+'</div><section id="dost-liste">'+dostListesi()+'</section>'+
  '<p class="soluk">Yalnızca arkadaşların çevrimiçi durumunu görebilir. Oyun davetleri 2 dakika geçerlidir.</p>';
}
let sonListe='';
function dostCiz(){
 dostRozeti();ligDavetleriniCiz();
 const l=$('dost-liste');
 if(!l||!dostPaneli())return;
 $('dost-not').textContent=dostBilgi;
 const once=document.activeElement,html=dostListesi();
 if(sonListe===html&&l.childElementCount&&l.dataset.guncel)return;
 sonListe=html;l.dataset.guncel='1';l.innerHTML=html;
 if(once?.dataset.dost)Array.from(l.querySelectorAll('[data-dost]')).find(b=>b.dataset.dost===once.dataset.dost&&b.dataset.kime===once.dataset.kime)?.focus({preventScroll:true});
}
function dostSonuc(x){
 dostFark=x.simdi-Date.now();
 dostlar=x.satirlar.sort((a,b)=>a.ad.localeCompare(b.ad,'tr'));
 if(!dostBagli)dostBilgi='';
 dostBagli=true;
 if(davetim&&!dostlar.some(f=>f.davet?.no===davetim)){
  davetim='';dostBilgi='Davet reddedildi veya süresi doldu.';
  if($('mac-davet-not'))macNotu(dostBilgi);
  kisaBilgi();
 }
 dostCiz();
}
function dostZamanla(ms){
 clearTimeout(dostSaat);
 const ligAcik=defter.open&&sekme==='lig'&&!seciliMac;
 if(uye&&!document.hidden&&navigator.onLine)dostSaat=setTimeout(()=>dostYokla(),ms??(S?15000:dostPaneli()||ligAcik||davetim?4000:9000));
}
function kisaBilgi(){
 clearTimeout(dostBilgiSaat);
 dostBilgiSaat=setTimeout(()=>{if(dostBagli){dostBilgi='';dostCiz()}},5500);
}
function dostHaliniBildir(){
 if(!uye)return;
 const hal=document.hidden?'ayrildi':S?'oyun':'menu';
 if(dostHal!==hal)dostYokla();
}
function dostOturumu(eski){
 if(eski===uye?.id)return;
 clearTimeout(dostSaat);dostSira++;dostlar=[];dostHal=davetim=cikarilacak=dostBilgi='';dostBagli=false;
 macNotu('');dostTaraf='G';dostRozeti();
 if(uye)dostYokla();
}
async function dostYokla(yenile=false){
 if(!uye||document.hidden||!navigator.onLine)return;
 clearTimeout(dostSaat);
 const s=++dostSira;dostHal=S?'oyun':'menu';
 try{
  const x=await istek('sosyal',{islem:'yokla',sayfa:sosyalSekme,hal:dostHal,yenile});
  if(dostSira!==s||!x.satirlar)return;
  dostSonuc(x);
  const hazir=dostlar.find(f=>f.davet?.hazir&&f.davet.no===davetim);
  const fikstur=hazir?.davet.lig&&defter.open&&sekme==='lig'&&!seciliMac&&hazir.davet.lig.kod===seciliLig;
  if(hazir&&!isli&&!S&&!document.hidden&&(fikstur||dostPaneli()||!document.querySelector('dialog[open]'))){
   await dostIsle('masa',hazir.ad,hazir.davet.no);
  }
 }catch(e){
  if(dostSira!==s)return;
  if(e.durum===401&&!S){bagla({});if(defter.open)sayfa('profil');bildir('Oturumun sona erdi. Yeniden giriş yap.');return}
  dostKesildi();
 }finally{if(s===dostSira)dostZamanla()}
}
function dostKesildi(){
 dostBagli=false;dostBilgi='Bağlantı kesildi. Arkadaşların durumu güncel olmayabilir.';dostCiz();
}
async function dostIsle(islem,hedef,no,i){
 if(!uye||isli||S)return;
 await calis(async()=>{
  const s=++dostSira;let tekrar;clearTimeout(dostSaat);
  try{
   const sahip=uye.id;
   const ek=islem==='macDavet'?{kod:seciliLig,i}:islem==='ligDavet'?{kod:seciliLig}:{p:dostTaraf};
   const x=await istek('sosyal',{islem,hedef,no,...ek});
   if(uye?.id!==sahip||S)return;
   if(islem==='ligKabul'){
    if(s===dostSira)dostSonuc(x);
    seciliLig=x.kod;await tazele('lig');return;
   }
   if(s!==dostSira)return;
   if(islem==='davetSil'||islem==='masa'){
    if(davetim===no)davetim='';
   }
   macNotu('');cikarilacak='';dostSonuc(x);
   const gonderdi=islem==='davet'||islem==='macDavet';
   if(gonderdi)davetim=dostlar.find(y=>y.ad===hedef)?.davet?.no||'';
   if(islem==='istek'&&$('dost-ad'))$('dost-ad').value='';
   dostBilgi=({ligReddet:'Turnuva daveti reddedildi.',istek:'Arkadaşlık isteği gönderildi.',kabul:'Arkadaşlık isteği kabul edildi.',istekSil:'İstek kapatıldı.',davet:'Davet kabul edilince masa açılacak.',davetSil:'Davet kapatıldı.',cikar:'Arkadaşlıktan çıkarıldı.'})[islem]||'';
   if(islem==='davetSil'&&$('mac-davet-not'))macNotu('Davet kapatıldı.');
   if(!gonderdi)kisaBilgi();else clearTimeout(dostBilgiSaat);
   dostCiz();
   if(x.d&&!S&&okD(x.d)){
    if(x.ligKodu)seciliLig=x.ligKodu;
    davetim='';dostBilgi='';defter.close();wEnter(x.d,x.d.seats.G===tok?'G':'T',false);
   }
  }catch(e){dostBilgi='';tekrar=500;if(islem.startsWith('lig')||islem==='macDavet'||e.durum===403)dostYokla(true);throw e}
  finally{if(s===dostSira)dostZamanla(tekrar)}
 });
}
defter.addEventListener('submit',e=>{
 if(e.target.id!=='dost-form')return;
 e.preventDefault();e.stopImmediatePropagation();
 dostIsle('istek',$('dost-ad').value.trim());
});
defter.addEventListener('change',e=>{if(e.target.id==='dost-taraf')dostTaraf=e.target.value});
defter.addEventListener('click',e=>{
 const b=e.target.closest('[data-dost]');if(!b||isli)return;
 const {dost:a,kime,sira}=b.dataset;
 if(a==='yenile'){bildir('');dostBilgi='';return dostYokla(true)}
 if(a==='sor'||a==='vaz'){cikarilacak=a==='sor'?kime:'';return dostCiz()}
 dostIsle(a,kime,sira,Number(b.closest('[data-fikstur]')?.dataset.fikstur));
});
function dostAyril(){
 if(!uye)return;
 clearTimeout(dostSaat);dostSira++;dostHal='ayrildi';
 fetch('/api/oda',{method:'POST',keepalive:true,headers:{'content-type':'application/json','x-otuken':'1'},body:JSON.stringify({is:'hesap',a:'sosyal',sahip:uye.id,islem:'yokla',sayfa:sosyalSekme,hal:dostHal})}).catch(()=>{});
}
async function dostAc(){await hesapHazir;if(!S)sayfa('dost')}
$('dost-ac').hidden=!agAcik;
$('dost-ac').onclick=$('dost-bildirim').onclick=dostAc;
// Sekme değişimlerinde son sinyal geçerliliğini korur. Gizli sekme yeni sinyal göndermez.
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)clearTimeout(dostSaat);else dostYokla(true);
});
addEventListener('pagehide',dostAyril);
addEventListener('online',()=>dostYokla(true));
addEventListener('offline',()=>{if(uye)dostKesildi()});
