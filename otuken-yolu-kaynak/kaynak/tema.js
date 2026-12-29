const temalar=[
 ['Ötüken Otağı','Turkuaz deri ve altın bordürlü kilim','#0c343b','#13575a','#f2bb58','#751321'],
 ['Kış Seferi','Kar, buz mavisi dokuma ve meşaleler','#1b3b53','#47708d','#c7f4ff','#315e7d'],
 ['Kağan Çadırı','Nar kırmızısı kilim, ceviz ve mum ışığı','#401c21','#852833','#ffbd63','#a11724'],
 ['Gece Baskını','Ay ışığı, lacivert gökyüzü ve yıldızlar','#101535','#302963','#c5bdff','#34205b'],
 ['Altay Dağları','Sisli sırtlar, çam ormanı ve taş yeşili','#143028','#37614b','#ebd49c','#205740']
];
let temaNo=0,sirtNo=0;
function masaSec(n,b){
 temaNo=temalar[n]?n:0;sirtNo=[0,1,2].includes(b)?b:0;
 const t=temalar[temaNo],root=document.documentElement;
 root.dataset.tema=temaNo;root.dataset.sirt=sirtNo;
 for(const [i,a] of ['deri','ipek','isik','kilim'].entries())root.style.setProperty('--tema-'+a,t[i+2]);
 window.oyun3b?.giydir();
}
function temaResmi(n){
 const [,,k,a,g,r]=temalar[n];
 let c='<svg viewBox="0 0 240 84" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="240" height="84" fill="'+k+'"/>';
 c+='<circle cx="173" cy="30" r="18" fill="'+g+'"/>';
 if(n===3)c+='<circle cx="181" cy="24" r="17" fill="'+k+'"/>';
 if(n===3||n===1)for(let i=0;i<33;i++)c+='<circle cx="'+(i*83%240)+'" cy="'+(i*23%61)+'" r="'+(i%3?.68:1.44)+'" fill="'+g+'"/>';
 c+='<path fill="'+a+'" d="M0 48L26 34L36 38L80 9L129 49L150 38L173 51L213 23L240 42V85H0Z"/>'+
  '<path fill="'+g+'" opacity=".7" d="M51 28L80 9L110 34L80 22L83 32L70 21Z"/>'+
  '<path fill="'+k+'" d="M0 52Q36 42 94 60T240 51V84H0Z"/>';
 if(n===4)for(let i=0;i<10;i++)c+='<path fill="'+k+'" transform="translate('+(20*i+16)+' '+(53+i%4*4)+')" d="M0 -27L-8 -9H-3L-11 2H11L3 -9H8Z"/>';
 if(n===0||n===2)c+='<path d="M99 67V47Q124 25 149 47V67Z" fill="'+g+'"/><path d="M99 49H149M99 62H149" stroke="'+r+'" stroke-width="4"/><path fill="'+k+'" d="M118 67V52H130V67Z"/>';
 return c+'<path d="M0 75H240" stroke="'+g+'" opacity=".55"/></svg>';
}
// Tema kumaşı için yüzey rengini değiştirirken çizili bordürü koru.
function kumasBoyasi(x,w,h,renk,pay=0){
 x.save();x.globalCompositeOperation='color';x.fillStyle=renk;x.fillRect(pay,pay,w-pay*2,h-pay*2);x.restore();
}
function masaHavasi({T,M,tex,cv,table,gT,S3,calm,wake,loadImage}){
 const [doku,x]=cv(1024,1024),map=tex(doku);
 map.wrapS=map.wrapT=T.MirroredRepeatWrapping;map.repeat.set(10,10);
 const mal=table.material;
 let kaynak;
 const b=new M.B;
 b.add(M.cyl(.27,.31,.09,20),'#752e11',0,.05,0)
  .add(M.cyl(.24,.25,.047,18),'#ffc674',0,.121,0,{me:1})
  .add(M.cyl(.153,.17,.67,14),'#f8d8a3',0,.48,0)
  .add(M.cyl(.15,.15,.04,16),'#fcab38',0,.826,0,{gl:1});
 const mum=M.toObj(b),alev=new T.Mesh(M.cone(.115,.41,8),new T.MeshBasicMaterial({color:'#ffdf7b',toneMapped:false}));
 const ates=[];
 for(const yon of [-1,1]){
  const kok=new T.Group(),a=alev.clone();a.position.y=1.036;
  kok.add(mum.clone(),a);kok.position.set(yon*13.1,.26,1.78);
  const l=new T.PointLight(0xff8a32,1.65,3,1.5);l.position.y=1.16;kok.add(l);gT.add(kok);
  kok.traverse(o=>o.raycast=()=>{});ates.push({kok,a,l});
 }
 const rast=M.rnd(681),geo=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array(3*210),3);
 for(let i=0;i<p.count;i++)p.setXYZ(i,rast()*32-16,.5+rast()*4.4,rast()*26-13);
 geo.setAttribute('position',p);
 const kar=new T.Points(geo,new T.PointsMaterial({size:.33,opacity:.73,transparent:true,depthWrite:false,color:0xe3fbff,toneMapped:false}));
 kar.raycast=()=>{};S3.add(kar);
 function giydir(){
  const n=temaNo,[,,deri]=temalar[n];
  for(const a of ates){a.kok.visible=n===1||n===2;a.kok.scale.setScalar(n===1?1.12:.89)}
  kar.visible=n===1||n===3;
  kar.material.size=n===1?.35:.23;
  mal.color.set(kaynak?'#ffffff':deri);
  if(!kaynak)return;
  x.drawImage(kaynak,0,0,1024,1024);
  if(n){
   kumasBoyasi(x,1024,1024,deri);
   if(n===2){
    for(let i=0;i<1024;i+=5){
     x.strokeStyle='rgba(242,159,68,'+(.035+.048*rast())+')';x.beginPath();x.moveTo(0,i);x.bezierCurveTo(390,i-12,710,i+12,1024,i);x.stroke();
    }
   }
   if(n===4||n===1){
    const g=x.createLinearGradient(0,0,500,1024);g.addColorStop(0,'#efffff05');g.addColorStop(.48,'#efffff3d');g.addColorStop(1,'#efffff05');x.fillStyle=g;x.fillRect(0,0,1024,1024);
   }
  }
  mal.map=map;mal.needsUpdate=true;map.needsUpdate=true;wake();
 }
 loadImage('susleme','deri').then(im=>{kaynak=im;giydir()}).catch(()=>{});
 giydir();
 function kare(t,dt){
  if(calm)return;
  if(temaNo===1||temaNo===2)for(const {a,l} of ates){
   const u=Math.sin(t*9)+Math.cos(t*17)*.33;
   a.scale.y=1+.18*u;a.rotation.z=.14*u;l.intensity=1.65+.3*u;
  }
  if(temaNo===1){
   for(let i=0;i<p.count;i++){
    const y=p.getY(i)-dt*(.39+(i%5)*.15);
    p.setY(i,y<.25?5:y);p.setX(i,p.getX(i)+Math.sin(i+t)*dt*.18);
   }
   p.needsUpdate=true;
  }else if(temaNo===3)kar.material.opacity=.58+.21*Math.sin(t*1.9);
 }
 return {giydir,kare};
}
