// Yerel oda hizmetinde bağlantı ve kayıp yanıt testi. npm run derle && npm run test:kurtarma
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const oda=require('../site/api/oda.js');
const h=new Map(),cache={get:async k=>structuredClone(h.get(k)),set:async(k,v)=>h.set(k,structuredClone(v))};
globalThis[Symbol.for('@vercel/request-context')]={get:()=>({cache})};
const sunucu=http.createServer(async(q,s)=>{
 if(q.url==='/api/oda'){
  let body='';for await(const data of q)body+=data;
  q.body=body;return oda(q,s);
 }
 const dosya=new URL(q.url,'http://localhost').pathname;
 if(!/^\/(?:|three\.min\.js|masa\/[a-z0-9.-]+|favicon\.svg)$/.test(dosya)){s.writeHead(404);s.end();return}
 const res=fs.readFileSync(path.join(__dirname,'../site',dosya==='/'?'index.html':dosya));
 s.setHeader('Content-Type',dosya==='/'?'text/html; charset=utf-8':dosya.endsWith('.js')?'text/javascript':dosya.endsWith('.mp3')?'audio/mpeg':'image/webp');s.end(res);
});
(async()=>{
 await new Promise(ok=>sunucu.listen(0,'127.0.0.1',ok));
 const url='http://127.0.0.1:'+sunucu.address().port;
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--enable-unsafe-swiftshader']});
 const hatalar=[];
 async function sayfa(){
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'});
  p.setDefaultTimeout(14000);
  p.on('pageerror',e=>{console.error(e);hatalar.push(e.message)});
  await p.route(/fonts\.googleapis/,r=>r.fulfill({body:'',contentType:'text/css'}));
  await p.addInitScript(()=>localStorage.setItem('otuken-gor','sade'));
  await p.goto(url);return p;
 }
 const bekle=ms=>new Promise(r=>setTimeout(r,ms));
 const arada=(p,v)=>p.evaluate(v=>{
  Object.defineProperty(document,'hidden',{value:v,configurable:true});
  document.dispatchEvent(new Event('visibilitychange'));
 },v);
 const sat=async p=>{
  await p.locator('#diz .ac').first().click();
  await p.click('#cub [data-a=sat]');
 };
 try{
  const [g,t]=await Promise.all([sayfa(),sayfa()]);
  await g.click('#s2');await g.fill('#nB','Alp');await g.click('#kurG');
  await g.waitForSelector('#hazirim');
  const kod=(await g.textContent('#cub')).match(/kodu: ([A-Z]{5})/)[1];
  const masa=()=>[...h.values()].find(x=>x?.code===kod);
  await t.click('#s2');await t.fill('#nB','Bilge');await t.fill('#kod',kod);await t.click('#katilB');
  await t.click('#hazirim');await g.click('#hazirim');
  for(const p of [t,g])await p.waitForSelector('#oyun:not(.lobide) #diz [data-k]');
  const ilk=masa().rev;
  await t.context().setOffline(true);
  await t.waitForSelector('#baglan-tekrar');
  assert.equal(await t.locator('#cub [data-a=sat]').count(),0);
  await t.context().setOffline(false);
  await t.waitForSelector('#baglan-tekrar',{state:'hidden'});
  assert.equal(masa().rev,ilk);
  // Bir oyuncuda sunucu yanıtını, diğerinde isteğin kendisini kaybet.
  for(const [p,sonra] of [[t,true],[g,false]]){
   const kayit=[],once=masa().rev;
   let kes=true;
   await p.route('**/api/oda',async r=>{
    const x=r.request().postDataJSON();
    if(x.komut==='hamle'){
     kayit.push(x.rev);
     if(kes){kes=false;if(sonra)await r.fetch();return r.abort('failed')}
    }
    if(x.kontrol)kayit.push('kontrol');
    return r.continue();
   });
   await sat(p);await p.waitForSelector('#baglan-tekrar');
   await p.waitForSelector('#baglan-tekrar',{state:'hidden'});
   await p.waitForFunction(rev=>JSON.parse(localStorage.getItem('otuken-donus')).rev>rev,once);
   assert.equal(masa().rev,once+1);
   assert.deepEqual(kayit,sonra?[once,'kontrol']:[once,'kontrol',once]);
   await p.unroute('**/api/oda');
   console.log(sonra?'Kayıp yanıtta tekrar gönderilmedi.':'Kaybolan komut sürüm kontrolünden sonra bir kez işlendi.');
   await bekle(1600);
  }
  await arada(t,true);await bekle(500);
  assert([...h.values()].some(v=>v?.ara));
  await arada(t,false);await t.waitForSelector('#baglan-tekrar',{state:'hidden'});
  await t.reload();await t.click('#donus-ac');await t.waitForSelector('#oyun:not(.lobide) #diz [data-k]');
  assert.equal(masa().rev,ilk+2);assert.equal(masa().kayit.adim.length,2);
  // Sunucu kaydetti ama teyit gelmeden sayfa kapandı. Dönüşte komutu tekrarlama.
  let deneme=0;
  await t.route('**/api/oda',async r=>{
   if(r.request().postDataJSON().komut==='hamle'){
    deneme++;await r.fetch();return r.abort('failed');
   }
   return r.continue();
  });
  await sat(t);await t.waitForSelector('#baglan-tekrar');
  await t.reload();await t.click('#donus-ac');await t.waitForSelector('#oyun:not(.lobide) #diz [data-k]');
  assert.equal(deneme,1);assert.equal(masa().kayit.adim.length,3);
  assert.equal(await t.evaluate(()=>JSON.parse(localStorage.getItem('otuken-donus')).bekliyor),false);
  await t.click('#masa-menu-ac');await t.click('[data-masa-tus=cik]');
  assert(!await t.isVisible('#donus'));
  await t.click('#s1');await t.click('#basla');await sat(t);
  const yerel=()=>t.evaluate(()=>JSON.parse(localStorage.getItem('otuken-yerel')).S);
  const s=await yerel();await t.reload();await t.click('#donus-ac');await t.waitForSelector('#diz .ac');
  assert.deepEqual(await yerel(),s);
  await t.click('#masa-menu-ac');await t.click('[data-masa-tus=cik]');
  await t.click('#s3');await t.selectOption('#taraf','G');await t.click('#tek-basla');
  await arada(t,true);await bekle(1600);
  assert.equal(await t.evaluate(()=>JSON.parse(localStorage.getItem('otuken-bot')).gunluk.adim.length),0);
  await arada(t,false);
  await t.waitForFunction(()=>JSON.parse(localStorage.getItem('otuken-bot')).gunluk.adim.length>0);
  assert.deepEqual(hatalar,[]);
  console.log('Çevrimdışı kilidi, arka plan, odadan ve yerel kayıttan dönüş doğrulandı.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>sunucu.close());
