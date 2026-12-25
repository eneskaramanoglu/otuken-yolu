// Geçici süvariler ve kamera yalnızca sunum katmanında. Yeni seçim sahneyi kesebilir.
function savasSahnesi({T,M,gM,reg,cam,motion,calm,wake,gallop}){
 let sahne=null,son=null;
 const ikili=[],merkez=new T.Vector3(),bakis=new T.Vector3();
 function bitir(dogal=false){
  if(!sahne)return;
  const {q}=sahne;
  for(const p of 'GT'){
   for(const m of q.u[p])m.visible=true;
   q.sancak[p].scale.setScalar(1);
  }
  for(const m of ikili)m.visible=false;
  const don=sahne.don;
  sahne=null;wake();
  if(dogal&&don)don();
 }
 function basla(e,don){
  if(calm||sunum.hizli||!e||son===e)return;
  son=e;
  const r=e.savas?.r||e.fetih;
  if(!r)return;
  const q=reg[r],vurus=!!e.savas;
  sahne={q,vurus,don,t:0,carpti:false,indi:false};
  if(vurus){
   if(!ikili.length)for(const p of 'GT'){
    const m=M.runner(M.suvari(p,true),'saldiri'+p);
    m.traverse(o=>o.raycast=()=>{});gM.add(m);ikili.push(m);
   }
   for(const p of 'GT')for(const m of q.u[p])m.visible=false;
  }
  for(const p of 'GT')q.sancak[p].scale.y=.001;
 }
 function ilerle(dt,hedef){
  if(!sahne)return;
  if(sunum.hizli)return bitir();
  const a=sahne,{q,vurus}=a,t=a.t+=dt;
  const sure=vurus?1.7:1.02;
  if(t>=sure)return bitir(true);
  const sinir=x=>Math.max(0,Math.min(1,x));
  const egri=x=>x*x*(3-2*x);
  const u=egri(sinir(t/.64)),geri=egri(sinir((t-.7)/.46));
  merkez.set(q.x,q.y+.55,q.z+.19);
  if(vurus){
   for(let i=0;i<2;i++){
    const at=ikili[i],yon=i?1:-1;
    at.visible=geri<1;
    at.position.set(q.x+yon*(1.6-1.14*u+.49*geri),q.y+.03+Math.abs(Math.sin(t*14))*.048,q.z+.25-yon*.135);
    at.rotation.y=i?Math.PI+.19:-.19;at.rotation.z=.16*Math.sin(geri*Math.PI);
    at.scale.setScalar(.465*(1-geri));gallop(at,t,i*.67,13);
   }
   if(t>.59&&!a.carpti){
    a.carpti=true;motion.sparkle(gM,merkez,.92,'gold');
    motion.sparkle(gM,merkez.clone().setY(q.y),.86,'dust');
    motion.sparkle(gM,merkez,.63,'gold',.14);
   }
  }
  const dik=sinir((t-(vurus?.97:.38))/.36);
  for(const p of 'GT'){
   if(vurus&&dik>0)for(const m of q.u[p])m.visible=true;
   q.sancak[p].scale.y=Math.max(.001,egri(dik));
   if(dik>0&&!a.indi&&q.sancak[p].visible)motion.sparkle(gM,merkez.clone().setY(q.y),.98,p);
  }
  if(dik>0)a.indi=true;
  // Çarpışma sırasında binicileri yandan göster, ardından masa açısına dön.
  gM.localToWorld(merkez);
  const k=(vurus?.53:.13)*egri(sinir(t/.48))*egri(sinir((sure-t)/.55));
  cam.position.lerp(merkez,k);bakis.copy(hedef).lerp(merkez,k);
  if(vurus){
   const uzaklik=cam.position.distanceTo(bakis);
   const aci=Math.asin((cam.position.y-bakis.y)/uzaklik)-k*.59;
   cam.position.set(bakis.x,bakis.y+Math.sin(aci)*uzaklik,bakis.z+Math.cos(aci)*uzaklik);
  }
  cam.lookAt(bakis);cam.updateMatrixWorld();
  wake();
 }
 return {basla,ilerle,bitir,get aktif(){return sahne!==null}};
}
