// Katalog yalnızca sabit tanımları okur. Canlı destenin sırasını ve kapalı jetonları göstermez.
{
 const pano=$('kural'),iceri=$('kural-ic'),nav=$('kural-nav');
 const aciklama={
  SOG1:'Sarı kartın yarmaklarını aldıktan sonra bir tur daha oyna.',
  SOG2:'Kırmızı kartın verdiği birliklerin tamamını yedi bölgeden dilediğin birine koy.',
  SOG3:'Her tur kart veya yapı için gereken bir eksik yeteneği otomatik tamamlarsın.',
  KIR1:'Yapı kurarken kalelerin için ek yarmak ödeme. Eksik yeteneklerin bedeli sürer.',
  KIR2:'Bir yapı kurduğunda etkilerini tamamla ve bir tur daha oyna.',
  KIR3:'Yeşil kart oynadığında iki hareket yap. Her harekette bir birliğini komşu bölgeye yürüt.',
  BAS1:'Kartal tamgası boy zaferine 1 boy ekler. Beş farklı boy damgasıyla kazanabilirsin. Yeni jeton seçimi sağlamaz.',
  BAS2:'Mavi kartla ilerledikten sonra dilediğin bölgeye yedekten 1 birlik koy.',
  BAS3:'Zincir simgesiyle ücretsiz oynadığın karttan 3 yarmak kazan. Başka yolla ücretsiz oynamak bu ödülü vermez.',
  OGU1:'Sarı kartın yarmaklarını al ve yolda 1 adım ilerle.',
  OGU2:'Kırmızı kart oynadığında seçtiğin bölgeye 1 birlik daha koy.',
  OGU3:'Kart satışında bölüm değerinin iki katını al. Sırasıyla 2, 4 ve 6 yarmak kazanırsın.',
  KAR1:'Bu turun sonunda bir tur daha oyna.',
  KAR2:'Haritadaki bir düşman kalesini seçip yık. Bölgedeki birlikler yerinde kalır.',
  KAR3:'Üç kez seçim yap. Her seferinde 1 düşman birliğini kaldır, rakibin 1 yarmağını eksilt veya 1 hareket yap. Aynı seçeneği tekrarlayabilirsin.',
  KAM1:'Yolda hemen 2 adım ilerle. Geçtiğin ödül noktaları da çalışır.',
  KAM2:'Yedekten 2 birliği tek tek yerleştir. İkisini aynı bölgeye koyabilir veya farklı bölgelere ayırabilirsin.',
  KAM3:'Iskartadan bir kart seçip bedel ödemeden oyna. Kartın etkilerini de uygula.'
 };
 const yapiEtki={
  race:'Bir boy seç. O boyun en üstteki iki jetonundan birini al. Tek jeton kaldıysa onu alırsın.',
  coin5:'5 yarmak al.',
  grey:'Rakibin bir gri kartını seçip ıskartaya attır. Gri kartı yoksa yine de yolda ilerlersin.',
  track1:'Yolda 1 adım ilerle.',
  track2:'Yolda 2 adım ilerle.',
  revive:'Iskartadan bir kart seçip ücretsiz oyna. Kartın etkilerini uygula.'
 };
 function boylar(){
  const kartlar=Object.values(CARDS);
  const liste=Object.entries(AL).map(([boy,ad])=>{
   const kodlar=Object.keys(TOK).filter(k=>TOK[k][0]===boy);
   const kaynak=kartlar.filter(c=>c.col==='y'&&c.eff===boy).map(c=>c.name+' ('+c.ch+'. bölüm)').join(' · ');
   const anlik=boy==='KAR'||boy==='KAM';
   return '<article class="kil-boy"><h3>'+ic('a-'+boy)+ad+'<small>'+(anlik?'Tek seferlik':'Kalıcı')+'</small></h3>'+
    '<p class="kil-kaynak">'+kaynak+'</p><ol>'+
    kodlar.map(k=>'<li data-jeton="'+k+'">'+esc(aciklama[k]||TOK[k][1])+'</li>').join('')+'</ol></article>';
  }).join('');
  return '<div class="kil-giris"><h3>6 boy · 18 ittifak jetonu</h3>'+
   '<p>Yeşil kartlar boy damgası verir. Aynı boyun ikinci damgasını alınca o boyun en üstteki iki jetonundan birini seç. İlk kez üç farklı boya ulaşınca bu üç boyun en üstteki jetonlarından birini seç.</p>'+
   '<p>Her boyun üç jetonu oyun başında karıştırılır. İki oyuncu da aynı yığınlardan seçer. Bir boyda tek jeton kaldıysa yalnızca o sunulur. <b>Kalıcı</b> etkiler sonraki hamlelerde çalışır. <b>Tek seferlik</b> etkiler jetonu seçtiğin anda uygulanır.</p></div>'+
   '<div class="kil-izgara">'+liste+'</div>'+
   '<p class="kil-not">Bir hamlede birden fazla ek tur kazanırsan yalnızca bir tur daha oynarsın. Örneğin Soğdların ek turu ile yoldaki 9. adımın ödülü aynı hamlede birleşebilir. Birlik yerleştirmek için yedekte birlik gerekir. Oyun bir zaferle bittiğinde kalan etkiler uygulanmaz.</p>';
 }
 function yapilar(){
  const liste=Object.entries(LM).map(([k,l],i)=>{
   const maliyet=[...new Set(l.sk)].map(h=>'<span>'+yt(h)+(l.sk.split(h).length-1)+' '+SK[h]+'</span>').join('');
   const adim=l.eff.filter(e=>e==='move').length;
   const ek=l.eff.filter(e=>e!=='move').map(e=>yapiEtki[e]);
   if(adim)ek.push(adim+' hareket yap.');
   return '<article class="kil-yapi" data-yapi="'+k+'"><div class="kil-resim" aria-hidden="true" style="--x:'+(i%4)*100/3+'%;--y:'+Math.floor(i/4)*100+'%"></div><div>'+
    '<h3>'+l.name+'</h3><b>'+RN[l.reg]+' · 1 kale'+(l.u?' ve '+l.u+' birlik':'')+'</b>'+
    '<p>'+(ek.join(' ')||'Kale ve birlikler dışında ek etkisi yoktur.')+'</p>'+
    '<div class="kil-bedel" aria-label="Gerekli yetenekler">'+maliyet+'</div></div></article>';
  }).join('');
  return '<div class="kil-giris"><h3>7 yapı · 7 bölge</h3>'+
   '<p>Kart almak yerine açık bir yapı kurabilirsin. Yapının bölgesine bir kale ve varsa birliklerini yerleştir. Her eksik yetenek ve haritadaki her mevcut kalen için 1 yarmak öde.</p>'+
   '<p>Örneğin iki yeteneğin eksikse ve bir kalen varsa bedel <b>3 yarmak</b>. Kırgızların kale indirimiyle <b>2 yarmak</b> ödersin. Boş yerler yeni bölüm başında destede yapı kaldığı sürece doldurulur.</p></div>'+
   '<div class="kil-yapilar">'+liste+'</div><p class="kil-not">Her harekette bir birliğini komşu bölgeye yürütürsün. Kale çarpışmaya katılmaz ve bölgedeki varlığını korur.</p>';
 }
 let resim;
 function sayfaSec(ad){
  const alan=$('kural-'+ad);
  if(!alan.childElementCount)alan.innerHTML=ad==='boy'?boylar():yapilar();
  for(const bolum of iceri.children)bolum.hidden=bolum!==alan;
  for(const b of nav.children)b.setAttribute('aria-pressed',String(b.dataset.kilavuz===ad));
  iceri.scrollTop=0;
  if(ad==='yapi'&&!resim){
   resim=loadImage('susleme','yapilar').then(im=>{
    alan.style.setProperty('--kil-yapilar','url('+im.src+')');
   }).catch(()=>{resim=null});
  }
 }
 pano.addEventListener('click',e=>{
  const b=e.target.closest('[data-kilavuz]');if(!b)return;
  sayfaSec(b.dataset.kilavuz);
  if(!nav.contains(b))nav.querySelector('[aria-pressed=true]').focus();
 });
 pano.addEventListener('close',()=>sayfaSec('temel'));
}
