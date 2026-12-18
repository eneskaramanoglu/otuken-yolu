// İki tarayıcıyla baştan sona maç: oda kurma, katılma, yenileme, kesinti, rövanş. Önce: npm run derle
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const css='';
const oda=require('../site/api/oda.js');let KES=false,SAY=0;const H={};globalThis[Symbol.for('@vercel/request-context')]={get:()=>({cache:{get:async k=>{const t=Date.now()-(Math.random()<.5?0:Math.random()*900);const h=(H[k]||[]).filter(x=>x[0]<=t);return h.length?JSON.parse(h[h.length-1][1]):null},set:async(k,v)=>{(H[k]=H[k]||[]).push([Date.now(),JSON.stringify(v)])}}})};
const R=path.join(__dirname,'../site');http.createServer((q,s)=>{if(q.url==='/api/oda'){SAY++;let b='';q.on('data',x=>b+=x);return q.on('end',()=>setTimeout(()=>{if(KES){s.writeHead(503);return s.end()}q.body=b;oda(q,s)},60))}const f=path.join(R,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);fs.readFile(f,(e,d)=>{if(e){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':{'.js':'text/javascript','.mp3':'audio/mpeg','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.html':'text/html'}[path.extname(f)]||'text/plain'});s.end(d)})}).listen(9124,'127.0.0.1');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-features=WebRtcHideLocalIpsWithMdns']});const errs=[];
const ctx=async(w,h,g)=>{const c=await b.newContext({viewport:{width:w,height:h},permissions:['clipboard-write','clipboard-read']});await c.addInitScript(`try{localStorage.getItem('otuken-gor')||localStorage.setItem('otuken-gor','${g}')}catch(e){}`);await c.route(/fonts\.googleapis/,r=>r.fulfill({contentType:'text/css',body:css}));const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));return p};
const U='http://localhost:9124/';const A=await ctx(1000,800,'sade'),B=await ctx(390,844,'sade');const bar=p=>p.textContent('#cub');
await A.goto(U);await A.waitForTimeout(500);await A.click('#s2');await A.fill('#nB','Enes');await A.click('#kurG');await A.waitForTimeout(900);console.log('A:',await bar(A));await A.click('[data-a=davet]');await A.waitForTimeout(200);const link=await A.evaluate(()=>navigator.clipboard.readText());console.log(link);
await B.goto(link);await B.waitForTimeout(500);await B.fill('#nB','Ayla');await B.click('#katilB');await B.waitForTimeout(2500);console.log('A:',await bar(A),'| B:',await bar(B));
await A.click('#qr');await A.waitForSelector('#karekod svg');await A.click('#qr');
await A.click('#hazirim');await B.click('#hazirim');
for(const page of [A,B])await page.waitForSelector('#oyun:not(.lobide) #cub h2',{timeout:20000});
await A.click('#bag');await A.click('[data-soz=selam]');await B.waitForSelector('#duyuru:visible');
const step=p=>p.evaluate(()=>{const $=s=>[...document.querySelectorAll(s)],pick=a=>a[Math.random()*a.length|0];if(document.querySelector('#son[open]'))return'son';const h=document.querySelector('#cub h2');if(!h||h.textContent.includes('gönderiliyor')||document.querySelector('#oyun.lobide'))return'bekle';if(/Sıra .* oyuncusunda/.test(h.textContent))return'bekle';const d=$('#cub [data-c],#cub [data-f]');if(d.length)return pick(d).click(),1;const g=$('#cub [data-a=gec]');if(g.length)return g[0].click(),1;const o=$('#cub [data-a=oyna]:enabled,#cub [data-a=kur]:enabled');if(o.length)return o[0].click(),1;const s=$('#cub [data-a=sat]');if(s.length&&Math.random()<.6)return s[0].click(),1;const k=$('#cub [data-a=kapa]');if(k.length)return k[0].click(),1;const b=pick($('button.k.ac,[data-l]'));if(!b)return'bekle';b.click();return 1});
const play=async(n)=>{let w=0;for(let i=0;i<n;i++){const a=await step(A),c=await step(B);if(a==='son'&&c==='son')return i;if(a==='bekle'&&c==='bekle'){if(++w>900)throw Error('kilit')}else w=0;await A.waitForTimeout(12)}return n};
await play(60);const log=p=>p.evaluate(()=>document.getElementById('gl').textContent.length+' '+document.getElementById('bol').textContent);console.log('60 adım',await log(A),'|',await log(B));
// katılan sayfayı yeniler
await B.goto(U);await B.waitForTimeout(800);await A.waitForTimeout(300);console.log('B gitti, A:',(await bar(A)).slice(-70));await B.click('#s2');await B.click('[data-oda]');await B.waitForTimeout(2500);console.log('B döndü',await log(A),'|',await log(B),(await bar(A)).includes('koptu'),(await bar(B)).includes('koptu'));await play(50);KES=true;await step(A);await step(B);await A.waitForTimeout(8000);console.log('kesinti',(await bar(A)).includes('koptu'),(await bar(B)).includes('koptu'));KES=false;await A.waitForTimeout(5000);console.log('geldi',(await bar(A)).includes('koptu'),(await bar(B)).includes('koptu'),await log(A),'|',await log(B));
// kuran sayfayı yeniler
await A.goto(U);await A.waitForTimeout(800);console.log('A gitti, B:',(await bar(B)).slice(-70));await A.click('#s2');await A.click('[data-oda]');let t=0;for(;t<40;t++){await A.waitForTimeout(1000);if(!(await bar(A)).includes('koptu')&&!(await bar(B)).includes('koptu'))break}console.log('A döndü',t,'sn',await log(A),'|',await log(B));
const adim=await play(20000),assert=require('node:assert/strict');
const sonuc=async p=>p.textContent('#son[open] h2',{timeout:5000});
const sonuclar=await Promise.all([sonuc(A),sonuc(B)]);
console.log('bitti',adim,sonuclar);
assert.deepEqual(sonuclar.sort(),sonuclar.includes('Beraberlik')?['Beraberlik','Beraberlik']:['Mağlubiyet','Zafer']);
const ozetler=[];
for(const page of [A,B]){
 await page.click('#son [data-ozet]');
 ozetler.push(await page.innerText('#defter table'));
 assert.equal(await page.locator('#defter [data-def^=izle-]').count(),0);
 await page.click('#defter [data-kapat]');
}
assert.equal(ozetler[0],ozetler[1]);
await B.click('#son [data-kapat]');await B.click('#cub [data-a=sonuc]');await sonuc(B);
await A.click('#son [data-a=yeni]');await A.click('[data-rov=degis]');await B.click('[data-rov=kabul]');
for(const page of [A,B])await page.waitForSelector('#oyun:not(.lobide) #cub h2',{timeout:20000});
await A.waitForTimeout(4200);
for(const p of [A,B])assert.equal(await p.locator('#son').isVisible(),false);
console.log('istek',SAY);console.log('rövanş',await bar(A),'|',await bar(B));
// üçüncü kişi ve yanlış kod
const C=await ctx(800,700,'3b');await C.goto(link);await C.waitForTimeout(400);await C.click('#katilB');await C.waitForTimeout(2500);console.log('3. kişi:',await C.textContent('#odalar'));await C.fill('#kod','ZZZZZ');await C.click('#katilB');await C.waitForTimeout(12000);console.log('yanlış kod:',await C.textContent('#odalar'));
await C.waitForFunction('window.oyun3b',{timeout:60000});await C.click('#s1');await C.click('#basla');await C.waitForTimeout(600);console.log('3B web:',await C.evaluate(()=>document.getElementById('oyun').classList.contains('d3')),errs);await C.click('#tam');
await C.waitForFunction(()=>document.fullscreenElement||document.webkitFullscreenElement||document.documentElement.classList.contains('odak'));
await C.click('#tam');await C.waitForFunction(()=>document.getElementById('tam').getAttribute('aria-pressed')==='false');
assert.deepEqual(errs,[]);
await b.close();process.exit()})().catch(e=>{console.error(e);process.exit(1)})
