// npm run derle && npm run test:sancak
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--enable-unsafe-swiftshader']});
 try{
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  const hatalar=[];
  p.on('pageerror',e=>hatalar.push(e.message));
  p.setDefaultTimeout(12000);
  await p.route(/fonts\.googleapis/,r=>r.fulfill({body:'',contentType:'text/css'}));
  await p.goto(pathToFileURL(path.resolve(__dirname,'../site/index.html')).href);
  await p.waitForFunction(()=>!!window.oyun3b);
  await p.tap('#secenek-ac');
  await p.tap('#basla');
  await p.waitForSelector('#oyun.d3 .kart-adet');
  const kayit=()=>p.evaluate(()=>localStorage.getItem('otuken-yerel'));
  const ilk=await kayit(),s=JSON.parse(ilk).S;
  assert.match(await p.innerText('.kart-adet'),/12 açık\s*8 kapalı\s*6 kart seçilebilir/);
  assert.equal(await p.locator('#takip-ac .u-rail').count(),1);
  const yol=async(g,t)=>{
   const durum=await p.evaluate(()=>{
    const hat=document.querySelector('#takip-ac .u-rail').getBoundingClientRect();
    const adim=el=>Math.round((el.getBoundingClientRect().x-hat.x)*28/hat.width);
    const konum=k=>adim(document.querySelector('.u-loc.u-'+k));
    const simgeler=[...document.querySelectorAll('#takip-ac .u-reward')].filter(el=>el.offsetWidth);
    return [konum('g'),konum('t'),simgeler.map(x=>x.querySelector('use').getAttribute('href'))];
   });
   const simge=n=>['#i-yarmak','#i-er','#i-tekrar','#i-kale'].slice(Math.floor(n/3));
   assert.deepEqual(durum,[14+g,g+t,[...simge(g),...simge(t)]]);
   assert.equal(await p.innerText('.y-gap'),(14-t)+' adım fark');
  };
  await yol(0,0);
  for(const [width,height] of [[390,844],[844,390],[320,640],[1280,800]]){
   await p.setViewportSize({width,height});await p.waitForTimeout(420);
   const noktalar=await p.evaluate(n=>Array.from({length:n},(_,i)=>oyun3b.screen(oyun3b.where.card(i))),s.lay.length);
   const r=await p.locator('#deste-say').boundingBox();
   assert.equal(noktalar.length,20);
   for(const [x,y] of noktalar)assert(x>r.x&&y>r.y&&x<r.x+r.width&&y<r.y+r.height,'Kart masa dışında');
  }
  await p.tap('#bakis-ac');await p.tap('[data-g=harita]');
  await p.waitForSelector('#tahta3[data-bakis=harita]');
  await p.waitForTimeout(500);
  const yukseklik=await p.evaluate(()=>{
   const y=r=>oyun3b.screen(oyun3b.where.reg(r))[1];
   return (y('KAN')-y('ALT'))/document.querySelector('#sahne').clientHeight;
  });
  assert(yukseklik>.3,'Harita yakın görünümde dikey sıkıştı');
  await p.tap('#bakis-ac');await p.tap('[data-g=genel]');
  await p.waitForSelector('#tahta3[data-bakis=genel]');await p.waitForTimeout(450);
  const i=s.lay.findIndex(c=>!c.up);
  const kapali=await p.evaluate(i=>oyun3b.screen(oyun3b.where.card(i)),i);
  await p.touchscreen.tap(kapali[0],kapali[1]-12);
  await p.waitForSelector('#cub .ik [data-a=kapa]');
  assert.match(await p.innerText('#cub'),/Kapalı kart/);
  assert.equal(await p.locator('#cub [data-a=sat],#cub [data-a=oyna]').count(),0);
  const geri=()=>p.evaluate(()=>window.otukenGeri());
  await geri();
  await p.tap('#takip-ac');
  await p.waitForSelector('#tahta3.yol-yakin');
  await geri();
  await p.waitForSelector('#takip-ac[aria-pressed=false]');
  assert.equal(await kayit(),ilk);
  // Yalnız tarayıcı testine ait kayıtla ortada ve yakalamadan hemen önce dene.
  for(const [g,t] of [[4,6],[12,13]]){
   // Çalışan oyunun pagehide kaydı test verisinin üzerine yazmasın.
   await p.tap('#masa-menu-ac');
   await p.tap('[data-masa-tus=cik]');
   await p.waitForSelector('#giris');
   await p.evaluate(([g,t])=>{
    const x=JSON.parse(localStorage.getItem('otuken-yerel'));
    x.S.p.G.track=g;x.S.p.T.track=t;
    localStorage.setItem('otuken-yerel',JSON.stringify(x));
   },[g,t]);
   await p.reload();await p.waitForFunction(()=>!!window.oyun3b);
   await p.tap('#hizli-devam');await p.waitForSelector('#oyun.d3 .kart-adet');
   await yol(g,t);
  }
  assert.deepEqual(hatalar,[]);
  console.log('Kart yerleşimi, kapalı kart, yakın görünüm, kayıt ve iki tarafın ödül simgeleri geçti.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
