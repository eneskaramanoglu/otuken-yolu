// Masa arayüzüyle aynı kapsam. Kayıtlar, eğitim ve tekrar birbirinden bağımsızdır.
let arsiv=macArsivi();
const defter=$('defter');
let gunluk=null,film=null,biten=null,sekme='profil',lig=null,profil={ad:'Alp',arma:'G',unvan:'Bozkır Yolcusu',tema:0,sirt:0,cerceve:0,sancak:0};
try{
 Object.assign(profil,JSON.parse(localStorage.getItem('otuken-profil')));
 lig=JSON.parse(localStorage.getItem('otuken-lig'));
}catch{}
const sakla=(k,v)=>{try{localStorage.setItem('otuken-'+k,JSON.stringify(v));return true}catch{duyuru('Bu cihazda kayıt için yeterli alan yok.');return false}};
function baslangic(eski,eslesme,devam){
 biten=null;
 gunluk=ders?null:eski||{id:kimlikUret(),bas:Date.now(),ilk:copy(S),adim:[],eslesme,kismi:devam};
 if(bot&&gunluk&&!gunluk.sahip)gunluk.sahip=names[me];
}
function sonucuKaydet(){
 if(!S.win||ders||film||biten)return;
 const kayit=net?doc?.kayit:gunluk;
 if(!kayit?.ilk||!kayit?.adim?.length)return;
 try{
  const {say,anlar,son}=macCoz(kayit);
  if(son.win?.by!==S.win.by||son.win.p!==S.win.p)return;
  const tur=net?(doc.turnuva?'kupa':'oda'):bot?'bot':kayit.eslesme?'kupa':'masa';
  const kisi=net||bot?me:null;
  const ad={...names};
  if(!kisi&&isimAnahtari(ad.G)===isimAnahtari(ad.T))ad.T+=' (Tabgaç)';
  const m={id:kayit.id,bas:kayit.bas,son:kayit.son||Date.now(),ad,tur,insan:kisi,win:copy(S.win),
   eslesme:kayit.eslesme,say,anlar,kayit:copy(kayit),zorluk:bot?.z};
  if(kisi)m.sahip=gunluk?.sahip||profil.ad;
  if(uye){
   m.insan=kisi||(isimAnahtari(names.T)===isimAnahtari(profil.ad)?'T':'G');m.sahip=profil.ad;
   if(!net)m.id='yerel-'+kayit.id;
  }
  biten=m;
  if(!arsiv.tum.has(m.id)){
   const once=oyuncuHesabi(arsiv.liste(),profil.ad).kazan;
   arsiv.degistir(m.id,m).then(ok=>{if(!ok)duyuru('Maç bu oturumda görülebilir. Kalıcı depolama kullanılamıyor.')});
   m.yeni=[...oyuncuHesabi(arsiv.liste(),profil.ad).kazan].filter(i=>!once.has(i));
  }
  if(m.eslesme)ligKaydiSil(m.eslesme);
 }catch(e){console.warn('Maç kaydı okunamadı',e)}
}
function kaydiGeriAl(){
 if(biten){arsiv.degistir(biten.id,null);if(uye&&gunluk)gunluk.id=kimlikUret();biten=null}
 gunluk?.adim.pop();
}
const basliklar={profil:'Profil',...(WEB&&/^https?:$/.test(location.protocol)?{dost:'Arkadaşlar'}:{}),maclar:'Maçlar',masa:'Masalar',puan:'Sıralama',lig:'Turnuva'};
const tarih=t=>new Date(t).toLocaleDateString('tr-TR',{day:'numeric',month:'short',year:'numeric'});
const sure=m=>{const sn=Math.max(0,Math.round((m.son-m.bas)/1000));return Math.floor(sn/60)+' dk '+sn%60+' sn'};
const galip=m=>m.win.p?esc(m.ad[m.win.p])+' kazandı · '+zaferAdi[m.win.by]:'Beraberlik';
const adlar=m=>esc(m.ad.G)+' · '+esc(m.ad.T);
const tus=(id,metin,s='line')=>'<button type="button" class="'+s+'" data-def="'+esc(id)+'">'+metin+'</button>';
const baslik=(metin,alt)=>'<h3>'+metin+'</h3>'+(alt?'<p class="soluk">'+alt+'</p>':'');
const rozet=(p)=>'<i class="damga damga-'+(p==='T'?'T':'G')+'" aria-hidden="true"></i>';
function profilGuncelle(){
 const kok=document.documentElement;
 kok.dataset.cerceve=profil.cerceve;
 kok.style.setProperty('--sancak',['#126577','#9d2336','#643b90','#84622c'][profil.sancak]||'#126577');
 $('profil-kisa').innerHTML=rozet(profil.arma)+'<span>'+esc(profil.ad)+'</span>';
 $('defter-ac').innerHTML=rozet(profil.arma)+'<span>'+esc(profil.ad)+'</span><small>'+(uye?'@'+esc(uye.id)+' · Profil ›':'Profil ve maçlar ›')+'</small>';
 $('nG').value=profil.ad;
 $('nB').placeholder=profil.ad;
 masaSec(profil.tema,profil.sirt);
}
function profilSayfasi(){
 const z=oyuncuHesabi(arsiv.liste(),profil.ad);
 const unvanlar=['Bozkır Yolcusu',...[...z.kazan].sort().map(i=>basarimlar[i][0])];
 const unvan=unvanlar.includes(profil.unvan)?profil.unvan:unvanlar[0];
 const secenek=(k,y,a)=>'<label>'+y+'<select id="profil-'+k+'">'+a.map((ad,i)=>'<option value="'+i+'" '+(i===profil[k]?'selected':'')+'>'+ad+'</option>').join('')+'</select></label>';
 return hesapPaneli()+'<div class="kimlik"><span class="sancak">'+rozet(profil.arma)+'</span>'+'<div><small>'+esc(unvan)+'</small><h3>'+esc(profil.ad)+'</h3></div>'+tus('duzen','Düzenle')+'</div>'+
  '<form id="profil-form" hidden><label>Oyuncu adı<input id="profil-ad" required maxlength="16" value="'+esc(profil.ad)+'"></label>'+
  '<label>Arma<select id="profil-arma"><option value="G">Kurt</option><option value="T" '+(profil.arma==='T'?'selected':'')+'>At</option></select></label>'+
  '<label>Unvan<select id="profil-unvan">'+unvanlar.map(u=>'<option '+(unvan===u?'selected':'')+'>'+esc(u)+'</option>').join('')+'</select></label>'+
  secenek('cerceve','Çerçeve',['Klasik','Gümüş','Altın örgü'])+secenek('sancak','Sancak',['Turkuaz','Kızıl','Mor','Kehribar'])+
  '<button class="gold">Kaydet</button></form>'+
  '<div class="sayilar">'+[['Maç',z.mac],['Galibiyet',z.galip],['Beraberlik',z.berabere],['Mağlubiyet',z.maglup]].map(([a,n])=>'<span><b>'+n+'</b>'+a+'</span>').join('')+'</div>'+
  baslik('Başarımlar · '+z.kazan.size+'/8','Her başarım, profilinde seçebileceğin bir unvan açar.')+
  '<div class="nisanlar">'+basarimlar.map(([ad,ac,ikon],i)=>'<div class="'+(z.kazan.has(i)?'aldi':'')+'">'+ic(ikon)+'<div><b>'+ad+'</b><small>'+ac+'</small></div><span aria-label="'+(z.kazan.has(i)?'Açıldı':'Kilitli')+'">'+(z.kazan.has(i)?'✓':'◇')+'</span></div>').join('')+'</div>'+
  (uye?'<p class="soluk">Profil adını değiştirdiğinde geçmişin korunur. Çevrimiçi maçlarda kullanıcı adın görünür.</p>':'<p class="soluk">Bu tarayıcıdaki maçlar oyuncu adına göre gruplanır.</p>');
}
function maclarSayfasi(){
 const a=arsiv.liste();
 return baslik('Maç geçmişi · '+a.length,uye?'Hesabına ait maçlar ve özel tekrarlar.':'Bu tarayıcıda tamamlanan maçlar. Eğitim alıştırmaları dahil edilmez.')+
  (a.length?'<label class="filtre">Oyun türü<select id="mac-filtre"><option value="">Tüm maçlar</option>'+Object.entries(oyunTuru).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select></label>':
  '<div class="bos-kayit">İlk maçını bitirdiğinde özetini ve tekrarını burada bulacaksın.</div>')+
  a.map(m=>'<article class="mac-kutu" data-tur="'+m.tur+'"><div><small>'+tarih(m.son)+' · '+oyunTuru[m.tur]+(m.zorluk?' · '+['','Er','Tarkan','Kağan'][m.zorluk]:'')+'</small><h4>'+adlar(m)+'</h4><span>'+galip(m)+'</span></div><div class="dg">'+tus('ozet-'+m.id,'Özet')+tus('izle-'+m.id,'▶ İzle','gold')+'</div></article>').join('')+'<p id="filtre-bos" hidden>Bu türde henüz tamamlanan maç yok.</p>';
}
function ozet(m){
 const ad={kart:'Oynanan kart',satis:'Satılan kart',para:'Kazanılan yarmak',yapi:'Kurulan yapı',birlik:'Yerleştirilen birlik',kayip:'Çarpışmada kayıp',ittifak:'İttifak jetonu',bedava:'Ücretsiz kart',zincir:'Zincirle ücretsiz',yol:'Yol adımı',boy:'Farklı boy',bolge:'Bölge'};
 const an=m.anlar;
 let liste='';
 for(const [t,l] of [['son','Son hamle'],['savas','En büyük savaş'],['gelir','En yüksek gelir'],['zincir','En uzun zincir']]){
  const x=an[t];if(!x)continue;
  const ad=(x.p?esc(m.ad[x.p])+' · ':'')+esc(x.ad)+(t==='savas'?' · İki taraf da '+x.n+' birlik kaybetti':t==='gelir'?' · +'+x.n+' yarmak':'');
  liste+='<div class="an"><span><small>'+l+'</small>'+ad+'</span>'+tus('an-'+x.i,x.i+'. adım ›')+'</div>';
 }
 return '<div class="ozet-ust"><div><h3>'+galip(m)+'</h3><small>'+tarih(m.son)+' · '+sure(m)+' · '+(m.kayit?.adim.length??m.adim)+' adım</small></div>'+tus('izle-'+m.id,'▶ Tekrar izle','gold')+'</div>'+
  (m.kayit?.kismi||m.kismi?'<p class="soluk">Eski kayıt. Hamleler, süre ve maç içi sayaçlar oyuna devam edildiği andan itibaren tutuldu.</p>':'')+
  '<table><thead><tr><th>Maç özeti</th><th>Göktürk<br>'+esc(m.ad.G)+'</th><th>Tabgaç<br>'+esc(m.ad.T)+'</th></tr></thead><tbody>'+
  Object.entries(ad).map(([k,y])=>'<tr><td>'+y+'</td><td>'+m.say.G[k]+'</td><td>'+m.say.T[k]+'</td></tr>').join('')+'</tbody></table>'+
  baslik('Önemli anlar')+liste;
}
function puan(liste,kisiler=[],tablo=null){
 const a=tablo||puanTablosu(liste,kisiler);
 return '<table class="puanlar"><thead><tr><th>Oyuncu</th><th>O</th><th>G</th><th>B</th><th>M</th><th>P</th></tr></thead><tbody>'+
  a.map((x,i)=>'<tr'+(uye&&x.ad===uye.id?' class="benim-puan"':'')+'><td>'+(i+1)+'. '+esc(x.ad)+'</td><td>'+x.mac+'</td><td>'+x.g+'</td><td>'+x.b+'</td><td>'+x.m+'</td><td><b>'+x.puan+'</b></td></tr>').join('')+
  '</tbody></table><p class="soluk">Oynanan · Galibiyet · Beraberlik · Mağlubiyet · Puan</p>';
}
function siralama(){
 const a=arsiv.liste();
 return baslik('Cihaz sıralaması','Galibiyet 3, beraberlik 1 puan. Eşit puanda daha fazla galibiyet öne geçer. Bilgisayar ve uzak rakipler sıralamaya girmez.')+
  (a.length?puan(a):'<div class="bos-kayit">Sıralama ilk maçtan sonra oluşur.</div>');
}
