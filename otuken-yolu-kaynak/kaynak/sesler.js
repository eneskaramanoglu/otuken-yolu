// Tuğun Peşinde ile aynı 6/8 ölçü ve armoni. Ek katmanlar çaların saatini izler.
function masaSesleri(parca){
 let ac,fx,muz,noise,son=-1,ch=0,kritik=false,bitis='',acik=false,konusma=false;
 let seviye=.28,efekt=.48,sonucZamani=0;
 const baslar=[38,36,34,31,33,41],yol=['00102300','00112300','55113340','00112300','33221100','00112300','55113340','33221100','00112300'];
 const hz=n=>440*2**((n-69)/12);
 const gain=(b,h)=>{if(b)b.gain.setTargetAtTime(h,ac.currentTime,.07)};
 function ayar(){
  const oran=document.hidden?0:konusma?.22:1;
  gain(fx,efekt*oran);gain(muz,acik?seviye*oran:0);
 }
 function uyandir(){
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return;
  try{
   if(!ac){
    ac=new Audio();
    fx=ac.createGain();muz=ac.createGain();
    for(const b of [fx,muz]){b.gain.value=0;b.connect(ac.destination)}
    noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);
    const veri=noise.getChannelData(0);
    let seed=682;
    for(let i=0;i<veri.length;i++){seed=(Math.imul(1664525,seed)+1013904223)>>>0;veri[i]=seed/2147483648-1}
    ayar();
   }
   if(ac.state==='suspended')ac.resume().catch(()=>{});
  }catch{}
 }
 function ses(b,tip,f,d,v,gec=0,sonF=f,atak=.008){
  if(!ac||!b||document.hidden)return;
  const bas=ac.currentTime+gec,z=ac.createGain(),t=tip==='gurultu';
  const o=t?ac.createBufferSource():ac.createOscillator();
  if(t){
   const suz=ac.createBiquadFilter();suz.type='bandpass';suz.frequency.value=f;suz.Q.value=.85;
   o.buffer=noise;o.loop=true;o.connect(suz);suz.connect(z);
  }else{
   o.type=tip;o.frequency.value=f;if(f!==sonF)o.frequency.exponentialRampToValueAtTime(sonF,bas+d*.68);
   o.connect(z);
  }
  z.gain.setValueAtTime(.0001,bas);z.gain.linearRampToValueAtTime(v,bas+atak);
  z.gain.exponentialRampToValueAtTime(.0001,bas+d);
  z.connect(b);o.start(bas);o.stop(bas+d+.02);
 }
 function davul(b,v,gec=0){
  ses(b,'sine',135,.47,v,gec,48);ses(b,'gurultu',440,.155,v*.4,gec);
 }
 function tel(n,gec=0,v=.19){
  for(const [k,c] of [[1,1],[2,.29],[3,.15]])ses(muz,'sine',hz(n)*k,1.45/k,v*c,gec);
 }
 function sonuc(){
  if(!ac||!acik||!bitis)return;
  const melodi=bitis==='zafer'?[50,57,62,65,69,74]:bitis==='yenilgi'?[62,60,57,53,50]:[57,60,62,57];
  melodi.forEach((n,i)=>tel(n,.12+i*(bitis==='zafer'?.21:.39),.28));
  if(bitis==='zafer'){davul(muz,.4);davul(muz,.46,1.15);tel(62,1.17)}
  ses(muz,'gurultu',460,2.8,.085,0,460,.55);
 }
 function ritim(){
  if(!ac||!acik||document.hidden||parca.paused||bitis)return;
  const adim=parca.currentTime*18/5,i=Math.floor(adim+.22);
  if(i===son)return;
  son=i;
  const gec=Math.max(0,(i-adim)*5/18/parca.playbackRate),bar=Math.floor(i/6)%72;
  const nota=baslar[+yol[Math.floor(bar/8)][bar%8]];
  if(!ch){
   if(i%12===0){tel(nota+24,gec,.12);ses(muz,'gurultu',370,3.2,.033,gec,370,.68)}
   return;
  }
  if(ch>1&&i%6===0)ses(muz,'triangle',hz(nota+12),1.73,ch===3?.132:.092,gec,hz(nota+12)*1.002,.23);
  if(i%6===0||ch>1&&i%6===3||kritik&&i%3===2)davul(muz,(.065*ch+(kritik?.085:0))*(i%6===0?1:.62),gec);
  if(ch===3&&i%3===1)ses(muz,'gurultu',1530,.16,.063,gec);
 }
 function oyun(e){
  if(!efekt||!ac)return;
  const kisa=sunum.hizli||matchMedia('(prefers-reduced-motion:reduce)').matches;
  const darbe=kisa?.09:.59;
  if(e.sec||e.ac)ses(fx,'gurultu',e.ac?2650:1940,.15,.13,e.ac?.17:0);
  if(e.kart){ses(fx,'gurultu',760,.23,.28);ses(fx,'sine',200,.14,.11,0,82)}
  if(e.para)for(let i=0;i<2;i++){
   ses(fx,'sine',i?1620:1280,.38,.062,.09+i*.083);ses(fx,'sine',i?2460:2040,.21,.035,.09+i*.083);
  }
  if(e.at||e.savas)for(const t of [0,.093,.228,.32]){
   ses(fx,'triangle',215,.102,.145,t,85);ses(fx,'gurultu',750,.086,.17,t);
  }
  if(e.savas){
   ses(fx,'gurultu',2810,.31,.32,darbe);
   for(const [i,f] of [673,1189,1733,3160,3800].entries())ses(fx,'sine',f,.69,.103/(1+i*.4),darbe+i*.008);
   davul(fx,.27,darbe);
  }
  if(e.kale||e.yik){
   ses(fx,'gurultu',e.yik?325:578,.68,.43,.08);
   for(const t of [.1,.21,.3])ses(fx,'triangle',188,.23,.19,t,e.yik?45:99);
  }
  if(e.boy){davul(fx,.42);davul(fx,.24,.21)}
  if(e.sira&&!e.savas&&!bitis)ses(fx,'sine',587,.38,.053,.3);
 }
 let tempo=1;
 function guncelle(d){
  const degisti=bitis!==d.bitis;
  ch=d.ch;kritik=!!d.kritik;bitis=d.bitis||'';
  tempo=bitis?1:!ch?.94:1+.018*(ch-1)+(kritik?.069:0);
  if(degisti){
   clearTimeout(sonucZamani);
   if(bitis)sonucZamani=setTimeout(sonuc,d.olay.savas&&!sunum.hizli?1000:70);
  }
  oyun(d.olay);
 }
 function saat(){
  const fark=tempo-parca.playbackRate;
  if(Math.abs(fark)>.0001)parca.playbackRate+=Math.sign(fark)*Math.min(.004,Math.abs(fark));
  ritim();
 }
 let dongu;
 parca.addEventListener('playing',()=>{clearInterval(dongu);dongu=setInterval(saat,55)});
 parca.addEventListener('pause',()=>clearInterval(dongu));
 document.addEventListener('click',uyandir,{capture:true});
 document.addEventListener('keydown',uyandir,{capture:true});
 document.addEventListener('visibilitychange',ayar);
 return {guncelle,efekt(v){efekt=v;ayar()},duzey(on,s,k){acik=on;seviye=s;konusma=k;ayar()}};
}
