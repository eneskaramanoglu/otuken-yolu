const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {randomBytes}=require('node:crypto');
const {oda,db}=require('./hesap');
const sunucu=http.createServer(async(q,s)=>{
 if(q.url==='/api/oda'){
  let body='';for await(const veri of q)body+=veri;
  q.body=body;return oda(q,s);
 }
 const ad=q.url.split('?')[0].slice(1)||'index.html';
 if(!/^(?:[a-z0-9.-]+|masa\/[a-z0-9.-]+)$/.test(ad)||!fs.existsSync(path.join(__dirname,'../site',ad))){s.writeHead(404);return s.end()}
 s.setHeader('Content-Type',ad.endsWith('.html')?'text/html; charset=utf-8':ad.endsWith('.js')?'text/javascript':'application/octet-stream');
 s.end(fs.readFileSync(path.join(__dirname,'../site',ad)));
});
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--enable-unsafe-swiftshader']});
 try{
  await new Promise(ok=>sunucu.listen(0,'127.0.0.1',ok));
  const baseURL='http://127.0.0.1:'+sunucu.address().port;
  const p=await b.newPage({baseURL,viewport:{width:360,height:740},hasTouch:true,isMobile:true,serviceWorkers:'block'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(9000);
  await p.route(/fonts\.googleapis/,r=>r.fulfill({body:'',contentType:'text/css'}));
  await p.goto('/?oda=ABCDE');
  assert.equal(await p.inputValue('#kod'),'ABCDE');await p.click('#s1');
  const pw=randomBytes(16).toString('hex');
  await p.click('#defter-ac');await p.click('[data-ag=kayit]');
  await p.fill('#oturum-form [name=kullanici]','testkisi');
  await p.fill('#oturum-form [name=parola]',pw);
  await p.click('#oturum-form [data-hak=kullanim-kosullari]');
  assert(await p.isVisible('#haklar[open] [data-sayfa=kullanim-kosullari]'));
  await p.click('#haklar .hak-kapat');
  assert.equal(await p.inputValue('#oturum-form [name=kullanici]'),'testkisi');
  await p.check('#oturum-form [name=kosul]');await p.click('#oturum-form button');
  await p.click('.hak-sil');
  const form=p.locator('[data-islem=sil]');
  assert.equal(await form.locator('[name=id]').inputValue(),'testkisi');
  await form.locator('[name=silmeParolasi]').fill(pw);
  await form.locator('[name=onay]').check();
  p.once('dialog',d=>d.dismiss());await form.locator('button').click();
  assert(db.has('uyeler/testkisi'));
  await form.locator('[name=silmeParolasi]').fill(pw);
  p.once('dialog',d=>d.accept());await form.locator('button').click();
  await p.waitForSelector('[role=status]:has-text("Hesabın silindi")');
  assert(!db.has('uyeler/testkisi'));
  await p.click('.hak-kapat');await p.waitForSelector('[data-ag=kayit]');
  await p.goto('/gizlilik.html');
  await p.click('nav [data-hak=talep]');
  await p.fill('[name=eposta]','test@example.org');await p.fill('[name=metin]','Veri saklama süresini öğrenmek istiyorum.');
  await p.click('[data-islem=talep] button');await p.waitForSelector('[role=status]:has-text("kaydedildi")');
  for(const [width,height] of [[360,740],[720,340],[800,1024]])for(const ad of ['hesap-silme','gizlilik','kullanim-kosullari']){
   await p.setViewportSize({width,height});await p.goto('/'+ad+'.html');
   assert(await p.isVisible('[data-sayfa='+ad+']'));
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  assert.deepEqual(errors,[]);
  console.log('Kayıt, koşullar, iptal ve silme, gizlilik formu ve üç ekran düzeni geçti.');
 }finally{sunucu.close();await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
