// Kaynak dosyalarını birleştirip yayınlanacak siteyi "site" klasörüne yazar. Çalıştır: npm run derle
const fs=require('fs'),path=require('path');const K=f=>path.join(__dirname,f),oku=f=>fs.readFileSync(K(f),'utf8');
const EK=`<meta name="description" content="682 Göktürk ayaklanmasında geçen, iki kişilik 3B kart ve harita oyunu. Aynı ekranda ya da iki ayrı cihazda.">
<meta property="og:title" content="Ötüken Yolu"><meta property="og:description" content="Kurt başlı tuğu Ötüken’e ulaştır ya da peşine düş. İki kişilik 3B masa oyunu."><meta property="og:type" content="website"><meta property="og:url" content="https://otuken-yolu.vercel.app/"><meta property="og:locale" content="tr_TR"><meta property="og:image" content="https://otuken-yolu.vercel.app/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<meta name="robots" content="noindex"><meta name="theme-color" content="#0d4756"><link rel="icon" href="favicon.svg"><link rel="manifest" href="oyun.webmanifest"><link rel="apple-touch-icon" href="masa/tug-192.png"><link rel="preload" href="three.min.js" as="script"><script>window.OTUKEN_WEB=1</script>
</head>`;
const haklar=oku('kaynak/haklar.html'),hakStil=oku('kaynak/haklar.css');
// Klasik tarayıcı masası ve Android arayüzü aynı motoru ve çevrimiçi hizmetleri kullanır.
// Ekran genişliği platform seçmez. Android çıktısı yalnızca paketleme ve test içindir.
function arayuz(android){
 const parca=ad=>!android&&fs.existsSync(K('kaynak/klasik/'+ad))?oku('kaynak/klasik/'+ad):oku('kaynak/'+ad);
let s=['head.html','sprites.html','body.html'].map(f=>parca(f)).join('')+'<script>\n'+['engine.js','ders.js','rakip.js','gunluk.js','arsiv.js','tema.js','sahne.js','bozkir.js','savas.js','sesler.js','strateji.js','rehber.js','models.js','art.js','harita.js','yol.js','susleme.js','hamle.js','isaret.js','jest.js','view3d.js','konus.js','haklar.js','cihaz.js','ui.js','muzik.js'].map(f=>parca(f)).join('')+'</script></body></html>\n';
s=s.replace('<!-- HAKLAR -->',()=>haklar);
if(android)s=s.replace('__SANCAK__',fs.readFileSync(K('yayin/favicon.svg')).toString('base64'));
s=s.replace('/* MASA EKLERİ */',()=>oku('kaynak/egitim.js')+'\n'+oku('kaynak/lobi.js')+'\n'+['defter','kupa','tekrar','hesap','arkadas','merkez','kilavuz','ittifak','dokunmatik','kurtarma','bildirim',...(android?['sancak']:[])].map(k=>parca(k+'.js')).join('\n'));
s=s.replace('<main id="oyun"',()=>'<style>'+oku('kaynak/paneller.css')+oku('kaynak/ekran.css')+oku('kaynak/konus.css')+oku('kaynak/rehber.css')+oku('kaynak/modlar.css')+oku('kaynak/defter.css')+oku('kaynak/hesap.css')+oku('kaynak/arkadas.css')+oku('kaynak/kilavuz.css')+oku('kaynak/ittifak.css')+oku('kaynak/dokunmatik.css')+oku('kaynak/yerlesim.css')+hakStil+ (android?oku('kaynak/sancak.css'):'')+'</style><main id="oyun"');
s=s.replace('<main id="giris"',()=>'<style>'+oku('kaynak/menu.css')+oku('kaynak/muzik.css')+'</style><main id="giris"');
const i=s.indexOf('<meta name="claude:search"');if(i>=0)s=s.slice(0,i)+s.slice(s.indexOf('>',i)+2);
if(s.split('</head>').length!==2)throw Error('</head> bir kez geçmeli');s=s.replace('</head>',()=>EK);
return s;
}
const s=arayuz(false);
if(s.includes('id="kart-gezi"')||s.includes('id="tahta3"'))throw Error('Klasik web sayfasına mobil arayüz eklendi.');
// Yerel dosya açılışında da WebGL'e güvenli doku yüklemek için bölüm başına bir paket.
const yerel=process.argv.includes('--yerel'), hedef=yerel?K('..'):K('site');
const paketler=new Map();
const susleme={};
for(const ad of ['kart-arkalari','kilim','yapilar','armalar','deri']){
 susleme[ad]=fs.readFileSync(K('kaynak/susleme/'+ad+'.webp')).toString('base64');
}
paketler.set('susleme',susleme);
for(const [paket,ad] of [['harita','bozkir'],['yol','yol']]){
 paketler.set(paket,{[ad]:fs.readFileSync(K('kaynak/'+ad+'.webp')).toString('base64')});
}
for(let bolum=1;bolum<=3;bolum++){
 const paket={};
 for(let n=1;n<=23;n++){
  const id=bolum+'-'+String(n).padStart(2,'0');
  paket[id]=fs.readFileSync(K('../kart-tasarimlari/onizleme/'+id+'.webp')).toString('base64');
 }
 paketler.set('bolum-'+bolum,paket);
}
if(!yerel)fs.rmSync(K('site'),{recursive:true,force:true});
fs.mkdirSync(path.join(hedef,'masa'),{recursive:true});
fs.copyFileSync(K('kaynak/tugun-pesinde.mp3'),path.join(hedef,'masa/tugun-pesinde.mp3'));
for(const ad of ['ulak','armalar','sonuc'])fs.copyFileSync(K('kaynak/susleme/'+ad+'.webp'),path.join(hedef,'masa',ad+'.webp'));

for(const [ad,paket] of paketler)fs.writeFileSync(path.join(hedef,'masa',ad+'.js'),'document.currentScript.dokular='+JSON.stringify(paket)+';\n');
fs.writeFileSync(path.join(hedef,'index.html'),s);
const yaz=(ad,x)=>fs.writeFileSync(path.join(hedef,ad),x);
for(const n of [192,512])yaz('masa/tug-'+n+'.png',fs.readFileSync(K('kaynak/klasik/tug-'+n+'.png')));
yaz('oyun.webmanifest',oku('yayin/oyun.webmanifest'));
const qr=oku('node_modules/qrcode-generator/qrcode.js');
const lisans=`/*! QR Code Generator for JavaScript, Copyright (c) 2009 Kazuhiko Arase
Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE. */
`;
yaz('masa/qr.js',lisans+require('esbuild').transformSync(qr,{minify:true,legalComments:'none'}).code);
const sayfalar={'gizlilik':'Gizlilik politikası','kullanim-kosullari':'Kullanım koşulları','hesap-silme':'Hesap silme'};
for(const [ad,baslik] of Object.entries(sayfalar)){
 const icerik=haklar.replace('Gizlilik politikası</h1>',baslik+'</h1>').replace(/<article data-sayfa="([^"]+)">/g,(m,k)=>k===ad?m:m.slice(0,-1)+' hidden>');
 yaz(ad+'.html',`<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${baslik} · Ötüken Yolu</title><meta name="referrer" content="no-referrer"><meta name="theme-color" content="#092833">
<style>${hakStil}
body{background:radial-gradient(ellipse at 50% 0,#164d53,#051921 75%) fixed;margin:0;padding:clamp(12px,4vw,40px) 0}
#haklar{margin:auto}.hak-kapat{display:none}footer{text-align:center;padding:22px}footer a{font:600 16px system-ui;color:#ffdf9c}
</style></head><body><main id="haklar" data-ilk="${ad}">${icerik}</main>
<footer><a href="/">Ötüken Yolu’na dön</a></footer>
<script>${oku('kaynak/arsiv.js')}\n${oku('kaynak/haklar.js')}\nhaklariBagla(document.getElementById('haklar'));</script></body></html>\n`);
}
fs.copyFileSync(K('kaynak/klasik/favicon.svg'),path.join(hedef,'favicon.svg'));
const liste=['/','/oyun.webmanifest','/favicon.svg','/three.min.js',...fs.readdirSync(path.join(hedef,'masa')).filter(f=>f!=='yol.webp').sort().map(f=>'/masa/'+f)];
const hash=require('node:crypto').createHash('sha256').update(s);
for(const ad of liste.slice(1))hash.update(fs.readFileSync(ad==='/three.min.js'?K('node_modules/three/build/three.min.js'):ad==='/favicon.svg'?K('kaynak/klasik/favicon.svg'):path.join(hedef,ad)));
yaz('oyun-sw.js',oku('kaynak/mobil-sw.js').replace('__REV__',hash.digest('hex').slice(0,16)).replace('__FILES__',JSON.stringify(liste)));
if(yerel){console.log('Yerel oyun hazır');return}
yaz('android.html',arayuz(true));
fs.copyFileSync(K('kaynak/yol.webp'),K('site/masa/yol.webp'));
fs.mkdirSync(K('site/api'),{recursive:true});
for(const f of fs.readdirSync(K('yayin')))if(f!=='favicon.svg')fs.copyFileSync(K('yayin/'+f),K('site/'+f));
fs.copyFileSync(K('node_modules/three/build/three.min.js'),K('site/three.min.js'));
require('esbuild').buildSync({stdin:{contents:oku('kaynak/engine.js')+'\n'+oku('kaynak/rakip.js')+'\n'+oku('kaynak/gunluk.js')+'\n'+oku('sunucu/bildirim.js')+'\n'+oku('sunucu/hesap.js')+'\n'+oku('sunucu/gizlilik.js')+'\n'+oku('sunucu/arkadas.js')+'\n'+oku('sunucu/oda.js'),resolveDir:K('sunucu'),sourcefile:'oda.js'},bundle:true,minifyWhitespace:true,legalComments:'eof',platform:'node',target:'node20',format:'cjs',outfile:K('site/api/oda.js'),logLevel:'warning',alias:{'@vercel/functions':K('node_modules/@vercel/functions/cache/index.js')}});
console.log('Hazır: site klasörü');
