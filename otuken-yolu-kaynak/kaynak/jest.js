// Tıklama, basılı tutma ve yakınlaştırma birbirini dışlar.
// Bu katman sadece kamerayı değiştirir, hamle kararlarını arayüze bırakır.
function masaDokunusu(canvas,cam,api,hitAt,hazir,wake){
 const parmaklar=new Map(),dugme=document.getElementById('olcek-sifirla');
 let z=1,x=0,y=0,ilk=null,basili=0,cift=null;
 const sinir=(v,a,b)=>Math.max(a,Math.min(b,v));
 function olcek(n,a,b){
  const {clientWidth:w,clientHeight:h}=canvas;
  z=sinir(n,1,3);x=sinir(a,0,(z-1)*w);y=sinir(b,0,(z-1)*h);
  if(z===1)cam.clearViewOffset();
  else cam.setViewOffset(w*z,h*z,x,y,w,h);
  dugme.hidden=z===1;
  dugme.textContent=z.toFixed(1).replace('.',',')+'× · Sıfırla';
  wake();
 }
 function sifirla(){
  if(z===1)return false;
  olcek(1,0,0);return true;
 }
 dugme.onclick=sifirla;
 // Çoklu dokunuştan hemen sonra WebView sentetik click olayını atlayabilir.
 dugme.onpointerup=e=>{
  if(e.pointerType==='touch'&&document.elementFromPoint(e.clientX,e.clientY)===dugme)sifirla();
 };
 const nokta=e=>{const r=canvas.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}};
 function iki(){
  const [a,b]=parmaklar.values();
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};
 }
 function iptal(){clearTimeout(basili);ilk=null;cift=null;parmaklar.clear()}
 function basla(e){
  if(e.button!==0||!hazir())return;
  const p=nokta(e);
  parmaklar.set(e.pointerId,p);
  canvas.setPointerCapture(e.pointerId);
  clearTimeout(basili);
  if(parmaklar.size>1){
   ilk=null;cift={...iki(),z,ox:x,oy:y};return;
  }
  ilk={...p,ox:x,oy:y,kaydi:false};
  basili=setTimeout(()=>{
   if(!ilk||ilk.kaydi||!hazir())return;
   const h=hitAt(e);
   if(!h)return;
   const incelendi=e.pointerType!=='mouse'&&api.buyut(h.c,h.l);
   if(incelendi||api.isaretle(h.r,h.c))ilk=null;
  },520);
 }
 function tasi(e){
  if(!parmaklar.has(e.pointerId))return;
  const p=nokta(e);parmaklar.set(e.pointerId,p);
  if(cift&&parmaklar.size>=2){
   const a=iki(),n=sinir(cift.z*a.d/cift.d,1,3);
   olcek(n,(cift.ox+cift.x)*n/cift.z-a.x,(cift.oy+cift.y)*n/cift.z-a.y);
   return;
  }
  if(!ilk)return;
  const dx=p.x-ilk.x,dy=p.y-ilk.y;
  if(Math.hypot(dx,dy)>9){ilk.kaydi=true;clearTimeout(basili)}
  if(ilk.kaydi&&z>1)olcek(z,ilk.ox-dx,ilk.oy-dy);
 }
 function birak(e){
  if(!parmaklar.has(e.pointerId))return;
  const p=nokta(e),bas=ilk;
  parmaklar.delete(e.pointerId);clearTimeout(basili);ilk=null;cift=null;
  if(parmaklar.size||!bas||bas.kaydi||!hazir()||Math.hypot(p.x-bas.x,p.y-bas.y)>9)return;
  const h=hitAt(e);
  if(!h)return api.none();
  if(h.c!=null)api.pickCard(h.c);else if(h.l)api.pickLm(h.l);else api.region(h.r);
 }
 canvas.addEventListener('pointerdown',basla);
 canvas.addEventListener('pointermove',tasi);
 canvas.addEventListener('pointerup',birak);
 canvas.addEventListener('pointercancel',iptal);
 canvas.addEventListener('lostpointercapture',e=>{if(parmaklar.has(e.pointerId))iptal()});
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 return {sifirla,iptal};
}
