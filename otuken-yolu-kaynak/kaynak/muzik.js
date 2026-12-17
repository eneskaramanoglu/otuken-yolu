/* Tuğun Peşinde. Oyundan ve oda verisinden bağımsız tek ses kaynağı. */
(()=>{
 const track=document.getElementById('ezgi'),key='otuken-muzik-v1';
 const menu=document.getElementById('menu-muzik'),table=document.getElementById('masa-muzik');
 let level=28,allowed=true,started=false,fade=0,retry=false;
 try{
  const cfg=JSON.parse(localStorage.getItem(key));
  if(cfg&&Number.isInteger(cfg.level)&&cfg.level>=1&&cfg.level<=100){
   level=cfg.level;allowed=cfg.on!==false;
  }
 }catch{}
 const save=()=>{try{localStorage.setItem(key,JSON.stringify({level,on:allowed}))}catch{}};
 const note='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2" aria-hidden="true"><path d="M9 18V6L20 3V15M9 10L20 7"/><ellipse cx="6" cy="18" rx="3" ry="2.5" fill="currentColor"/><ellipse cx="17" cy="15" rx="3" ry="2.5" fill="currentColor"/><path class="sessiz" d="M3 3L21 21" stroke-width="2.5"/></svg>';
 const controls='<button class="dinle" type="button">'+note+'<span>Müzik</span></button><input class="duzey" type="range" min="0" max="100" aria-label="Müzik sesi">';
 menu.innerHTML=controls;
 table.innerHTML='<button class="ses-ac" type="button" aria-label="Müzik ayarları" aria-expanded="false" aria-controls="ses-ayar">'+note+'</button><div id="ses-ayar" hidden>'+controls+'</div>';
 const popup=table.lastElementChild,trigger=table.firstElementChild;
 const show=open=>{popup.hidden=!open;trigger.setAttribute('aria-expanded',String(open))};
 trigger.onclick=()=>show(popup.hidden);
 document.addEventListener('pointerdown',e=>{if(!table.contains(e.target))show(false)});
 table.addEventListener('focusout',e=>{if(e.relatedTarget&&!table.contains(e.relatedTarget))show(false)});
 table.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!popup.hidden){e.stopPropagation();show(false);trigger.focus()}
 });
 const buttons=[menu.querySelector('.dinle'),table.querySelector('.dinle')];
 const sliders=[menu.querySelector('input'),table.querySelector('input')];
 function paint(){
  const on=allowed&&started&&!retry;
  for(const el of [menu,table])el.classList.toggle('caliyor',on);
  for(const btn of buttons){
   const action=on?'Müziği durdur':'Müziği çal';
   btn.setAttribute('aria-label',action);btn.setAttribute('aria-pressed',String(on));
   btn.title=action+' · Tuğun Peşinde';
  }
  trigger.title='Müzik ayarları · '+(on?'%'+level:'Kapalı');
  for(const s of sliders){
   s.value=allowed?level:0;s.setAttribute('aria-valuetext','%'+s.value);
  }
 }
 let konusma=false;
 track.addEventListener('konusma',e=>{
  if(konusma===e.detail)return;
  konusma=e.detail;
  if(allowed&&started&&!retry&&!track.paused)ramp(level/100,180);
 });
 function ramp(to,ms){
  if(konusma)to*=.25;
  cancelAnimationFrame(fade);
  const from=track.volume,begin=performance.now();
  function step(now){
   const t=Math.max(0,Math.min(1,(now-begin)/ms));
   track.volume=from+(to-from)*t;
   if(t<1)fade=requestAnimationFrame(step);
   else if(to===0)track.pause();
  }
  fade=requestAnimationFrame(step);
 }
 function start(){
  if(!allowed||document.hidden)return;
  started=true;retry=false;
  if(track.paused){
   track.volume=0;
   track.play().catch(e=>{
    if(e.name==='AbortError'||document.hidden||!allowed)return;
    retry=true;paint();
   });
  }
  ramp(level/100,550);paint();
 }
 function change(on){
  allowed=on;save();
  if(on)start();
  else{ramp(0,160);paint()}
 }
 for(const btn of buttons)btn.onclick=()=>change(!(allowed&&started&&!retry));
 for(const s of sliders)s.oninput=()=>{
  const v=Number(s.value);
  if(v)level=v;
  if(v&&started&&allowed&&!retry&&!track.paused){ramp(v/100,75);paint();save()}
  else change(v>0);
 };
 // İlk ses doğrudan kullanıcı etkileşiminden doğar.
 document.addEventListener('click',e=>{
  if(e.target.closest('#basla,#devam,#kurG,#kurT,#katilB,[data-oda]')&&(!started||retry))start();
  if(e.target.closest('#cik'))show(false);
 });
 document.getElementById('kod').addEventListener('keydown',e=>{if(e.key==='Enter'&&!started)start()});
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){cancelAnimationFrame(fade);track.pause()}
  else if(started&&allowed)start();
 });
 paint();
})();
