// Dosyadan açıldığında da çalışır. Kapalı kartların yüzlerini GPU'ya yükleme.
const bundles=new Map();
function loadImage(pack,key){
 if(!bundles.has(pack))bundles.set(pack,new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  script.onload=()=>{const data=script.dokular;script.remove();data?resolve(data):reject(Error(pack))};
  script.onerror=()=>{script.remove();bundles.delete(pack);reject(Error(pack))};
  script.src='masa/'+pack+'.js';document.head.append(script);
 }));
 return bundles.get(pack).then(async images=>{
  if(!images[key])throw Error(key);
  const im=new Image();im.src='data:image/webp;base64,'+images[key];await im.decode();return im;
 });
}

/* 3B masa. api: {pickCard(i), pickLm(k), region(r)} */
async function make3D(T,canvas,api,D){
const {COL,RC,ART}=D,M=makeModels(T),C=M.C,V=(x,y,z)=>new T.Vector3(x,y,z),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(pointer:coarse)').matches;
const R=new T.WebGLRenderer({canvas,antialias:true,powerPreference:touch?'default':'high-performance'});R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.86;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
let PR=1,hedef=60,bosta=20;
function kalite(){
 const v=cihaz.kalite(),hafif=v==='dusuk',orta=v==='orta';
 const px=hafif?0:orta?1024:touch?2048:3072;
 hedef=hafif?30:60;
 bosta=calm||hafif?0:orta?8:touch?15:20;
 PR=Math.min(devicePixelRatio||1,hafif?1:orta?1.45:2);
 // Yüksek çözünürlüklü tabletlerde kare başına piksel sayısını da sınırla.
 if(touch)PR=Math.min(PR,Math.sqrt((hafif?600000:orta?1200000:2400000)/Math.max(1,innerWidth*innerHeight)));
 R.setPixelRatio(PR);
 R.shadowMap.enabled=sun.castShadow=!!px;
 if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
 sun.shadow.mapSize.set(px||512,px||512);R.shadowMap.needsUpdate=true;
}

/* ışık */
const env=new T.Scene;env.add(new T.Mesh(new T.SphereGeometry(8,16,8),new T.MeshBasicMaterial({side:T.BackSide,color:'#a8bcb8'})));const es=new T.Mesh(new T.SphereGeometry(2),new T.MeshBasicMaterial({color:new T.Color(13,10,6)}));es.position.set(-4,4,3);env.add(es);const eg=new T.Mesh(new T.CircleGeometry(9,12),new T.MeshBasicMaterial({color:'#4a3c28'}));eg.rotation.x=-Math.PI/2;eg.position.y=-2;env.add(eg);const envT=new T.PMREMGenerator(R).fromScene(env,.03).texture;
let art;
/* simgeler */
const icons={},icon=(n,c)=>{const k=n+c;if(!icons[k]){const y=document.getElementById(n),im=new Image;icons[k]=im;im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 24 24" style="color:${c}" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${y.innerHTML.replace(/currentColor/g,c)}</svg>`)}return icons[k]};
const W='#ffffff',K='#1b1a17',GO='#efb63c';for(const s of document.querySelectorAll('symbol[id*="-"]')){icon(s.id,W);icon(s.id,K);icon(s.id,GO)}
const till=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(r,ms))]);
await till(Promise.all([...Object.values(icons).map(i=>i.decode().catch(()=>{})),document.fonts.load('40px "Faculty Glyphic"','AğşıİöçÜ'),document.fonts.load('800 30px "Alegreya Sans"','AğşıİöçÜ'),document.fonts.load('60px "Noto Sans Old Turkic"','𐰆𐰖𐰚')]),3500);
const DF='"Faculty Glyphic","Trebuchet MS",sans-serif',BF='"Alegreya Sans","Segoe UI",sans-serif';
const tex=c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());return t};
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
const rr=(x,a,b,w,h,r)=>{x.beginPath();x.roundRect(a,b,w,h,r)};
const YC={H:'#1b1a17',G:'#2b6f9e',C:'#b4282f',B:'#2f7d45',O:'#74337e'};
const badge=(x,s,cx,cy,r)=>{x.fillStyle=YC[s];x.beginPath();x.arc(cx,cy,r,0,7);x.fill();x.lineWidth=r*.13;x.strokeStyle='#ffffffaa';x.stroke();x.drawImage(icon('i-'+s,W),cx-r*.7,cy-r*.7,r*1.4,r*1.4)};
const coinB=(x,n,cx,cy,r)=>{x.fillStyle=GO;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();x.fillStyle=K;x.font=`800 ${r*1.5}px ${BF}`;x.textAlign='center';x.textBaseline='middle';x.fillText(n,cx,cy+r*.08)};
const CW=384,CH=522;
function paint(id,x,withArt){const c=CARDS[id],[b,f]=COL[c.col],e=c.eff;x.save();rr(x,0,0,CW,CH,30);x.clip();x.fillStyle=b;x.fillRect(0,0,CW,CH);
 const ay=CH*.445;if(withArt)x.drawImage(withArt,0,ay,CW,CH-ay);else{const g=x.createLinearGradient(0,ay,0,CH);g.addColorStop(0,'#d9c69a');g.addColorStop(1,'#a98a55');x.fillStyle=g;x.fillRect(0,ay,CW,CH-ay)}
 let g=x.createLinearGradient(0,0,0,CH*.33);g.addColorStop(0,'#ffffff30');g.addColorStop(1,'#00000030');x.fillStyle=g;x.fillRect(0,0,CW,CH*.33);x.setLineDash([12,9]);x.lineWidth=3;x.strokeStyle=f==='#fff'?'#ffffff70':'#00000050';rr(x,12,12,CW-24,CH*.33-20,20);x.stroke();x.setLineDash([]);
 const cy=CH*.165,ic=f==='#fff'?W:K,right=c.give?62:0,cx=(CW-right)/2;x.fillStyle=f;x.textAlign='center';x.textBaseline='middle';
 const row=(n,w,fn)=>{for(let i=0;i<n;i++)fn(cx+(i-(n-1)/2)*w,i)};
 if(c.col==='g'){const l=e.includes('/')?e.split('/'):[...e];row(l.length,e.includes('/')?104:128,(X,i)=>badge(x,l[i],X,cy,e.includes('/')?42:54));if(e.includes('/')){x.font=`700 46px ${BF}`;x.fillStyle=f;for(let i=0;i<l.length-1;i++)x.fillText('/',cx+(i-(l.length-2)/2)*104,cy)}}
 if(c.col==='s'){x.font=`400 104px ${DF}`;x.fillText(e,cx-48,cy+6);x.drawImage(icon('i-yarmak',ic),cx+2,cy-48,96,96)}
 if(c.col==='m')row(e,e>2?98:112,X=>x.drawImage(icon('i-adim',ic),X-52,cy-52,104,104));
 if(c.col==='y')x.drawImage(icon('a-'+e,ic),cx-62,cy-62,124,124);
 if(c.col==='k'){x.font=`400 96px ${DF}`;x.fillText(e[0],cx,cy+6);[-1,1].forEach((s,i)=>{const X=cx+s*86,r=e[1+i];x.fillStyle=RC[r];x.strokeStyle='#fff';x.lineWidth=5;x.beginPath();x.moveTo(X-42,cy-52);x.lineTo(X+42,cy-52);x.lineTo(X+42,cy+52);x.lineTo(X,cy+36);x.lineTo(X-42,cy+52);x.closePath();x.fill();x.stroke();x.drawImage(icon('r-'+r,W),X-33,cy-42,66,66)})}
 if(c.col==='p')row(3,104,(X,i)=>{const k=e[i];x.drawImage(icon({h:'i-hareket',b:'i-er',p:'i-yarmak'}[k],W),X-44,cy-44,88,88);if(k!=='h'){x.strokeStyle='#ff6a5e';x.lineWidth=12;x.lineCap='round';x.beginPath();x.moveTo(X-32,cy-32);x.lineTo(X+32,cy+32);x.moveTo(X+32,cy-32);x.lineTo(X-32,cy+32);x.stroke()}});
 if(c.give){x.fillStyle=K;x.beginPath();x.moveTo(CW-86,0);x.lineTo(CW-18,0);x.lineTo(CW-18,96);x.lineTo(CW-52,80);x.lineTo(CW-86,96);x.closePath();x.fill();x.strokeStyle=GO;x.lineWidth=4;x.stroke();x.drawImage(icon('c-'+c.give,GO),CW-79,12,54,54)}
 x.fillStyle='#1b1a17';x.fillRect(0,CH*.33,CW,CH*.118);const my=CH*.389,n=c.sk.length+(c.coin?1:0);let X0=0;if(c.need){x.fillStyle=GO;x.fillRect(0,CH*.33,64,CH*.118);x.drawImage(icon('c-'+c.need,K),7,my-25,50,50);X0=64}
 const r=n>4?25:27,st=n>4?58:64;let q=X0+(CW-X0)/2-(n-1)*st/2;if(c.coin){coinB(x,c.coin,q,my,r);q+=st}for(const s of c.sk){badge(x,s,q,my,r);q+=st}if(!n){x.fillStyle='#e9dcc0';x.font=`700 30px ${BF}`;x.textAlign='center';x.fillText('bedava',X0+(CW-X0)/2,my+2)}
 g=x.createLinearGradient(0,CH*.78,0,CH);g.addColorStop(0,'#1b1a1700');g.addColorStop(.55,'#1b1a17d0');g.addColorStop(1,'#1b1a17f0');x.fillStyle=g;x.fillRect(0,CH*.78,CW,CH*.22);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='alphabetic';let fs=42;x.font=`400 ${fs}px ${DF}`;while(x.measureText(c.name).width>CW-36)x.font=`400 ${--fs}px ${DF}`;x.fillText(c.name,CW/2,CH-26);
 x.restore();x.lineWidth=7;x.strokeStyle='#f0e8d8';rr(x,4,4,CW-8,CH-8,27);x.stroke()}
function horn(x,cx,cy,s,c){x.strokeStyle=c;x.lineWidth=s*.14;x.lineCap='round';for(const m of[-1,1]){x.beginPath();x.moveTo(cx,cy+s);x.lineTo(cx,cy-s*.1);x.bezierCurveTo(cx+m*s*.1,cy-s*1.1,cx+m*s*1.3,cy-s,cx+m*s*1.05,cy-s*.2);x.bezierCurveTo(cx+m*s*.9,cy+s*.15,cx+m*s*.5,cy,cx+m*s*.6,cy-s*.35);x.stroke()}}

/* sahne */
const S3=new T.Scene();S3.background=new T.Color('#0a3844');S3.environment=envT;S3.environmentIntensity=.5;
const hemi=new T.HemisphereLight('#dcecec','#7a5c38',.55),sun=new T.DirectionalLight('#ffe3b4',2.5);sun.castShadow=true;sun.shadow.mapSize.set(touch?2048:3072,touch?2048:3072);sun.shadow.normalBias=.035;sun.shadow.bias=-.0004;S3.add(hemi,sun,sun.target);kalite();
// Aynalı tekrar deri yüzeyin kenarlarında dikiş oluşmasını önler.
const leather=new T.MeshStandardMaterial({color:'#10353a',roughness:.93});
const table=new T.Mesh(new T.PlaneGeometry(120,120),leather);
table.rotation.x=-Math.PI/2;table.receiveShadow=true;S3.add(table);


/* gruplar */
const gC=new T.Group,gM=new T.Group,gT=new T.Group,gY=new T.Group,kartlar3=new T.Group;S3.add(gC,gM,gT,gY,kartlar3);
/* --- harita --- */

const {reg,ringM,ringS,label,terrain,height}=makeSteppe({T,gM,RC,cv,tex,icon,loadImage,wake:()=>wake()});
/* --- yol --- */
const {nx,nd,ndT,pul,odulGoster}=makeTrail({T,M,gT,cv,tex,icon,loadImage,wake:()=>wake()});
const eag=M.toObj(M.eagle());eag.scale.setScalar(.55);eag.traverse(o=>{o.castShadow=false});gT.add(eag);
const ulak=new T.Group,kara=new T.Group;
{
 const a=M.runner(M.cavalry('G'),'ulak'),w=M.runner(M.wolf('#e3e9ea'),'kurt');
 // Aynı taşta da iki model seçilebilsin. Şeritler sabittir, ulak takipçiye göre oynamaz.
 a.scale.setScalar(.7);a.position.z=-.52;w.scale.setScalar(.61);w.position.set(1.21,0,-.28);
 ulak.add(a,w);ulak.userData.run=[a,w];
 kara.userData.run=[[0,0,.63],[-.75,-.48,.55],[-.92,.42,.54]].map(([x,z,s])=>{
  const q=M.runner(M.cavalry('T'),'kara');q.scale.setScalar(s);q.position.set(x,0,z+.16);kara.add(q);return q;
 });
 gT.add(ulak,kara);
}
const trk=n=>V(nx(n),Math.abs(nx(n)-3.15)<1?.50:.43,.26);
/* --- kartlar --- */
const cw=1.86,chh=cw*CH/CW,shp=(w,h,r)=>{const s=new T.Shape;s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);s.absarc(w/2-r,-h/2+r,r,-Math.PI/2,0);s.lineTo(w/2,h/2-r);s.absarc(w/2-r,h/2-r,r,0,Math.PI/2);s.lineTo(-w/2+r,h/2);s.absarc(-w/2+r,h/2-r,r,Math.PI/2,Math.PI);s.lineTo(-w/2,-h/2+r);s.absarc(-w/2+r,-h/2+r,r,Math.PI,Math.PI*1.5);return s};
const fG=new T.ShapeGeometry(shp(cw,chh,.14),5);{const p=fG.attributes.position,u=fG.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/cw+.5,p.getY(i)/chh+.5)}
const eG=new T.ExtrudeGeometry(shp(cw,chh,.14),{depth:.04,bevelEnabled:false,curveSegments:5});eG.translate(0,0,-.02);const eM=new T.MeshStandardMaterial({color:'#e9dfc8',roughness:.9}),gG=new T.ShapeGeometry(shp(cw+.16,chh+.16,.2),5),gMt=new T.MeshBasicMaterial({color:'#ffc23d',toneMapped:false});
let cards=[],sig='',faces={},artQ=[];const[ac,ax]=cv(CW,Math.round(CH*.555));
function face(id){
 if(faces[id])return faces[id];
 const [c,x]=cv(512,696);
 x.scale(c.width/CW,c.height/CH);paint(id,x);
 const f=faces[id]={c,x,t:tex(c)};
 loadImage('bolum-'+CARDS[id].ch,id).then(im=>{
  if(faces[id]!==f)return;
  x.resetTransform();x.clearRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);
  f.t.needsUpdate=true;wake();
 }).catch(err=>{
  if(faces[id]!==f)return;
  console.warn('Kart resmi yüklenemedi',id,err);
  if(!art){art=makeArt(M);art.scene.environment=envT}
  artQ.push(id);wake();
 });
 return f;
}
function drawArt(id){const sz=R.getSize(new T.Vector2),q=Math.min(1,canvas.width/CW,canvas.height/(CH*.555)),w=Math.floor(CW*q),h=Math.floor(CH*.555*q);if(w<60||h<60)return;art.set(id);const cu=art.cam;cu.aspect=w/h;cu.updateProjectionMatrix();const au=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=true;R.setScissorTest(true);R.setViewport(0,0,w/PR,h/PR);R.setScissor(0,0,w/PR,h/PR);R.setRenderTarget(null);R.render(art.scene,cu);ax.drawImage(canvas,0,canvas.height-h,w,h,0,0,ac.width,ac.height);R.setScissorTest(false);R.setViewport(0,0,sz.x,sz.y);R.shadowMap.autoUpdate=au;const f=faces[id];if(f){f.x.clearRect(0,0,CW,CH);paint(id,f.x,ac);f.t.needsUpdate=true}R.shadowMap.needsUpdate=true}
function mkCard(id,up){const g=new T.Group,f=new T.Mesh(fG,new T.MeshBasicMaterial({map:up?face(id).t:backs[+id[0]],toneMapped:false})),b=new T.Mesh(fG,new T.MeshBasicMaterial({map:backs[+id[0]],toneMapped:false})),e=new T.Mesh(eG,eM),h=new T.Mesh(gG,gMt);f.position.z=.0215;b.rotation.y=Math.PI;b.position.z=-.0215;h.position.z=-.024;h.visible=false;e.castShadow=true;g.add(f,b,e,h);g.userData={f,b,h,e};return g}
/* --- yapı levhaları --- */
const tiles={},isaret=masaIsaretleri({T,cv,tex,M,gM,to,calm});
const tilePlane=new T.PlaneGeometry(3.9,2.18),tileEdge=new T.BoxGeometry(3.84,.108,2.12);
const tileRim=new T.MeshStandardMaterial({color:'#8c4c24',roughness:.59});
function mkTile(k){
 const g=new T.Group,top=new T.Mesh(tilePlane,new T.MeshBasicMaterial({map:decor.tileMap(k),alphaTest:.5,transparent:true,toneMapped:false}));
 // Öne alınan levha, haritanın daima görünür etiketlerinden sonra çizilir.
 top.renderOrder=8;top.rotation.x=-Math.PI/2;top.position.y=.115;
 const bs=new T.Mesh(tileEdge,tileRim);bs.position.y=.054;bs.castShadow=true;
 g.add(bs,top);g.userData={lm:k,bs};
 for(const o of[bs,top])o.userData.lm=k;
 return g;
}
function tilePose(i,sel){
 if(duzen.sutun&&view==='genel')return {p:V(0,sel?.28:0,(i-1)*2.47),s:sel?1.02:1,q:new T.Quaternion()};
 if(sel&&view==='genel')return {p:V((i-1)*(land?4.12:4.15),.38,-.045),s:1.015,q:new T.Quaternion()};
 if(!sel)return {p:V((i-1)*(land?4.12:4.15),0,0),s:1,q:new T.Quaternion()};
 const dist=camT.p.distanceTo(camT.l)*.61;
 const rot=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(camT.p,camT.l,V(0,1,0)));
 const height=2*dist*Math.tan(cam.fov*Math.PI/360);
 const pos=V(0,0,-dist).applyQuaternion(rot).add(camT.p);
 const q=rot.multiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),Math.PI/2));
 return {p:gY.worldToLocal(pos),q,s:Math.min(height*.64/2.18,height*cam.aspect*.87/3.9)/gY.scale.x};
}
const tileFx=L=>{const m={race:'jeton seç',coin5:'5 yarmak',grey:'gri kart attır',track1:'yolda 1 adım',track2:'yolda 2 adım',revive:'ıskartadan oyna'},h=L.eff.filter(e=>e==='move').length,a=L.eff.filter(e=>m[e]).map(e=>m[e]);if(h)a.push(h+' hareket');const u='kale'+(L.u?` + ${L.u} birlik`:'');return a.length?[u,a.join(', ')]:[u,'']};
/* --- hareket --- */
const tw=new Map;let clock=0;const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,back=t=>{const c=1.4;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
function to(o,{p,q,s},d=.5,o2={}){gecisiBitir(o);if(calm)d=0;else if(sunum.hizli){d*=.26;o2={...o2,delay:(o2.delay||0)*.26}}if(!d){p&&o.position.copy(p);q&&o.quaternion.copy(q);s!=null&&o.scale.setScalar(s);tw.delete(o);o2.done&&o2.done();wake();return}tw.set(o,{p0:o.position.clone(),p,q0:o.quaternion.clone(),q,s0:o.scale.x,s,t:-(o2.delay||0),d,arc:o2.arc||0,tilt:o2.tilt||0,e:o2.secim?t=>t*t*(3-2*t):o2.back?back:ease,done:o2.done});wake()}
let shadowDirty=true,awake=2;
function uyandir(){
 awake=2;
 if(bekleme||!raf&&!ciziliyor){
  clearTimeout(bekleme);bekleme=0;lt=0;sonraki=0;planla();
 }
}
function wake(){shadowDirty=true;uyandir()}
/* --- düzen ve kamera --- */
let land=true,view='genel',size={w:1,h:1};const cam=new T.PerspectiveCamera(9,1,1,550),camS={p:V(0,20,20),l:V(0,0,0)},camT={p:V(0,20,20),l:V(0,0,0)};
const motion=makeMotion({T,canvas,cam,calm});
const bozkir=canliBozkir({T,M,gM,reg,terrain,height,cv,tex,calm});
const savas=savasSahnesi({T,M,gM,reg,cam,motion,calm,wake,gallop});
const decor=makeDecor({T,cv,tex,loadImage,wake,RC,icon,badge,rr,tileFx}),backs=decor.backs;
const hava=masaHavasi({T,M,tex,cv,table,gT,S3,calm,wake,loadImage});
const rugC=new T.Mesh(new T.PlaneGeometry(12.5,9.1),new T.MeshBasicMaterial({map:decor.rugTex,toneMapped:false}));
rugC.rotation.x=-Math.PI/2;rugC.position.y=.012;gC.add(rugC);
const rugShadow=new T.Mesh(rugC.geometry,new T.ShadowMaterial({opacity:.43,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
rugShadow.receiveShadow=true;rugC.add(rugShadow);
// Genel görünümde takip göstergesi tuvalin üstünde. Yakın çekimde özgün
// atlı modellerini ve geçişleri aynı sahnede ayrı bir kadraja al.
let cfg=null,duzen;
function layout(){
 const kutu=canvas.parentElement,alan=kutu.parentElement,stil=getComputedStyle(alan);
 land=stil.getPropertyValue('--yatay').trim()==='1';
 const genis=alan.clientWidth||size.w,h=size.h,ara=parseFloat(stil.getPropertyValue('--ara'))||7;
 const w=land?(genis-ara)/2:genis;
 const panel=land&&view==='genel'?document.getElementById('cub').offsetHeight+ara:0;
 const baslik=h<290?21:26;
 const sade=stil.getPropertyValue('--yapi-ayri').trim()==='1';
 const kartH=land?h:Math.round(h*(sade?.565:.54));
 const sagH=land?h-panel:h-kartH-ara;
 const yapiH=Math.max(26,Math.min(w*.175,sagH*.26,95));
 // Kısa yatay ekranda yapı kartları haritaya ayrılan yüksekliği daraltmasın.
 const sutun=land&&view==='genel'&&sagH<w*.43;
 const yapiW=sutun?Math.min(w*.28,Math.max(72,sagH*.74)):w;
 const mapW=sutun?w-ara-yapiW:w;
 const mapH=Math.max(36,sutun||sade?sagH:sagH-yapiH-ara);
 const kartY=h-kartH,haritaX=genis-w;
 const piksel=12.6/w,aci=80*Math.PI/180,sin=Math.sin(aci);
 const oran=piksel/sin;
 const x=px=>(px-genis/2)*piksel,z=py=>(py-h/2)*oran;
 function cerceve(id,left,top,height,width=w){
  const el=document.getElementById(id);
  Object.assign(el.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px'});
  el.style.setProperty('--say-y',baslik+'px');
 }
 cerceve('deste-say',0,kartY,kartH);
 cerceve('atlas-cerceve',haritaX,0,mapH,mapW);
 cerceve('kart-gezi',haritaX,0,sagH);
 document.getElementById('gezi-don').style.left=haritaX+6+'px';
 const ic=kartH-baslik-9;
 duzen={aci,sutun,sade,yuk:h*piksel,kartH:Math.max(2,ic*oran)};
 gC.position.set(x(w/2),0,z(kartY+(kartH+baslik)/2));
 gC.scale.set(1.01,1,(kartH-baslik+7)*oran/9.1);
 gM.position.set(x(haritaX+mapW/2),0,z(mapH/2)+.10);
 gM.scale.set(1.002*mapW/w,Math.min(1,mapH/w*1.83),(mapH-1)*oran/8.5);
 // Yakın görünümde harita kendi en-boy oranını kullanır.
 if(view==='harita')gM.scale.setScalar(1);
 for(const r of REG)reg[r].lb.scale.set(1.32,Math.min(3.85,1.41/gM.scale.z),1);
 if(sutun){
  gY.position.set(x(genis-yapiW/2-2),0,z(sagH/2)+.05);
  gY.scale.set((yapiW-4)*piksel/3.95,.72,sagH*oran/7.34);
 }else{
  gY.position.set(gM.position.x,0,z(sagH-yapiH/2));
  gY.scale.set(1,1,yapiH*oran/2.30);
 }
 gT.position.set(0,0,Math.min(-16,gM.position.z-gM.scale.z*4.5-4));
 cfg={
  harita:[gM.position.x-6.6,gM.position.x+6.6,gM.position.z-4.4*gM.scale.z,gM.position.z+4.4*gM.scale.z],
  kartlar:[gC.position.x-6.4,gC.position.x+6.4,gC.position.z-duzen.kartH/2-.15,gC.position.z+duzen.kartH/2+.15],
  yol:[-13.25,13.25,gT.position.z-1.9,gT.position.z+1.9]
 };
 S3.updateMatrixWorld(true);const sc=land?15:13.5;sun.position.set(-9,17,11+(land?0:1));sun.target.position.set(0,0,land?-1:0);Object.assign(sun.shadow.camera,{left:-sc,right:sc,top:sc*.82,bottom:-sc*.82,near:2,far:52});sun.shadow.camera.updateProjectionMatrix()}
function fit(v){
 if(v==='genel'){
  const d=duzen.yuk/(2*Math.tan(cam.fov*Math.PI/360));
  return {p:V(0,Math.sin(duzen.aci)*d,Math.cos(duzen.aci)*d),l:V(0,0,0)};
 }
 const[x0,x1,z0,z1]=cfg[v],pt=[];for(const x of[x0,x1])for(const z of[z0,z1])pt.push(V(x,0,z),V(x,v==='genel'?(z===z0?2:.6):1.1,z));const a=(v==='yol'?37:v==='harita'?68:land?67:73)*Math.PI/180,dir=V(0,Math.sin(a),Math.cos(a)),l=V((x0+x1)/2,0,(z0+z1)/2);let d=46;const c=cam.clone();for(let i=0;i<14;i++){c.position.copy(l).addScaledVector(dir,d);c.lookAt(l);c.updateMatrixWorld();let a0=9,a1=-9,b0=9,b1=-9;for(const p of pt){const q=p.clone().project(c);a0=Math.min(a0,q.x);a1=Math.max(a1,q.x);b0=Math.min(b0,q.y);b1=Math.max(b1,q.y)}const hh=Math.tan(cam.fov*Math.PI/360)*d;l.x+=(a0+a1)/2*hh*cam.aspect;l.z-=(b0+b1)/2*hh/Math.sin(a);d*=Math.max((a1-a0)/2,(b1-b0)/2)/.975}
 return{p:l.clone().addScaledVector(dir,d),l}}
function setView(v,now){gecisleriKapat();jest.iptal();jest.sifirla();if(view!==v){savas.bitir();view=v;layout()}
 gM.visible=v==='genel'||v==='harita';
 gY.visible=v==='genel'&&!duzen.sade;
 gC.visible=kartlar3.visible=v==='genel'||v==='kartlar';
 table.visible=v!=='genel';S3.background.set(v==='genel'?'#f6ebd4':'#0a3844');gT.visible=v==='yol';const f=fit(v);camT.p.copy(f.p);camT.l.copy(f.l);if(now||calm){
 // Anında görünüm değişiminde tıklama hesabı da aynı kamerayı kullanmalı.
 camS.p.copy(f.p);camS.l.copy(f.l);
 cam.position.copy(f.p);cam.lookAt(f.l);cam.updateMatrixWorld();
 }if(last){
  cards.forEach((c,i)=>{if(c&&c.sel&&!c.gone)rest(i,now?0:.42)});
  last.S.lmFace.forEach((k,i)=>{const g=tiles[k];if(g&&(now||g.userData.sel||v==='genel'))to(g,tilePose(i,g.userData.sel),now?0:.42)});
 }wake()}
function resize(now){const b=canvas.parentElement.getBoundingClientRect(),w=Math.max(50,b.width),h=Math.max(50,b.height);if(Math.abs(w-size.w)<1&&Math.abs(h-size.h)<1&&!now)return;const ol=land;size={w,h};R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();layout();setView(view,true);if(cards.length)cards.forEach((c,i)=>c&&!c.gone&&rest(i,0));wake()}
/* --- kart yerleri --- */
let last=null;const eul=new T.Euler,tmpM=new T.Matrix4;
function pose(i,S,o){
 const L=S.lay[i],rows=ROWS[S.ch].length,sel=o.sel&&o.sel.i===i;
 const k=Math.min(S.ch===3?.84:1.02,duzen.kartH/chh/(1+(rows-1)*.435));
 const st=Math.min(chh*k*.93,(duzen.kartH-chh*k)/(rows-1));
 const x=gC.position.x+L.x*cw*k*1.055,z=gC.position.z+(L.r-(rows-1)/2)*st;
 if(sel&&view==='genel')return {p:V(x,.44+L.r*.06,z-.06),q:new T.Quaternion().setFromEuler(eul.set(-Math.PI/2+.04,0,0)),s:k*1.04};
 if(sel){
  const dist=camT.p.distanceTo(camT.l)*.63,m=new T.Matrix4().lookAt(camT.p,camT.l,V(0,1,0));
  const rot=new T.Quaternion().setFromRotationMatrix(m),height=2*dist*Math.tan(cam.fov*Math.PI/360);
  const pos=V(0,0,-dist).applyQuaternion(rot).add(camT.p);
  return{p:pos,q:rot,s:Math.min(height*.77/chh,height*cam.aspect*.78/cw)}
 }
 return{p:V(x,.06+L.r*.06,z),q:new T.Quaternion().setFromEuler(eul.set(-Math.PI/2+.02,L.up?0:Math.PI,0)),s:k}}
const rest=(i,d=.45,o2)=>{const c=cards[i],P=pose(i,last.S,last.o);to(c.g,P,d,o2)};
// Tasarruf modunda durağan masayı her karede tekrar çizme. Kartın zaten
// açık olan yüzünü iki 3B konum arasında tarayıcının kompozitöründe taşı.
const gecisler=new Map();
function gecisiBitir(g){
 const a=gecisler.get(g);
 if(!a)return;
 g.visible=true;a.anim.cancel();a.katman.remove();gecisler.delete(g);
}
function gecisleriKapat(){for(const g of gecisler.keys())gecisiBitir(g)}
function kartSecimi(i,sec){
 const g=cards[i].g,sure=sec?.32:.28;
 if(!touch||hedef!==30||calm||sunum.hizli||!canvas.animate||tw.has(g)||
    camS.p.distanceToSquared(camT.p)>1e-4||cam.view?.enabled){
  rest(i,sure,{secim:true});return;
 }
 const resim=g.userData.f.material.map.image;
 const katman=document.createElement('canvas');
 katman.width=resim.width;katman.height=resim.height;
 const ctx=katman.getContext('2d');
 if(!ctx){rest(i,sure,{secim:true});return}
 ctx.drawImage(resim,0,0);
 katman.setAttribute('aria-hidden','true');
 katman.style.cssText='position:absolute;inset:0 auto auto 0;width:100%;height:100%;pointer-events:none;transform-origin:0 0;border-radius:7.5% / 5.5%;will-change:transform';
 function konum(){
  const nokta=(x,y)=>g.localToWorld(V(x,y,.0215)).project(cam);
  const a=nokta(-cw/2,chh/2),b=nokta(cw/2,-chh/2);
  return 'translate3d('+((1+a.x)*50)+'%,'+((1-a.y)*50)+'%,0) scale('+((b.x-a.x)/2)+','+((a.y-b.y)/2)+')';
 }
 const bas=gecisler.has(g)?getComputedStyle(gecisler.get(g).katman).transform:konum();
 rest(i,0);
 g.visible=false;
 canvas.after(katman);
 const anim=katman.animate([{transform:bas},{transform:konum()}],{duration:sure*1000,easing:'cubic-bezier(.25,.1,.25,1)',fill:'both'});
 gecisler.set(g,{katman,anim,sec});
 anim.onfinish=()=>{
  if(gecisler.get(g)?.anim!==anim)return;
  g.visible=true;uyandir();
 };
}
/* --- eşitle --- */
// Üç sıraya kadar dizilerek kale, sancak ve birlik sayısını açıkta bırak.
function slot(i,n){
 if(n===1)return [0,-.24,.45];
 if(n===2)return [(i-.5)*.84,-.24,.396];
 return [[-.42,-.35,.32],[.42,-.35,.32],[0,.27,.315]][i];
}
const mkU=p=>{const m=M.get('U'+p,()=>M.suvari(p));m.rotation.y=p==='G'?-.67:Math.PI+.67;m.scale.setScalar(.001);gM.add(m);return m};
function sync(S,o){if(o.sel||o.olay?.sira||o.olay?.kart||S.win)jest.sifirla();if(last&&o!==last.o)savas.bitir();const first=!last;let origin=null;last={S,o};const s2=o.masa||S.lay.map(c=>c.id).join();
 if(s2!==sig){gecisleriKapat();for(const c of cards)if(c&&c.g){tw.delete(c.g);kartlar3.remove(c.g);c.g.userData.f.material.dispose();c.g.userData.b.material.dispose()}for(const id in faces)if(!S.lay.some(c=>c.id===id)){faces[id].t.dispose();delete faces[id]}artQ=artQ.filter(i=>faces[i]);sig=s2;cards=S.lay.map((L,i)=>{if(L.gone)return{gone:true};const g=mkCard(L.id,L.up),P=pose(i,S,{});kartlar3.add(g);// Üstten başlayarak desteden sırayla dağıt.
 g.position.set(gC.position.x-.2,1.64-i*.052,gC.position.z-.86);
 g.quaternion.setFromEuler(eul.set(-Math.PI/2,Math.PI,.075));
 g.scale.setScalar(P.s*.91);
 to(g,P,.49,{delay:.033*i,arc:1.04,tilt:(L.x||.6)*.125});for(const m of[g.userData.f,g.userData.b])m.userData.card=i;return{g,up:L.up}})}
 S.lay.forEach((L,i)=>{
  let c=cards[i];
  if(L.gone){
   if(c&&!c.gone){
    const g=c.g,side=S.p.G.cards.includes(L.id)?'G':S.p.T.cards.includes(L.id)?'T':null;
    c.gone=true;c.sel=false;g.userData.h.visible=false;isaret.fiyat(g,null);
    g.userData.e.castShadow=false;
    origin=g.position.clone();
    // Oynanan kart kendi oyuncusuna gider, satılan kart yerinde kapanır.
    const panel=side&&document.getElementById('m'+side).getBoundingClientRect();
    const b=canvas.getBoundingClientRect();
    const x=panel?2*(panel.left+panel.width*.5-b.left)/b.width-1:0;
    const y=panel&&panel.top<b.top?1.08:-1.08;
    const end=panel?V(x,y,.9).unproject(cam):origin.clone().lerp(camT.l,.16);
    const turn=g.quaternion.clone().multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),panel?.52:Math.PI));
    to(g,{p:end,q:turn,s:.001},panel?.59:.47,{arc:panel?.94:.58,tilt:side==='G'?.24:-.24,done:()=>{
     kartlar3.remove(g);g.userData.f.material.dispose();g.userData.b.material.dispose();
    }});
   }
   return
  }
  if(!c||c.gone){const g=mkCard(L.id,L.up);kartlar3.add(g);for(const m of[g.userData.f,g.userData.b])m.userData.card=i;c=cards[i]={g,up:L.up};rest(i,0)}
  const fr=isFree(S,i),on=fr&&L.up&&o.my&&!S.q.length&&!S.win,sel=!!(o.sel&&o.sel.i===i);c.on=on;if(L.up&&!c.up){c.up=true;c.g.userData.f.material.map=face(L.id).t;rest(i,.57,{arc:1.26,delay:.16,tilt:L.x<0?-.12:.12})}else if(!L.up&&c.up){c.up=false;rest(i,.4)}else if(sel!==!!c.sel)kartSecimi(i,sel);c.sel=sel;c.g.userData.e.castShadow=!sel;c.g.userData.f.material.color.set(fr||sel?'#ffffff':'#efe9e1');const aday=o.ders?.i===i||o.plan?.acilacak.includes(i);
  isaret.kart(c.g,on&&(!sel||view==='genel')?bedel(S,S.turn,L.id):null,aday||o.ortulu===i,o.engeller?.includes(i)||o.plan?.i===i,L.up);
 });
 /* levhalar */
 for(const k in tiles)if(!S.lmFace.includes(k)){
  const g=tiles[k],q=reg[LM[k].reg];
  delete tiles[k];g.userData.lm=null;isaret.fiyat(g,null);
  g.children.forEach(m=>{m.userData.lm=null});
  const built=S.p.G.lms.includes(k)||S.p.T.lms.includes(k);
  if(built)origin=g.getWorldPosition(new T.Vector3());
  const end=built?gY.worldToLocal(gM.localToWorld(V(q.x,q.y+.25,q.z))):g.position.clone();
  to(g,{p:end,q:new T.Quaternion(),s:.001},built?.57:.28,{arc:.74,tilt:.18,done:()=>gY.remove(g)});
 }
 motion.change(S,origin);
 S.lmFace.forEach((k,i)=>{
  let g=tiles[k];const sel=!!(o.sel&&o.sel.k===k),target=tilePose(i,sel);
  if(!g){
   g=tiles[k]=mkTile(k);g.scale.setScalar(.001);g.position.copy(target.p);gY.add(g);
   to(g,target,.5,{delay:.3+i*.1,back:1});
  }else if(g.userData.sel!==sel||g.userData.index!==i)to(g,target,.32,{secim:true});
  Object.assign(g.userData,{sel,index:i,on:o.my&&!S.q.length&&!S.win});
  g.userData.bs.castShadow=!sel;g.children[0].material.color.set(o.ders?.k&&o.ders.k!==k?'#898585':'#ffffff');
  isaret.fiyat(g,!sel&&g.userData.on?bedel(S,S.turn,null,k):null,true);
 });
 /* birlikler */
 for(const p of'GT'){const from=[],add=[];for(const r of REG){const a=reg[r].u[p],n=Math.min(3,S.reg[r][p]);while(a.length>n)from.push([r,a.pop()]);for(let i=a.length;i<n;i++)add.push(r)}
  for(const r of add){
   const q=reg[r],m0=from.shift(),m=m0?m0[1]:mkU(p);
   const [a,b,s]=slot(q.u[p].length,S.reg[r][p]),t=V(q.x+a,q.y,q.z+b);
   q.u[p].push(m);
   const delay=(q.u[p].length-1)*.055;
   const landEffect=()=>{if(!o.olay?.savas)motion.sparkle(gM,t,.46,p)};
   if(m0)to(m,{p:t,s},.72,{arc:1.38,done:landEffect});
   else{
    m.position.copy(t).setY(first?t.y:t.y+2.1);
    to(m,{p:t,s},first?0:.46,{delay,done:first?null:landEffect});
   }
  }
  for(const[r,m]of from)if(o.olay?.savas?.r===r&&!calm&&!sunum.hizli){tw.delete(m);gM.remove(m)}else to(m,{p:m.position.clone().setY(-.6),s:.001},.5,{done:()=>gM.remove(m)});
  for(const r of REG)reg[r].u[p].forEach((m,i)=>{
   const [a,b,s]=slot(i,S.reg[r][p]),q=reg[r],t=V(q.x+a,q.y,q.z+b),w=tw.get(m);
   if((w?.p||m.position).distanceTo(t)>.01||Math.abs((w?.s??m.scale.x)-s)>.001)to(m,{p:t,s},.4);
  })
 }
 /* kaleler ve etiketler */
 const hot=o.hot||[];
 for(const r of REG){
  const q=reg[r],R0=S.reg[r],p=R0.fG?'G':R0.fT?'T':'';
  bozkir.guncelle(q,varlik(R0));
  const packed=R0.G+R0.T>=3,scale=packed?.52:.64;
  if(q.bk!==p){
   if(q.b){const b=q.b;to(b,{p:b.position.clone().setY(-1),s:.001},.6,{done:()=>gM.remove(b)});q.b=null}
   if(p){
    const k=Object.keys(LM).find(k=>LM[k].reg===r),b=M.get('fort-'+k+p,()=>M.stronghold(k,p));
    b.position.set(q.x,q.y-1.4,q.z-.52);b.scale.setScalar(.5);gM.add(b);q.b=b;
    to(b,{p:V(q.x,q.y,q.z-.52),s:scale},first?0:.69,{delay:.27,back:1,done:first?null:()=>motion.sparkle(gM,V(q.x,q.y,q.z),1.12,'gold')});
   }
   q.bk=p;
  }else if(q.b&&Math.abs((tw.get(q.b)?.s??q.b.scale.x)-scale)>.001){
   to(q.b,{p:V(q.x,q.y,q.z-.52),s:scale},.4);
  }
  const n=R0.G||R0.T,h=hot.includes(r),aday=o.plan?.yerler.includes(r);
  q.lb.material.depthTest=!!o.sel&&view!=='genel';
  label(r,n,R0.G?'G':'T',h||aday);
  q.ring.visible=!!(h||o.from===r);
  q.ring.material=aday||o.from===r?ringS:ringM;
  const secim=o.plan?.secenek.find(x=>x.r===r);
  const adet=aday&&o.plan.sonra.q[0]?.k==='put'?secim?.sayi:
   h&&S.q[0]?.k==='put'?Math.min(S.q[0].n,S.p[S.turn].units):h&&o.from?1:0;
  isaret.asker(q,S.turn,adet);
 }
 if(!first)savas.basla(o.olay,o.don);
 /* yol */
 const yol=yolKonumlari(S),u=S.p.G.track;
 nd.forEach((q,n)=>{
  const g=n-GOAL,k=n-u;let b='',w='';
  if(n>yol.ulak&&BONUS[g]){b=BONUS[g];w='G'}
  else if(n<yol.ulak&&n>yol.kara&&BONUS[k]){b=BONUS[k];w='T'}
  q.bb.visible=!!b;q.a.visible=!b;
  if(b)q.t.material=ndT[b+w];
  q.a.material.color.set(n===yol.kara?'#fa392e':n===yol.ulak?'#12d9e0':n<yol.kara?'#926944':'#fff4ce');
  q.a.scale.setScalar(!yol.ara&&n===yol.ulak?1.55:1);
 });
 // Yeni hamle önceki animasyon sırasında gelirse iki figür yine aynı anda varır.
 const hedefler=[[ulak,trk(yol.ulak)],[kara,trk(yol.kara)]];
 if(first||hedefler.some(([m,p])=>(tw.get(m)?.p||m.position).distanceToSquared(p)>1e-12)){
  const mesafe=Math.max(...hedefler.map(([m,p])=>Math.abs(m.position.x-p.x)));
  const d=first||calm?0:Math.min(1.6,.5+.28*mesafe);
  for(const [m,p] of hedefler){
   if(m.position.distanceToSquared(p)<1e-12){m.position.copy(p);tw.delete(m);m.userData.till=0;continue}
   m.userData.till=clock+d*(sunum.hizli?.26:1);m.userData.nextDust=clock+.08;
   to(m,{p},d,{done:first?null:()=>motion.sparkle(gT,V(p.x,.59,1.02),.44,'gold')});
  }
 }
 wake()}
/* --- dokunma --- */
const ray=new T.Raycaster,ptr=new T.Vector2;let hov=null;
function hitAt(e){if(view==='yol')return null;const b=canvas.getBoundingClientRect();ptr.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);ray.setFromCamera(ptr,cam);
 // Geri alma ve yeniden dizmeden sonraki ilk kareden önce de güncel yerleri kullan.
 // Yalnızca dokunulabilir yüzeyleri tara. Arazi ve süs modellerini atla.
 const hedefler=[];
 if(gM.visible)for(const r of REG)hedefler.push(reg[r].hit,reg[r].lb);
 if(kartlar3.visible)for(const c of cards)if(c&&!c.gone)hedefler.push(c.g.userData.f,c.g.userData.b);
 if(gY.visible)for(const g of Object.values(tiles))hedefler.push(g.userData.bs,g.children[1]);
 for(const m of hedefler)m.updateWorldMatrix(true,false);
 const l=ray.intersectObjects(hedefler,false);for(const h of l){const u=h.object.userData;if(u.card!=null&&!cards[u.card].gone)return{c:u.card};if(u.lm)return{l:u.lm};if(u.reg)return{r:u.reg}}return null}
const jest=masaDokunusu(canvas,cam,api,hitAt,()=>!!last,()=>{gecisleriKapat();uyandir()});
canvas.addEventListener('pointermove',e=>{if(touch||!last)return;const h=hitAt(e);let n=null;if(h&&h.c!=null&&cards[h.c].on)n=h.c;canvas.style.cursor=h&&(h.c!=null||h.l||(h.r&&(last.o.hot||[]).includes(h.r)))?'pointer':'default';if(n!==hov){if(hov!=null&&cards[hov]&&!cards[hov].gone&&!cards[hov].sel)rest(hov,.18);hov=n;if(n!=null&&!cards[n].sel){const P=pose(n,last.S,last.o);P.p.y+=.35;P.p.z+=.12;to(cards[n].g,P,.18)}}});
canvas.addEventListener('pointerleave',()=>{if(hov!=null&&cards[hov]&&!cards[hov].gone&&!cards[hov].sel)rest(hov,.18);hov=null});
/* --- atlılar --- */
function gallop(r,t,p,w){const l=r.userData.legs;if(!l)return;l[0].rotation.z=Math.sin(t*w+p)*.5;l[1].rotation.z=Math.sin(t*w+p+.5)*.5;l[2].rotation.z=Math.sin(t*w+p+2.6)*.5;l[3].rotation.z=Math.sin(t*w+p+3.1)*.5}
/* --- döngü --- */
const tiltAxis=V(0,0,1),tq=new T.Quaternion;
function step(dt){
 clock+=dt;
 if(pul.visible)pul.scale.setScalar(calm||sunum.hizli?1.14:1.16+.09*Math.sin(clock*6));
 for(const [o,a] of [...tw]){
  a.t+=dt;if(a.t<0)continue;
  const k=Math.min(1,a.t/a.d),e=a.e(k),lift=4*k*(1-k);
  if(a.p){
   if(k===1)o.position.copy(a.p);
   else o.position.lerpVectors(a.p0,a.p,e);
   o.position.y+=lift*a.arc;
  }
  if(a.q){
   o.quaternion.slerpQuaternions(a.q0,a.q,Math.min(1,e));
   if(a.tilt)o.quaternion.multiply(tq.setFromAxisAngle(tiltAxis,lift*a.tilt));
  }
  if(a.s!=null)o.scale.setScalar(Math.max(.001,a.s0+(a.s-a.s0)*e));
  if(k>=1&&tw.get(o)===a){tw.delete(o);a.done?.()}
  // Seçilen kart veya yapı gölge atmıyor. Gölge haritasını her karede yenileme.
  if(o.userData.e?.castShadow!==false&&o.userData.bs?.castShadow!==false)shadowDirty=true;
  awake=2;
 }
 motion.frame(dt);bozkir.kare(clock);hava.kare(clock,dt);

 const m=1-Math.exp(-dt*6);if(camS.p.distanceToSquared(camT.p)>1e-4){camS.p.lerp(camT.p,m);camS.l.lerp(camT.l,m);awake=3}cam.position.copy(camS.p);cam.lookAt(camS.l);savas.ilerle(dt,camS.l);
 if(!calm){const run=q=>q.userData.till>clock;for(const g of[ulak,kara]){const r=run(g);
  if(r&&clock>g.userData.nextDust){
   motion.sparkle(gT,V(g.position.x-.48,g.position.y,g.position.z),.36,'dust');
   g.userData.nextDust=clock+.115;
  }
  g.userData.run.forEach((q,i)=>{if(r){gallop(q,clock,i*1.3,11);q.position.y=Math.abs(Math.sin(clock*11+i))*.07}else{q.position.y=0;q.userData.legs.forEach(l=>l.rotation.z*=.9)}})}
  const a=clock*.35;eag.position.set(9.6+Math.cos(a)*2.4,3.5+Math.sin(a*2)*.12,-.4+Math.sin(a)*.9);eag.rotation.set(0,-a-Math.PI/2,0);const pu=1+Math.sin(clock*4)*.045;for(const r of REG)if(reg[r].ring.visible)reg[r].ring.scale.set(pu,1,pu)}}
// Beklemede her ekran yenilemesinde model hesaplamak yerine bir sonraki
// çevre karesini bekle. Dokunuş, yeni hamle ve doku yüklemeleri hemen uyandırır.
let lt=0,sonraki=0,raf=0,bekleme=0,calisiyor=false,ciziliyor=false;
function planla(){
 if(calisiyor&&!document.hidden&&!raf&&!ciziliyor)raf=requestAnimationFrame(frame);
}
function duraklat(){
 cancelAnimationFrame(raf);clearTimeout(bekleme);
 raf=bekleme=lt=sonraki=0;
}
function gorunurluk(){
 duraklat();
 if(!document.hidden)uyandir();
 else jest.iptal();
}
function frame(t){
 raf=0;
 if(!calisiyor||document.hidden)return;
 if(t+1<sonraki){planla();return}
 const dt=lt?Math.min(.066,(t-lt)/1000):1/hedef;
 lt=t;
 ciziliyor=true;
 tickAll(dt);
 ciziliyor=false;
 if(awake>0||tw.size||artQ.length||motion.aktif){
  const sure=1000/hedef;
  sonraki=(sonraki&&t-sonraki<sure?sonraki:t)+sure;
  planla();
 }else if(bosta){
  sonraki=0;
  bekleme=setTimeout(()=>{bekleme=0;planla()},1000/bosta-8);
 }
}
function tickAll(dt){
 if(!last){awake=0;return}
 // Sabit bir kartı büyütürken alttaki son kareyi koru. Animasyon bitince
 // seçim işaretlerini ve kartın 3B yüzünü tek seferde güncelle.
 if(gecisler.size===1&&!tw.size&&!motion.aktif&&!artQ.length){
  const [g,a]=gecisler.entries().next().value;
  if(a.sec&&!g.visible){awake=0;return}
 }
 step(dt);
 if(artQ.length){drawArt(artQ.shift());awake=2}
 if(bosta===0&&!tw.size&&!motion.aktif&&!artQ.length&&!savas.aktif&&camS.p.distanceToSquared(camT.p)<=1e-4)awake=0;
 else if(awake>0)awake--;
 if(shadowDirty){R.shadowMap.needsUpdate=true;shadowDirty=false}
 R.render(S3,cam);
 for(const g of gecisler.keys())if(g.visible)gecisiBitir(g);
}
function reset(){
 gecisleriKapat();pul.visible=false;savas.bitir();
 last=null;sig='';view='genel';gT.visible=false;hov=null;jest.iptal();jest.sifirla();
 for(const w of tw.values())w.done?.();
 tw.clear();motion.clear();
 for(const c of cards)if(c?.g){
  kartlar3.remove(c.g);c.g.userData.f.material.dispose();c.g.userData.b.material.dispose();
 }
 cards=[];
 for(const r of REG){
  const q=reg[r];for(const p of 'GT'){q.u[p].forEach(m=>gM.remove(m));q.u[p]=[]}
  if(q.b)gM.remove(q.b);
  q.b=null;q.bk='';q.key='';
 }
 for(const k in tiles){gY.remove(tiles[k]);delete tiles[k]}
}
const V3D={sifirla:jest.sifirla,odulGoster,giydir(){hava.giydir();decor.giydir();wake()},kalite(){gecisleriKapat();kalite();wake()},sync,setView,resize,get view(){return view},get land(){return land},get running(){return calisiyor},reset,start(){
 if(calisiyor)return;
 calisiyor=true;document.addEventListener('visibilitychange',gorunurluk);uyandir();
},stop(){
 calisiyor=false;document.removeEventListener('visibilitychange',gorunurluk);
 duraklat();gecisleriKapat();jest.iptal();jest.sifirla();savas.bitir();
},tickAll,screen(o){const v=V(o[0],o[1],o[2]).project(cam),b=canvas.getBoundingClientRect();return[b.left+(v.x+1)/2*b.width,b.top+(1-v.y)/2*b.height]},where:{yol:()=>({ulak:ulak.position.toArray(),kara:kara.position.toArray()}),card:i=>cards[i]&&!cards[i].gone?cards[i].g.position.toArray():null,reg:r=>gM.localToWorld(V(reg[r].x,reg[r].y+.1,reg[r].z)).toArray(),lm:k=>tiles[k]?tiles[k].localToWorld(V(0,.12,0)).toArray():null},info:R.info};
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();api.lost()});return V3D}
