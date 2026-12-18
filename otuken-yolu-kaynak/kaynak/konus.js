// Her iki oyuncu da katılınca ses WebRTC ile doğrudan iki tarayıcı arasında akar.
function sesliSohbet(api){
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
 let kod=null,taraf=null,rakipBekle=false,oturum=null,tutus=null,bildirim=0;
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
 function goster(){
  const s=oturum,hazir=s?.hazir;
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
   (!s?' İkiniz de sohbete katılın. Doğrudan bağlantıda diğer oyuncu IP adresini görebilir.':
    !hazir?' Diğer oyuncunun katılması bekleniyor.':'');
  document.getElementById('ezgi').dispatchEvent(new CustomEvent('konusma',{detail:!!(s?.duy||tutus?.iz)}));
 }
 function ilet(m){
  const kanal=oturum?.kanal;
  if(kanal?.readyState==='open')try{kanal.send(m)}catch{/* Bağlantı kapanırken mikrofon yine de durur. */}
 }
 function birak(){
  if(!tutus)return;
  const t=tutus;tutus=null;
  if(t.iz){
   t.iz.enabled=false;t.iz.stop();
   t.gonder.replaceTrack(null).catch(()=>{});
   ilet('sus');
  }
  goster();
 }
 function kapat(neden=''){
  birak();
  const s=oturum;
  if(s){
   ilet('ayril');oturum=null;
   clearTimeout(s.zaman);clearTimeout(s.kopma);
   s.pc?.close();
  }
  ses.srcObject=null;menu(false);goster();haber(neden,5500);
 }
 async function dinle(s){
  if(s!==oturum||!ses.srcObject)return;
  try{await ses.play();s.engel=false}
  catch{if(s!==oturum)return;s.engel=true;haber('Sesi açmak için mikrofona dokun.')}
  if(s===oturum)goster();
 }
 async function konus(tus){
  const s=oturum;
  if(!s?.hazir||tutus||s.engel||document.hidden||document.querySelector('dialog[open]'))return;
  const t=tutus={tus,gonder:s.gonder};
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
   await t.gonder.replaceTrack(iz);
   if(t!==tutus)return;
   ilet('konus');goster();
  }catch(e){
   if(s!==oturum||t!==tutus)return;
   birak();
   haber(e.name==='NotAllowedError'?'Mikrofon iznini site ayarlarından aç.':e.name==='NotFoundError'?'Mikrofon bulunamadı.':'Mikrofon açılamadı. Tekrar dene.',5500);
  }
 }
 function kanalKur(s,pc,kanal){
  if(s!==oturum||s.pc!==pc||s.kanal){kanal.close();return}
  s.kanal=kanal;
  const etkin=()=>oturum===s&&s.kanal===kanal;
  kanal.onopen=()=>{
   if(!etkin())return;
   s.hazir=true;clearTimeout(s.zaman);menu(false);goster();
   if(!s.engel)haber('Bağlandı. '+ipucu(),4800);
  };
  kanal.onmessage=e=>{
   if(!etkin())return;
   if(e.data==='ayril')return kapat('Diğer oyuncu sesli sohbetten ayrıldı.');
   s.duy=e.data==='konus';goster();
   if(s.duy&&!s.engel)haber('Diğer oyuncu konuşuyor.',1700);
   else if(!s.engel)haber();
  };
  kanal.onclose=()=>{if(etkin())kapat('Ses bağlantısı kesildi. Tekrar katılabilirsin.')};
 }
 // ICE adaylarını aynı pakete al. Ses akışını başlatmadan iki yönlü ses hattı aç.
 async function baglan(s,karsi){
  const pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.cloudflare.com:3478'}]});
  const onceki=s.pc;s.pc=pc;s.kanal=null;onceki?.close();
  s.es=karsi.id;s.cevap=false;
  const etkin=()=>oturum===s&&s.pc===pc;
  pc.ontrack=e=>{
   if(!etkin()||e.track.kind!=='audio')return;
   ses.srcObject=new MediaStream([e.track]);dinle(s);
  };
  pc.onconnectionstatechange=()=>{
   if(!etkin())return;
   clearTimeout(s.kopma);
   if(pc.connectionState==='failed')kapat('Ses bağlantısı kurulamadı. Farklı bir ağda tekrar dene.');
   if(pc.connectionState==='disconnected'){
    birak();s.duy=false;goster();
    s.kopma=setTimeout(()=>{if(etkin())kapat('Ses bağlantısı kesildi. Tekrar katılabilirsin.')},6000);
   }
  };
  if(taraf==='G'){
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
 // Katılma ve SDP mesajları tek kullanımlık oturumlara bağlı. Bağlanınca sorgulama durur.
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
  oturum.basla=Date.now();
  haber('Diğer oyuncunun sohbete katılması bekleniyor.',4500);
  ara(oturum);
 }
 katil.onclick=()=>{
  if(!kod||oturum||!destek)return;
  const id=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
  oturum={id,hata:0,paket:{id,hedef:'',sdp:''}};
  menu(false);goster();bas.focus();
  if(rakipBekle)haber('Hazırsın. Arkadaşın odaya katılınca bağlantı kurulacak.',4500);
  else baslat();
 };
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
  else if(oturum.engel){haber();dinle(oturum)}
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
 document.addEventListener('visibilitychange',()=>{if(document.hidden)birak()});
 window.addEventListener('pagehide',()=>kapat());
 window.addEventListener('offline',()=>{if(oturum)kapat('Ses bağlantısı kesildi.')});
 return {birak,oda(yeni,p,bekle=false){
  if(yeni===kod&&p===taraf){
   if(rakipBekle===bekle)return;
   rakipBekle=bekle;
   if(bekle)kapat();
   else if(oturum)baslat();
  }else{
   kapat();kod=yeni;taraf=p;rakipBekle=bekle;kutu.hidden=!kod;
  }
  goster();
 }};
}
