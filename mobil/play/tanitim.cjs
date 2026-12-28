// Mevcut kartlar ve ana menü görseliyle mağaza vitrinini hazırla.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require('../../otuken-yolu-kaynak/node_modules/playwright');
const hedef=path.resolve(__dirname,'../cikti/play/magaza');
const kok=path.resolve(__dirname,'../..');
const url=ad=>pathToFileURL(path.join(kok,ad)).href;
(async()=>{
 fs.mkdirSync(hedef,{recursive:true});
 const ikon=fs.readFileSync(path.join(kok,'masa/tug-512.png'));
 assert(ikon.readUInt32BE(16)===512&&ikon.readUInt32BE(20)===512&&ikon[24]===8&&ikon[25]===6&&ikon.length<=1048576);
 fs.writeFileSync(path.join(hedef,'ikon-512.png'),ikon);
 const tarayici=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
 try{
  const sayfa=await tarayici.newPage({viewport:{width:1024,height:500}});
  await sayfa.goto(url('mobil/www/font/yerel.css'));
  await sayfa.setContent(`<!doctype html><html lang="tr"><meta charset="UTF-8">
   <style>
   body{background:#081b1e url("${url('masa/ulak.webp')}") center 47%/cover;margin:0;color:#ffe4a1}
   main{position:relative;width:1024px;height:500px;background:linear-gradient(90deg,#001720c9,#04132122 64%,#0d151a2b),linear-gradient(0deg,#061d27ba,transparent 54%)}
   header{position:absolute;top:120px;left:93px;text-shadow:0 4px 9px #180902;text-align:center}
   b{display:flex;align-items:center;gap:16px;letter-spacing:6px;font:700 18px Georgia;letter-spacing:6px;color:#ffcf78}
   b:before,b:after{content:"";flex:1;height:2px;background:linear-gradient(90deg,transparent,#efbc60)}
   b:after{transform:rotate(180deg)}
   h1{font:bold 85px/.97 Georgia;margin:17px 0;color:#fff0bf;letter-spacing:-3px}
   em{font:normal 20px Georgia;color:#ffcc67}
   img{position:absolute;top:106px;width:209px;border-radius:14px;box-shadow:0 8px 19px #140900ba}
   img:first-of-type{left:476px;transform:rotate(-15deg)}
   img:nth-of-type(2){left:707px;transform:rotate(15deg)}
   img:last-of-type{left:575px;width:241px;top:72px;transform:rotate(1deg)}
   </style><main><header><b>YIL 682</b><h1>Ötüken<br>Yolu</h1><em>◆</em></header>
   ${['1-14','1-17','1-22'].map(id=>'<img src="'+url('kart-tasarimlari/onizleme/'+id+'.webp')+'">').join('')}
   </main></html>`);
  await sayfa.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));
  await sayfa.screenshot({path:path.join(hedef,'vitrin-1024x500.jpg'),quality:96});
 }finally{await tarayici.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
