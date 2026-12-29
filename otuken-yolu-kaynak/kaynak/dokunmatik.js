// Dokunmatik panolar hiçbir hamle uygulamaz. Seçim yine karar çubuğuna gider.
const masaMenu=$('masa-menu'),mercek=$('mercek');
function panoKapat(){masaMenu.close();mercek.close()}
function masaMenuAc(){
 if(!S)return;
 const tus=(id,ad)=>`<button class="line" data-masa-tus="${id}">${esc(ad)}</button>`;
 masaMenu.innerHTML=`<section><header><div><small>${esc($('bol').textContent)}</small>
  <h2 id="masa-menu-ad">Masa menüsü</h2></div><button class="line" data-kapat>Kapat</button></header>
  <div class="masa-tuslar">${$('gor').hidden?'':tus('gor',d3()?'Sade masa':'3B masa')}
   ${tus('tam',tam.title)}${tus('kural','Kurallar')}${tus('cihaz','Cihaz ayarları')}
   ${$('bag').hidden?'':tus('bag','İfadeler · '+$('bag').textContent)}
   ${!$('geri').hidden&&!$('geri').disabled?tus('geri','Geri al'):''}
  </div>
  <p>Açık kartı veya yapıyı incelemek için basılı tut.${d3()?' İki parmakla yakınlaştır, tek parmakla kaydır.':''}</p>
  <div class="masa-tuslar">${tus('cik',film?'İzlemeyi bırak':'Masadan çık')}<button class="gold" data-kapat>Oyuna dön</button></div>
 </section>`;
 masaMenu.showModal();
}
$('masa-menu-ac').onclick=masaMenuAc;
masaMenu.addEventListener('click',e=>{
 const id=e.target.closest('[data-masa-tus]')?.dataset.masaTus;
 if(!id)return;
 e.stopPropagation();masaMenu.close();
 if(id==='kural')$('kural').showModal();else $(id).click();
});
function buyut(i,k){
 if(!S||S.win||net?.wait||mercek.open)return false;
 const satir=S.lay[i];
 if(k?!S.lmFace.includes(k):!satir?.up||satir.gone||!CARDS[satir.id])return false;
 const c=k?LM[k]:CARDS[satir.id],m=bedel(S,S.turn,k?null:satir.id,k);
 const secilebilir=kararAni()&&uygun(i,k);
 const alan=k?'Yapı · '+RN[c.reg]:CN[c.col]+' kart'+(isFree(S,i)?'':' · Üstü örtülü');
 const zincir=!k&&c.need?'<p>Zincir · '+ZN[c.need]+(m.chain?' ✓':'')+'</p>':'';
 mercek.innerHTML=`<section><div class="mercek-resim" aria-hidden="true"></div><div class="mercek-bilgi">
  <small>${alan}</small><h2 id="mercek-ad">${c.name}</h2>
  <p>${k?lmSay(c):say(c)}</p>${zincir}
  <p class="mercek-fiyat">${esc(names[S.turn])} · ${rehber.tutar(m)}</p>
  <div class="mercek-tuslar"><button class="line" data-kapat>Kapat</button>
   ${!k&&uzakOda()?'<button class="line" data-goster>Rakibe göster</button>':''}
   ${secilebilir?'<button class="gold" data-secim>Seç</button>':''}
  </div></div></section>`;
 const g=mercek.querySelector('.mercek-resim');
 if(k){
  const sira=Object.keys(LM).indexOf(k);
  g.classList.add('yapi');g.style.backgroundPosition=(sira%4)*100/3+'% '+Math.floor(sira/4)*100+'%';
 }
 loadImage(k?'susleme':'bolum-'+c.ch,k?'yapilar':c.id).then(im=>{
  g.style.backgroundImage='url('+im.src+')';
 }).catch(()=>g.hidden=true);
 mercek.querySelector('[data-goster]')?.addEventListener('click',()=>{mercek.close();isaretle(null,i)});
 mercek.querySelector('[data-secim]')?.addEventListener('click',()=>{
  mercek.close();
  if(!kararAni()||!uygun(i,k))return;
  sel=k?{k}:{i};from=null;draw();
 });
 mercek.showModal();return true;
}
// Sade masada kaydırma ve birden çok parmak, bekleyen uzun basışı iptal eder.
{
 let sure,ilk,engelle=0;
 function dur(){clearTimeout(sure);ilk=null}
 $('oyun').addEventListener('pointerdown',e=>{
  dur();
  const b=e.target.closest('[data-r],[data-k],[data-l]');
  if(!e.isPrimary||!b||e.button!==0)return;
  ilk=e;
  sure=setTimeout(()=>{
   if(!b.isConnected)return;
   const {r,k,l}=b.dataset;
   const ac=e.pointerType!=='mouse'&&!r&&buyut(k==null?undefined:+k,l);
   if(ac||(!l&&isaretle(r,+k)))engelle=Date.now()+550;
  },520);
 });
 addEventListener('pointermove',e=>{
  if(ilk&&Math.hypot(e.clientX-ilk.clientX,e.clientY-ilk.clientY)>9)dur();
 },true);
 for(const t of ['pointerup','pointercancel','scroll'])addEventListener(t,dur,true);
 $('oyun').addEventListener('click',e=>{
  if(engelle>Date.now()&&e.target.closest('[data-k],[data-r],[data-l]'))e.stopPropagation();
 },true);
}
// Android'in geri tuşuyla önce geçici görünümü kapat, maçı koru.
window.otukenGeri=()=>{
 const d=document.activeElement?.closest('dialog[open]')||document.querySelector('dialog[open]');
 if(d){if(d.requestClose)d.requestClose();else if(d.dispatchEvent(new Event('cancel',{cancelable:true})))d.close();return true}
 if(!S)return false;
 if(bakis.getAttribute('aria-expanded')==='true'){bakis.setAttribute('aria-expanded','false');return true}
 if(!$('ses-ayar').hidden){$('masa-muzik').querySelector('button').click();return true}
 if(!$('konus-panel').hidden){$('konus-ayar').click();return true}
 if(d3()&&V.sifirla())return true;
 if(d3()&&V.view==='yol'){V.setView('genel');gz();return true}
 if(sel||from){sel=from=null;draw();return true}
 if(odak()||tamAcik()){tamKapat();return true}
 masaMenuAc();return true;
};
