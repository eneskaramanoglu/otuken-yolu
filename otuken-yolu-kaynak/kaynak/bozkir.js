// Dağlar ve akarsular kabartma yüzeyinde kalır. Hareket için doku yeniden yüklenmez.
function canliBozkir({T,M,gM,reg,terrain,height,cv,tex,calm}){
 const zaman={value:0},arazi=terrain.material;
 arazi.onBeforeCompile=shader=>{
  shader.uniforms.vakit=zaman;
  shader.fragmentShader='uniform float vakit;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec2 uvB=vMapUv;
   vec3 cB=diffuseColor.rgb;
   float akarsu=smoothstep(.05,.28,min(cB.b,cB.g)-cB.r);
   float dalga=sin(uvB.y*460.+uvB.x*85.+vakit*3.5+3.*sin(uvB.x*87.-vakit));
   diffuseColor.rgb+=akarsu*vec3(.24,.28,.31)*pow(max(0.,dalga),6.);
   float bulut=sin(uvB.x*13.-vakit*.21+sin(uvB.y*11.+vakit*.13))*cos(uvB.y*10.+sin(uvB.x*17.)-vakit*.12);
   diffuseColor.rgb*=1.-.16*smoothstep(.1,.92,bulut);
   float kenar=smoothstep(.408,.49,max(abs(uvB.x-.5),abs(uvB.y-.5)));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.89,.97),kenar*(.075+.065*bulut));
  `);
 };
 const ova=new M.B,agac=new M.B,ot=new M.B;
 const kur=(b,x,z,s,ry=0)=>ova.use(b,x,height(x,z)-.015,z,{s,ry});
 kur(M.yurt(),-5.42,-.54,.36);kur(M.yurt('#f5d59c','#a33625'),-5.88,-.74,.255);
 kur(M.fire(),-5.12,-.31,.27);
 kur(M.LMK.ERG(),-1.84,-3.26,.32);kur(M.anvil(),-1.53,-2.9,.4);
 kur(M.tower(),5.57,-2.33,.51);
 kur(M.LMK.BBK(),-5.48,.84,.39,-.25);
 kur(M.stele(),-.54,-.21,.31);kur(M.balbal(),-.8,-.19,.36);
 kur(M.yurt('#fff0c9','#077888'),-.21,-.65,.29);
 for(let j=0;j<3;j++)kur(M.camel(),-4.89+j*.64,2.57+j*.23,.215,-.25);
 kur(M.LMK.CAN(),5.19,2.59,.47,-.21);
 const rng=M.rnd(122);
 for(const [x,z] of [[5.28,-1.88],[5.73,-1.78],[5.68,-1.24],[5.16,-1.35],[5.38,-.86],[2.72,-2.98],[2.34,-2.73],[-5.85,-.1]]){
  agac.use(M.pine(),x,height(x,z)-.03,z,{s:.27+.22*rng()});
 }
 for(const [x,z] of [[-5.47,-.83],[-2.18,-.92],[2.85,-.59],[-1.53,.62],[4.22,.89]]){
  for(let i=0;i<25;i++){
   const a=x+(rng()-.5)*.85,b=z+(rng()-.5)*.35;
   ot.add(M.cone(.037,.15+rng()*.18,4),i%2?'#d6ad42':'#779133',a,height(a,b)+.056,b,{rz:rng()-.5});
  }
 }
 const koy=M.toObj(ova),orman=M.toObj(agac),cayir=M.toObj(ot);
 gM.add(koy,orman,cayir);
 for(const g of [koy,orman,cayir])g.traverse(m=>m.raycast=()=>{});
 const [c,ctx]=cv(64,64),grad=ctx.createRadialGradient(32,32,1,32,32,31);
 grad.addColorStop(0,'#fffbee');grad.addColorStop(1,'#fffbee00');ctx.fillStyle=grad;ctx.fillRect(0,0,64,64);
 const sis=tex(c),duman=[];
 for(const [x,z,h] of [[-5.12,-.31,.21],[-1.89,-3.19,.54],[5.19,2.54,.69]]){
  for(let i=0;i<4;i++){
   const m=new T.Sprite(new T.SpriteMaterial({map:sis,depthWrite:false,toneMapped:false}));
   m.raycast=()=>{};gM.add(m);duman.push({m,x,y:height(x,z)+h,z,f:i/4});
  }
 }
 // Kırmızı ve turkuaz yarım halkalar kaleler dahil gerçekten mevcut tarafları gösterir.
 const halka=[Math.PI,Math.PI*2].map(a=>new T.RingGeometry(.845,.935,48,1,0,a).rotateX(-Math.PI/2));
 const boya={G:'#00cecf',T:'#f33140'},kumas=new T.PlaneGeometry(.57,.37,9,2).translate(.285,-.185,0);
 const dugum=kumas.attributes.position;
 const bayrak={},renk={};
 for(const p of 'GT'){
  renk[p]=new T.MeshBasicMaterial({color:boya[p],toneMapped:false});
  const [tuval,x]=cv(160,104);
  x.fillStyle='#ffdb80';x.fillRect(0,0,160,104);
  x.fillStyle=p==='G'?'#008599':'#bb0f28';x.fillRect(4,6,150,92);x.fillStyle='#fff0b2';
  const isaret=p==='G'?[[38,83],[52,20],[72,41],[93,19],[95,44],[132,55],[92,68],[85,85]]:[[42,24],[118,24],[118,34],[85,34],[85,48],[110,48],[110,58],[85,58],[85,73],[120,73],[120,83],[40,83],[40,73],[75,73],[75,58],[50,58],[50,48],[75,48],[75,34],[42,34]];
  x.beginPath();for(const a of isaret)x.lineTo(...a);x.closePath();x.fill();
  bayrak[p]=new T.MeshBasicMaterial({map:tex(tuval),side:T.DoubleSide,toneMapped:false});
 }
 const direk=M.toObj(new M.B().add(M.cyl(.022,.035,1.29,8),'#603216',0,.646,0).add(M.cone(.062,.17,6),'#ffd46a',0,1.36,0));
 for(const q of Object.values(reg)){
  q.sancak={};q.sinir={};
  for(const p of 'GT'){
   const m=new T.Mesh(halka[1],renk[p]);m.position.set(q.x,q.y+.012,q.z);m.raycast=()=>{};
   const a=direk.clone(),f=new T.Mesh(kumas,bayrak[p]);f.position.y=1.27;f.rotation.x=-.49;a.add(f);
   a.position.set(q.x+(p==='G'?-.84:.59),q.y,q.z-.47);a.traverse(m=>m.raycast=()=>{});
   q.sancak[p]=a;q.sinir[p]=m;gM.add(a,m);
  }
 }
 function guncelle(q,durum){
  const iki=durum==='GT';
  for(const p of 'GT'){
   const m=q.sinir[p];m.geometry=halka[iki?0:1];m.rotation.y=iki?(p==='G'?Math.PI/2:-Math.PI/2):0;
   m.visible=q.sancak[p].visible=durum.includes(p);
  }
 }
 function kare(t){
  zaman.value=t;
  // Kökleri aynı noktada tutarak tepeleri rüzgâr yönünde eğ.
  for(const [g,d] of [[orman,.034],[cayir,.25]]){
   g.matrixAutoUpdate=false;const egim=d*Math.sin(2.6*t);g.matrix.makeShear(0,0,egim,0,0,0).setPosition(-.44*egim,0,0);g.matrixWorldNeedsUpdate=true;
  }
  for(const {m,x,y,z,f} of duman){
   const u=(t*.32+f)%1;m.position.set(x+u*u*.48+.042*Math.sin(7*u+t),y+.91*u,z);
   m.scale.setScalar(.22+.54*u);m.material.opacity=.53*Math.sin(Math.PI*u);
  }
  for(let i=0;i<dugum.count;i++){
   const x=dugum.getX(i);
   dugum.setZ(i,x*.18*Math.sin(x*15+dugum.getY(i)*2-t*4));
  }
  dugum.needsUpdate=true;
 }
 kare(.4);return {guncelle,kare:calm?()=>{}:kare};
}
