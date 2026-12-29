// Kartların örtüşme bilgisi kapalı yüzlere bakılmadan hesaplanır.
function engeller(s,i){
 const kart=s.lay[i];
 if(!kart||kart.gone)return [];
 return s.lay.flatMap((d,j)=>!d.gone&&d.r===kart.r+1&&Math.abs(d.x-kart.x)<.75?[j]:[]);
}
function kartSayilari(s){
 let acik=0,kapali=0,serbest=0;
 s.lay.forEach((c,i)=>{
  if(c.gone)return;
  if(!c.up)kapali++;
  else{acik++;if(isFree(s,i))serbest++}
 });
 return '<div class="kart-adet"><span>'+acik+' açık</span><span>'+kapali+' kapalı</span><b>'+serbest+' kart seçilebilir</b></div>';
}
// Ana menüdeki kısayollar mevcut kayıt ve hesap akışlarına gider.
const bakis=$('bakis-ac');
bakis.onclick=()=>bakis.setAttribute('aria-expanded',bakis.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{if(!bakis.contains(e.target))bakis.setAttribute('aria-expanded','false')});
document.addEventListener('keydown',e=>{if(e.key==='Escape')bakis.setAttribute('aria-expanded','false')});
function hamleKumesi(b,a){
 const ad=b.querySelector('.plan-ad'),kap=b.querySelector('[data-a=kapa]');
 const incele=b.querySelector('[data-incele]');
 const durum=document.createElement('div');
 durum.className='secim-ozet';
 const fiyat=document.createElement('strong');
 fiyat.textContent=rehber.tutar(a.m);
 durum.textContent=a.acik?'● Sıra sende':'● Üstü örtülü';
 durum.append(fiyat);
 ad.before(durum);
 if(incele)incele.textContent='İncele';
 ad.querySelector('.fiyat')?.remove();
 kap.textContent='×';kap.title='Vazgeç';kap.setAttribute('aria-label','Vazgeç');
 durum.append(kap);
}
const hizliDevam=$('hizli-devam');
function sonKayit(){
 const b=!$('donus').hidden?$('donus-ac'):!$('tek-devam').hidden?$('tek-devam'):!$('devam').hidden?$('devam'):null;
 hizliDevam.hidden=!b;
 const kayit=b===$('donus-ac')?donusYerel(donusOku()):b?stored(b===$('tek-devam')):null;
 const bolum=kayit?.S.ch||1;
 $('giris').querySelector('.tarih').textContent='BÖLÜM '+['','I','II','III'][bolum];
 $('giris').querySelector('.baslangic h2').textContent=['','On Yedi Er','Yetmiş Er','Yedi Yüz Er'][bolum];
 return b;
}
hizliDevam.onclick=()=>sonKayit()?.click();
$('lig-kisa').onclick=async()=>{
 await Promise.all([misafir.arsiv.hazir,hesapHazir]);
 if(!S)sayfa('lig');
};
$('profil-kisa').onclick=()=>$('defter-ac').click();
$('ayar-kisa').onclick=()=>$('cihaz').click();
$('arkadas-kisa').hidden=!agAcik;
$('arkadas-kisa').onclick=dostAc;
function seceneklereGit(){
 const alan=$('oyun-sec');
 alan.focus({preventScroll:true});
 alan.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
}
$('secenek-ac').onclick=seceneklereGit;
if(WEB&&new URLSearchParams(location.search).get('oda'))requestAnimationFrame(seceneklereGit);

// İki atlı grubu aynı hat üzerinde. Sadece henüz alınmamış ödülleri göster.
const takip=$('takip-ac'),hat3=takip.querySelector('.u-rail');
const yolIsaretleri=[];
takip.style.setProperty('--steps',2*GOAL);
for(let n=0;n<=2*GOAL;n++){
 const tas=document.createElement('span');
 tas.className='u-dot';
 tas.style.left=100*n/(2*GOAL)+'%';
 takip.querySelector('.u-dots').append(tas);
}
for(const p of ['G','T'])for(const [adim,tip] of Object.entries(BONUS)){
 const pul=document.createElement('span');
 pul.className='u-reward u-'+p.toLowerCase()+' u-'+ODUL_SIMGE[tip].slice(2);
 pul.innerHTML=ic(ODUL_SIMGE[tip]);
 hat3.append(pul);
 yolIsaretleri.push({p,adim:+adim,pul});
}
function takipCiz(){
 const {kara,ulak,ara}=yolKonumlari(S),G=S.p.G.track,T=S.p.T.track;
 const oran=n=>100*n/(GOAL*2)+'%';
 const fark=ara===0?'Yakalandı':G===GOAL?'Ötüken':ara+' adım fark';
 takip.querySelector('.y-gap').textContent=fark;
 takip.style.setProperty('--count',ara);
 takip.style.setProperty('--gPos',oran(ulak));
 takip.style.setProperty('--tPos',oran(kara));
 takip.style.setProperty('--dist',oran(ara));
 takip.classList.toggle('u-caught',!ara);
 for(const p of ['G','T']){
  const puan=takip.querySelector('.u-score.u-'+p.toLowerCase());
  puan.querySelector('b').textContent=S.p[p].track+'/'+GOAL;
  puan.classList.toggle('u-win',S.p[p].track===GOAL);
 }
 const odul=[];
 for(const {p,adim,pul} of yolIsaretleri){
  const n=odulTasi(S,{p,adim});
  pul.style.left=oran(n);
  pul.hidden=S.p[p].track>=adim;
  if(!pul.hidden)odul.push(SIDE[p]+' '+adim+'. adım '+({coin:'yarmak',unit:'birlik',again:'ek tur',fort:'kale yıkma'})[BONUS[adim]]);
 }
 takip.setAttribute('aria-label','Kara Atlılar '+T+'/'+GOAL+', Ulak '+G+'/'+GOAL+', '+fark+'. '+odul.join(', '));
 takip.querySelectorAll('.u-dot').forEach((d,i)=>d.classList.toggle('u-used',i<kara));
}
function yolVurgusu(n,e){
 const vurgu=document.createElement('span');
 vurgu.id='yol-pulu';
 vurgu.className='u-reward u-'+e.p.toLowerCase();
 vurgu.style.left=100*n/(GOAL*2)+'%';
 vurgu.innerHTML=ic(ODUL_SIMGE[BONUS[e.adim]]);
 hat3.append(vurgu);
}
takip.onclick=()=>{
 if(!d3()||!S)return;
 if(sel&&!sel.masada){sel.masada=true;draw()}
 V.setView(V.view==='yol'?'genel':'yol');
 gz();
};
