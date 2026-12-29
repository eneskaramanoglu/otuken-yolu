/* Resimleri tek sayfadan al. Yapıların metin ve maliyetleri oyun verisinden gelir. */
function makeDecor({T,cv,tex,loadImage,wake,RC,icon,badge,rr,tileFx}){
 const panels=['SUY','ERG','DEM','OTA','BBK','BIN','CAN'];
 const murals={},backs=[null],backColors=['','#082e49','#064b34','#240e12'];
 const get=id=>loadImage('susleme',id);
 const [rug,rx]=cv(1470,1070),rugTex=tex(rug);
 rx.fillStyle='#6c1319';rx.fillRect(0,0,rug.width,rug.height);
 // Varsayılan sırtta arma, sonraki kartın örtmediği üst yarıda kalır.
 const sancak=new Image();
 sancak.onload=giydir;
 sancak.src='data:image/svg+xml;base64,__SANCAK__';
 function sancakCiz(x,ch){
  x.save();
  const fon=x.createRadialGradient(310,260,10,310,330,560);
  fon.addColorStop(0,'#a22631');fon.addColorStop(.65,'#691525');fon.addColorStop(1,'#310d17');
  x.fillStyle=fon;x.fillRect(0,0,620,844);
  x.strokeStyle='#ffc48a22';x.lineWidth=3;
  for(let i=-850;i<1500;i+=54){
   x.beginPath();x.moveTo(i,0);x.lineTo(i+844,844);x.stroke();
  }
  x.strokeStyle='#f8cb7c';x.lineWidth=9;x.strokeRect(16,16,588,812);
  x.lineWidth=3;x.strokeRect(37,37,546,770);
  if(sancak.naturalWidth)x.drawImage(sancak,98,34,424,424);
  x.fillStyle='#f6c77e';
  for(let i=0;i<ch;i++){
   x.save();x.translate(310+(i-(ch-1)/2)*67,604);x.rotate(Math.PI/4);
   x.fillRect(-16,-16,32,32);x.restore();
  }
  x.restore();
 }
 let kilim,arka;
 get('kilim').then(im=>{kilim=im;giydir()}).catch(()=>{});
 for(let ch=1;ch<=3;ch++){
  const [c,x]=cv(620,844);
  x.fillStyle=backColors[ch];x.fillRect(0,0,c.width,c.height);
  x.strokeStyle='#f3bc60';x.lineWidth=12;x.strokeRect(25,25,570,794);
  backs.push(tex(c));
 }
 get('kart-arkalari').then(im=>{arka=im;giydir()}).catch(()=>{});
 function giydir(){
  if(kilim){
   rx.drawImage(kilim,0,0,rug.width,rug.height);
   if(!temaNo){
    rx.fillStyle='#05383af2';rx.fillRect(0,0,rug.width,rug.height);
    rx.strokeStyle='#ffeeab1c';rx.lineWidth=2;
    for(let i=-1070;i<2540;i+=105){
     rx.beginPath();rx.moveTo(i,0);rx.lineTo(i+1070,1070);
     rx.moveTo(i,0);rx.lineTo(i-1070,1070);rx.stroke();
    }
    rx.strokeStyle='#ddb875';rx.lineWidth=5;rx.strokeRect(6,6,rug.width-12,rug.height-12);
   }else kumasBoyasi(rx,rug.width,rug.height,temalar[temaNo][5],46);
   rugTex.needsUpdate=true;wake();
  }
  if(!arka&&sirtNo)return;
  const im=arka;
  for(let ch=1;ch<=3;ch++){
   const t=backs[ch],c=t.image,x=c.getContext('2d'),w=im?.width/3;
   if(!sirtNo)sancakCiz(x,ch);
   else{
    x.drawImage(im,(ch-1)*w+2,0,w-4,im.height,0,0,c.width,c.height);
    kumasBoyasi(x,c.width,c.height,sirtNo===1?'#067580':'#991933',12);
    x.save();x.translate(c.width/2,c.height/2);x.rotate(Math.PI/4);
    x.fillStyle=sirtNo===1?'#064953':'#641a2e';x.strokeStyle='#ffda88';x.lineWidth=10;
    x.fillRect(-88,-88,176,176);x.strokeRect(-88,-88,176,176);x.rotate(-Math.PI/4);
    x.drawImage(icon(sirtNo===1?'c-at':'c-tulga','#ffda88'),-67,-67,134,134);x.restore();
   }
   t.needsUpdate=true;
  }
  wake();
 }
 get('armalar').then(im=>document.documentElement.style.setProperty('--armalar','url('+im.src+')')).catch(()=>{});
 let sheet;
 get('yapilar').then(im=>{
  sheet=im;
  document.getElementById('cub').style.setProperty('--yapi-resimleri','url('+im.src+')');
  const [coin,cx]=cv(96,96);
  cx.drawImage(im,1350,453,405,406,0,0,96,96);
  document.documentElement.style.setProperty('--yarmak','url('+coin.toDataURL()+')');
  for(const k in murals)paint(k);
  wake();
 }).catch(()=>{});
 function paint(k){
  const t=murals[k],c=t.image,x=c.getContext('2d'),L=LM[k],i=panels.indexOf(k);
  const gradient=(y,h,colors)=>{
   const g=x.createLinearGradient(0,y,0,y+h);
   colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;
  };
  const gold=gradient(0,448,['#fff0a6','#c77b22','#fff3ad','#9d531a','#f7d175']);
  x.save();x.clearRect(0,0,800,448);
  rr(x,0,0,800,448,28);x.clip();x.fillStyle='#371709';x.fillRect(0,0,800,448);
  rr(x,6,6,788,436,21);x.fillStyle=gold;x.fill();
  rr(x,15,15,770,418,15);x.clip();
  x.fillStyle=gradient(0,448,['#e7b672','#fff1ce','#fff6dd','#edc68a']);x.fillRect(0,0,800,448);
  if(sheet){
   const w=sheet.width/4,h=sheet.height/2;
   x.drawImage(sheet,(i%4)*w+4,Math.floor(i/4)*h+3,w-8,h-6,15,15,336,339);
  }
  x.fillStyle=RC[L.reg];x.fillRect(15,351,336,85);
  x.fillStyle='#41200c';x.fillRect(15,346,340,8);x.fillRect(349,15,11,418);
  x.fillStyle=gold;x.fillRect(15,348,336,4);x.fillRect(351,15,7,418);
  x.textAlign='center';x.textBaseline='middle';
  const font=(s,b)=>'bold '+s+'px '+(b?'Georgia,serif':'"Segoe UI",Arial,sans-serif');
  function fit(words,w,size,serif=false){
   do{x.font=font(size--,serif)}while(size>20&&words.some(s=>x.measureText(s).width>w));
  }
  const reg=RN[L.reg];fit([reg],251,49,true);
  x.fillStyle='#fff9e9';x.shadowColor='#241001';x.shadowBlur=4;
  const left=183-(x.measureText(reg).width+62)/2;
  x.drawImage(icon('r-'+L.reg,'#ffffff'),left,364,54,54);x.fillText(reg,214,394);
  x.shadowBlur=0;
  const names=L.name.split(' '),lines=names.length===3?[names.slice(0,2).join(' '),names[2]]:names;
  fit(lines,399,lines.length===1?78:65,true);
  x.fillStyle='#391808';lines.forEach((s,j)=>x.fillText(s,572,lines.length===1?92:62+j*63));
  x.fillStyle=gradient(172,93,['#572710','#301411','#592819']);
  x.fillRect(360,172,425,92);x.fillStyle=gold;x.fillRect(360,173,425,5);x.fillRect(360,258,425,5);
  [...L.sk].forEach((s,i)=>badge(x,s,404+i*67.2,218,30));
  const [a,b]=tileFx(L);
  x.fillStyle='#29150b';fit([a],398,49);
  x.fillText(a,572,b?312:350);
  if(b){fit([b],403,42);x.fillText(b,572,381)}
  x.restore();t.needsUpdate=true;
 }
 function tileMap(k){
  if(!murals[k]){
   const [c]=cv(800,448);murals[k]=tex(c);
   paint(k);
  }
  return murals[k];
 }
 return {backs,rugTex,tileMap,giydir};
}
