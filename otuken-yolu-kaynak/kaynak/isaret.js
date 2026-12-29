// Ücret pulları kartla birlikte hareket eder. Malzemeleri aynı tutar için paylaş.
function masaIsaretleri({T,cv,tex,M,gM,to,calm}){
 const yuvarlak=new T.PlaneGeometry(.72,.72),pullar=new Map(),kenarlar={};
 const renk={bedava:'#57dc89',zincir:'#46f1eb',ucret:'#f7bf42',yetersiz:'#f2614c',aday:'#7cffff',secili:'#fff3ba'};
 for(const [tur,color] of Object.entries(renk))kenarlar[tur]=new T.MeshBasicMaterial({color,toneMapped:false});
 kenarlar.aday.side=kenarlar.secili.side=T.DoubleSide;
 function pul(m){
  const id=m.tur+m.total;
  if(pullar.has(id))return pullar.get(id);
  const [c,x]=cv(144,144);x.translate(72,72);
  const daire=(r,f)=>{x.beginPath();x.arc(0,0,r,0,2*Math.PI);x.fillStyle=f;x.fill()};
  daire(70,'#28180e');daire(64,renk[m.tur]);daire(58,'#472709');
  const g=x.createLinearGradient(0,-56,0,56);
  const ton={bedava:['#218d58','#084028'],zincir:['#078b94','#003941'],ucret:['#fff1a9','#e9a32d'],yetersiz:['#bc382b','#690e18']};
  ton[m.tur].forEach((v,i)=>g.addColorStop(i,v));daire(54,g);
  x.lineWidth=11;x.strokeStyle='#fff';x.lineCap='round';x.lineJoin='round';
  if(m.chain){
   x.rotate(-Math.PI/4);
   for(const a of [-16,16]){x.beginPath();x.roundRect(a-19,-14,38,28,14);x.stroke()}
  }else if(!m.total){
   x.beginPath();x.moveTo(-26,1);x.lineTo(-7,20);x.lineTo(28,-22);x.stroke();
  }else{
   x.fillStyle=m.eksik?'#fff':'#311d08';x.textAlign='center';x.textBaseline='middle';
   x.font='900 '+(m.total>=10?68:90)+'px Arial';x.fillText(String(m.total),0,5);
  }
  const mat=new T.MeshBasicMaterial({map:tex(c),toneMapped:false,alphaTest:.28});
  pullar.set(id,mat);return mat;
 }
 function fiyat(g,m,yapi=false){
  let b=g.userData.pul;
  if(!m){if(b)b.visible=false;return}
  if(!b){
   b=g.userData.pul=new T.Mesh(yuvarlak,pul(m));
   if(yapi){b.rotation.x=-Math.PI/2;b.position.set(-1.69,.16,-.86)}
   else {b.position.set(.61,-.62,.038);b.scale.setScalar(.91)}
   b.raycast=()=>{};g.add(b);
  }
  if(m.chain&&!calm&&(!b.visible||b.material!==pul(m)||!b.userData.ilk)){
   b.scale.setScalar(1.24);to(b,{s:.91},.52,{back:true});b.userData.ilk=true;
  }
  b.material=pul(m);b.visible=true;
 }
 function kart(g,m,yeni,secili,acik){
  fiyat(g,m);
  const h=g.userData.h;
  h.visible=!!(m||yeni||secili);
  if(h.visible){
   h.material=kenarlar[secili?'secili':yeni?'aday':m.tur];
   // Kapalı kartın arka yüzünün altında kal.
   h.position.z=acik?-.024:.024;
  }
 }
 const hayalet=new T.MeshBasicMaterial({color:'#acfffb',transparent:true,opacity:.49,depthWrite:false,toneMapped:false});
 function asker(q,p,adet){
  const grup=q.golge;
  if(grup)grup.visible=!!adet;
  if(!adet)return;
  if(!grup){q.golge=new T.Group();gM.add(q.golge)}
  const g=q.golge;
  if(g.userData.taraf!==p){g.clear();g.userData.taraf=p}
  const n=Math.min(3,adet);
  while(g.children.length<n){
   const m=M.get('U'+p,()=>M.suvari(p));
   m.traverse(o=>{if(o.isMesh){o.material=hayalet;o.castShadow=false;o.raycast=()=>{}}});
   m.rotation.y=p==='G'?-.7:Math.PI+.7;g.add(m);
  }
  g.children.forEach((m,i)=>{
   m.visible=i<n;
   m.scale.setScalar(n>2?.2:.24);
   m.position.set(q.x+(i-(n-1)/2)*.49,q.y+.12,q.z+.56);
  });
 }
 return {fiyat,kart,asker};
}
