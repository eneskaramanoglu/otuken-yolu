// npm run derle && npm run test:ekran
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--enable-unsafe-swiftshader']});
 try{
  const p=await b.newPage({hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(15000);
  await p.route(/fonts\.googleapis/,r=>r.fulfill({body:'',contentType:'text/css'}));
  const c=await p.context().newCDPSession(p);
  async function boyut([width,height,top,right,bottom,left]){
   await p.setViewportSize({width,height});
   await c.send('Emulation.setSafeAreaInsetsOverride',{insets:{top,right,bottom,left}});
   return async (...ids)=>{
    for(const id of ids){
     const r=await p.locator(id).boundingBox();
     assert(r&&r.x>=left-1&&r.y>=top-1&&r.x+r.width<=width-right+1&&r.y+r.height<=height-bottom+1,
      width+'×'+height+' '+id+' alan dışında '+JSON.stringify(r));
    }
   };
  }
  const telefon=[390,844,47,0,34,0],kontrol=await boyut(telefon);
  await p.goto(pathToFileURL(path.resolve(__dirname,'../site/index.html')).href);
  await p.waitForFunction(()=>!!window.oyun3b);
  await kontrol('#giris .gt');
  await p.tap('#cihaz');await kontrol('#cihaz-pano');
  // Tarayıcı kilidi reddederse seçim ve tam ekran geri alınmalı.
  if(await p.isVisible('#yon')){
   await p.evaluate(()=>{screen.orientation.lock=async()=>{throw Error('desteklenmiyor')}});
   await p.selectOption('#yon','yatay');
   await p.waitForFunction(()=>!document.querySelector('#yon').disabled);
   assert.equal(await p.inputValue('#yon'),'oto');
   assert.equal(await p.evaluate(()=>!!document.fullscreenElement),false);
   assert.match(await p.textContent('#yon-bilgi'),/uygulanamadı/);
  }
  await p.tap('#cihaz-pano [data-kapat]');await p.tap('#basla');
  await p.waitForSelector('#oyun.d3');
  const kayit=()=>p.evaluate(()=>localStorage.getItem('otuken-yerel'));
  const ilk=await kayit(),i=JSON.parse(ilk).S.lay.findLastIndex(x=>x.up&&!x.gone);
  await p.waitForTimeout(400);
  const xy=await p.evaluate(i=>oyun3b.screen(oyun3b.where.card(i)),i);
  await p.touchscreen.tap(...xy);await p.waitForSelector('#cub .hamle-plan');
  for(const olcu of [telefon,[844,390,0,0,21,48],[844,390,0,48,21,0],[600,960,28,0,24,0],
     [820,550,0,0,24,24],[960,600,24,0,24,0],[768,1024,20,0,20,0],[1024,768,0,0,24,32],[1280,800,24,0,24,0],[1024,1366,32,0,24,0],
     [1366,1024,0,28,18,0],[320,640,22,0,18,0]]){
   const sinir=await boyut(olcu);
   await p.waitForTimeout(300);
   await sinir('#oyun','.ust','#mG','#mT','#sahne','#cub','#masa-menu-ac','#cub [data-a=sat]');
   const [sahne,cub]=await Promise.all(['#sahne','#cub'].map(id=>p.locator(id).boundingBox()));
   assert(sahne.height>130&&sahne.width>240);
   // Yatayda WebGL tuvali L biçiminde kırpılır. İki oyun alanını ve
   // üç yapı kartını ayrı kontrol et, boş köşeyi masa olarak sayma.
   for(const alan of ['#deste-say','#atlas-cerceve']){
    const r=await p.locator(alan).boundingBox();
    assert(r&&r.width>0&&r.height>0);
    assert(cub.x>=r.x+r.width-1||cub.y>=r.y+r.height-1,'Hamle paneli kapattı '+alan);
   }
   const yapilar=await p.evaluate(ks=>ks.map(k=>oyun3b.screen(oyun3b.where.lm(k))),JSON.parse(ilk).S.lmFace);
   for(const [x,y] of yapilar)assert(x>=sahne.x&&x<sahne.x+sahne.width&&y>=sahne.y&&y<cub.y,'Yapı görünmüyor');
   await p.tap('#masa-menu-ac');await sinir('#masa-menu');
   await p.tap('[data-masa-tus=cihaz]');await p.waitForSelector('#cihaz-pano[open]');await sinir('#cihaz-pano');
   await p.evaluate(()=>window.otukenGeri());
   assert.equal(await kayit(),ilk);
   console.log(olcu.slice(0,2).join('×')+' · masa, seçim ve cihaz menüsü güvenli alanda');
  }
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
