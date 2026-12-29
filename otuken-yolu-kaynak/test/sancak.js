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
  await p.goto(pathToFileURL(path.resolve(__dirname,'../site/android.html')).href);
  await p.waitForFunction(()=>!!window.oyun3b);
  await p.tap('#secenek-ac');
  await p.tap('#basla');
  await p.waitForSelector('#oyun.d3 .kart-adet');
  const kayit=()=>p.evaluate(()=>localStorage.getItem('otuken-yerel'));
  const ilk=await kayit(),s=JSON.parse(ilk).S;
  assert.match(await p.innerText('.kart-adet'),/12 açık\s*8 kapalı\s*6 kart seçilebilir/);
  assert.equal(await p.locator('.mini .m2 .ilerleme:visible').count(),0);
  assert.equal(await p.locator('.mini .m2 .ilerleme').count(),4);
  assert(await p.isVisible('.gezi-baslat'));
  const kart=()=>p.getAttribute('#gezi-resim','data-kart');
  const bolge=await p.locator('#deste-say').boundingBox();
  await p.tap('[data-gez=kart]');
  const ilkKart=await kart();
  const acik=s.lay.filter(x=>x.up&&x.r===Math.max(...s.lay.map(k=>k.r))).map(x=>x.id);
  const gezilen=[];
  for(let i=0;i<acik.length;i++){
   gezilen.push(await kart());
   await p.tap('[data-yon="1"]');
  }
  assert.deepEqual(gezilen.sort(),acik.sort());
  assert.equal(await kart(),ilkKart);
  await p.tap('[data-yon="-1"]');
  assert.notEqual(await kart(),ilkKart);
  const g=await p.locator('#gezi-resim').boundingBox();
  const cdp=await p.context().newCDPSession(p);
  for(const [type,dx] of [['touchStart',28],['touchMove',-28],['touchEnd',0]]){
   await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:dx?[{x:g.x+g.width/2+dx,y:g.y+g.height/2}]:[]});
  }
  assert.equal(await kart(),ilkKart);
  assert(!(await p.isVisible('#mercek')));
  await p.tap('#gezi-harita');
  assert(!(await p.isVisible('#kart-gezi')));
  await p.tap('#gezi-don');
  assert.equal(await kart(),ilkKart);
  assert.deepEqual(await p.locator('#deste-say').boundingBox(),bolge);
  await p.tap('#gezi-resim');await p.waitForSelector('#mercek[open]');
  await p.evaluate(()=>window.otukenGeri());
  await p.tap('[data-a=kapa]');
  const sira=p.locator('.yapi-sirasi [data-l]:visible');
  assert.deepEqual(await sira.evaluateAll(bs=>bs.map(b=>b.dataset.l)),s.lmFace);
  for(const k of s.lmFace){
   const b=p.locator('.yapi-sirasi [data-l='+k+']');
   assert(await b.locator('.yapi-manzara').evaluate(el=>getComputedStyle(el).backgroundImage!=='none'));
   assert.equal(await b.locator('.fiyat').innerText(),'6');
   const ad=await b.locator('strong').innerText();
   await b.tap();
   assert.equal(await kart(),k);
   assert.equal(await p.innerText('.plan-ad h2'),ad);
   assert(await p.isDisabled('[data-a=kur]'));
   await p.tap('[data-a=kapa]');
  }
  await sira.first().tap();
  for(const k of s.lmFace){
   assert.equal(await kart(),k);
   assert(await p.isVisible('[data-a=kur]'));
   await p.tap('[data-yon="1"]');
  }
  await p.tap('[data-a=kapa]');
  assert.equal(await kayit(),ilk);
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
   if(width>height){
    assert.equal(await p.locator('.mini .m2 .ilerleme:visible').count(),4);
    assert.equal(await p.locator('.bakislar button[aria-pressed=true]').innerText(),'Tüm masa');
   }
   const noktalar=await p.evaluate(n=>Array.from({length:n},(_,i)=>oyun3b.screen(oyun3b.where.card(i))),s.lay.length);
   const r=await p.locator('#deste-say').boundingBox();
   assert.equal(noktalar.length,20);
   for(const [x,y] of noktalar)assert(x>r.x&&y>r.y&&x<r.x+r.width&&y<r.y+r.height,'Kart masa dışında');
  }
  await p.tap('#bakis-ac');await p.tap('.gz [data-g=harita]');
  await p.waitForSelector('#tahta3[data-bakis=harita]');
  await p.waitForTimeout(500);
  const yukseklik=await p.evaluate(()=>{
   const y=r=>oyun3b.screen(oyun3b.where.reg(r))[1];
   return (y('KAN')-y('ALT'))/document.querySelector('#sahne').clientHeight;
  });
  assert(yukseklik>.3,'Harita yakın görünümde dikey sıkıştı');
  await p.tap('#bakis-ac');await p.tap('.gz [data-g=genel]');
  await p.waitForSelector('#tahta3[data-bakis=genel]');await p.waitForTimeout(450);
  const i=s.lay.findIndex(c=>!c.up);
  const kapali=await p.evaluate(i=>oyun3b.screen(oyun3b.where.card(i)),i);
  await p.touchscreen.tap(kapali[0],kapali[1]-12);
  await p.waitForSelector('#cub .ik [data-a=kapa]');
  assert.match(await p.innerText('#cub'),/Kapalı kart/);
  assert(!(await p.isVisible('#kart-gezi')));
  assert.equal(await p.locator('#cub [data-a=sat],#cub [data-a=oyna]').count(),0);
  const geri=()=>p.evaluate(()=>window.otukenGeri());
  await geri();
  await p.tap('#takip-ac');
  await p.waitForSelector('#tahta3.yol-yakin');
  await geri();
  await p.waitForSelector('#takip-ac[aria-pressed=false]');
  assert.equal(await kayit(),ilk);
  // Yalnız tarayıcı testine ait kayıtla ortada ve yakalamadan hemen önce dene.
  assert.equal(await sira.count(),0,'Yatay masadaki üç boyutlu yapılar tekrarlanmamalı');
  await p.setViewportSize({width:320,height:600});
  for(const [g,t] of [[4,6],[12,13]]){
   // Çalışan oyunun pagehide kaydı test verisinin üzerine yazmasın.
   await p.tap('#masa-menu-ac');
   await p.tap('[data-masa-tus=cik]');
   await p.waitForSelector('#giris');
   await p.evaluate(([g,t])=>{
    const x=JSON.parse(localStorage.getItem('otuken-yerel'));
    x.S.p.G.track=g;x.S.p.T.track=t;
    x.S.lmFace.pop();
    x.S.p[x.S.turn].coins=9;
    localStorage.setItem('otuken-yerel',JSON.stringify(x));
   },[g,t]);
   await p.reload();await p.waitForFunction(()=>!!window.oyun3b);
   await p.tap('#hizli-devam');await p.waitForSelector('#oyun.d3 .kart-adet');
   await yol(g,t);
   assert.equal(await sira.count(),g===4?2:1);
   assert(await p.locator('#cub').evaluate(b=>b.scrollHeight<=b.clientHeight+1),'Yapı sırası taşmamalı');
  }
  const sonYapi=await sira.first().getAttribute('data-l');
  await sira.first().tap();
  assert(await p.isEnabled('[data-a=kur]'));
  await p.tap('[data-a=kur]');
  await p.waitForFunction(k=>JSON.parse(localStorage.getItem('otuken-yerel')).S.lmFace.indexOf(k)===-1,sonYapi);
  assert.equal(await sira.count(),0);
  assert.deepEqual(hatalar,[]);
  console.log('Kart yerleşimi, kapalı kart, yakın görünüm, kayıt ve iki tarafın ödül simgeleri geçti.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
