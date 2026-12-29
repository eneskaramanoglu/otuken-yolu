// node derle.js && node test/telefon.cjs
// İzole yerel önizleme. Üç istemci de aynı tarayıcıdaki yerel maçı kullanır.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const root = path.resolve(__dirname, '../..');
const site = path.join(root,'otuken-yolu-kaynak/site');
const port = 42917;
const host = '127.0.0.1';
const surumler = new Map([['/eski','index.html'],['/yeni','38e7eb2'],['/birlesik','android.html']]);
const tip = {'.js':'application/javascript','.html':'text/html','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.css':'text/css','.woff2':'font/woff2','.mp3':'audio/mpeg'};
function sayfa(kaynak){
 const metin = kaynak.endsWith('.html') ? fs.readFileSync(path.join(site,kaynak),'utf8') :
   execFileSync('git',['show',kaynak+':index.html'],{cwd:root,encoding:'utf8',maxBuffer:3000000});
 const yerelFont = fs.existsSync(path.join(root,'mobil/www/font/yerel.css')) ? '<link rel="stylesheet" href="/font/yerel.css">' : '';
 return metin.replace(/<link rel="stylesheet" href="https:\/\/fonts.googleapis.com[^>]*>/,yerelFont)
  .replaceAll('src="favicon.svg"', 'src="/sancak.svg"')
  .replace(/<link rel="manifest"[^>]*>/,'')
  .replace("if('serviceWorker'in navigator","if(false")
  .replace('const agAcik=WEB&&','const agAcik=false&&')
  .replace('<head>',`<head><script>
  if(!localStorage.getItem('otuken-muzik-v1'))localStorage.setItem('otuken-muzik-v1',JSON.stringify({on:false,level:25,fx:0}));
  </script>`)
  .replace('</body>',`<script>
   if(!location.search.includes('menu')){
    const start=Date.now();
    function ac(){
     if(!window.oyun3b && Date.now()-start<6000)return setTimeout(ac,60);
     const b=document.getElementById('devam');
     (b&&!b.hidden?b:document.getElementById('basla')).click();
     if(window.oyun3b&&oyun3b.view!=='genel')document.querySelector('.gz [data-g="genel"]')?.click();
    }
    ac();
   }
  </script></body>`);
}
http.createServer((req,res)=>{
 const yok=()=>{res.writeHead(404);res.end()};
 if(req.method!=='GET'||req.headers.host!==host+':'+port)return yok();
 const ad=req.url.split('?')[0];
 let dosya;
 if(ad==='/')dosya=path.join(__dirname,'telefon.html');
 else if(ad==='/sancak.svg')dosya=path.join(root,'otuken-yolu-kaynak/yayin/favicon.svg');
 else if(/^\/masa\/[a-z0-9.-]+\.(js|webp|png|mp3)$/.test(ad)||ad==='/three.min.js'||ad==='/favicon.svg')dosya=path.join(site,ad);
 else if(/^\/font\/[a-z0-9.-]+\.(css|woff2)$/.test(ad))dosya=path.join(root,'mobil/www',ad);
 else if(!surumler.has(ad))return yok();
 if(dosya&&!fs.existsSync(dosya))return yok();
 res.setHeader('Content-Type',dosya?tip[path.extname(dosya)]:'text/html; charset=utf-8');
 res.setHeader('Cache-Control','no-store');
 res.setHeader('Content-Security-Policy',"connect-src 'self'; frame-ancestors 'self'; worker-src 'none'");
 if(dosya)fs.createReadStream(dosya).pipe(res);
 else res.end(sayfa(surumler.get(ad)));
}).listen(port,host,()=>console.log('http://'+host+':'+port+'/'));
