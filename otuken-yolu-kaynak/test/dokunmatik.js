// npm run derle && npm run test:dokunma
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--enable-unsafe-swiftshader']});
 try{
  for(const [width,height] of [[360,720],[690,342]]){
   const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(10000);
   await p.route(/fonts\.googleapis/,r=>r.fulfill({body:'',contentType:'text/css'}));
   await p.goto(pathToFileURL(path.resolve(__dirname,'../site/android.html')).href);
   await p.waitForFunction(()=>!!window.oyun3b);
   await p.tap('#basla');await p.waitForSelector('#oyun.d3');
   const c=await p.context().newCDPSession(p);
   const dokun=(type,...ps)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:ps.map(([x,y],id)=>({x,y,id}))});
   const kayit=()=>p.evaluate(()=>localStorage.getItem('otuken-yerel'));
   const ilk=await kayit(),adim=JSON.parse(ilk).S.lay.findLastIndex(x=>x.up&&!x.gone);
   const tut=async xy=>{await dokun('touchStart',xy);await p.waitForSelector('#mercek[open]');await dokun('touchEnd')};
   const geri=()=>p.evaluate(()=>window.otukenGeri());
   const sahne=await p.locator('#sahne').boundingBox(),x=sahne.x+sahne.width/2,y=sahne.y+sahne.height/2;
   await dokun('touchStart',[x-40,y],[x+40,y]);
   await dokun('touchMove',[x-86,y],[x+86,y]);
   await dokun('touchEnd');await p.waitForSelector('#olcek-sifirla');
   await dokun('touchStart',[x,y]);await dokun('touchMove',[x-75,y+45]);await dokun('touchEnd');
   assert.equal(await p.locator('.hamle-plan').count(),0);
   await p.tap('#olcek-sifirla');await p.waitForSelector('#olcek-sifirla',{state:'hidden'});
   const coord=()=>p.evaluate(i=>window.oyun3b.screen(window.oyun3b.where.card(i)),adim);
   await tut(await coord());assert(await p.isVisible('#mercek [data-secim]'));
   await p.tap('#mercek [data-secim]');await p.waitForSelector('#cub .hamle-plan');
   assert(await p.isVisible('#cub [data-a=sat]'));await geri();
   await p.tap('#masa-menu-ac');await p.tap('[data-masa-tus=gor]');
   await p.waitForSelector('#diz .ac');
   const kart=p.locator('#diz .ac').first();
   await kart.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
   // Sade görünüme geçince ResizeObserver kart dizilimini tekrar oluşturur.
   await p.waitForTimeout(350);
   const rect=await kart.boundingBox();
   await tut([rect.x+rect.width/2,rect.y+rect.height/2]);await geri();
   assert.equal(await kayit(),ilk);assert.deepEqual(errors,[]);
   console.log(width+'×'+height+' · Yakınlaştırma, kaydırma, kart inceleme, sade masa ve geri dönüş geçti.');
   await p.close();
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
