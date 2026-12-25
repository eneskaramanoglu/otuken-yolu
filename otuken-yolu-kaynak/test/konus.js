// npm run derle && npm run test:ses. Ses kaynağı Chromium'un yapay mikrofonudur.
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
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--enable-unsafe-swiftshader']});
 try{
  const hatalar=[];
  async function sayfa(width,height){
   const p=await b.newPage({viewport:{width,height},hasTouch:width<500,reducedMotion:'reduce',permissions:['microphone']});
   p.setDefaultTimeout(18000);
   p.on('pageerror',e=>{console.error(e);hatalar.push(e.message)});
   await p.route(/fonts\.googleapis/,r=>r.fulfill({contentType:'text/css',body:''}));
   await p.addInitScript(()=>{
    localStorage.setItem('otuken-gor','sade');
    window.izler=[];
    const gum=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia=async opts=>{
     if(window.ret)throw new DOMException('İzin yok','NotAllowedError');
     const a=await gum(opts);izler.push(...a.getTracks());
     if(window.gecik)await new Promise(ok=>setTimeout(ok,400));
     return a;
    };
    window.RTCPeerConnection=class extends RTCPeerConnection{constructor(o){super(o);window.bag=this}};
    window.enerji=async()=>{
     const rapor=await window.bag.getStats();
     return [...rapor.values()].find(i=>i.type==='inbound-rtp'&&i.kind==='audio')?.totalAudioEnergy||0;
    };
   });
   await p.goto(url);await p.click('#menu-konus');
   assert.equal(await p.getAttribute('#konus-yardim [data-konus-mod=bas]','aria-pressed'),'true');
   if(width<500){
    await p.tap('#konus-yardim [data-konus-mod=tek]');await p.reload();await p.click('#menu-konus');
    assert.equal(await p.getAttribute('#konus-yardim [data-konus-mod=tek]','aria-pressed'),'true');
    await p.click('#konus-yardim [data-konus-mod=bas]');
   }
   await p.click('#konus-odalar');
   assert(await p.isVisible('#nB'));return p;
  }
  const [a,t]=await Promise.all([sayfa(1280,820),sayfa(390,844)]);
  await a.fill('#nB','Alp');await a.click('#kurG');await a.waitForSelector('#cub [data-a=davet]');
  const kod=(await a.textContent('#cub')).match(/kodu: ([A-Z]{5})/)[1];
  assert(await a.isVisible('#konus'));
  const hal=(p,d)=>p.waitForSelector('#telsiz[data-hal='+d+']');
  const bagla=async p=>{await p.click('#konus');await p.click('#konus-katil')};
  await bagla(a);await hal(a,'bekle');
  assert.equal(await a.evaluate(()=>izler.length),0);
  assert.equal([...h.keys()].some(k=>k.startsWith('ses:')),false);
  await t.fill('#nB','Bilge');await t.fill('#kod',kod);await t.click('#katilB');
  await hal(t,'kapali');
  assert(await t.isVisible('#konus span'));
  const durum=await a.textContent('#bol');
  const cevap=await a.request.post(url+'/api/oda',{data:{is:'ses',kod,taraf:'G',tok:'digeroyuncu'}});
  assert.equal((await cevap.json()).dolu,1);
  await bagla(t);
  await Promise.all([a,t].map(p=>hal(p,'hazir')));
  console.log('Bağlantı hazır');
  for(const p of [a,t])assert.equal(await p.evaluate(()=>izler.length),0);
  const sustu=async p=>{await hal(p,'hazir');assert(await p.evaluate(()=>izler.every(i=>i.readyState==='ended')))};
  await a.keyboard.down('v');await hal(t,'dinle');await t.waitForFunction(async()=>await enerji()>0.00001);
  await a.keyboard.up('v');await sustu(a);await hal(t,'hazir');
  await t.waitForTimeout(650);const once=await t.evaluate(()=>enerji());await t.waitForTimeout(650);
  assert(Math.abs(await t.evaluate(()=>enerji())-once)<0.00001);
  console.log('V tuşu ve ses kesilmesi geçti');
  await a.keyboard.down('v');await hal(t,'dinle');
  await a.context().setOffline(true);await a.keyboard.up('v');await hal(a,'kapali');
  assert(await a.evaluate(()=>izler.every(i=>i.readyState==='ended')));
  await a.context().setOffline(false);
  await Promise.all([a,t].map(p=>hal(p,'hazir')));
  await sustu(a);await sustu(t);
  console.log('Ağ kesintisinden sonra sesli sohbet mikrofon kapalı olarak geri geldi.');
  await t.hover('#konus');await t.mouse.down();await hal(a,'dinle');
  await a.waitForFunction(async()=>await enerji()>0.00001);
  await t.mouse.move(1,300);await t.mouse.up();await sustu(t);await hal(a,'hazir');
  console.log('Ters yönde ses ve düğmenin dışında bırakma geçti');
  const mod=async (p,m)=>{
   await p.click('#konus-ayar');await p.click('#konus-panel [data-konus-mod='+m+']');
   assert.equal(await p.getAttribute('#telsiz','data-mod'),m);
   await p.click('#konus-ayar');
  };
  await mod(t,'tek');await sustu(t);
  assert.equal(await t.textContent('#konus span'),'Sessiz');
  const ilk=await a.evaluate(()=>enerji());
  await t.tap('#konus');await hal(a,'dinle');await hal(t,'konus');
  await a.waitForFunction(async deger=>await enerji()>deger+0.00001,ilk);
  assert.equal(await t.getAttribute('#konus','aria-pressed'),'true');
  await t.tap('#konus');await sustu(t);await hal(a,'hazir');
  assert.equal(await t.getAttribute('#konus','aria-pressed'),'false');
  for(const tus of ['v','Space','Enter']){
   await t.focus('#konus');await t.keyboard.down(tus);await t.keyboard.down(tus);await t.keyboard.up(tus);
   await hal(a,'dinle');await t.keyboard.press(tus);await sustu(t);await hal(a,'hazir');
  }
  await t.click('#konus');await hal(a,'dinle');await t.keyboard.press('Escape');await sustu(t);await hal(a,'hazir');
  await t.click('#konus');await hal(a,'dinle');await t.evaluate(()=>window.dispatchEvent(new Event('blur')));
  await sustu(t);await hal(a,'hazir');
  await t.evaluate(()=>window.gecik=true);await t.click('#konus');await t.click('#konus');
  await t.waitForTimeout(900);await sustu(t);await hal(a,'hazir');
  await t.evaluate(()=>window.gecik=false);await t.click('#konus');await hal(a,'dinle');
  await mod(t,'bas');await sustu(t);await hal(a,'hazir');
  console.log('Tek dokunuş, tuş tekrarı, izin sırasında kapatma, Esc, odak ve mod değişimi geçti');
  await t.evaluate(()=>window.gecik=true);await t.click('#konus');await t.waitForTimeout(900);await sustu(t);
  await t.evaluate(()=>window.ret=true);await t.click('#konus');await t.waitForSelector('#konus-durum:not(:empty)');
  assert.match(await t.textContent('#konus-durum'),/iznini/);
  await a.keyboard.down('v');await hal(t,'dinle');await a.evaluate(()=>window.dispatchEvent(new Event('blur')));
  await a.keyboard.up('v');await sustu(a);await hal(t,'hazir');
  assert.equal(await a.textContent('#bol'),durum);
  await mod(a,'tek');await a.click('#konus');await hal(t,'dinle');
  await t.click('#hazirim');await a.click('#hazirim');
  await a.waitForSelector('#oyun:not(.lobide) [data-k="16"]');
  await hal(a,'konus');await hal(t,'dinle');
  await a.click('#cik');
  await hal(t,'kapali');assert(await a.evaluate(()=>izler.every(i=>i.readyState==='ended')));
  assert.deepEqual(hatalar,[]);console.log('İzin gecikmesi, izin reddi, odak kaybı ve odadan çıkış geçti');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>sunucu.close());
