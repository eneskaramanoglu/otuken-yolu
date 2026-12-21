// İki masa da aynı yol taşlarını kullanır. Tabgaç sayacı kapatılan mesafedir.
function yolKonumlari(s){
 const ulak=GOAL+s.p.G.track,ara=GOAL-s.p.T.track;
 return {ulak,kara:ulak-ara,ara};
}
const ODUL_SIMGE={coin:'i-yarmak',unit:'i-er',again:'i-tekrar',fort:'i-kale'};
// Çok adımlı hamlede varış noktasını değil, ödülün alındığı taşı işaretle.
function odulTasi(s,{p,adim}){return (p==='G'?GOAL:s.p.G.track)+adim}
function makeTrail({T,M,gT,cv,tex,icon,loadImage,wake}){
 const width=26,depth=3.5,top=.42,lane=1.02,nx=n=>(n-14)*.79;
 const b=new M.B,{box,cyl,bar,C}=M;
 for(const [e,h,y,c,me] of [[.15,.13,.075,'#552817',0],[.16,.036,.15,'#f8bd5c',1],
  [.11,.2,.27,'#64311a',0],[.16,.043,.39,'#ffc665',1]])b.add(box(width+e,h,depth+e),c,0,y,0,{me});
 // Dağ sırtları arkada yükselir, atlıların geçiş şeridi düz kalır.
 const peaks=[[-11.5,.95,2.7],[-9,.8,1.8],[-6.6,1,2.3],[-4,.63,2.4],[-1.7,.93,1.85],
  [1,.45,2.4],[4.5,.62,1.8],[6,.51,2],[7.3,1,1.8],[8.8,1.38,1.6],[10.1,1.5,2],[11.38,1.98,2],[12.6,1.46,1.6]];
 function height(x,z){
  if(z>=-.04)return top;
  const v=Math.max(0,(-z-.04)/1.71);
  let h=.17;
  for(const [a,y,r] of peaks)h=Math.max(h,y*Math.max(0,1-Math.abs(x-a)/r));
  return top+v*v*(h+.05*Math.sin(12*x+z*5)+.023*Math.cos(x*23));
 }
 const geo=new T.PlaneGeometry(width,depth,242,38).rotateX(-Math.PI/2),pos=geo.attributes.position;
 for(let i=0;i<pos.count;i++)pos.setY(i,height(pos.getX(i),pos.getZ(i)));
 geo.computeVertexNormals();
 const [sheet,ctx]=cv(2172,724),map=tex(sheet);
 function paint(im){
  ctx.save();
  if(im)ctx.drawImage(im,0,0,sheet.width,sheet.height);
  else{ctx.fillStyle='#d9ae61';ctx.fillRect(0,0,sheet.width,sheet.height)}
  ctx.translate(sheet.width/2,sheet.height/2);ctx.scale(sheet.width/width,sheet.height/depth);
  for(const [w,c] of [[.18,'#47240f'],[.115,'#d19541'],[.055,'#ffeab0']]){
   ctx.fillStyle=c;ctx.fillRect(nx(0),lane-w/2,nx(28)-nx(0),w);
  }
  for(let n=0;n<=28;n++){
   ctx.beginPath();ctx.arc(nx(n),lane,.195,0,7);ctx.fillStyle='#47250f';ctx.fill();
   ctx.lineWidth=.036;ctx.strokeStyle='#ffd482';ctx.stroke();
  }
  for(const [d,c] of [[.052,'#30150d'],[.023,'#ffe38e']]){
   ctx.lineWidth=d;ctx.strokeStyle=c;ctx.strokeRect(-12.94,-1.7,25.88,3.39);
   ctx.beginPath();ctx.moveTo(-12.94,1.58);ctx.lineTo(12.94,1.58);ctx.stroke();
  }
  ctx.restore();map.needsUpdate=true;
 }
 paint();loadImage('yol','yol').then(im=>{paint(im);wake()}).catch(()=>{});
 const land=new T.Mesh(geo,new T.MeshBasicMaterial({map,toneMapped:false}));
 const shadow=new T.Mesh(geo,new T.ShadowMaterial({opacity:.51,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,depthWrite:false}));
 shadow.receiveShadow=true;gT.add(land,shadow);
 // Geçidin önündeki ahşap köprü ve bronz başlıkları
 for(let i=0;i<9;i++)b.add(box(.125,.062,1.69),['#704122','#a96c34','#86512a'][i%3],2.62+.135*i,.456,.71);
 b.add(box(1.23,.015,.152),'#371808',3.16,.492,lane);
 b.add(box(1.23,.012,.066),'#ffd97c',3.16,.504,lane);
 b.add(cyl(.188,.207,.025,24),'#442411',3.16,.519,lane);
 for(const z of[-.1,1.52]){
  b.add(box(1.27,.06,.06),'#42211a',3.16,.6,z);
  for(let i=0;i<5;i++){
   const x=2.56+i*.3;
   b.add(cyl(.045,.053,.245,8),'#5b2716',x,.55,z).add(cyl(.053,.053,.065,8),'#ffcd62',x,.68,z,{me:1});
  }
 }
 b.use(M.gate(),-11.24,.44,-.87);
 for(const [x,z,s] of [[-6.95,-.66,.42],[-5.95,-.54,.46],[-4.88,-.63,.44]])b.use(M.camel(),x,height(x,z)-.02,z,{s});
 for(const [x,z,s] of [[1.52,-.65,.62],[2.03,-.68,.48]])b.use(M.balbal('#966339'),x,height(x,z)-.03,z,{s});
 const rn=M.rnd(16);
 for(const [x,z] of [[4.15,-.75],[4.74,-.64],[5.19,-.93],[7.66,-.66],[8.06,-.91],[8.51,-.62],[10.82,-.49],[11.5,-.64],[12.44,-.72]]){
  b.use(M.pine(),x,height(x,z)-.065,z,{s:.36+rn()*.47,ry:rn()*6});
 }
 b.use(M.yurt(C.kece,C.gokk),6.32,height(6.32,-.62),-.62,{s:.67});
 b.use(M.stele(),9.3,height(9.3,-.62),-.62,{s:.59});
 b.use(M.standard('G'),11.86,.46,-.58,{s:.91});
 gT.add(M.toObj(b));
 // Mine dolgulu ödüller ve yarmak rengi yol taşları
 const ndT={};
 for(const [k,id] of Object.entries(ODUL_SIMGE))for(const p of 'GT'){
  const [c,x]=cv(160,160),g=x.createLinearGradient(0,0,0,160);
  const colors=p==='G'?['#22bdd0','#075467','#032737']:['#ec4936','#951521','#420812'];
  colors.forEach((c,i)=>g.addColorStop(i/2,c));x.fillStyle=g;x.fillRect(0,0,160,160);
  for(const [r,w,color] of [[76,9,'#452010'],[70,7,'#ffd779'],[61,2,'#ffdfa5']]){
   x.beginPath();x.arc(80,80,r,0,7);x.lineWidth=w;x.strokeStyle=color;x.stroke();
  }
  x.shadowColor='#260f09';x.shadowBlur=5;x.shadowOffsetY=4;x.drawImage(icon(id,'#ffffff'),31,31,98,98);
  ndT[k+p]=new T.MeshBasicMaterial({map:tex(c),toneMapped:false});
 }
 const dot=new T.CylinderGeometry(.132,.15,.056,16),rim=new T.CylinderGeometry(.39,.41,.094,36);
 const brass=new T.MeshStandardMaterial({color:'#f4ac3e',metalness:.53,roughness:.35});
 const circle=new T.CircleGeometry(.392,36).rotateX(-Math.PI/2);
 const nd=Array.from({length:29},(_,n)=>{
  const g=new T.Group,a=new T.Mesh(dot,new T.MeshBasicMaterial({toneMapped:false})),bb=new T.Group;
  const t=new T.Mesh(circle,ndT.coinG);t.position.y=.05;
  bb.add(new T.Mesh(rim,brass),t);g.add(a,bb);
  const x=nx(n);g.position.set(x,n===18?.56:.469,lane);gT.add(g);
  return {g,a,bb,t};
 });
 // Ödül verildiğinde taşın simgesini kısa süre üstte tut. Figürlerin yolu değişmez.
 const pul=new T.Group,yuz=new T.Mesh(circle,ndT.coinG);
 yuz.position.y=.054;
 const halka=new T.Mesh(new T.RingGeometry(.41,.46,40).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xffe598,toneMapped:false}));
 pul.add(new T.Mesh(rim,brass),yuz,halka);gT.add(pul);pul.visible=false;
 function odulGoster(n,e){
  pul.visible=!!e;
  if(e){
   pul.position.copy(nd[n].g.position);pul.position.y+=.14;
   yuz.material=ndT[BONUS[e.adim]+e.p];
  }
  wake();
 }
 return {nx,nd,ndT,pul,odulGoster};
}
