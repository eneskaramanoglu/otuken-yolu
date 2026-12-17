function masaRehberi({ic,ZN,say,lmSay}){
 const dialog=document.getElementById('onizleme'),ayar=document.getElementById('tehlike');
 try{ayar.checked=localStorage.getItem('otuken-uyari')!=='0'}catch{}
 function uyarilariAyarla(){
  document.documentElement.classList.toggle('uyari-kapali',!ayar.checked);
 }
 ayar.onchange=()=>{uyarilariAyarla();try{localStorage.setItem('otuken-uyari',ayar.checked?'1':'0')}catch{}};
 uyarilariAyarla();
 const zincir='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M9 15l6-6M8 10l-3 3a4 4 0 005.7 5.7l3-3M16 14l3-3a4 4 0 00-5.7-5.7l-3 3"/></svg>';
 function tutar(m){
  return m.chain?'Zincirle ücretsiz':m.total?m.total+' yarmak'+(m.eksik?' · '+m.eksik+' eksik':''):'Ücretsiz';
 }
 function rozet(m){
  if(!m)return '';
  return '<span class="fiyat '+m.tur+'" title="'+tutar(m)+'" aria-label="'+tutar(m)+'">'+(m.chain?zincir:m.total||'✓')+'</span>';
 }
 function bag(C,m){
  const {once,sonra}=baglar(C),l=[];
  if(once)l.push(m.chain?once.name+' ile ücretsiz':once.name+' varsa ücretsiz');
  if(sonra)l.push(sonra.name+' kartını ücretsiz yapar');
  return l.length?'<span class="bag-ipucu">'+zincir+l.join(' · ')+'</span>':'';
 }
 function ilerleme(h){
  return '<span class="ilerleme'+(h.kritik?' yakin':'')+'" style="--oran:'+100*h.deger/h.son+'%" title="'+h.ad+' · '+h.kalan+' '+h.birim+' kaldı">'+h.ad+' <b>'+h.deger+'/'+h.son+'</b></span>';
 }
 function tehdit(s){
  const grup=[];
  for(const p of ['G','T']){
   const liste=hedefler(s,p).filter(h=>h.kritik).map(h=>h.kalan+' '+h.birim);
   if(liste.length)grup.push(SIDE[p]+' · '+liste.join(' / '));
  }
  const fark='<span class="fark">Ulak '+yolKonumlari(s).ara+' adım önde</span>';
  const uyari=grup.length?'<span class="tehlike"><b>Zafere kalan</b> '+grup.join(' &nbsp;|&nbsp; ')+'</span>':'';
  return '<div class="yaris">'+fark+uyari+'</div>';
 }
 const sonAd={boy:'Boy zaferi',yol:'Yol zaferi',fetih:'Fetih zaferi',bolge:'Bölge zaferi'};
 const sonuc=n=>n.win?n.win.p?SIDE[n.win.p]+' · '+sonAd[n.win.by]:'Beraberlik':'';
 function etki(a){
  if(a.k)return lmSay(a.C);
  const t=a.sonra?.q[0];
  if(a.C.col==='k'&&a.sonra&&!a.sonra.p[a.p].units&&!t)return 'Yedekte birlik kalmadı.';
  if(a.C.col==='k'&&t?.k==='put')return Math.min(t.n,a.sonra.p[a.p].units)+' birlik · '+(t.o.length===REG.length?'Herhangi bir bölge':t.o.map(k=>RN[k]).join(' veya '));
  return say(a.C);
 }
 function secili(s,a){
  const {C,m,k,acik,p,sonra:n}=a;
  const eylem=(id,ad,kapali=false)=>'<button class="'+(['kur','oyna'].includes(id)?'gold':'line')+'" data-a="'+id+'"'+(kapali?' disabled':'')+'>'+ad+'</button>';
  const odeme=m.total?' ('+m.total+')':'';
  const oynat=acik?eylem(k?'kur':'oyna',(k?'Yapıyı kur':'Kartı oyna')+odeme,!!m.eksik):'';
  const sat=a.satis?eylem('sat','Sat +'+sellValue(s,p)):'';
  const ac=acik?'<button data-incele class="incele line" aria-haspopup="dialog">Önizle</button>':'';
  const etiket=!acik?'Üstü örtülü':m.eksik?m.eksik+' yarmak eksik':n.win?sonuc(n):a.ekTur?'Ek tur':'';
  const kese=n&&s.p[p].coins!==n.p[p].coins?' · Kese '+s.p[p].coins+' → '+n.p[p].coins:'';
  return '<div class="hamle-plan"><div class="plan-ad">'+rozet(m)+'<h2>'+C.name+'</h2>'+ac+'</div>'+
   '<p>'+etki(a)+kese+(etiket?' · <b>'+etiket+'</b>':'')+'</p>'+
   (k?'':bag(C,m))+'<div class="dg">'+oynat+sat+eylem('kapa','Vazgeç')+'</div></div>';
 }
 function zincirler(C,m){
  const {once,sonra}=baglar(C);
  if(!once&&!sonra)return '';
  const satir=(a,b,aktif,aciklama)=>'<div class="zincir-yolu'+(aktif?' etkin':'')+'"><span>'+a.name+'</span><i>'+ic('c-'+a.give)+' '+ZN[a.give]+' →</i><span>'+b.name+'</span><small>'+aciklama+'</small></div>';
  return '<h3>Kart zinciri</h3>'+
   (once?satir(once,C,m.chain,m.chain?'Zincir tamamlandı. Bu kart ücretsiz.':'Bu kartı ücretsiz oynamak için '+once.name+' gerekir.'):'')+
   (sonra?satir(C,sonra,false,'Bu kartı oynarsan '+sonra.ch+'. bölümde '+sonra.name+' ücretsiz olur.'):'');
 }
 function istatistik(s,n,p){
  const eski=hedefler(s,p),yeni=hedefler(n,p);
  function cift(ad,a,b){return '<span>'+ad+'<b class="'+(a===b?'':b>a?'arti':'eksi')+'">'+(a===b?a:a+' → '+b)+'</b></span>'}
  return '<div class="etki-ozet">'+cift('Yarmak',s.p[p].coins,n.p[p].coins)+eski.map((h,i)=>cift(h.ad,h.deger,yeni[i].deger)).join('')+'</div>';
 }
 const bekleyen={put:'birlik yerleştirme',raze:'kale yıkma',move:'birlik yürütme',kill:'birlik kaldırma',tok:'ittifak jetonu',race:'boy seçimi',revive:'ıskartadan kart',grey:'gri kart kaldırma',pick:'etki seçimi'};
 function sonraki(s,n,p){
  const t=n.q[0],sat=[];
  if(n.win)sat.push('<strong>'+sonuc(n)+'</strong>');
  if(t)sat.push('Sıradaki seçim · '+bekleyen[t.k]);
  if(!n.win&&(n.again||(!t&&n.turn===p)))sat.push('Ek tur');
  if(!n.win&&n.ch>s.ch)sat.push(n.ch+'. bölüm başlar');
  if(n.p[p].track!==s.p[p].track)sat.push('Takip mesafesi '+yolKonumlari(s).ara+' → '+yolKonumlari(n).ara+' adım');
  const o=opp(p),bolge=present(s,o),para=s.p[o].coins;
  if(bolge!==present(n,o))sat.push(SIDE[o]+' bölgeleri '+bolge+' → '+present(n,o));
  if(para!==n.p[o].coins)sat.push(SIDE[o]+' kesesi '+para+' → '+n.p[o].coins+' yarmak');
  return sat.length?'<p class="takip">'+sat.join(' · ')+'</p>':'';
 }
 function sonucMetni(x){
  return (x.savas?'İki taraf da '+x.savas+' birlik kaybeder. ':'')+x.kalan;
 }
 function acilanlar(s,a){
  if(a.k||!a.acilacak.length)return '';
  const liste=a.acilacak.map(j=>s.lay[j].up?CARDS[s.lay[j].id].name:'Kapalı kart');
  return '<h3>'+(a.sonra?.win?'Satarsan açılacak kartlar':'Kart kaldırılınca')+'</h3><div class="acilacak"><div class="dizilim" aria-hidden="true">'+
   s.lay.map((l,i)=>l.gone?'':'<i class="'+(i===a.i?'kaynak':a.acilacak.includes(i)?'yeni':'')+'" style="left:'+(50+l.x*16)+'%;top:'+l.r*6+'px"></i>').join('')+
   '</div><p><b>'+liste.length+' kart serbest kalır</b><br>'+liste.join(' · ')+'</p></div>';
 }
 function incele(s,a){
  if(!a?.acik)return;
  const {C,p,m,sonra:n,satis,k,secenek}=a;
  const neden=[m.coin?(k?'Kale ek ücreti ':'Kart bedeli ')+m.coin:'',m.miss?m.miss+' eksik yetenek':''].filter(Boolean);
  const ucret=m.miss?neden.join(' + ')+' = '+m.total+' yarmak':m.coin?neden[0]+' yarmak':tutar(m);
  const yer=secenek.length?'<div class="senaryo" role="group" aria-label="Olası sonuçlar">'+secenek.map((x,i)=>{
   const ad=x.kod.split('>').map(r=>RN[r]).join(' → ');
   return '<button data-senaryo="'+i+'" aria-pressed="false">'+ad+'</button>';
  }).join('')+'</div>':'';
  const sabit=k&&n?'<p class="bolge-sonucu">'+RN[C.reg]+' · Kale kurulur. '+birlikler(s,n,p,C.reg)+'</p>':'';
  dialog.innerHTML='<section><header><div><small>Hamle önizlemesi</small><h2 id="incele-ad">'+C.name+'</h2></div><button class="line" data-kapat>Kapat</button></header>'+
   '<p class="plan-etki">'+etki(a)+'</p><div class="hesap">'+rozet(m)+'<b>'+ucret+'</b></div>'+
   (n?'<h3>'+(k?'Kurarsan':'Oynarsan')+(secenek.length?' · Bölge seç':'')+'</h3>'+sabit+yer+'<div id="olasilik" aria-live="polite"></div>':'<p class="yok">'+m.eksik+' yarmak eksik. Kesende '+s.p[p].coins+' yarmak var.</p>')+
   (satis?'<div class="satis"><b>Satarsan</b> Kese '+s.p[p].coins+' → '+satis.p[p].coins+' yarmak'+sonraki(s,satis,p)+'</div>':'')+
   (k?'':zincirler(C,m))+acilanlar(s,a)+'<button class="gold" data-kapat>Masaya dön</button></section>';
  function guncelle(i){
   const x=secenek[i],son=x?x.sonra:n;
   for(const b of dialog.querySelectorAll('[data-senaryo]'))b.setAttribute('aria-pressed',String(+b.dataset.senaryo===i));
   let aciklama='';
   if(x){
    const tur=n.q[0].k;
    const metin=tur==='raze'?'Rakip kalesi yıkılır.':tur==='kill'?'Bir rakip birliği kaldırılır. '+x.kalan:sonucMetni(x);
    aciklama='<p class="bolge-sonucu"><b>'+RN[x.r]+'</b> · '+metin+'</p>';
   }
   dialog.querySelector('#olasilik').innerHTML=aciklama+istatistik(s,son,p)+sonraki(s,son,p);
  }
  if(n)guncelle(0);
  for(const b of dialog.querySelectorAll('[data-senaryo]'))b.onclick=()=>guncelle(+b.dataset.senaryo);
  dialog.showModal();dialog.scrollTop=0;
 }
 function birlikler(s,n,p,r){
  const kayip=s.reg[r][opp(p)]-n.reg[r][opp(p)];
  return (kayip?'İki taraf da '+kayip+' birlik kaybeder. ':'')+'Kalan birlikler · '+SIDE[p]+' '+n.reg[r][p]+', '+SIDE[opp(p)]+' '+n.reg[r][opp(p)]+'.';
 }
 function karar(s,kod){
  const tur=s.q[0]?.k;
  if(!['put','move','kill','raze'].includes(tur))return '';
  const x=secimSonucu(s,kod);
  const yazi=x.sonra.win?sonuc(x.sonra):tur==='raze'?'Kale yıkılır':x.kalan;
  return '<small>'+(x.savas?'−'+x.savas+' / −'+x.savas+' · ':'')+yazi+'</small>';
 }
 return {rozet,tutar,ilerleme,tehdit,secili,incele,karar};
}
