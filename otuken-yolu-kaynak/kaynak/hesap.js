// Oturum HTTP çerezinde kalır. Misafir arşivi ve hesaba ait geçici görünüm ayrıdır.
const misafir={arsiv,tok,profil:copy(profil)};
let uye=null,seciliLig='',hesapIslem=Promise.resolve(),girisTuru='',uyari='',isli=false;
const agAcik=WEB&&/^https?:$/.test(location.protocol);
const cihazAnahtari=k=>'otuken-'+(uye?uye.id+':':'')+k;
const agTus=(a,y,cls='line')=>'<button type="button" class="'+cls+'" data-ag="'+a+'">'+y+'</button>';
async function istek(a,ek={}){
 const cevap=await fetch('/api/oda',{method:'POST',headers:{'content-type':'application/json','x-otuken':'1'},
  body:JSON.stringify({is:'hesap',a,sahip:uye?.id,seciliLig:a==='durum'?seciliLig:undefined,...ek}),signal:AbortSignal.timeout(a==='seyir'?8000:20000)});
 const x=await cevap.json();
 if(!cevap.ok)throw Object.assign(Error(x.hata||'İşlem tamamlanamadı.'),{durum:cevap.status});
 return x;
}
function bildir(m){
 uyari=m;
 const p=$('ag-uyari');
 if(p){p.textContent=m;p.hidden=!m}
 if(m&&!defter.open)duyuru(m);
}
function agHatasi(e){
 bildir(e.name==='TypeError'||e.name==='TimeoutError'||e.name==='SyntaxError'?'Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene.':e.message);
}
function sirala(fn){
 const id=uye.id;
 hesapIslem=hesapIslem.then(async()=>{if(uye?.id===id)await fn()}).catch(agHatasi);
}
function profilKaydet(){
 if(!uye){misafir.profil=copy(profil);return sakla('profil',profil)}
 const yeni=copy(profil);
 sirala(async()=>{
  const x=await istek('profil',{profil:yeni,surum:uye.surum});
  uye.surum=x.surum;uye.profil=x.profil;bildir('');
 });
}
// Her hesabın gönderilmeyi bekleyen yerel sonuçları ayrı tutulur.
const kuyruk=macArsivi('otuken-bekleyen');
async function ilet(k){
 await istek(k.m?'aktar':'geri',k.m?{m:k.m}:{id:k.mid});
 if(kuyruk.tum.get(k.id)===k)await kuyruk.degistir(k.id,null);
}
function bekleyen(id){
 return kuyruk.liste().filter(k=>k.sahip===id);
}
function hesapArsivi(maclar){
 const tum=new Map(maclar.map(m=>[m.id,{...m,sahip:profil.ad}]));
 for(const k of bekleyen(uye.id)){
  if(k.m)tum.set(k.mid,{...k.m,sahip:profil.ad});else tum.delete(k.mid);
 }
 return {tum,hazir:Promise.resolve(),kalici:true,liste:()=>[...tum.values()].sort((a,b)=>b.son-a.son),
  async degistir(id,m){
   if(m)tum.set(id,m);else tum.delete(id);
   if(id.startsWith('yerel-')){
    const k={id:uye.id+':'+id,mid:id,sahip:uye.id,m,son:Date.now()};
    const is=kuyruk.degistir(k.id,k);
    sirala(async()=>{await is;if(kuyruk.tum.get(k.id)===k)await ilet(k)});
   }
   return true;
  }};
}
function bagla(x){
 if(S)return;
 const eski=uye;
 if(eski&&x.id!==eski.id){doc=null;names={G:'Göktürk',T:'Tabgaç'};biten=gunluk=null}
 uye=x.id?x:null;
 if(eski?.id!==uye?.id){seciliLig='';seciliMac=null;$('nB').value=''}
 profil=copy(uye?.profil||misafir.profil);
 tok=uye?'@'+uye.id:misafir.tok;
 arsiv=uye?hesapArsivi(uye.maclar):misafir.arsiv;
 $('nB').readOnly=!!uye;
 if(uye)$('nB').value=uye.id;
 profilGuncelle();check();wRooms();dostOturumu(eski?.id);
 if(eski?.id!==uye?.id)telefon?.oturum();
}
async function hesapYenile(){
 await hesapIslem;
 await kuyruk.hazir;
 const x=await istek('durum');bagla(x);bildir('');
 if(x.id&&uye?.id===x.id)for(const k of bekleyen(x.id))sirala(()=>ilet(k));
}
function aktarilacak(){
 return misafir.arsiv.liste().filter(m=>!arsiv.tum.has('yerel-'+m.id)&&!arsiv.tum.has(m.id)&&
  (m.sahip?[m.sahip]:[m.ad.G,m.ad.T]).some(n=>isimAnahtari(n)===isimAnahtari(misafir.profil.ad)));
}
function hesapPaneli(){
 if(!agAcik)return '';
 if(uye){
  const adet=aktarilacak().length,n=bekleyen(uye.id).length;
  return '<div class="ag-satir"><div><small>Çevrimiçi hesap</small><strong>@'+esc(uye.id)+'</strong></div>'+agTus('yenile','Yenile')+agTus('cikis','Çıkış yap')+'</div>'+
   (telefon?'<button type="button" class="line" data-telefon>Telefon bildirimleri</button>':'')+
   '<a href="hesap-silme.html" class="hak-sil" data-hak="hesap-silme">Hesabımı sil</a>'+
   (n?'<p class="soluk">Eşitlenmeyi bekleyen maç işlemi · '+n+'. Tekrar denemek için Yenile düğmesine bas.</p>':'')+
   (adet?'<details class="ag-aktar"><summary>Bu cihazdan maç aktar · '+adet+'</summary><p>“'+esc(misafir.profil.ad)+'” profiline ait maçlar ve rakip adları özel geçmişine kopyalanır. Cihaz kayıtları korunur, genel puan değişmez.</p>'+agTus('aktar','Maçları hesabıma aktar')+'</details>':'');
 }
 const kayit=girisTuru==='kayit';
 return '<div class="ag-satir"><div><small>Bu cihaz</small><strong>Misafir</strong></div>'+agTus('giris','Giriş yap',kayit?'line':'gold')+agTus('kayit','Kayıt ol',kayit?'gold':'line')+'</div>'+
  (!girisTuru?'<p class="soluk">Profilini ve maçlarını başka cihazlarda açmak için giriş yap.</p>':
  '<form id="oturum-form" class="ag-kutu"><h3>'+(kayit?'Hesap oluştur':'Hesabına giriş yap')+'</h3>'+
  '<label>Kullanıcı adı<input name="kullanici" autocomplete="username" autocapitalize="none" minlength="3" maxlength="16" required placeholder="Ör. bilge_682"></label>'+
  '<label>Parola<input type="password" name="parola" minlength="12" maxlength="128" required autocomplete="'+(kayit?'new':'current')+'-password" placeholder="En az 12 karakter"></label>'+
  (kayit?'<p class="soluk">Kullanıcı adın çevrimiçi masada ve sıralamada görünür. a–z, 0–9 ve alt çizgi kullan. E-posta ile parola sıfırlama yok. Parolanı sakla.</p>':'')+
  (kayit?'<label class="hak-onay"><input type="checkbox" name="kosul" value="1" required><span><a href="kullanim-kosullari.html" data-hak="kullanim-kosullari">Kullanım koşullarını</a> kabul ediyorum. <a href="gizlilik.html" data-hak="gizlilik">Gizlilik politikasını</a> okudum.</span></label>':'')+
  '<button class="gold">'+(kayit?'Hesap oluştur':'Giriş yap')+'</button></form>');
}
function genelPuan(){
 if(!uye)return siralama();
 return baslik('Genel sıralama','İki hesap arasında tamamlanan çevrimiçi maçlar sayılır. Galibiyet 3, beraberlik 1 puan. Eşitlikte galibiyet sayısı belirleyicidir.')+
  (uye.puan.length?puan([],[],uye.puan):'<div class="bos-kayit">Henüz puanlı maç tamamlanmadı.</div>')+
  agTus('yenile','Sıralamayı yenile');
}
function internetLigi(){
 if(!uye)return (agAcik?'<div class="ag-satir"><span>Çevrimiçi turnuva için</span>'+agTus('giris','Giriş yap','gold')+'</div>':'')+ligSayfasi();
 const x=uye.ligler.find(l=>l.kod===seciliLig);
 if(!x)return '<div class="ag-satir"><h3>Çevrimiçi turnuvalar</h3>'+agTus('yenile','Yenile')+'</div>'+
  '<section class="lig-dost" id="lig-gelen">'+ligBildirimleri()+'</section>'+
  '<form id="katilim-form" class="ag-kutu"><label>Davet kodu<input name="kod" required minlength="10" maxlength="10" autocapitalize="characters" placeholder="10 karakterli kod"></label><button class="gold">Turnuvaya katıl</button></form>'+
  uye.ligler.map(l=>'<div class="an"><span><b>'+esc(l.ad)+'</b><small>'+l.adlar.length+' oyuncu · '+(l.f.length?l.f.filter(y=>y.win).length+' / '+l.f.length+' maç':l.adlar.length>=8?'Kontenjan doldu':'Katılıma açık')+'</small></span>'+agTus('lig-'+l.kod,'Aç')+'</div>').join('')+
  '<form id="kur-lig-form" class="ag-kutu"><label>Yeni turnuva<input name="ad" required maxlength="36" value="Ötüken Kupası"></label><p class="soluk">2–8 hesapla çift devreli lig. Her rakiple iki maç yapılır ve taraflar değişir.</p><button class="line">Turnuva kur</button></form>';
 const son=x.f.filter(f=>f.win).map(f=>({ad:{G:f.G,T:f.T},win:f.win}));
 const tablo=puanTablosu(son,x.adlar),lider=tablo.filter(t=>t.puan===tablo[0].puan&&t.g===tablo[0].g);
 return '<div class="ag-satir">'+agTus('liste','‹ Turnuvalar')+agTus('yenile','Yenile')+'</div>'+
  baslik(esc(x.ad),'Kurucu · @'+esc(x.kurucu)+' · '+x.adlar.length+' oyuncu')+
  (!x.f.length?'<div class="ag-kutu"><small>Davet kodu</small><strong id="davet-kodu">'+x.kod+'</strong>'+agTus('kopyala','Kodu kopyala')+
   '<p>'+x.adlar.map(n=>'@'+esc(n)).join(' · ')+'</p>'+
   (x.kurucu===uye.id&&x.adlar.length>1?agTus('basla','Katılımı kapat ve ligi başlat','gold'):'<p class="soluk">'+(x.adlar.length>=8?'Kontenjan doldu.':'Davet koduyla katılım açık.')+' Kurucu ligi başlattığında fikstür burada görünecek.</p>')+'</div>'+
   (x.kurucu===uye.id&&x.adlar.length<8?'<section class="lig-dost" id="lig-aday">'+ligArkadaslari(x)+'</section>':''):
   (son.length===x.f.length?'<div class="sampiyon">'+(lider.length===1?'Şampiyon':'Ortak şampiyonlar')+' · '+lider.map(t=>esc(t.ad)).join(', ')+'</div>':'')+
   puan(son,x.adlar)+baslik('Fikstür · '+son.length+' / '+x.f.length,'Soldaki oyuncu Göktürk, sağdaki Tabgaç. Çevrimiçi arkadaşını maça davet edebilir veya masada rakibini bekleyebilirsin.')+
   '<div id="mac-davet-not" role="status">'+esc(macDavetNotu)+'</div>'+
   x.f.map((f,i)=>{
    const benim=f.G===uye.id||f.T===uye.id;
    const y=f.iptal?'Oyuncu ayrıldı · İptal':f.win?(f.win.p?esc(f[f.win.p])+' kazandı':'Berabere'):f.canli?'<em class="yayin-isik">Canlı</em>':f.oda?(benim?'Masa açık':'Hazırlık'):'Bekliyor';
    return '<div class="an fikstur-mac"><span><b>'+(i+1)+'. '+esc(f.G)+' · '+esc(f.T)+'</b><small>'+y+'</small></span>'+
     (f.iptal?'':benim?(f.win?tus('ozet-'+f.id,'Özet'):'<div data-fikstur="'+i+'">'+fiksturIslemleri(x,i)+'</div>'):f.canli?agTus('seyir-'+i,'Canlı izle','line seyir-ac'):'')+'</div>';
   }).join(''));
}
async function calis(fn){
 if(isli)return;
 isli=true;defter.setAttribute('aria-busy','true');bildir('');
 try{await fn()}catch(e){agHatasi(e)}finally{isli=false;defter.removeAttribute('aria-busy')}
}
async function tazele(s=sekme){
 await hesapYenile();girisTuru='';if(defter.open&&!S)sayfa(s);
}
defter.addEventListener('submit',e=>{
 const f=e.target;
 if(!['oturum-form','katilim-form','kur-lig-form'].includes(f.id))return;
 e.preventDefault();e.stopImmediatePropagation();
 calis(async()=>{
  const veri=Object.fromEntries(new FormData(f));
  if(f.id==='oturum-form'){
   await istek(girisTuru,{id:veri.kullanici,parola:veri.parola,kosul:veri.kosul,profil});
   f.reset();return tazele('profil');
  }
  const x=await istek(f.id==='katilim-form'?'katil':'ligKur',veri);
  seciliLig=x.kod;await tazele('lig');
 });
});
defter.addEventListener('click',e=>{
 const b=e.target.closest('[data-ag]'),a=b?.dataset.ag;
 if(!a||isli)return;
 if(a==='giris'||a==='kayit'){girisTuru=a;sayfa('profil');$('oturum-form').elements.kullanici.focus();return}
 if(a==='liste'||a.startsWith('lig-')){
  seciliLig=a==='liste'?'':a.slice(4);sayfa('lig');
  if(seciliLig)defterYenile();
  return;
 }
 calis(async()=>{
  if(a==='cikis'){await hesapIslem;await istek('cikis');bagla({});return sayfa('profil')}
  if(a==='kopyala'){await navigator.clipboard.writeText(seciliLig);b.textContent='Kopyalandı';return}
  if(a==='aktar'){
   for(const m of aktarilacak()){
    const insan=m.insan||(isimAnahtari(m.ad.G)===isimAnahtari(misafir.profil.ad)?'G':'T');
    await istek('aktar',{m:{...m,insan}});
   }
   return tazele('maclar');
  }
  if(a==='basla')await istek('basla',{kod:seciliLig});
  if(a.startsWith('seyir-'))return seyirAc(seciliLig,Number(a.slice(6)));
  if(a.startsWith('oyna-')){
   const {d}=await istek('oyna',{kod:seciliLig,i:Number(a.slice(5))});
   if(!okD(d)||S)return;
   defter.close();wEnter(d,d.seats.G===tok?'G':'T',false);return;
  }
  await tazele();
 });
});
async function tekrarGetir(m,i=0){
 if(m?.kayit)return filmAc(m,i);
 if(!m||!uye)return;
 await calis(async()=>{
  const {kayit}=await istek('tekrar',{id:m.id});
  if(!kayit||!okS(kayit.ilk))throw Error('Tekrar okunamadı.');
  if(defter.open&&!S)filmAc({...m,kayit},i);
 });
}
async function ligeDon(){
 $('son').close();$('cik').click();sayfa('lig');
 if(uye)await calis(()=>tazele('lig'));
}
haklariBagla($('haklar'),{
 id:()=>uye?.id,
 async silindi(id){
  if(uye?.id===id){
   bagla({});girisTuru='';uyari='';
   if(defter.open)sayfa('profil');
  }
  await kuyruk.hazir;
  await Promise.all(bekleyen(id).map(k=>kuyruk.degistir(k.id,null)));
 }
});
const hesapHazir=agAcik&&navigator.onLine?hesapYenile().catch(agHatasi):Promise.resolve();
addEventListener('online',()=>{
 if(!agAcik)return;
 if(uye)for(const k of bekleyen(uye.id))sirala(()=>ilet(k));
 else if(!S&&!defter.open)hesapYenile().catch(agHatasi);
});
async function defterYenile(){
 if(!uye||!defter.open||S||document.hidden||isli||seciliMac||!['puan','lig'].includes(sekme)||sekme==='lig'&&!seciliLig)return;
 const once=sekme,kod=seciliLig;
 try{
  const x=await istek('durum');
  if(!defter.open||S||isli||sekme!==once||seciliLig!==kod||seciliMac||uye?.id!==x.id)return;
  if(JSON.stringify([uye.ligler,uye.puan])!==JSON.stringify([x.ligler,x.puan])){
   const top=$('defter-ic').scrollTop;
   bagla(x);sayfa(once);$('defter-ic').scrollTop=top;
  }
 }catch(e){agHatasi(e)}
}
setInterval(defterYenile,10000);
