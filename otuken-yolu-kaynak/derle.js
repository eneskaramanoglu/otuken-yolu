// Kaynak dosyalarını birleştirip yayınlanacak siteyi "site" klasörüne yazar. Çalıştır: npm run derle
const fs=require('fs'),path=require('path');const K=f=>path.join(__dirname,f),oku=f=>fs.readFileSync(K(f),'utf8');
const EK=`<meta name="description" content="682 Göktürk ayaklanmasında geçen, iki kişilik 3B kart ve harita oyunu. Aynı ekranda ya da iki ayrı cihazda.">
<meta property="og:title" content="Ötüken Yolu"><meta property="og:description" content="Kurt başlı tuğu Ötüken’e ulaştır ya da peşine düş. İki kişilik 3B masa oyunu."><meta property="og:type" content="website"><meta property="og:url" content="https://otuken-yolu.vercel.app/"><meta property="og:locale" content="tr_TR"><meta property="og:image" content="https://otuken-yolu.vercel.app/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<meta name="robots" content="noindex"><meta name="theme-color" content="#0d4756"><link rel="icon" href="favicon.svg"><link rel="preload" href="three.min.js" as="script"><script>window.OTUKEN_WEB=1</script>
</head>`;
let s=['head.html','sprites.html','body.html'].map(f=>oku('kaynak/'+f)).join('')+'<script>\n'+['engine.js','sahne.js','bozkir.js','savas.js','sesler.js','strateji.js','rehber.js','models.js','art.js','harita.js','yol.js','susleme.js','hamle.js','isaret.js','view3d.js','konus.js','ui.js','muzik.js'].map(f=>oku('kaynak/'+f)).join('')+'</script></body></html>\n';
s=s.replace('<main id="oyun"',()=>'<style>'+oku('kaynak/paneller.css')+oku('kaynak/ekran.css')+oku('kaynak/konus.css')+oku('kaynak/rehber.css')+'</style><main id="oyun"');
s=s.replace('<main id="giris"',()=>'<style>'+oku('kaynak/menu.css')+oku('kaynak/muzik.css')+'</style><main id="giris"');
const i=s.indexOf('<meta name="claude:search"');if(i>=0)s=s.slice(0,i)+s.slice(s.indexOf('>',i)+2);
if(s.split('</head>').length!==2)throw Error('</head> bir kez geçmeli');s=s.replace('</head>',()=>EK);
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
if(yerel){console.log('Yerel oyun hazır');return}
fs.mkdirSync(K('site/api'),{recursive:true});
for(const f of fs.readdirSync(K('yayin')))fs.copyFileSync(K('yayin/'+f),K('site/'+f));
fs.copyFileSync(K('node_modules/three/build/three.min.js'),K('site/three.min.js'));
require('esbuild').buildSync({entryPoints:[K('sunucu/oda.js')],bundle:true,platform:'node',target:'node20',format:'cjs',outfile:K('site/api/oda.js'),logLevel:'warning',alias:{'@vercel/functions':K('node_modules/@vercel/functions/cache/index.js')}});
console.log('Hazır: site klasörü');
