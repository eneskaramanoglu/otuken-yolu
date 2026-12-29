/* Üç boyutlu kabartma harita. Koordinatlar yalnızca görünümü belirler.
   Sınırlar ve hareket seçenekleri oyun motorundaki ADJ'den gelir. */
function makeSteppe({T,gM,RC,cv,tex,icon,loadImage,wake}){
 const w=12.6,d=8.5,base=.42;
 const XY={YED:[-3.63,-2.05],ALT:[-.24,-2.31],KOG:[4.14,-2.24],
  BES:[-3.54,.46],ORK:[1.17,.17],KAN:[-1.68,2.82],TAB:[2.95,2.44]};
 const clamp=x=>Math.max(0,Math.min(1,x));
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 // Zirvelerin kabartması resimdeki sırtları izler. Oyun taşlarının altında eğim yoktur.
 const crests=[[.09,.045,.33,.083,.12],[.164,.078,.29,.066,.12],[.285,.044,.62,.099,.15],
  [.382,.09,.32,.075,.09],[.548,.031,.38,.059,.1],[.668,.053,.56,.105,.1],
  [.764,.082,.39,.083,.12],[.93,.043,.37,.104,.13],[.953,.378,.22,.068,.078],
  [.77,.519,.15,.085,.055],[.893,.61,.16,.074,.053],[.13,.702,.21,.062,.061],
  [.045,.85,.23,.083,.069],[.315,.914,.14,.052,.062],[.903,.762,.15,.078,.09]];
 function height(x,z){
  const u=x/w+.5,v=z/d+.5;
  let relief=0;
  for(const [a,b,h,s,t] of crests){
   const r=Math.hypot((u-a)/s,(v-b)/t);
   if(r<1.45)relief+=h*Math.pow(1-r/1.45,1.65);
  }
  const dist=Math.min(...REG.map(k=>Math.hypot(x-XY[k][0],z-XY[k][1])));
  const ridge=Math.sin(13*x+4*z)*Math.sin(7*z)+.5*Math.sin(x*23-z*9);
  return base+smooth((dist-1.02)/.41)*smooth(Math.min(w/2-Math.abs(x),d/2-Math.abs(z))/.22)*
   (relief*(1+ridge*.13)+.014*(1+Math.sin(3*z+x)*Math.cos(x*4)));
 }
 function add(geo,material,x,y,z){
  const m=new T.Mesh(geo,material);m.position.set(x,y,z);gM.add(m);return m;
 }
 const brass=new T.MeshStandardMaterial({color:0xe1a13d,metalness:.56,roughness:.38});
 const wood=new T.MeshStandardMaterial({color:0x6f351b,roughness:.8});
 for(const [v,h,y,m] of [[.16,.11,.075,wood],[.16,.036,.142,brass],[.12,.22,.269,wood],[.17,.05,.386,brass]]){
  const edge=add(new T.BoxGeometry(w+v,h,d+v),m,0,y,0);
  edge.castShadow=true;edge.receiveShadow=true;
 }
 const geom=new T.PlaneGeometry(w,d,172,116).rotateX(-Math.PI/2),pos=geom.attributes.position;
 for(let i=0;i<pos.count;i++)pos.setY(i,height(pos.getX(i),pos.getZ(i)));
 geom.computeVertexNormals();
 // Yüzeyi tek doku halinde çiz. Yol sayısı ve uçları doğrudan komşuluk listesine bağlıdır.
 const [sheet,ctx]=cv(1536,1024),surface=tex(sheet);
 const terrain=add(geom,new T.MeshBasicMaterial({map:surface,toneMapped:false}),0,0,0);
 terrain.name='Bozkır';
 const shade=add(geom,new T.ShadowMaterial({opacity:.42,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,depthWrite:false}),0,0,0);
 shade.receiveShadow=true;
 function print(im){
  ctx.save();
  if(im)ctx.drawImage(im,0,0,sheet.width,sheet.height);
  else{ctx.fillStyle='#beae65';ctx.fillRect(0,0,sheet.width,sheet.height)}
  ctx.translate(sheet.width/2,sheet.height/2);ctx.scale(sheet.width/w,sheet.height/d);
  for(const r of REG)for(const other of ADJ[r])if(r<other){
   const [x,z]=XY[r],[X,Z]=XY[other],len=Math.hypot(x-X,z-Z);
   ctx.save();ctx.translate(x,z);ctx.rotate(Math.atan2(Z-z,X-x));
   const n=Math.max(2,Math.round((len-2.08)/.228));
   ctx.beginPath();ctx.moveTo(.97,0);ctx.lineTo(len-.97,0);
   ctx.lineWidth=.075;ctx.strokeStyle='#4e2a14a6';ctx.stroke();
   for(let i=0;i<=n;i++){
    const px=1.04+(len-2.08)*i/n;
    ctx.beginPath();ctx.arc(px,0,.077,0,Math.PI*2);ctx.fillStyle='#fff0b2';ctx.fill();
    ctx.lineWidth=.032;ctx.strokeStyle='#512e15';ctx.stroke();
   }
   ctx.restore();
  }
  for(const r of REG){
   const [x,z]=XY[r];ctx.save();ctx.translate(x,z);
   const light=ctx.createRadialGradient(0,0,0,0,0,1);
   light.addColorStop(0,'#ffe4a24a');light.addColorStop(.7,'#fff3bf55');light.addColorStop(1,'#ffe0a155');
   ctx.fillStyle=light;ctx.beginPath();ctx.arc(0,0,.96,0,7);ctx.fill();
   for(const [radius,width,color] of [[.954,.087,'#3e200ecc'],[.955,.042,'#ffe19a'],[.86,.02,'#fff1bbcf']]){
    ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
   }
   for(let i=0;i<8;i++){
    ctx.rotate(Math.PI/4);ctx.beginPath();ctx.moveTo(0,-1.05);ctx.lineTo(.065,-.95);
    ctx.lineTo(0,-.86);ctx.lineTo(-.065,-.95);ctx.closePath();
    ctx.fillStyle='#ffdf92';ctx.strokeStyle='#613510';ctx.lineWidth=.021;ctx.fill();ctx.stroke();
   }
   ctx.restore();
  }
  for(const [q,t,c] of [[.013,.04,'#422211'],[.054,.027,'#ffdf88'],[.083,.03,'#4c2510']]){
   ctx.strokeStyle=c;ctx.lineWidth=t;ctx.strokeRect(-w/2+q,-d/2+q,w-2*q,d-2*q);
  }
  ctx.restore();surface.needsUpdate=true;
 }
 print(null);
 loadImage('harita','bozkir').then(im=>{print(im);wake()}).catch(err=>console.warn('Harita resmi yüklenemedi',err));
 const reg={},ringG=new T.TorusGeometry(.982,.071,8,64).rotateX(Math.PI/2);
 const ringM=new T.MeshBasicMaterial({color:'#ffce3b',toneMapped:false}),ringS=new T.MeshBasicMaterial({color:'#59edff',toneMapped:false});
 const hitG=new T.CylinderGeometry(1.11,1.11,1.05,24),hitM=new T.MeshBasicMaterial({visible:false});
 for(const r of REG){
  const [x,z]=XY[r],y=height(x,z);
  const ring=add(ringG,ringM,x,y+.083,z);ring.visible=false;
  const hit=add(hitG,hitM,x,y+.47,z);hit.userData.reg=r;
  const [c,X]=cv(540,120),t=tex(c);
  const lb=add(new T.PlaneGeometry(2.85,.633),
    new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,depthTest:false,depthWrite:false}),x,y+.16,z+.965);
  lb.rotation.x=-1.13;lb.renderOrder=4;lb.userData.reg=r;
  reg[r]={x,y:y+.025,z,ring,hit,lb,X,t,key:'',u:{G:[],T:[]},b:null,bk:''};
 }
 function label(r,n,side,hot){
  const q=reg[r],key=[n,side,hot].join('/');
  if(q.key===key)return;
  q.key=key;
  const x=q.X;x.clearRect(0,0,540,120);
  let size=59;
  x.font='bold '+size+'px Georgia,serif';
  const count=n?(n>9?91:70):0;
  while(x.measureText(RN[r]).width>540-138-count)x.font='bold '+(--size)+'px Georgia,serif';
  const width=Math.ceil(x.measureText(RN[r]).width)+120+count,left=(540-width)/2,right=left+width;
  x.save();x.shadowColor='#1c0e06cb';x.shadowBlur=8;x.shadowOffsetY=7;
  x.beginPath();x.roundRect(left,8,width,98,23);
  const paper=x.createLinearGradient(0,8,0,106);
  paper.addColorStop(0,'#fff8e2');paper.addColorStop(.68,'#ffefcf');paper.addColorStop(1,'#e9bd77');
  x.fillStyle=paper;x.fill();x.restore();
  x.save();x.clip();x.fillStyle=RC[r];x.fillRect(left,6,82,104);
  if(n){x.fillStyle=side==='G'?'#086575':'#9f1b22';x.fillRect(right-count,6,count,104)}
  x.restore();x.strokeStyle='#381a0a';x.lineWidth=10;x.stroke();
  x.strokeStyle=hot?'#ffdc44':'#e8b96a';x.lineWidth=hot?9:4;x.stroke();
  x.drawImage(icon('r-'+r,'#ffffff'),left+10,26,62,62);
  x.textBaseline='middle';x.fillStyle='#2e1a10';x.fillText(RN[r],left+99,62);
  if(n){x.save();x.fillStyle='#fff';x.textAlign='center';x.font='bold 61px Georgia,serif';x.fillText(n,right-count/2,58);x.restore()}
  q.t.needsUpdate=true;
 }
 return {reg,ringM,ringS,label,terrain,height};
}
