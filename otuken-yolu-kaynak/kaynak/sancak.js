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
// Masa ile aynı yapı sırasını ve o turdaki gerçek maliyetleri göster.
function yapiSirasi(s){
 if(!s.lmFace.length)return '';
 const yapilar=s.lmFace.map(k=>{
  const j=Object.keys(LM).indexOf(k),ad=LM[k].name,m=bedel(s,s.turn,null,k);
  const konum=(j%4)*100/3+'% '+Math.floor(j/4)*100+'%';
  return '<button type="button" data-l="'+k+'" aria-label="'+ad+' · '+rehber.tutar(m)+'">'+
   '<span class="yapi-manzara" style="background-position:'+konum+'"></span>'+
   rehber.rozet(m)+'<strong>'+ad+'</strong></button>';
 }).join('');
 return '<div class="yapi-sirasi" role="group" aria-label="Açık yapılar">'+yapilar+'</div>';
}
// Kartı büyütürken desteyi ve kamerayı yerinden oynatma.
const gezi=$('kart-gezi'),geziResim=$('gezi-resim'),geziDon=$('gezi-don');
function gezilecekler(yapi){
 if(yapi)return S.lmFace.slice();
 return S.lay.flatMap((c,i)=>c.up&&!c.gone&&isFree(S,i)?[i]:[])
  .sort((a,b)=>S.lay[a].x-S.lay[b].x||S.lay[b].r-S.lay[a].r);
}
function geziSec(yon,yapi=!!plan?.k){
 if(!S||!d3()||V.view!=='genel'||ders||film||!kararAni()||net?.sending)return;
 const liste=gezilecekler(yapi),n=liste.length;
 if(!n)return;
 const eski=liste.indexOf(yapi?plan?.k:plan?.i);
 const sira=eski<0?(yon<0?n-1:0):(eski+yon+n)%n;
 sel=yapi?{k:liste[sira]}:{i:liste[sira]};
 draw();
}
function geziCiz(){
 const aktif=!!sel&&!!plan&&!ders&&!film&&V.view==='genel'&&!net?.sending&&!!$('cub').querySelector('.hamle-plan');
 const harita=sel?.masada||sel?.harita;
 gezi.hidden=!aktif||!!harita;
 geziDon.hidden=!aktif||!harita;
 if(!aktif)return;
 const {C,k,i}=plan;
 geziDon.textContent=k?'Yapıya dön':'Karta dön';
 if(gezi.hidden)return;
 const liste=gezilecekler(!!k),sira=liste.indexOf(k??i);
 $('gezi-sira').textContent=sira<0?'Örtülü':(sira+1)+' / '+liste.length;
 for(const b of gezi.querySelectorAll('[data-yon]')){
  b.disabled=liste.length<2&&sira>=0;
  b.setAttribute('aria-label',(+b.dataset.yon<0?'Önceki ':'Sonraki ')+(k?'yapı':'kart'));
 }
 geziResim.setAttribute('aria-label',C.name+' · Büyüt');
 const anahtar=k||C.id;
 if(geziResim.dataset.kart===anahtar)return;
 geziResim.dataset.kart=anahtar;
 const resim=document.createElement('span');
 resim.textContent=C.name;
 if(k){
  const j=Object.keys(LM).indexOf(k);
  resim.className='yapi';resim.style.backgroundPosition=(j%4)*100/3+'% '+Math.floor(j/4)*100+'%';
 }
 geziResim.replaceChildren(resim);
 // Yalnız açık kartın dokusunu kullan. Hızlı geçişte eski istek yeni karta yazamaz.
 loadImage(k?'susleme':'bolum-'+C.ch,k?'yapilar':C.id).then(im=>{
  if(!resim.isConnected)return;
  resim.style.backgroundImage='url('+im.src+')';resim.textContent='';
 }).catch(()=>{ /* Adı ve hamle bilgisi çevrimdışı da okunabilir. */ });
}
$('cub').addEventListener('click',e=>{
 const yapi=e.target.closest('.yapi-sirasi [data-l]');
 if(yapi&&S&&!myTurn())return buyut(null,yapi.dataset.l);
 const baslat=e.target.closest('[data-gez]');
 if(baslat)geziSec(1,false);
});
// WebView hızlı bir sürüklemeden sonraki ilk dokunuşta click göndermeyebilir.
for(const dugme of [$('gezi-harita'),geziDon]){
 const degistir=()=>{
  if(!sel||dugme.hidden||dugme!==geziDon&&gezi.hidden)return;
  sel.harita=dugme!==geziDon;
  if(!sel.harita)sel.masada=false;
  geziCiz();
 };
 dugme.onclick=degistir;
 dugme.onpointerup=e=>{
  if(e.isPrimary&&e.pointerType==='touch'&&document.elementFromPoint(e.clientX,e.clientY)===dugme)degistir();
 };
}
geziResim.onclick=e=>{if(plan&&(!e.detail||!geziKaydi))buyut(plan.i,plan.k)};
gezi.addEventListener('click',e=>{
 const ok=e.target.closest('[data-yon]');
 if(ok)geziSec(+ok.dataset.yon);
});
gezi.addEventListener('keydown',e=>{
 if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
 e.preventDefault();geziSec(e.key==='ArrowLeft'?-1:1);
});
let geziBas,geziKaydi=false;
gezi.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||e.target.closest('.gezi-ok,#gezi-harita'))return;
 geziKaydi=false;
 geziBas={id:e.pointerId,x:e.clientX,y:e.clientY};
 e.target.setPointerCapture(e.pointerId);
});
gezi.addEventListener('pointercancel',()=>{geziBas=null});
gezi.addEventListener('pointerup',e=>{
 if(geziBas?.id!==e.pointerId)return;
 const dx=e.clientX-geziBas.x,dy=e.clientY-geziBas.y;
 geziBas=null;
 if(Math.abs(dx)<32||Math.abs(dx)<Math.abs(dy)*1.3)return;
 // Yatay sürüklemeden sonra gelen sentetik tıklama büyüteci açmasın.
 geziKaydi=true;
 geziSec(dx<0?1:-1);
});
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
