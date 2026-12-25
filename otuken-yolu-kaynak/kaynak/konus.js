// Normal odada iki oyuncu, turnuvada her katılımcı çifti doğrudan WebRTC ile bağlanır.
function sesliSohbet(api,hesapApi){
 const el=id=>document.getElementById('konus'+id);
 const kutu=document.getElementById('telsiz'),bas=el(''),ayar=el('-ayar'),panel=el('-panel');
 const bilgi=el('-bilgi'),durum=el('-durum'),katil=el('-katil'),ayril=el('-ayril'),ses=el('-ses');
 const destek=!!(window.isSecureContext&&window.RTCPeerConnection&&navigator.mediaDevices?.getUserMedia);
 const modlar=document.querySelectorAll('[data-konus-mod]');
 let tek=false;
 try{tek=localStorage.getItem('otuken-mikrofon-modu')==='tek'}catch{}
 const ipucu=()=>tek?'Mikrofona dokun veya V tuşuna bas. Mikrofon açık kalır. Tekrar basınca kapanır.':'Mikrofonu veya V tuşunu basılı tut. Bıraktığında mikrofon kapanır.';
 function modGoster(){
  for(const b of modlar)b.setAttribute('aria-pressed',String((b.dataset.konusMod==='tek')===tek));
  el('-ipucu').textContent=ipucu();
  kutu.dataset.mod=tek?'tek':'bas';
 }
 modGoster();
 for(const b of modlar)b.onclick=()=>{
  const yeni=b.dataset.konusMod==='tek';
  if(yeni===tek)return;
  birak();tek=yeni;
  try{localStorage.setItem('otuken-mikrofon-modu',tek?'tek':'bas')}catch{}
  modGoster();haber();goster();
 };
 let mac=null,kod=null,taraf=null,rakipBekle=false,oturum=null,tutus=null,bildirim=0;
 function haber(metin='',ms=0){
  clearTimeout(bildirim);durum.textContent=metin;
  if(ms)bildirim=setTimeout(()=>haber(),ms);
 }
 function menu(ac){
  panel.hidden=!ac;
  ayar.setAttribute('aria-expanded',String(ac));
  bas.setAttribute('aria-expanded',String(ac));
  if(ac)haber();
 }
 const hatlar=s=>s?.esler?[...s.esler.values()]:s?[s]:[];
 const gecerli=s=>s===oturum||!!(s.ana&&s.ana===oturum&&s.ana.esler.get(s.ad)===s&&!s.kapali);
 function sesDuzeyi(e){
  if(e.ses){e.ses.volume=ses.volume;e.ses.muted=ses.muted}
 }
 ses.addEventListener('volumechange',()=>hatlar(oturum).forEach(sesDuzeyi));
 function goster(){
  const s=oturum,liste=el('-liste');
  liste.hidden=!s?.esler;
  liste.replaceChildren();
  ayar.removeAttribute('data-kisi');ayar.setAttribute('aria-label','Sesli sohbet ayarları');
  if(s?.esler){
   const hepsi=hatlar(s),bagli=hepsi.filter(e=>e.hazir);
   s.hazir=bagli.length>0;s.duy=bagli.some(e=>e.duy);s.engel=bagli.some(e=>e.engel);
   ayar.dataset.kisi=String(bagli.length+1);
   ayar.setAttribute('aria-label','Sesli sohbet ayarları · '+ayar.dataset.kisi+' kişi');
   const satir=(ad,rol,konusuyor)=>{
    const div=document.createElement('div'),etiket=document.createElement('small');
    div.textContent='@'+ad;etiket.textContent=rol;
    if(konusuyor){div.className='konusuyor';etiket.textContent='● '+rol;div.setAttribute('aria-label',ad+' konuşuyor, '+rol)}
    div.append(etiket);liste.append(div);
   };
   satir(mac.ben,taraf?'Sen · Oyuncu':'Sen · İzleyici',tutus?.iz);
   for(const e of hepsi)satir(e.ad,e.kapali?'Bağlı değil':!e.hazir?'Bağlanıyor…':e.izleyici?'İzleyici':'Oyuncu',e.duy);
  }
  const hazir=s?.hazir;
  const metin=!s?(tek?'Mikrofon':'Bas konuş'):!hazir?'Bekliyor':tutus?.iz?'Mik. açık':
   tutus?'Açılıyor':s.engel?'Sesi aç':tek?'Sessiz':s.duy?'Dinle':'Bas konuş';
  kutu.dataset.hal=!s?'kapali':!hazir?'bekle':tutus?.iz?'konus':s.duy?'dinle':'hazir';
  bas.querySelector('span').textContent=metin;
  bas.title=!s?metin+' · Sesli sohbete katıl':hazir&&!s.engel?
   (tek?(tutus?'Mikrofonu kapat':'Mikrofonu aç')+' · V':metin+' · Basılı tut veya V tuşunu kullan'):metin;
  bas.setAttribute('aria-label',bas.title);
  bas.setAttribute('aria-pressed',String(!!tutus?.iz));
  ayar.hidden=!s;katil.hidden=!!s||!destek;ayril.hidden=!s;
  bilgi.textContent=!destek?'Sesli sohbet için güncel bir tarayıcıda HTTPS bağlantısı gerekiyor.':ipucu()+
   (mac?(!s?' Bu maçı canlı izleyenler ve oyuncular aynı sohbete katılabilir. Katılımcılar IP adresini görebilir.':!hazir?' Bir katılımcı bekleniyor.':''):
    !s?' İkiniz de sohbete katılın. Doğrudan bağlantıda diğer oyuncu IP adresini görebilir.':
    !hazir?' Diğer oyuncunun katılması bekleniyor.':'');
  document.getElementById('ezgi').dispatchEvent(new CustomEvent('konusma',{detail:!!(s?.duy||tutus?.iz)}));
 }
 function ilet(m){
  for(const {kanal} of hatlar(oturum)){
   if(kanal?.readyState==='open')try{kanal.send(m)}catch{/* Kapanan hat diğerlerini etkilemez. */}
  }
 }
 function birak(){
  if(!tutus)return;
  const t=tutus;tutus=null;
  if(t.iz){
   t.iz.enabled=false;t.iz.stop();
   for(const e of hatlar(oturum))e.gonder?.replaceTrack(null).catch(()=>{});
   ilet('sus');
  }
  goster();
 }
 let tekrar=false,tekrarSaat=0;
 function sesDon(){
  clearTimeout(tekrarSaat);
  if(tekrar&&kod&&!oturum&&navigator.onLine&&!document.hidden)
   tekrarSaat=setTimeout(()=>katilma(true),650);
 }
 function kesinti(){
  if(!oturum)return;
  kapat('Ses bağlantısı bekleniyor. Mikrofon kapalı.',true);
  sesDon();
 }
 function kapat(neden='',bekle=false){
  clearTimeout(tekrarSaat);tekrar=bekle;
  birak();
  const s=oturum;
  if(s){
   if(!bekle)ilet('ayril');oturum=null;
   clearTimeout(s.zaman);
   if(s.esler){
    fetch('/api/oda',{method:'POST',keepalive:true,headers:{'content-type':'application/json','x-otuken':'1'},
     body:JSON.stringify({is:'hesap',a:'ligSes',sahip:mac.ben,kod:mac.kod,i:mac.i,no:s.id,ayril:true})}).catch(()=>{});
   }
   for(const e of hatlar(s))hatKapat(e);
  }
  ses.srcObject=null;menu(false);goster();haber(neden,5500);
 }
 function hatKapat(e){
  e.kapali=true;e.hazir=e.duy=e.engel=false;
  clearTimeout(e.kopma);e.pc?.close();
  if(e.ses)e.ses.srcObject=null;
 }
 function hatAyrildi(e,mesaj){
  if(!gecerli(e))return;
  if(!e.ana)return e.hazir?kesinti():kapat(mesaj);
  hatKapat(e);goster();
  if(!oturum.hazir)birak();
  haber('@'+e.ad+' sohbetten ayrıldı.',3000);
 }
 async function dinle(s){
  const cikis=s.ses||ses;
  if(!gecerli(s)||!cikis.srcObject)return;
  cikis.muted=document.hidden;
  try{await cikis.play();s.engel=false}
  catch{if(!gecerli(s))return;s.engel=true;haber('Sesi açmak için mikrofona dokun.')}
  if(gecerli(s))goster();
 }
 async function konus(tus){
  const s=oturum;
  if(!s?.hazir||tutus||s.engel||document.hidden||document.querySelector('dialog[open]'))return;
  const t=tutus={tus};
  menu(false);haber();goster();
  try{
   const akis=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false});
   const iz=akis.getAudioTracks()[0];
   // İzin beklenirken parmak kalkmış, sekme değişmiş veya oda kapanmış olabilir.
   if(t!==tutus||s!==oturum||document.hidden){
    akis.getTracks().forEach(a=>a.stop());
    if(s===oturum&&!tutus&&!document.hidden&&!tek)haber('Konuşmak için yeniden basılı tut.',3000);
    return;
   }
   t.iz=iz;
   iz.onended=()=>{if(t===tutus){birak();haber('Mikrofon bağlantısı kesildi.',4000)}};
   await Promise.all(hatlar(s).filter(e=>e.hazir).map(e=>e.gonder.replaceTrack(iz)));
   if(t!==tutus)return;
   ilet('konus');goster();
  }catch(e){
   if(s!==oturum||t!==tutus)return;
   birak();
   haber(e.name==='NotAllowedError'?'Mikrofon iznini site ayarlarından aç.':e.name==='NotFoundError'?'Mikrofon bulunamadı.':'Mikrofon açılamadı. Tekrar dene.',5500);
  }
 }
 function kanalKur(s,pc,kanal){
  if(!gecerli(s)||s.pc!==pc||s.kanal){kanal.close();return}
  s.kanal=kanal;
  const etkin=()=>gecerli(s)&&s.kanal===kanal;
  kanal.onopen=()=>{
   if(!etkin())return;
   s.hazir=true;clearTimeout(s.zaman);
   if(!s.ana||!s.ana.hazir)menu(false);
   if(s.ana&&tutus?.iz){
    const t=tutus;
    s.gonder.replaceTrack(t.iz).then(()=>{if(etkin()&&t===tutus&&kanal.readyState==='open')kanal.send('konus')})
     .catch(()=>hatAyrildi(s));
   }
   goster();
   if(!s.engel)haber(s.ana?'@'+s.ad+(s.izleyici?' (izleyici)':'')+' sohbete katıldı.':'Bağlandı. '+ipucu(),4800);
  };
  kanal.onmessage=e=>{
   if(!etkin())return;
   if(e.data==='ayril')return s.ana?hatAyrildi(s):kapat('Diğer oyuncu sesli sohbetten ayrıldı.');
   s.duy=e.data==='konus';goster();
   if(s.duy&&!s.engel)haber((s.ana?'@'+s.ad:'Diğer oyuncu')+' konuşuyor.',1700);
   else if(!s.engel)haber();
  };
  kanal.onclose=()=>{if(etkin())hatAyrildi(s,'Ses bağlantısı kesildi. Tekrar katılabilirsin.')};
 }
 // ICE adaylarını aynı pakete al. Ses akışını başlatmadan iki yönlü ses hattı aç.
 async function baglan(s,karsi){
  const pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.cloudflare.com:3478'}]});
  const onceki=s.pc;s.pc=pc;s.kanal=null;onceki?.close();
  s.es=karsi.id;s.cevap=false;
  const etkin=()=>gecerli(s)&&s.pc===pc;
  pc.ontrack=e=>{
   if(!etkin()||e.track.kind!=='audio')return;
   (s.ses||ses).srcObject=new MediaStream([e.track]);dinle(s);
  };
  pc.onconnectionstatechange=()=>{
   if(!etkin())return;
   clearTimeout(s.kopma);
   if(pc.connectionState==='failed')hatAyrildi(s,'Ses bağlantısı kurulamadı. Farklı bir ağda tekrar dene.');
   if(pc.connectionState==='disconnected'){
    if(!s.ana)birak();s.duy=false;goster();
    s.kopma=setTimeout(()=>{if(etkin())hatAyrildi(s,'Ses bağlantısı kesildi. Tekrar katılabilirsin.')},6000);
   }
  };
  if(s.ana?s.teklif:taraf==='G'){
   s.gonder=pc.addTransceiver('audio',{direction:'sendrecv'}).sender;
   kanalKur(s,pc,pc.createDataChannel('konus'));
   await pc.setLocalDescription(await pc.createOffer());
  }else{
   pc.ondatachannel=e=>kanalKur(s,pc,e.channel);
   await pc.setRemoteDescription({type:'offer',sdp:karsi.sdp});
   const hat=pc.getTransceivers().find(t=>t.receiver.track.kind==='audio');
   hat.direction='sendrecv';s.gonder=hat.sender;
   await pc.setLocalDescription(await pc.createAnswer());
  }
  if(pc.iceGatheringState!=='complete')await new Promise(ok=>{
   const zaman=setTimeout(ok,3000);
   pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete'){clearTimeout(zaman);ok()}};
  });
  if(etkin())s.paket={id:s.id,hedef:karsi.id,sdp:pc.localDescription.sdp};
 }
 // Sabit ad sırası, iki tarayıcının aynı anda teklif göndermesini önler.
 async function grupHatti(s,k){
  let e=s.esler.get(k.ad);
  if(!e){
   e={ana:s,id:s.id,ad:k.ad,no:k.no,izleyici:k.izleyici,teklif:mac.ben<k.ad,ses:new Audio()};
   sesDuzeyi(e);s.esler.set(e.ad,e);
  }
  if(e.kapali||e.hazir)return;
  try{
   if(!e.pc&&(e.teklif||k.sdp))await baglan(e,{id:k.no,sdp:k.sdp});
   else if(e.teklif&&k.sdp&&!e.cevap){
    await e.pc.setRemoteDescription({type:'answer',sdp:k.sdp});e.cevap=true;
   }
  }catch{if(gecerli(e))hatAyrildi(e)}
 }
 async function grupAra(s){
  if(oturum!==s)return;
  try{
   const giden=hatlar(s).filter(e=>e.paket&&!e.kapali);
   const paketler=giden.map(e=>({ad:e.ad,hedef:e.no,sdp:e.paket.sdp}));
   const r=await hesapApi('ligSes',{kod:mac.kod,i:mac.i,no:s.id,paketler});
   if(oturum!==s)return;
   for(const e of giden)e.paket=null;
   for(const e of hatlar(s)){
    if(r.kisiler.some(x=>x.ad===e.ad&&x.no===e.no))continue;
    s.esler.delete(e.ad);hatKapat(e);
   }
   goster();
   if(!s.hazir)birak();
   await Promise.all(r.kisiler.map(x=>grupHatti(s,x)));
   if(oturum!==s)return;
   s.hata=0;goster();
  }catch(e){
   if(s!==oturum)return;
   if([400,401,403,409].includes(e.durum))return kapat(e.message);
   if(++s.hata>=3)return kapat('Ses bağlantısı kesildi. Tekrar katılabilirsin.');
  }
  const esler=hatlar(s);
  s.zaman=setTimeout(()=>grupAra(s),esler.some(e=>e.paket&&!e.kapali)?200:esler.some(e=>!e.hazir&&!e.kapali)?1000:2800);
 }
 // Katılma ve SDP mesajları tek kullanımlık oturumlara bağlı. İki kişilik odada bağlanınca sorgulama durur.
 async function ara(s){
  if(oturum!==s||s.hazir)return;
  if(Date.now()-s.basla>75000)return kapat('Sesli sohbet zaman aşımına uğradı. Tekrar katılabilirsin.');
  try{
   const r=await api({is:'ses',kod,taraf,paket:s.paket});
   if(oturum!==s||s.hazir)return;
   if(!r||r.yok||r.dolu||!('karsi' in r))return kapat('Oda bağlantısı hazır değil. Tekrar dene.');
   s.paket=undefined;
   const k=r.karsi;
   if(k&&s.es!==k.id&&(taraf==='G'||(k.hedef===s.id&&k.sdp))){
    haber('Ses bağlantısı kuruluyor…',4500);
    await baglan(s,k);
   }else if(taraf==='G'&&k?.hedef===s.id&&k.sdp&&!s.cevap){
    await s.pc.setRemoteDescription({type:'answer',sdp:k.sdp});s.cevap=true;
   }
   s.hata=0;
  }catch(e){
   if(s!==oturum||s.hazir)return;
   if(++s.hata>3)return kapat('Sesli sohbet bağlanamadı. Tekrar dene.');
  }
  if(s===oturum&&!s.hazir)s.zaman=setTimeout(()=>ara(s),s.paket?250:1250);
 }
 function baslat(){
  if(oturum.esler){
   haber('Maçın sesli sohbetine bağlanılıyor…',4000);
   return grupAra(oturum);
  }
  oturum.basla=Date.now();
  haber('Diğer oyuncunun sohbete katılması bekleniyor.',4500);
  ara(oturum);
 }
 function katilma(otomatik=false){
  if(!kod||oturum||!destek||document.hidden||!navigator.onLine||otomatik&&!tekrar)return;
  tekrar=false;clearTimeout(tekrarSaat);
  const id=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
  oturum=mac?{id,hata:0,esler:new Map()}:{id,hata:0,paket:{id,hedef:'',sdp:''}};
  menu(false);goster();if(!otomatik)bas.focus();
  if(rakipBekle)haber('Hazırsın. Arkadaşın odaya katılınca bağlantı kurulacak.',4500);
  else baslat();
 };
 katil.onclick=()=>katilma();
 ayril.onclick=()=>{kapat();bas.focus()};
 ayar.onclick=()=>menu(panel.hidden);
 // İkinci basış, izin bekleyen bir mikrofon isteğini de iptal eder.
 function acKapa(){
  if(tutus){birak();menu(false);haber()}
  else konus('tek');
 }
 bas.onclick=()=>{
  if(!oturum?.hazir)menu(panel.hidden);
  else if(tek&&tutus)acKapa();
  else if(oturum.engel){haber();hatlar(oturum).filter(e=>e.engel).forEach(dinle)}
  else if(tek)acKapa();
 };
 bas.oncontextmenu=e=>e.preventDefault();
 bas.onpointerdown=e=>{
  if(tek||!oturum?.hazir||oturum.engel||e.button!==0||!e.isPrimary)return;
  bas.setPointerCapture(e.pointerId);konus(e.pointerId);
 };
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])bas.addEventListener(ev,e=>{
  if(e.pointerId===tutus?.tus)birak();
 });
 document.addEventListener('pointerdown',e=>{if(!kutu.contains(e.target))menu(false)});
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){birak();menu(false);return}
  if(e.ctrlKey||e.altKey||e.metaKey||e.target.closest?.('input,textarea,select,[contenteditable]'))return;
  if(!oturum?.hazir||oturum.engel&&!(tek&&tutus))return;
  if(e.code==='KeyV'||(e.target===bas&&['Space','Enter'].includes(e.code))){
   e.preventDefault();
   if(e.repeat)return;
   if(tek)acKapa();else konus(e.code);
  }
 });
 document.addEventListener('keyup',e=>{if(tutus&&e.code===tutus.tus)birak()});
 window.addEventListener('blur',birak);
 function sesAra(){
  birak();
  for(const e of hatlar(oturum))(e.ses||ses).muted=true;
  if(oturum?.esler||oturum&&!oturum.hazir)kesinti();
 }
 function sesGeri(){
  if(document.hidden)return;
  for(const e of hatlar(oturum))(e.ses||ses).muted=false;
  sesDon();
 }
 document.addEventListener('visibilitychange',()=>document.hidden?sesAra():sesGeri());
 window.addEventListener('pagehide',e=>e.persisted?sesAra():kapat());
 window.addEventListener('pageshow',sesGeri);
 window.addEventListener('offline',kesinti);
 window.addEventListener('online',sesDon);
 return {birak,oda(yeni,p,bekle=false,eslesme=null){
  if(yeni===kod&&p===taraf){
   if(rakipBekle===bekle)return;
   rakipBekle=bekle;
   if(bekle)kapat();
   else if(oturum)baslat();
  }else{
   kapat();kod=yeni;taraf=p;mac=eslesme;rakipBekle=bekle;kutu.hidden=!kod;
  }
  goster();
 }};
}
