// Dört bağımsız tarayıcı oturumu, Chromium'un yapay mikrofonu ve bellekteki hesaplar.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {randomBytes}=require('node:crypto');
const {oda,db,cihaz}=require('./hesap');
const app=http.createServer(async(q,s)=>{
 if(q.url==='/api/oda'){
  let body='';for await(const veri of q)body+=veri;
  q.body=body;return oda(q,s);
 }
 const dosya=new URL(q.url,'http://localhost').pathname;
 if(!/^\/(?:|three\.min\.js|masa\/[a-z0-9.-]+|favicon\.svg)$/.test(dosya)){s.writeHead(404);return s.end()}
 const veri=fs.readFileSync(path.join(__dirname,'../site',dosya==='/'?'index.html':dosya));
 s.setHeader('Content-Type',dosya==='/'?'text/html; charset=utf-8':dosya.endsWith('.js')?'text/javascript':'application/octet-stream');s.end(veri);
});
async function test(){
 const hesaplar=['tugra','bilge','ayaz','suna','konuk'].map(cihaz);
 const [a,b,c,d,yabanci]=hesaplar;
 const parola=randomBytes(16).toString('hex');
 for(const x of hesaplar)await x.api('kayit',{kosul:'1',id:x.id,parola});
 const {kod}=await a.api('ligKur',{ad:'Ses'});
 for(const x of [b,c,d])await x.api('katil',{kod});
 await a.api('basla',{kod});
 const lig=()=>db.get('lig/'+kod).veri;
 const i=lig().f.findIndex(f=>f.G===a.id&&f.T===b.id);
 const no=randomBytes(16).toString('hex');
 const izin=(x,ek,durum)=>x.api('ligSes',{kod,i,no,...ek},durum);
 const {d:masa}=await a.api('oyna',{kod,i});
 await izin(yabanci,{},403);await izin(c,{},403);
 await izin(a,{sahip:b.id},401);await izin(a,{paketler:[{ad:b.id,hedef:no,sdp:'v=0\nm=video 9'}]},400);
 await new Promise(ok=>app.listen(0,'127.0.0.1',ok));
 const url='http://127.0.0.1:'+app.address().port;
 const tarayici=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
 try{
  const hatalar=[];
  async function sayfa(x,izle){
   const p=await tarayici.newPage({hasTouch:izle,viewport:{width:izle?390:1150,height:820},reducedMotion:'reduce',permissions:['microphone']});
   p.setDefaultTimeout(30000);
   p.on('pageerror',e=>{console.error(e);hatalar.push(e.message)});
   await p.route(/fonts\.googleapis/,r=>r.fulfill({body:'',contentType:'text/css'}));
   await p.addInitScript(()=>{
    localStorage.setItem('otuken-gor','sade');
    const once=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(k,...a){return k==='webgl2'?null:once.call(this,k,...a)};
    window.hatlar=[];window.izler=[];
    const gum=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia=async opts=>{const akis=await gum(opts);izler.push(...akis.getTracks());return akis};
    window.RTCPeerConnection=class extends RTCPeerConnection{constructor(o){super(o);hatlar.push(this)}};
    window.sesler=async()=>Promise.all(hatlar.filter(h=>h.connectionState==='connected').map(async h=>
     [...(await h.getStats()).values()].find(i=>i.type==='inbound-rtp'&&i.kind==='audio')?.totalAudioEnergy||0));
   });
   await p.goto(url);await p.click('#defter-ac');await p.click('[data-ag=giris]');
   await p.fill('[name=kullanici]',x.id);await p.fill('[name=parola]',parola);
   await p.click('#oturum-form button');await p.waitForSelector('[data-ag=cikis]');
   await p.click('[data-def=lig]');await p.click('[data-ag=lig-'+kod+']');
   await p.click('[data-ag='+(izle?'seyir':'oyna')+'-'+i+']');
   await p.waitForSelector('#konus');
   assert.equal(await p.evaluate(()=>hatlar.length),0);
   assert.equal(await p.evaluate(()=>izler.length),0);
   return p;
  }
  const katil=async p=>{await p.click('#konus');await p.click('#konus-katil')};
  const bagli=(p,n)=>p.waitForFunction(n=>hatlar.filter(h=>h.connectionState==='connected').length===n&&
   document.querySelector('#telsiz').dataset.hal==='hazir',n);
  const [A,B]=await Promise.all([sayfa(a,false),sayfa(b,false)]);
  await Promise.all([katil(A),katil(B)]);await Promise.all([bagli(A,1),bagli(B,1)]);
  await B.click('#hazirim');await A.click('#hazirim');await A.waitForSelector('#oyun:not(.lobide) [data-k="16"]');
  await izin(c,{},403);
  const [C,D]=await Promise.all([sayfa(c,true),sayfa(d,true)]);
  const durum=()=>db.get('odalar/'+masa.code).veri;
  const once=structuredClone(durum());
  await Promise.all([katil(C),katil(D)]);
  await Promise.all([A,B,C,D].map(p=>bagli(p,3)));
  const j=lig().f.findIndex(f=>f.G===b.id&&f.T===a.id);
  await a.api('oyna',{kod,i:j});
  assert.deepEqual((await izin(a,{i:j},200)).kisiler,[]);
  await izin(c,{i:j},403);
  await izin(a,{i:j,ayril:true},200);
  assert.equal(await C.getAttribute('#konus-ayar','data-kisi'),'4');
  await C.click('#konus-ayar');await C.click('#konus-panel [data-konus-mod=tek]');
  assert.match(await C.innerText('#konus-liste'),/İzleyici/);
  await C.click('#konus-ayar');
  await C.tap('#konus');
  const duy=p=>p.waitForFunction(async()=>document.querySelector('#telsiz').dataset.hal==='dinle'&&(await sesler()).some(v=>v>0.00001));
  await Promise.all([A,B,D].map(duy));await C.tap('#konus');
  await A.keyboard.down('v');await duy(C);await A.keyboard.up('v');
  console.log('İki oyuncu ile iki izleyici arasında ses alışverişi doğrulandı.');
  await C.tap('#konus');await A.waitForSelector('#telsiz[data-hal=dinle]');
  await C.click('#seyir-don');
  await C.waitForFunction(()=>izler.every(t=>t.readyState==='ended')&&hatlar.every(h=>h.connectionState==='closed'));
  await Promise.all([A,B,D].map(p=>bagli(p,2)));
  await D.keyboard.down('v');await A.waitForSelector('#telsiz[data-hal=dinle]');await D.keyboard.up('v');
  await D.click('#konus-ayar');await D.click('#konus-ayril');
  assert(await D.isVisible('#seyir-don'));await Promise.all([A,B].map(p=>bagli(p,1)));
  await katil(D);await Promise.all([A,B,D].map(p=>bagli(p,2)));
  assert.deepEqual(durum(),once);assert.deepEqual(hatalar,[]);
  durum().S.win={p:'G',by:'yol'};durum().rev++;
  require('./hesap').on.delete('o:'+masa.code);
  await izin(d,{},409);
  await D.waitForSelector('#telsiz',{state:'hidden'});
  assert(await D.evaluate(()=>hatlar.every(h=>h.connectionState==='closed')));
  console.log('Üyelik, izleme yetkisi, ayrılma, maç sonu ve masa bütünlüğü doğrulandı.');
 }finally{await tarayici.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>app.close());
