// npm run derle && npm run test:performans
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--enable-unsafe-swiftshader']});
 try{
  for(const [width,height,mod] of [[390,844,'orta'],[320,640,'dusuk'],[700,344,'yuksek']]){
   const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:2});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(12000);
   await p.route(/fonts\.googleapis/,r=>r.fulfill({body:'',contentType:'text/css'}));
   await p.addInitScript(()=>{
    window.titresimler=[];
    Object.defineProperty(navigator,'vibrate',{value:n=>{titresimler.push(n);return true}});
   });
   await p.goto(pathToFileURL(path.resolve(__dirname,'../site/android.html')).href);
   await p.waitForFunction(()=>!!window.oyun3b);
   await p.tap('#cihaz');
   assert.equal(await p.isChecked('#secim-titresim'),false);
   await p.selectOption('#kalite',mod);
   await p.check('#secim-titresim');
   await p.tap('#dokun-dene');
   await p.tap('#cihaz-pano [data-kapat]');
   await p.tap('#basla');
   const kare=()=>p.evaluate(()=>oyun3b.info.render.frame);
   const kayit=()=>p.evaluate(()=>localStorage.getItem('otuken-yerel'));
   await p.waitForTimeout(2700);
   const ilk=await kayit(),i=JSON.parse(ilk).S.lay.findLastIndex(c=>c.up&&!c.gone);
   const n=await kare();await p.waitForTimeout(1150);
   const bos=await kare()-n;
   if(mod==='dusuk')assert.equal(bos,0,'Tasarruf modunda durağan masaya çizim');
   if(mod==='orta')assert(bos>0&&bos<16,'Bekleme hızı');
   const r=await p.locator('#sahne').boundingBox();
   const xy=await p.evaluate(i=>{
    const konum=()=>oyun3b.where.card(i)[1].toFixed(3);
    window.ornekler=[];window.izleKarti=true;
    const oku=()=>{
     const c=document.querySelector('#sahne canvas'),a=document.querySelector('#sahne canvas+canvas');
     ornekler.push([c.height,konum(),a?.getBoundingClientRect().width]);
     if(izleKarti)requestAnimationFrame(oku);
    };
    oku();return oyun3b.screen(oyun3b.where.card(i));
   },i);
   await p.touchscreen.tap(...xy);
   await p.waitForSelector('#cub .hamle-plan');
   await p.waitForTimeout(800);
   const frames=await p.evaluate(()=>{izleKarti=false;return ornekler});
   assert.equal(new Set(frames.map(a=>a[0])).size,1,'Seçimde tuval yeniden boyutlandı');
   assert.deepEqual(await p.locator('#sahne').boundingBox(),r);
   const ara=new Set(frames.map(a=>mod==='dusuk'?a[2]:a[1]).filter(Boolean));
   assert(ara.size>=3,'Kart ara konumlardan geçmeli');
   assert.equal(await p.locator('#sahne canvas').count(),1);
   assert.deepEqual(await p.evaluate(()=>titresimler),[16,8]);
   await p.evaluate(()=>window.otukenGeri());
   await p.waitForTimeout(580);
   assert.equal(await p.locator('#sahne canvas').count(),1);
   assert.equal(await kayit(),ilk);
   assert.deepEqual(errors,[]);
   await p.reload();assert.equal(await p.inputValue('#kalite'),mod);
   assert(await p.isChecked('#secim-titresim'));
   console.log(width+'×'+height+' · '+mod+' · beklemede '+bos+' çizim / 1,15 sn · '+ara.size+' kart konumu');
   await p.close();
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
